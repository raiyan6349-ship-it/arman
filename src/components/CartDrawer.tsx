import React, { useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { FALLBACK_COUPONS, formatPrice } from '../data/catalog';
import { db } from '../lib/firebase';
import { CartItem, Currency } from '../types';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  currency: Currency;
  appliedCoupon: { code: string; discountPercent: number } | null;
  onApplyCoupon: (coupon: { code: string; discountPercent: number } | null) => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  onClose,
  items,
  currency,
  appliedCoupon,
  onApplyCoupon,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}) => {
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ type: 'error' | 'ok'; text: string } | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  if (!open) return null;

  const subtotalBdt = items.reduce((sum, item) => sum + item.unitPriceBdt * item.quantity, 0);
  const discountBdt = appliedCoupon
    ? Math.min(subtotalBdt - 1, Math.round((subtotalBdt * appliedCoupon.discountPercent) / 100))
    : 0;
  const totalBdt = Math.max(0, subtotalBdt - discountBdt);

  const handleCheckCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!code) return;
    setCheckingCoupon(true);
    setCouponMsg(null);
    try {
      const snap = await getDoc(doc(db, 'coupons', code));
      if (snap.exists()) {
        const data = snap.data();
        if (!data.active) {
          setCouponMsg({ type: 'error', text: 'This coupon is currently inactive.' });
          onApplyCoupon(null);
          return;
        }
        if (subtotalBdt < (data.minOrderBdt || 0)) {
          setCouponMsg({
            type: 'error',
            text: `Minimum order of ${formatPrice(data.minOrderBdt, currency)} required.`,
          });
          onApplyCoupon(null);
          return;
        }
        onApplyCoupon({ code, discountPercent: data.discountPercent });
        setCouponMsg({ type: 'ok', text: `Applied ${data.discountPercent}% off (${code}).` });
        setCouponInput('');
        return;
      }

      const fallback = FALLBACK_COUPONS[code];
      if (fallback) {
        if (subtotalBdt < fallback.minOrderBdt) {
          setCouponMsg({
            type: 'error',
            text: `Minimum order of ${formatPrice(fallback.minOrderBdt, currency)} required.`,
          });
          onApplyCoupon(null);
          return;
        }
        onApplyCoupon({ code, discountPercent: fallback.discountPercent });
        setCouponMsg({ type: 'ok', text: `Applied ${fallback.discountPercent}% off (${code}).` });
        setCouponInput('');
      } else {
        setCouponMsg({ type: 'error', text: 'Promo code not found. Try SECURE10 or WELCOME15.' });
      }
    } catch {
      const fallback = FALLBACK_COUPONS[code];
      if (fallback && subtotalBdt >= fallback.minOrderBdt) {
        onApplyCoupon({ code, discountPercent: fallback.discountPercent });
        setCouponMsg({ type: 'ok', text: `Applied ${fallback.discountPercent}% off (${code}).` });
        setCouponInput('');
      } else {
        setCouponMsg({ type: 'error', text: 'Could not verify promo code right now.' });
      }
    } finally {
      setCheckingCoupon(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10 border-l border-slate-200"
        aria-label="Shopping bag"
      >
        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-950">Your Bag</h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {items.reduce((sum, i) => sum + i.quantity, 0)} digital items
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-950 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {items.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="text-base font-medium text-slate-900">Your bag is empty</p>
              <p className="text-sm text-slate-500 mt-1 mb-6">
                Pick a subscription plan or combo bundle to get started.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Explore catalog
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.key}
                className="flex gap-4 pb-5 border-b border-slate-100 last:border-b-0 last:pb-0"
              >
                <div className="w-20 shrink-0 rounded-lg overflow-hidden border border-slate-200">
                  <ProductVisual
                    name={item.name}
                    imageKey={item.imageKey}
                    accentHex={item.accentHex}
                    monogram={item.monogram}
                    aspectClass="aspect-square"
                    compact
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-950 truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">
                        {item.variantLabel}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.key)}
                      className="text-slate-400 hover:text-red-600 p-1 transition-colors cursor-pointer shrink-0"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-slate-200 rounded-lg">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.key, -1)}
                        className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-50 rounded-l-lg cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-medium text-slate-900 tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.key, 1)}
                        className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-50 rounded-r-lg cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold font-mono text-slate-950 tabular-nums">
                      {formatPrice(item.unitPriceBdt * item.quantity, currency)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50/70 px-6 py-5 space-y-4">
            <form onSubmit={handleCheckCoupon} className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Promo code (e.g. SECURE10)"
                className="flex-1 min-w-0 px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              />
              <button
                type="submit"
                disabled={checkingCoupon}
                className="px-4 py-2 text-sm font-medium text-slate-900 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                {checkingCoupon ? 'Checking' : 'Apply'}
              </button>
            </form>

            {couponMsg && (
              <p
                className={`text-xs ${
                  couponMsg.type === 'ok' ? 'text-emerald-700' : 'text-red-600'
                }`}
              >
                {couponMsg.text}
              </p>
            )}

            {appliedCoupon && (
              <div className="flex items-center justify-between text-xs text-slate-700">
                <span>Promo applied: {appliedCoupon.code} ({appliedCoupon.discountPercent}% off)</span>
                <button
                  type="button"
                  onClick={() => {
                    onApplyCoupon(null);
                    setCouponMsg(null);
                  }}
                  className="text-slate-500 hover:text-red-600 underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}

            <div className="space-y-2 text-sm pt-1 border-t border-slate-200">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatPrice(subtotalBdt, currency)}</span>
              </div>
              {discountBdt > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span className="font-mono tabular-nums">-{formatPrice(discountBdt, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-semibold text-slate-950 pt-1">
                <span>Total</span>
                <span className="font-mono tabular-nums">{formatPrice(totalBdt, currency)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="w-full py-3 px-4 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
