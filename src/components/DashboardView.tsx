import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { Copy, LogOut, Shield, Trash2 } from 'lucide-react';
import { formatPrice } from '../data/catalog';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { AppView, Currency, OrderRecord, Product, UserProfile } from '../types';

interface DashboardViewProps {
  user: User | null;
  userProfile: UserProfile | null;
  isAdmin: boolean;
  currency: Currency;
  products: Product[];
  wishlistIds: Set<string>;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onProfileUpdated: (profile: UserProfile) => void;
  onToggleWishlist: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  onNavigate: (view: AppView, orderCode?: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  userProfile,
  isAdmin,
  currency,
  products,
  wishlistIds,
  onSignIn,
  onSignOut,
  onProfileUpdated,
  onToggleWishlist,
  onSelectProduct,
  onNavigate,
}) => {
  const [tab, setTab] = useState<'orders' | 'wishlist' | 'profile'>('orders');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState(userProfile?.displayName || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [defaultDeliveryEmail, setDefaultDeliveryEmail] = useState(
    userProfile?.defaultDeliveryEmail || ''
  );
  const [preferredCurrency, setPreferredCurrency] = useState<Currency>(
    userProfile?.preferredCurrency || currency
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState<string | null>(null);

  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName || '');
      setPhone(userProfile.phone || '');
      setDefaultDeliveryEmail(userProfile.defaultDeliveryEmail || '');
      setPreferredCurrency(userProfile.preferredCurrency || currency);
    }
  }, [userProfile, currency]);

  const loadOrders = async () => {
    if (!user) return;
    setLoadingOrders(true);
    try {
      const q = query(
        collection(db, 'orders'),
        where('userId', '==', user.uid),
        limit(30)
      );
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => d.data() as OrderRecord);
      list.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setOrders(list);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'orders');
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (user) loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid]);

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    setProfileNotice(null);
    try {
      const updates = {
        displayName: displayName.trim().slice(0, 80) || 'Customer',
        phone: phone.trim().slice(0, 30),
        defaultDeliveryEmail: defaultDeliveryEmail.trim().slice(0, 120),
        preferredCurrency,
        updatedAt: serverTimestamp(),
      };
      await updateDoc(doc(db, 'users', user.uid), updates);
      onProfileUpdated({
        uid: user.uid,
        email: user.email || '',
        displayName: updates.displayName,
        phone: updates.phone,
        defaultDeliveryEmail: updates.defaultDeliveryEmail,
        preferredCurrency: updates.preferredCurrency,
      });
      setProfileNotice('Profile preferences saved.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    } finally {
      setSavingProfile(false);
    }
  };

  if (!user) {
    return (
      <main className="py-20 bg-[#FAFAFA] min-h-[75vh]">
        <div className="max-w-lg mx-auto px-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
            <h1 className="font-display text-3xl font-bold text-slate-950 tracking-tight">
              Your securebuy.bold Account
            </h1>
            <p className="text-sm text-slate-600 mt-2 mb-7 leading-relaxed">
              Sign in with Google to view your active subscriptions, copy delivered license keys, track orders, and manage saved plans.
            </p>
            <button
              type="button"
              onClick={onSignIn}
              className="w-full py-3 px-5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
            >
              Continue with Google
            </button>
          </div>
        </div>
      </main>
    );
  }

  const deliveredCount = orders.filter((o) => o.status === 'delivered').length;
  const totalSpentBdt = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.totalBdt, 0);
  const wishlistProducts = products.filter((p) => wishlistIds.has(p.id));

  return (
    <main className="py-12 lg:py-16 bg-[#FAFAFA] min-h-[75vh]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-slate-950 tracking-tight">
              Welcome, {userProfile?.displayName || user.displayName || 'Customer'}
            </h1>
            <p className="text-sm text-slate-600 mt-1">{user.email}</p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            {isAdmin && (
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0F172A] hover:bg-[#1D4ED8] rounded-lg cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5" />
                Admin Console
              </button>
            )}
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>
        </div>

        {/* Overview KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">Total Orders</p>
            <p className="font-mono text-2xl font-semibold text-slate-950 tabular-nums mt-1">
              {orders.length}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">Delivered Subscriptions</p>
            <p className="font-mono text-2xl font-semibold text-slate-950 tabular-nums mt-1">
              {deliveredCount}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">Total Spend</p>
            <p className="font-mono text-2xl font-semibold text-slate-950 tabular-nums mt-1">
              {formatPrice(totalSpentBdt, currency)}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl mb-6">
          {[
            { id: 'orders' as const, label: 'Orders & Keys' },
            { id: 'wishlist' as const, label: `Saved (${wishlistProducts.length})` },
            { id: 'profile' as const, label: 'Profile' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                tab === item.id
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'orders' && (
          <div className="space-y-4">
            {loadingOrders ? (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-sm text-slate-500 text-center">
                Loading your orders...
              </div>
            ) : orders.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
                <p className="text-base font-semibold text-slate-950">No orders yet</p>
                <p className="text-sm text-slate-500 mt-1 mb-6">
                  When you complete a checkout, your receipts and license credentials will appear here.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
                >
                  Explore Subscriptions
                </button>
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.orderCode}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-medium text-slate-900">
                          {order.orderCode}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{order.paymentMethod}</span>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize font-medium text-slate-800">
                          {order.status}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-slate-950 mt-1">
                        {order.summaryTitle}
                      </h3>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-base font-semibold text-slate-950 tabular-nums">
                        {formatPrice(order.totalBdt, currency)}
                      </p>
                      <button
                        type="button"
                        onClick={() => onNavigate('track', order.orderCode)}
                        className="text-xs font-medium text-[#1D4ED8] hover:underline mt-0.5 cursor-pointer"
                      >
                        Track status
                      </button>
                    </div>
                  </div>

                  {order.deliveryCredentials && (
                    <div className="bg-[#0F1218] text-slate-100 rounded-lg p-4">
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <span className="text-xs font-medium text-blue-300">
                          Delivered Credentials &amp; Instructions
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(order.deliveryCredentials || '', order.orderCode)
                          }
                          className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          {copiedId === order.orderCode ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                      <pre className="text-xs font-mono whitespace-pre-wrap break-words text-slate-200 leading-relaxed">
                        {order.deliveryCredentials}
                      </pre>
                    </div>
                  )}

                  {order.adminNote && (
                    <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5">
                      Store note: {order.adminNote}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'wishlist' && (
          <div>
            {wishlistProducts.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
                <p className="text-sm font-medium text-slate-900">Your wishlist is empty</p>
                <p className="text-xs text-slate-500 mt-1">
                  Tap the heart icon on any subscription to save it for later.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {wishlistProducts.map((product) => (
                  <div
                    key={product.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between gap-4"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="text-left min-w-0 cursor-pointer"
                    >
                      <p className="text-sm font-semibold text-slate-950 truncate hover:text-[#1D4ED8]">
                        {product.name}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                        {formatPrice(product.basePriceBdt, currency)} / mo
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(product)}
                      className="text-slate-400 hover:text-red-600 p-1.5 cursor-pointer shrink-0"
                      aria-label={`Remove ${product.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="max-w-xl bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5"
          >
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Phone / WhatsApp
              </label>
              <input
                type="tel"
                maxLength={30}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Default Delivery Email
              </label>
              <input
                type="email"
                maxLength={120}
                value={defaultDeliveryEmail}
                onChange={(e) => setDefaultDeliveryEmail(e.target.value)}
                placeholder={user.email || ''}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Preferred Currency
              </label>
              <select
                value={preferredCurrency}
                onChange={(e) => setPreferredCurrency(e.target.value as Currency)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              >
                <option value="BDT">BDT (৳)</option>
                <option value="USD">USD ($)</option>
              </select>
            </div>
            {profileNotice && (
              <p className="text-xs text-emerald-700 font-medium">{profileNotice}</p>
            )}
            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#0F172A] hover:bg-[#1D4ED8] rounded-lg cursor-pointer disabled:opacity-50"
            >
              {savingProfile ? 'Saving...' : 'Save Preferences'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
};
