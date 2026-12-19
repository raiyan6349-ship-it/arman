import React, { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { Check, Search } from 'lucide-react';
import { db } from '../lib/firebase';
import { OrderStatus, OrderStatusRecord } from '../types';

interface TrackOrderViewProps {
  initialOrderCode?: string;
}

const STEPS: { key: OrderStatus; label: string; desc: string }[] = [
  { key: 'pending', label: 'Order Placed', desc: 'Waiting for payment verification' },
  { key: 'verifying', label: 'Verifying Payment', desc: 'Confirming transaction ID' },
  { key: 'provisioning', label: 'Provisioning', desc: 'Preparing subscription credentials' },
  { key: 'delivered', label: 'Delivered', desc: 'Available in your dashboard' },
];

export const TrackOrderView: React.FC<TrackOrderViewProps> = ({ initialOrderCode = '' }) => {
  const [codeInput, setCodeInput] = useState(initialOrderCode);
  const [result, setResult] = useState<OrderStatusRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const lookup = async (rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    if (!/^KV-[A-Z0-9]{6,10}$/.test(code)) {
      setErrorMsg('Enter a valid Order Code in the format KV-XXXXXX.');
      setResult(null);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const snap = await getDoc(doc(db, 'orderStatuses', code));
      if (!snap.exists()) {
        setErrorMsg('No order found with that code. Double-check your receipt and try again.');
        setResult(null);
      } else {
        setResult(snap.data() as OrderStatusRecord);
      }
    } catch {
      setErrorMsg('Unable to look up order status right now. Please try again.');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderCode) {
      setCodeInput(initialOrderCode);
      lookup(initialOrderCode);
    }
  }, [initialOrderCode]);

  const activeIdx = result
    ? result.status === 'cancelled'
      ? -1
      : STEPS.findIndex((s) => s.key === result.status)
    : -1;

  return (
    <main className="py-14 lg:py-20 bg-[#FAFAFA] min-h-[75vh]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight">
            Track Your Order
          </h1>
          <p className="text-sm text-slate-600 mt-2">
            Enter the Order Code from your confirmation receipt to view live fulfillment progress.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            lookup(codeInput);
          }}
          className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row gap-3 mb-8"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
              placeholder="KV-84A29F"
              className="w-full pl-10 pr-4 py-3 text-sm font-mono uppercase bg-[#FAFAFA] border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:bg-white"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Checking...' : 'Check Status'}
          </button>
        </form>

        {errorMsg && (
          <div className="bg-white border border-red-200 rounded-xl p-5 text-sm text-red-700 text-center">
            {errorMsg}
          </div>
        )}

        {result && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-8">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <p className="text-xs text-slate-500">Order Code</p>
                <p className="font-mono text-2xl font-bold text-slate-950 tabular-nums mt-0.5">
                  {result.orderCode}
                </p>
                <p className="text-sm text-slate-600 mt-1">{result.summaryTitle}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Current Status</p>
                <p
                  className={`text-sm font-semibold capitalize mt-1 ${
                    result.status === 'delivered'
                      ? 'text-emerald-700'
                      : result.status === 'cancelled'
                      ? 'text-red-600'
                      : 'text-[#1D4ED8]'
                  }`}
                >
                  {result.status}
                </p>
                <p className="text-xs text-slate-500 mt-1">ETA: {result.deliveryEta}</p>
              </div>
            </div>

            {result.status === 'cancelled' ? (
              <p className="text-sm text-red-700">
                This order has been cancelled. If you believe this is an error, open a support ticket with your Order Code.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
                {STEPS.map((step, idx) => {
                  const done = idx <= activeIdx;
                  return (
                    <div key={step.key} className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold border ${
                            done
                              ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                              : 'bg-white border-slate-300 text-slate-400'
                          }`}
                        >
                          {done ? <Check className="w-4 h-4" /> : idx + 1}
                        </div>
                        <span
                          className={`text-xs font-semibold ${
                            done ? 'text-slate-950' : 'text-slate-400'
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 pl-9 leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            <p className="text-xs text-slate-500 pt-4 border-t border-slate-100">
              For privacy protection, credentials, phone numbers, and payment details are never shown on public tracking. Sign in to your Account Dashboard to view full receipts and login credentials.
            </p>
          </div>
        )}
      </div>
    </main>
  );
};
