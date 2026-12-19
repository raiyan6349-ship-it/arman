import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  getDocs,
  limit,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { SupportTicketRecord } from '../types';

interface SupportViewProps {
  user: User | null;
  onSignIn: () => Promise<void>;
}

export const SupportView: React.FC<SupportViewProps> = ({ user, onSignIn }) => {
  const [name, setName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [orderCode, setOrderCode] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [tickets, setTickets] = useState<SupportTicketRecord[]>([]);

  const loadTickets = async () => {
    if (!user) return;
    try {
      const q = query(
        collection(db, 'supportTickets'),
        where('userId', '==', user.uid),
        limit(20)
      );
      const snap = await getDocs(q);
      setTickets(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SupportTicketRecord, 'id'>) }))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'supportTickets');
    }
  };

  useEffect(() => {
    if (user) {
      if (!name) setName(user.displayName || '');
      if (!email) setEmail(user.email || '');
      loadTickets();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    setNotice(null);
    try {
      const payload: Record<string, unknown> = {
        userId: user.uid,
        name: name.trim().slice(0, 100),
        email: email.trim().slice(0, 120),
        subject: subject.trim().slice(0, 120),
        message: message.trim().slice(0, 1000),
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (orderCode.trim()) {
        payload.orderCode = orderCode.trim().toUpperCase().slice(0, 20);
      }
      await addDoc(collection(db, 'supportTickets'), payload);
      setSubject('');
      setOrderCode('');
      setMessage('');
      setNotice('Ticket submitted. Our team typically replies within 30 minutes during support hours.');
      await loadTickets();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'supportTickets');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="py-12 lg:py-16 bg-[#FAFAFA] min-h-[75vh]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight">
          Customer Support
        </h1>
        <p className="text-sm text-slate-600 mt-2 mb-8">
          Need a replacement credential, payment check, or plan recommendation? Reach out below.
        </p>

        {!user ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <p className="text-base font-semibold text-slate-950">
              Sign in to submit or track a support ticket
            </p>
            <p className="text-sm text-slate-600 mt-1 mb-6">
              Signing in keeps your order references and replies private.
            </p>
            <button
              type="button"
              onClick={onSignIn}
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
            >
              Sign in with Google
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={100}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    maxLength={120}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Subject
                  </label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    maxLength={120}
                    placeholder="e.g. Need replacement login"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Order Code (optional)
                  </label>
                  <input
                    type="text"
                    value={orderCode}
                    onChange={(e) => setOrderCode(e.target.value.toUpperCase())}
                    maxLength={20}
                    placeholder="KV-XXXXXX"
                    className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Message
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={1000}
                  placeholder="Describe your question or issue clearly..."
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
              </div>
              {notice && <p className="text-xs text-emerald-700 font-medium">{notice}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit Ticket'}
              </button>
            </form>

            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="text-sm font-semibold text-slate-950 mb-3">Your Recent Tickets</h2>
                {tickets.length === 0 ? (
                  <p className="text-xs text-slate-500">You have not submitted any tickets yet.</p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {tickets.map((t) => (
                      <li key={t.id} className="py-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-medium text-slate-900 truncate">{t.subject}</p>
                          <span className="text-xs text-slate-500 capitalize shrink-0">{t.status}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">{t.message}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="bg-[#0F1218] text-slate-200 rounded-xl p-6 text-xs leading-relaxed">
                <p className="font-semibold text-white mb-1">Direct Hours</p>
                <p className="text-slate-400">Daily 9:00 AM – 12:00 AM (BST)</p>
                <p className="text-slate-300 mt-2">support@securebuy.bold</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};
