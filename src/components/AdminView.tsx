import React, { useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { Database, LogOut, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  CATEGORIES,
  DEFAULT_PRODUCTS,
  FALLBACK_COUPONS,
  formatPrice,
  getImageForKey,
  PRODUCT_IMAGE_OPTIONS,
} from '../data/catalog';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  CouponRecord,
  Currency,
  DeliveryType,
  OrderRecord,
  OrderStatus,
  Product,
  ProductCategory,
  SupportTicketRecord,
} from '../types';

interface AdminViewProps {
  isAdmin: boolean;
  currency: Currency;
  onCatalogChanged: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

const DELIVERY_TYPES: DeliveryType[] = [
  'Instant Delivery',
  'Email Invite',
  'Private Account',
  'License Key',
];

export const AdminView: React.FC<AdminViewProps> = ({
  isAdmin,
  currency,
  onCatalogChanged,
  onSignOut,
}) => {
  const [tab, setTab] = useState<'orders' | 'products' | 'coupons' | 'tickets'>('orders');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [coupons, setCoupons] = useState<CouponRecord[]>([]);
  const [tickets, setTickets] = useState<SupportTicketRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [busyMsg, setBusyMsg] = useState<string | null>(null);

  // Order editor draft map
  const [orderDrafts, setOrderDrafts] = useState<
    Record<string, { status: OrderStatus; deliveryCredentials: string; adminNote: string }>
  >({});

  // New Product form
  const [pName, setPName] = useState('');
  const [pCategory, setPCategory] = useState<ProductCategory>('AI Tools');
  const [pDelivery, setPDelivery] = useState<DeliveryType>('Email Invite');
  const [pPrice, setPPrice] = useState('450');
  const [pShort, setPShort] = useState('');
  const [pEta, setPEta] = useState('10–20 min');
  const [pImageKey, setPImageKey] = useState<string>('prodChatgpt');

  // Edit Product state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    name: string;
    category: ProductCategory;
    deliveryType: DeliveryType;
    basePriceBdt: string;
    deliveryEta: string;
    warranty: string;
    shortDescription: string;
    description: string;
    imageKey: string;
    featured: boolean;
    inStock: boolean;
  } | null>(null);

  // New Coupon form
  const [cCode, setCCode] = useState('');
  const [cPercent, setCPercent] = useState('10');
  const [cMin, setCMin] = useState('300');
  const [cDesc, setCDesc] = useState('');

