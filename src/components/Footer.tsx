import React from 'react';
import { Language, UI_COPY } from '../lib/i18n';
import { AppView } from '../types';

interface FooterProps {
  onNavigate: (view: AppView) => void;
  isAdmin: boolean;
  language: Language;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, isAdmin, language }) => {
  const copy = UI_COPY[language];
  const go = (view: AppView, sectionId?: string) => {
    if (sectionId) {
      onNavigate('home');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    onNavigate(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-gradient-to-b from-[#060A14] to-[#0A1020] text-slate-300 border-t border-white/10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="sm:col-span-2 lg:col-span-1">
            <p className="font-display text-2xl font-bold text-white tracking-tight">securebuy.bold</p>
            <p className="text-sm text-slate-400 mt-3 leading-relaxed max-w-xs">
              {copy.footerTagline}
            </p>
            <p className="text-xs text-slate-500 mt-4">
              {copy.footerPayments}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">{copy.footerStorefront}</h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <button type="button" onClick={() => go('catalog')} className="hover:text-white transition-colors cursor-pointer">
                  All Subscriptions
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('home', 'bundles')} className="hover:text-white transition-colors cursor-pointer">
                  Combo Bundles
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('track')} className="hover:text-white transition-colors cursor-pointer">
                  Track Order
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('home', 'faq')} className="hover:text-white transition-colors cursor-pointer">
                  FAQ &amp; Warranty
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">{copy.footerAccount}</h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <button type="button" onClick={() => go('dashboard')} className="hover:text-white transition-colors cursor-pointer">
                  My Subscriptions
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('dashboard')} className="hover:text-white transition-colors cursor-pointer">
                  Saved Wishlist
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('support')} className="hover:text-white transition-colors cursor-pointer">
                  Contact Support
                </button>
              </li>
              {isAdmin && (
                <li>
                  <button type="button" onClick={() => go('admin')} className="text-blue-400 hover:text-blue-300 transition-colors cursor-pointer">
                    Admin Console
                  </button>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">{copy.footerSupportHours}</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Daily 9:00 AM – 12:00 AM (BST)
            </p>
            <p className="text-sm text-slate-400 mt-2">
              support@securebuy.bold
            </p>
            <p className="text-xs text-slate-500 mt-4 leading-relaxed">
              Bangladesh · BDT (৳) · English &amp; Bengali
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} securebuy.bold. {copy.footerCopyright}</p>
          <p>Independent digital reseller. All product names belong to their respective owners.</p>
        </div>
      </div>
    </footer>
  );
};
