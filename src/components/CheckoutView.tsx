import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { ArrowLeft, CheckCircle2, Copy, Lock, Printer } from 'lucide-react';
import { formatPrice, generateOrderCode } from '../data/catalog';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { AppView, CartItem, Currency, PaymentMethod, UserProfile } from '../types';

interface CheckoutViewProps {
  items: CartItem[];
  currency: Currency;
  appliedCoupon: { code: string; discountPercent: number } | null;
  user: User | null;
  userProfile: UserProfile | null;
  onSignIn: () => Promise<void>;
  onOrderSuccess: (orderCode: string) => void;
  onNavigate: (view: AppView, orderCode?: string) => void;
}

const PAYMENT_CHANNELS: {
  id: PaymentMethod;
  label: string;
  account: string;
  instruction: string;
}[] = [
  {
    id: 'bKash',
    label: 'bKash',
    account: '01700-000000 (Personal / Send Money)',
    instruction: 'Send the exact total via bKash Send Money, then enter your sender number and TrxID below.',
  },
  {
    id: 'Nagad',
    label: 'Nagad',
    account: '01800-000000 (Personal / Send Money)',
    instruction: 'Send the exact total via Nagad Send Money, then paste the confirmation Transaction ID.',
  },
  {
    id: 'Rocket',
    label: 'Rocket',
    account: '01900-000000-4 (Personal)',
    instruction: 'Transfer via Rocket app or USSD and provide your sending account number and TrxID.',
  },
  {
    id: 'Upay',
    label: 'Upay',
    account: '01600-000000 (Personal)',
    instruction: 'Send Money via Upay and enter the sender number and transaction reference below.',
  },
  {
    id: 'Card / Bank',
    label: 'Card / Bank',
    account: 'City Bank · A/C 1403928174001 · securebuy.bold',
    instruction: 'Complete instant NPSB/BEFTN transfer or card settlement and paste your reference ID.',
  },
];