  const loadAll = async () => {
    if (!isAdmin) return;
    try {
      const [ordSnap, prodSnap, cpnSnap, tktSnap] = await Promise.all([
        getDocs(query(collection(db, 'orders'), limit(60))),
        getDocs(query(collection(db, 'products'), limit(60))),
        getDocs(query(collection(db, 'coupons'), limit(30))),
        getDocs(query(collection(db, 'supportTickets'), limit(40))),
      ]);

      const ordList = ordSnap.docs.map((d) => d.data() as OrderRecord);
      ordList.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setOrders(ordList);

      const drafts: Record<
        string,
        { status: OrderStatus; deliveryCredentials: string; adminNote: string }
      > = {};
      ordList.forEach((o) => {
        drafts[o.orderCode] = {
          status: o.status,
          deliveryCredentials: o.deliveryCredentials || '',
          adminNote: o.adminNote || '',
        };
      });
      setOrderDrafts(drafts);

      setProducts(prodSnap.docs.map((d) => d.data() as Product));
      setCoupons(cpnSnap.docs.map((d) => d.data() as CouponRecord));
      setTickets(
        tktSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SupportTicketRecord, 'id'>) }))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'admin-collections');
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <main className="py-20 bg-[#FAFAFA] min-h-[70vh]">
        <div className="max-w-lg mx-auto px-4 text-center">
          <div className="bg-white border border-slate-200 rounded-2xl p-10">
            <h1 className="font-display text-2xl font-bold text-slate-950">
              Admin Access Required
            </h1>
            <p className="text-sm text-slate-600 mt-2">
              Sign in with the authorized store administrator account to manage orders, catalog items, coupons, and tickets.
            </p>
          </div>
        </div>
      </main>
    );
  }

  const handleSaveOrder = async (order: OrderRecord) => {
    const draft = orderDrafts[order.orderCode];
    if (!draft) return;
    setBusyMsg(null);
    try {
      const batch = writeBatch(db);
      const orderUpdate: Record<string, unknown> = {
        status: draft.status,
        deliveryCredentials: draft.deliveryCredentials.slice(0, 2000),
        adminNote: draft.adminNote.slice(0, 400),
        updatedAt: serverTimestamp(),
      };
      batch.update(doc(db, 'orders', order.orderCode), orderUpdate);
      batch.update(doc(db, 'orderStatuses', order.orderCode), {
        status: draft.status,
        deliveryEta: draft.status === 'delivered' ? 'Delivered' : '5–15 min',
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      setBusyMsg(`Updated order ${order.orderCode} to "${draft.status}".`);
      await loadAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.orderCode}`);
    }
  };

  const handleSeedCatalog = async () => {
    setBusyMsg('Syncing default catalog to Firestore...');
    try {
      const batch = writeBatch(db);
      DEFAULT_PRODUCTS.slice(0, 12).forEach((p) => {
        const ref = doc(db, 'products', p.id);
        batch.set(ref, {
          id: p.id,
          name: p.name.slice(0, 100),
          category: p.category,
          shortDescription: p.shortDescription.slice(0, 240),
          description: p.description.slice(0, 1600),
          deliveryType: p.deliveryType,
          deliveryEta: p.deliveryEta.slice(0, 60),
          warranty: p.warranty.slice(0, 120),
          basePriceBdt: Math.round(p.basePriceBdt),
          featured: p.featured,
          inStock: p.inStock,
          ...(p.highlightTag ? { highlightTag: p.highlightTag.slice(0, 40) } : {}),
          imageKey: p.imageKey,
          accentHex: p.accentHex,
          monogram: p.monogram.slice(0, 4),
          features: p.features.slice(0, 10),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
      setBusyMsg('Default catalog synced to Firestore.');
      await loadAll();
      await onCatalogChanged();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'products');
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = pName.trim().slice(0, 100);
    const id = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60);
    const price = Math.min(500000, Math.max(1, Math.round(Number(pPrice) || 100)));
    if (!id || !pShort.trim()) return;

    const imageKey = pImageKey || 'hero';

    try {
      await setDoc(doc(db, 'products', id), {
        id,
        name,
        category: pCategory,
        shortDescription: pShort.trim().slice(0, 240),
        description: pShort.trim().slice(0, 1600),
        deliveryType: pDelivery,
        deliveryEta: pEta.trim().slice(0, 60) || '5–15 min',
        warranty: 'Authorized plan replacement warranty',
        basePriceBdt: price,
        featured: true,
        inStock: true,
        imageKey,
        accentHex: '#6D28D9',
        monogram: name.slice(0, 2).toUpperCase(),
        features: [
          'Authorized individual plan or license key delivery',
          'Full-term replacement warranty included',
          'Local payment support via bKash, Nagad & Card',
        ],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setPName('');
      setPShort('');
      setBusyMsg(`Created product "${name}".`);
      await loadAll();
      await onCatalogChanged();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `products/${id}`);
    }
  };

  const startEditProduct = (p: Product) => {
    setEditingId(p.id);
    setEditDraft({
      name: p.name,
      category: p.category,
      deliveryType: p.deliveryType === 'Shared Profile' ? 'Email Invite' : p.deliveryType,
      basePriceBdt: String(p.basePriceBdt),
      deliveryEta: p.deliveryEta,
      warranty: p.warranty,
      shortDescription: p.shortDescription,
      description: p.description,
      imageKey: p.imageKey || 'hero',
      featured: p.featured,
      inStock: p.inStock,
    });
    setBusyMsg(null);
  };

  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId || !editDraft) return;
    const name = editDraft.name.trim().slice(0, 100);
    const shortDescription = editDraft.shortDescription.trim().slice(0, 240);
    const description = (editDraft.description.trim() || shortDescription).slice(0, 1600);
    const deliveryEta = (editDraft.deliveryEta.trim() || '10–20 min').slice(0, 60);
    const warranty = (editDraft.warranty.trim() || 'Authorized plan replacement warranty').slice(0, 120);
    const basePriceBdt = Math.min(500000, Math.max(1, Math.round(Number(editDraft.basePriceBdt) || 100)));
    if (!name || !shortDescription) return;

    try {
      await updateDoc(doc(db, 'products', editingId), {
        name,
        category: editDraft.category,
        deliveryType: editDraft.deliveryType,
        deliveryEta,
        warranty,
        shortDescription,
        description,
        basePriceBdt,
        imageKey: editDraft.imageKey.slice(0, 60),
        featured: editDraft.featured,
        inStock: editDraft.inStock,
        updatedAt: serverTimestamp(),
      });
      setBusyMsg(`Updated product "${name}".`);
      setEditingId(null);
      setEditDraft(null);
      await loadAll();
      await onCatalogChanged();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `products/${editingId}`);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'products', id));
      if (editingId === id) {
        setEditingId(null);
        setEditDraft(null);
      }
      setBusyMsg(`Deleted product ${id}.`);
      await loadAll();
      await onCatalogChanged();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${id}`);
    }
  };

  const handleSeedCoupons = async () => {
    try {
      const batch = writeBatch(db);
      Object.entries(FALLBACK_COUPONS).forEach(([code, info]) => {
        batch.set(doc(db, 'coupons', code), {
          code,
          discountPercent: info.discountPercent,
          minOrderBdt: info.minOrderBdt,
          active: true,
          description: info.description,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
      setBusyMsg('Default promo codes (SECURE10, WELCOME15, BUNDLE20) saved.');
      await loadAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'coupons');
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = cCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 32);
    if (code.length < 3) return;
    try {
      await setDoc(doc(db, 'coupons', code), {
        code,
        discountPercent: Math.min(80, Math.max(1, Math.round(Number(cPercent) || 10))),
        minOrderBdt: Math.max(0, Math.round(Number(cMin) || 0)),
        active: true,
        description: cDesc.trim().slice(0, 120) || 'Store promo code',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setCCode('');
      setCDesc('');
      setBusyMsg(`Created coupon ${code}.`);
      await loadAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `coupons/${code}`);
    }
  };

  const handleUpdateTicket = async (id: string, status: 'open' | 'replied' | 'resolved') => {
    try {
      await updateDoc(doc(db, 'supportTickets', id), {
        status,
        updatedAt: serverTimestamp(),
      });
      await loadAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `supportTickets/${id}`);
    }
  };

  const filteredOrders = orders.filter((o) =>
    statusFilter === 'all' ? true : o.status === statusFilter
  );
  const revenueBdt = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((s, o) => s + o.totalBdt, 0);
  const pendingCount = orders.filter((o) => o.status === 'pending' || o.status === 'verifying').length;

  return (
    <main className="py-12 lg:py-16 bg-[#FAFAFA] min-h-[75vh]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-slate-950 tracking-tight">
              Admin Console
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Verify payments, deliver license keys, manage products, and respond to tickets.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {busyMsg && (
              <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-lg">
                {busyMsg}
              </p>
            )}
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-rose-700 hover:text-white bg-rose-50 hover:bg-rose-600 border border-rose-200 hover:border-rose-600 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Log Out
            </button>
          </div>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">Gross Revenue</p>
            <p className="font-mono text-2xl font-semibold text-slate-950 tabular-nums mt-1">
              {formatPrice(revenueBdt, currency)}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">Needs Verification</p>
            <p className="font-mono text-2xl font-semibold text-amber-700 tabular-nums mt-1">
              {pendingCount}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">Total Orders</p>
            <p className="font-mono text-2xl font-semibold text-slate-950 tabular-nums mt-1">
              {orders.length}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">Firestore Products</p>
            <p className="font-mono text-2xl font-semibold text-slate-950 tabular-nums mt-1">
              {products.length}
            </p>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl mb-6 overflow-x-auto max-w-full">
          {[
            { id: 'orders' as const, label: `Orders (${orders.length})` },
            { id: 'products' as const, label: `Products (${products.length})` },
            { id: 'coupons' as const, label: `Coupons (${coupons.length})` },
            { id: 'tickets' as const, label: `Tickets (${tickets.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === t.id
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'orders' && (
          <div className="space-y-5">
            <div className="flex items-center gap-2 overflow-x-auto">
              {(['all', 'pending', 'verifying', 'provisioning', 'delivered', 'cancelled'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg capitalize cursor-pointer whitespace-nowrap ${
                      statusFilter === st
                        ? 'bg-[#0F172A] text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>

            {filteredOrders.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
                No orders in this status.
              </div>
            ) : (
              filteredOrders.map((order) => {
                const draft = orderDrafts[order.orderCode] || {
                  status: order.status,
                  deliveryCredentials: '',
                  adminNote: '',
                };
                return (
                  <div
                    key={order.orderCode}
                    className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
                      <div>
                        <p className="font-mono text-sm font-bold text-slate-950">
                          {order.orderCode}
                        </p>
                        <p className="text-sm font-medium text-slate-800 mt-0.5">
                          {order.summaryTitle}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {order.customerName} · {order.customerEmail} · {order.customerPhone}
                        </p>
                      </div>
                      <div className="text-right text-xs">
                        <p className="font-mono text-base font-semibold text-slate-950 tabular-nums">
                          {formatPrice(order.totalBdt, currency)}
                        </p>
                        <p className="text-slate-600 mt-0.5">
                          {order.paymentMethod} · Sender: {order.senderNumber}
                        </p>
                        <p className="font-mono text-slate-900 mt-0.5">
                          TrxID: {order.transactionId}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                      <div className="lg:col-span-3">
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Status
                        </label>
                        <select
                          value={draft.status}
                          onChange={(e) =>
                            setOrderDrafts((prev) => ({
                              ...prev,
                              [order.orderCode]: {
                                ...draft,
                                status: e.target.value as OrderStatus,
                              },
                            }))
                          }
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                        >
                          <option value="pending">pending</option>
                          <option value="verifying">verifying</option>
                          <option value="provisioning">provisioning</option>
                          <option value="delivered">delivered</option>
                          <option value="cancelled">cancelled</option>
                        </select>
                      </div>
                      <div className="lg:col-span-5">
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Delivery Credentials / License Key
                        </label>
                        <textarea
                          rows={2}
                          value={draft.deliveryCredentials}
                          onChange={(e) =>
                            setOrderDrafts((prev) => ({
                              ...prev,
                              [order.orderCode]: {
                                ...draft,
                                deliveryCredentials: e.target.value,
                              },
                            }))
                          }
                          placeholder="Paste login email, password, PIN, or activation key..."
                          className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg"
                        />
                      </div>
                      <div className="lg:col-span-4">
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Customer Note
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={draft.adminNote}
                            onChange={(e) =>
                              setOrderDrafts((prev) => ({
                                ...prev,
                                [order.orderCode]: {
                                  ...draft,
                                  adminNote: e.target.value,
                                },
                              }))
                            }
                            placeholder="Optional note"
                            className="flex-1 min-w-0 px-3 py-2 text-xs border border-slate-200 rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveOrder(order)}
                            className="px-4 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {tab === 'products' && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-950">
                  Sync Starter Catalog
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Persist all 12 authorized digital subscriptions into Firestore so you can edit, toggle availability, or remove any plan. Only list plans your store is authorized to distribute.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSeedCatalog}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-[#0F172A] hover:bg-[#1D4ED8] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Database className="w-3.5 h-3.5" />
                Sync Default Catalog
              </button>
            </div>

            <form
              onSubmit={handleAddProduct}
              className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
            >
              <div className="lg:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Product Name
                </label>
                <input
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  placeholder="e.g. Notion Plus"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Category
                </label>
                <select
                  value={pCategory}
                  onChange={(e) => setPCategory(e.target.value as ProductCategory)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                >
                  {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Delivery
                </label>
                <select
                  value={pDelivery}
                  onChange={(e) => setPDelivery(e.target.value as DeliveryType)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                >
                  {DELIVERY_TYPES.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Base Price (BDT)
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={pPrice}
                  onChange={(e) => setPPrice(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  ETA
                </label>
                <input
                  value={pEta}
                  onChange={(e) => setPEta(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Short Description
                </label>
                <input
                  required
                  value={pShort}
                  onChange={(e) => setPShort(e.target.value)}
                  placeholder="Concise one-line overview shown on product cards"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Product Photo
                </label>
                <div className="flex items-center gap-2">
                  <img
                    src={getImageForKey(pImageKey)}
                    alt="Selected product preview"
                    className="w-12 h-9 rounded-md object-cover bg-[#0B1020] shrink-0 border border-slate-200"
                  />
                  <select
                    value={pImageKey}
                    onChange={(e) => setPImageKey(e.target.value)}
                    className="flex-1 min-w-0 px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                  >
                    {PRODUCT_IMAGE_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Plan
              </button>
            </form>

            {editingId && editDraft && (
              <form
                onSubmit={handleUpdateProduct}
                className="bg-white border-2 border-[#6D28D9]/30 rounded-xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-950">
                      Edit Product: {editDraft.name}
                    </h3>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">ID: {editingId}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setEditDraft(null);
                    }}
                    className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer"
                    aria-label="Cancel editing"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                  <div className="lg:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Product Name
                    </label>
                    <input
                      required
                      maxLength={100}
                      value={editDraft.name}
                      onChange={(e) => setEditDraft({ ...editDraft, name: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Category
                    </label>
                    <select
                      value={editDraft.category}
                      onChange={(e) =>
                        setEditDraft({
                          ...editDraft,
                          category: e.target.value as ProductCategory,
                        })
                      }
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                    >
                      {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Authorized Delivery
                    </label>
                    <select
                      value={editDraft.deliveryType}
                      onChange={(e) =>
                        setEditDraft({
                          ...editDraft,
                          deliveryType: e.target.value as DeliveryType,
                        })
                      }
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                    >
                      {DELIVERY_TYPES.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Base Price (BDT)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={500000}
                      required
                      value={editDraft.basePriceBdt}
                      onChange={(e) =>
                        setEditDraft({ ...editDraft, basePriceBdt: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      ETA
                    </label>
                    <input
                      maxLength={60}
                      value={editDraft.deliveryEta}
                      onChange={(e) =>
                        setEditDraft({ ...editDraft, deliveryEta: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>

                  <div className="sm:col-span-2 lg:col-span-4">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Short Description
                    </label>
                    <input
                      required
                      maxLength={240}
                      value={editDraft.shortDescription}
                      onChange={(e) =>
                        setEditDraft({ ...editDraft, shortDescription: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Warranty Term
                    </label>
                    <input
                      maxLength={120}
                      value={editDraft.warranty}
                      onChange={(e) => setEditDraft({ ...editDraft, warranty: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>

                  <div className="sm:col-span-2 lg:col-span-4">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Full Description
                    </label>
                    <textarea
                      rows={2}
                      maxLength={1600}
                      value={editDraft.description}
                      onChange={(e) =>
                        setEditDraft({ ...editDraft, description: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Product Photo
                    </label>
                    <div className="flex items-center gap-2.5">
                      <img
                        src={getImageForKey(editDraft.imageKey)}
                        alt={editDraft.name}
                        className="w-16 h-12 rounded-lg object-cover bg-[#0B1020] shrink-0 border border-slate-200"
                      />
                      <select
                        value={editDraft.imageKey}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, imageKey: e.target.value })
                        }
                        className="flex-1 min-w-0 px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                      >
                        {PRODUCT_IMAGE_OPTIONS.map((opt) => (
                          <option key={opt.key} value={opt.key}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <div className="flex items-center gap-5 text-xs font-medium text-slate-700">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editDraft.inStock}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, inStock: e.target.checked })
                        }
                        className="rounded border-slate-300"
                      />
                      In Stock
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editDraft.featured}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, featured: e.target.checked })
                        }
                        className="rounded border-slate-300"
                      />
                      Featured on Homepage
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setEditDraft(null);
                      }}
                      className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-medium text-white bg-[#6D28D9] hover:bg-[#5B21B6] rounded-lg cursor-pointer"
                    >
                      Save Changes
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                    <tr>
                      <th className="px-5 py-3 font-medium">Product</th>
                      <th className="px-5 py-3 font-medium">Category</th>
                      <th className="px-5 py-3 font-medium">Delivery</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 font-medium text-right">Base Price</th>
                      <th className="px-5 py-3 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {products.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-5 py-8 text-center text-slate-500 text-xs">
                          No products stored in Firestore yet. Click &ldquo;Sync Default Catalog&rdquo; above to load all 12 authorized plans.
                        </td>
                      </tr>
                    ) : (
                      products.map((p) => (
                        <tr
                          key={p.id}
                          className={editingId === p.id ? 'bg-[#6D28D9]/5' : undefined}
                        >
                          <td className="px-5 py-3.5 font-medium text-slate-900">
                            <div className="flex items-center gap-3">
                              <img
                                src={getImageForKey(p.imageKey)}
                                alt={p.name}
                                className="w-12 h-9 rounded-md object-cover bg-[#0B1020] shrink-0 border border-slate-200/80"
                              />
                              <div>
                                <span>{p.name}</span>
                                {p.featured && (
                                  <span className="ml-2 text-[11px] font-medium text-[#6D28D9]">
                                    Featured
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-slate-600">{p.category}</td>
                          <td className="px-5 py-3.5 text-slate-600">{p.deliveryType}</td>
                          <td className="px-5 py-3.5 text-xs">
                            <span
                              className={
                                p.inStock ? 'text-emerald-700 font-medium' : 'text-slate-400'
                              }
                            >
                              {p.inStock ? 'In Stock' : 'Out of Stock'}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right font-mono tabular-nums text-slate-900">
                            {formatPrice(p.basePriceBdt, currency)}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => startEditProduct(p)}
                                className="text-slate-500 hover:text-[#6D28D9] p-1 cursor-pointer"
                                aria-label={`Edit ${p.name}`}
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(p.id)}
                                className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                                aria-label={`Delete ${p.name}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {tab === 'coupons' && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-950">Promo Codes</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Manage live checkout coupon codes stored in Firestore.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSeedCoupons}
                className="px-4 py-2 text-xs font-medium text-white bg-[#0F172A] hover:bg-[#1D4ED8] rounded-lg cursor-pointer"
              >
                Seed Starter Coupons
              </button>
            </div>

            <form
              onSubmit={handleCreateCoupon}
              className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Code</label>
                <input
                  required
                  value={cCode}
                  onChange={(e) => setCCode(e.target.value.toUpperCase())}
                  placeholder="SAVE20"
                  className="w-full px-3 py-2 text-sm font-mono uppercase border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Discount %
                </label>
                <input
                  type="number"
                  min={1}
                  max={80}
                  required
                  value={cPercent}
                  onChange={(e) => setCPercent(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Min Order (BDT)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={cMin}
                  onChange={(e) => setCMin(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Description
                </label>
                <input
                  value={cDesc}
                  onChange={(e) => setCDesc(e.target.value)}
                  placeholder="Campaign note"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
              >
                Save Coupon
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {coupons.map((cpn) => (
                <div
                  key={cpn.code}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-mono text-sm font-bold text-slate-950">{cpn.code}</p>
                    <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
                      {cpn.discountPercent}% off · Min {formatPrice(cpn.minOrderBdt, currency)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteDoc(doc(db, 'coupons', cpn.code));
                      loadAll();
                    }}
                    className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                    aria-label={`Delete ${cpn.code}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'tickets' && (
          <div className="space-y-4">
            {tickets.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
                No support tickets submitted yet.
              </div>
            ) : (
              tickets.map((t) => (
                <div
                  key={t.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-slate-950">{t.subject}</p>
                    <p className="text-xs text-slate-500">
                      {t.name} · {t.email}
                      {t.orderCode ? ` · Order ${t.orderCode}` : ''}
                    </p>
                    <p className="text-sm text-slate-700 pt-2 leading-relaxed">{t.message}</p>
                  </div>
                  <select
                    value={t.status}
                    onChange={(e) =>
                      handleUpdateTicket(
                        t.id,
                        e.target.value as 'open' | 'replied' | 'resolved'
                      )
                    }
                    className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg shrink-0"
                  >
                    <option value="open">open</option>
                    <option value="replied">replied</option>
                    <option value="resolved">resolved</option>
                  </select>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </main>
  );
};