export const CheckoutView: React.FC<CheckoutViewProps> = ({
  items,
  currency,
  appliedCoupon,
  user,
  userProfile,
  onSignIn,
  onOrderSuccess,
  onNavigate,
}) => {
  const [customerName, setCustomerName] = useState(
    userProfile?.displayName || user?.displayName || ''
  );
  const [customerEmail, setCustomerEmail] = useState(
    userProfile?.defaultDeliveryEmail || user?.email || ''
  );
  const [customerPhone, setCustomerPhone] = useState(userProfile?.phone || '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bKash');
  const [senderNumber, setSenderNumber] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [accountEmailNote, setAccountEmailNote] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderCode: string;
    totalBdt: number;
    paymentMethod: PaymentMethod;
    transactionId: string;
    customerEmail: string;
    summaryTitle: string;
  } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const subtotalBdt = items.reduce((sum, item) => sum + item.unitPriceBdt * item.quantity, 0);
  const discountBdt = appliedCoupon
    ? Math.min(subtotalBdt - 1, Math.round((subtotalBdt * appliedCoupon.discountPercent) / 100))
    : 0;
  const totalBdt = Math.max(0, subtotalBdt - discountBdt);
  const activeChannel =
    PAYMENT_CHANNELS.find((c) => c.id === paymentMethod) || PAYMENT_CHANNELS[0];

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  if (confirmedOrder) {
    return (
      <main className="py-16 bg-[#FAFAFA] min-h-[75vh]">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-5">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h1 className="font-display text-3xl font-bold text-slate-950 tracking-tight">
              Order Received
            </h1>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Your payment details have been queued for verification. Credentials will appear inside your Dashboard as soon as your order is fulfilled (typically 5–15 minutes).
            </p>

            <div className="mt-8 p-5 bg-[#FAFAFA] border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500">Order Code</p>
                <p className="font-mono text-xl font-bold text-slate-950 tracking-wide mt-0.5 tabular-nums">
                  {confirmedOrder.orderCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(confirmedOrder.orderCode)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-900 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                {copiedCode ? 'Copied' : 'Copy Code'}
              </button>
            </div>

            <dl className="mt-6 divide-y divide-slate-100 text-sm">
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-slate-500">Plan Summary</dt>
                <dd className="font-medium text-slate-900 text-right">{confirmedOrder.summaryTitle}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-slate-500">Delivery Email</dt>
                <dd className="font-medium text-slate-900 text-right">{confirmedOrder.customerEmail}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-slate-500">Payment Method</dt>
                <dd className="font-medium text-slate-900 text-right">{confirmedOrder.paymentMethod}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-slate-500">Transaction ID</dt>
                <dd className="font-mono text-slate-900 text-right">{confirmedOrder.transactionId}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-slate-500">Total Paid</dt>
                <dd className="font-mono font-semibold text-slate-950 text-right tabular-nums">
                  {formatPrice(confirmedOrder.totalBdt, currency)}
                </dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('track', confirmedOrder.orderCode)}
                className="px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
              >
                Track Order Live
              </button>
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="px-5 py-2.5 text-sm font-medium text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
              >
                Go to Dashboard
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-950 cursor-pointer print:hidden"
              >
                <Printer className="w-4 h-4" />
                Print Receipt
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="py-20 bg-[#FAFAFA] min-h-[70vh]">
        <div className="max-w-lg mx-auto px-4 text-center">
          <h1 className="font-display text-2xl font-bold text-slate-950">
            No items in your bag
          </h1>
          <p className="text-sm text-slate-600 mt-2 mb-6">
            Add a subscription plan or combo pack before heading to checkout.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="px-5 py-2.5 text-sm font-medium text-white bg-[#0F172A] rounded-lg hover:bg-[#1D4ED8] transition-colors cursor-pointer"
          >
            Browse Catalog
          </button>
        </div>
      </main>
    );
  }

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setErrorMsg(null);

    const name = customerName.trim().slice(0, 100);
    const email = customerEmail.trim().slice(0, 120);
    const phone = customerPhone.trim().slice(0, 30);
    const sender = senderNumber.trim().slice(0, 40);
    const trx = transactionId.trim().toUpperCase().slice(0, 64);

    if (!name || !email.includes('@') || phone.length < 6) {
      setErrorMsg('Please enter your full name, valid delivery email, and phone number.');
      return;
    }
    if (sender.length < 4 || trx.length < 4) {
      setErrorMsg('Please provide the payment sender number and Transaction ID (TrxID).');
      return;
    }

    const orderCode = generateOrderCode();
    const itemCount = items.reduce((s, i) => s + i.quantity, 0);
    const boundedItems = items.slice(0, 10).map((item) => ({
      productId: item.productId,
      name: item.name.slice(0, 100),
      variantLabel: item.variantLabel.slice(0, 100),
      durationMonths: item.durationMonths,
      quantity: item.quantity,
      unitPriceBdt: Math.round(item.unitPriceBdt),
    }));
    const summaryTitle = (
      boundedItems.length === 1
        ? `${boundedItems[0].name} (${boundedItems[0].variantLabel})`
        : `${boundedItems[0].name} + ${boundedItems.length - 1} more`
    ).slice(0, 160);

    const orderPayload: Record<string, unknown> = {
      orderCode,
      userId: user.uid,
      customerName: name,
      customerEmail: email,
      customerPhone: phone,
      paymentMethod,
      senderNumber: sender,
      transactionId: trx,
      currency,
      subtotalBdt: Math.round(subtotalBdt),
      discountBdt: Math.round(discountBdt),
      totalBdt: Math.round(subtotalBdt) - Math.round(discountBdt),
      status: 'pending',
      itemCount,
      summaryTitle,
      items: boundedItems,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (appliedCoupon?.code) {
      orderPayload.couponCode = appliedCoupon.code.slice(0, 32);
    }
    if (accountEmailNote.trim()) {
      orderPayload.accountEmailNote = accountEmailNote.trim().slice(0, 200);
    }
    if (orderNotes.trim()) {
      orderPayload.orderNotes = orderNotes.trim().slice(0, 400);
    }

    const statusPayload = {
      orderCode,
      status: 'pending',
      itemCount,
      summaryTitle,
      deliveryEta: (items[0]?.deliveryEta || '5–15 min').slice(0, 60),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    setSubmitting(true);
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'orders', orderCode), orderPayload);
      batch.set(doc(db, 'orderStatuses', orderCode), statusPayload);
      await batch.commit();

      setConfirmedOrder({
        orderCode,
        totalBdt: Math.round(subtotalBdt) - Math.round(discountBdt),
        paymentMethod,
        transactionId: trx,
        customerEmail: email,
        summaryTitle,
      });
      onOrderSuccess(orderCode);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `orders/${orderCode}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="py-10 lg:py-14 bg-[#FAFAFA] min-h-[75vh]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('catalog')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-950 mb-8 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Continue shopping
        </button>

        <h1 className="font-display text-3xl font-bold text-slate-950 tracking-tight mb-8">
          Secure Checkout
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-6">
            {!user && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-950">
                    Sign in to link your order &amp; license vault
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    Your delivered credentials are protected privately inside your account dashboard.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onSignIn}
                  className="px-4 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sign in with Google
                </button>
              </div>
            )}

            <form
              onSubmit={handleSubmitOrder}
              className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
            >
              <div>
                <h2 className="text-base font-semibold text-slate-950 mb-4">
                  1. Delivery Details
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      required
                      maxLength={100}
                      placeholder="Your full name"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Phone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      required
                      maxLength={30}
                      placeholder="01XXXXXXXXX"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Delivery Email
                    </label>
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      required
                      maxLength={120}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Account Email for Invite Plans (optional)
                    </label>
                    <input
                      type="text"
                      value={accountEmailNote}
                      onChange={(e) => setAccountEmailNote(e.target.value)}
                      maxLength={200}
                      placeholder="If buying Canva Pro, Microsoft 365, or Google One invite, specify the target email"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-200">
                <h2 className="text-base font-semibold text-slate-950 mb-4">
                  2. Local Payment Method
                </h2>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-5">
                  {PAYMENT_CHANNELS.map((ch) => {
                    const active = paymentMethod === ch.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setPaymentMethod(ch.id)}
                        className={`px-3 py-2.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#0F172A] text-white border-[#0F172A]'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        {ch.label}
                      </button>
                    );
                  })}
                </div>

                <div className="bg-[#FAFAFA] border border-slate-200 rounded-xl p-4 mb-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-slate-500">
                      Send <span className="font-mono font-semibold text-slate-950 tabular-nums">{formatPrice(totalBdt, currency)}</span> ({formatPrice(totalBdt, 'BDT')}) to:
                    </p>
                    <button
                      type="button"
                      onClick={() => handleCopy(activeChannel.account.split(' ')[0])}
                      className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      Copy number
                    </button>
                  </div>
                  <p className="font-mono text-sm font-semibold text-slate-950 mt-1.5">
                    {activeChannel.account}
                  </p>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    {activeChannel.instruction}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Sender Number / Account
                    </label>
                    <input
                      type="text"
                      value={senderNumber}
                      onChange={(e) => setSenderNumber(e.target.value)}
                      required
                      maxLength={40}
                      placeholder="e.g. 017XXXXXXXX"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Transaction ID (TrxID)
                    </label>
                    <input
                      type="text"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      required
                      maxLength={64}
                      placeholder="e.g. BJK84A29QF"
                      className="w-full px-3.5 py-2.5 text-sm font-mono uppercase border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Order Notes (optional)
                    </label>
                    <textarea
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      rows={2}
                      maxLength={400}
                      placeholder="Any special setup preference or renewal timing note"
                      className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                    />
                  </div>
                </div>
              </div>

              {errorMsg && (
                <p className="text-xs text-red-600 font-medium">{errorMsg}</p>
              )}

              <button
                type="submit"
                disabled={!user || submitting}
                className="w-full py-3.5 px-5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed"
              >
                <Lock className="w-4 h-4" />
                {!user
                  ? 'Sign in above to place order'
                  : submitting
                  ? 'Placing order...'
                  : `Place Order · ${formatPrice(totalBdt, currency)}`}
              </button>
            </form>
          </div>

          {/* Right Order Summary */}
          <aside className="lg:col-span-5 lg:sticky lg:top-28 bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-5">
            <h2 className="text-base font-semibold text-slate-950">Order Summary</h2>
            <ul className="divide-y divide-slate-100">
              {items.map((item) => (
                <li key={item.key} className="py-3 flex justify-between gap-4 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 truncate">
                      {item.name} × {item.quantity}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {item.variantLabel}
                    </p>
                  </div>
                  <span className="font-mono text-slate-900 tabular-nums shrink-0">
                    {formatPrice(item.unitPriceBdt * item.quantity, currency)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="pt-4 border-t border-slate-200 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatPrice(subtotalBdt, currency)}</span>
              </div>
              {discountBdt > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Promo ({appliedCoupon?.code})</span>
                  <span className="font-mono tabular-nums">-{formatPrice(discountBdt, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Digital Delivery</span>
                <span className="font-medium text-slate-900">Free</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-slate-950 pt-2 border-t border-slate-100">
                <span>Total Payable</span>
                <span className="font-mono tabular-nums">{formatPrice(totalBdt, currency)}</span>
              </div>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Every purchase is backed by full-term replacement protection. Demo checkout note: no real funds are charged by this storefront interface.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
};
