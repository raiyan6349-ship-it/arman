import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, Menu, Search, ShoppingBag, User as UserIcon, X } from 'lucide-react';
import { CATEGORIES } from '../data/catalog';
import { CATEGORY_LABELS_BN, Language, UI_COPY } from '../lib/i18n';
import { AppView, Currency, ProductCategory } from '../types';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onSearchCatalog: (query: string, category?: 'All' | ProductCategory) => void;
  cartCount: number;
  onOpenCart: () => void;
  currency: Currency;
  onToggleCurrency: (currency: Currency) => void;
  language: Language;
  onToggleLanguage: (language: Language) => void;
  isAdmin: boolean;
  isSignedIn: boolean;
  onSignIn: () => void | Promise<void>;
  onSignOut: () => Promise<void>;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  onSearchCatalog,
  cartCount,
  onOpenCart,
  currency,
  onToggleCurrency,
  language,
  onToggleLanguage,
  isAdmin,
  isSignedIn,
  onSignIn,
  onSignOut,
}) => {
  const [bannerOpen, setBannerOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const copy = UI_COPY[language];

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCatOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onSearchCatalog(searchInput.trim(), 'All');
  };

  const handleCategorySelect = (cat: 'All' | ProductCategory) => {
    setCatOpen(false);
    setMobileMenuOpen(false);
    onSearchCatalog('', cat);
  };

  const handleAccountAction = () => {
    setMobileMenuOpen(false);
    if (isAdmin) {
      onNavigate('admin');
    } else if (isSignedIn) {
      onNavigate('dashboard');
    } else {
      onSignIn();
    }
  };

  return (
    <div className="sticky top-0 z-40">
      {bannerOpen && (
        <div className="bg-gradient-to-r from-[#050811] via-[#0B1120] to-[#120F26] text-slate-200 border-b border-white/10">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-3 min-w-0 truncate">
              <span className="truncate">{copy.announcement}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <div
                className="flex items-center bg-white/10 rounded-md p-0.5"
                role="group"
                aria-label="Language selector"
              >
                <button
                  type="button"
                  onClick={() => onToggleLanguage('en')}
                  className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    language === 'en' ? 'bg-white text-slate-900' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => onToggleLanguage('bn')}
                  className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    language === 'bn' ? 'bg-white text-slate-900' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  বাং
                </button>
              </div>
              <div
                className="flex items-center bg-white/10 rounded-md p-0.5"
                role="group"
                aria-label="Currency selector"
              >
                <button
                  type="button"
                  onClick={() => onToggleCurrency('BDT')}
                  className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    currency === 'BDT' ? 'bg-white text-slate-900' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  BDT
                </button>
                <button
                  type="button"
                  onClick={() => onToggleCurrency('USD')}
                  className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    currency === 'USD' ? 'bg-white text-slate-900' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  USD
                </button>
              </div>
              <button
                type="button"
                onClick={() => setBannerOpen(false)}
                className="text-slate-400 hover:text-white transition-colors p-0.5 cursor-pointer"
                aria-label="Dismiss announcement"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="bg-white/85 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_1px_18px_rgba(10,16,32,0.05)]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 lg:gap-6">
          {/* Brand Logo & Name */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setCatOpen(false);
              onNavigate('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] rounded-lg"
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect width="28" height="28" rx="8" fill="url(#sbLogoGrad)" />
              <path
                d="M9 14.5L12.5 18L19.5 10.5"
                stroke="#FFFFFF"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <defs>
                <linearGradient id="sbLogoGrad" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#0A1020" />
                  <stop offset="1" stopColor="#5B21B6" />
                </linearGradient>
              </defs>
            </svg>
            <span className="font-display text-xl font-bold tracking-tight text-slate-950">
              securebuy.bold
            </span>
          </button>

          {/* Desktop Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden lg:flex items-center relative flex-1 max-w-sm"
          >
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={copy.searchPlaceholder}
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-100/80 border border-slate-200/80 rounded-lg text-slate-900 placeholder:text-slate-500 focus:outline-none focus:bg-white focus:border-[#5B21B6] focus:ring-2 focus:ring-[#5B21B6]/20 transition-all"
            />
          </form>

          {/* Navigation Links + Categories Dropdown */}
          <nav className="hidden md:flex items-center gap-5 shrink-0" aria-label="Primary navigation">
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setCatOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 text-sm font-medium text-slate-700 hover:text-[#4C1D95] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                aria-expanded={catOpen}
              >
                {copy.categoriesLabel}
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${catOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {catOpen && (
                <div className="absolute left-0 top-full mt-3 w-56 bg-white/95 backdrop-blur-xl border border-slate-200/90 rounded-xl shadow-xl shadow-slate-900/10 py-2 z-50">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleCategorySelect(cat)}
                      className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-violet-50 hover:text-[#4C1D95] transition-colors cursor-pointer"
                    >
                      {language === 'bn' ? CATEGORY_LABELS_BN[cat] || cat : cat}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                onNavigate('home');
                setTimeout(() => {
                  const el = document.getElementById('bundles');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }, 60);
              }}
              className="text-sm font-medium text-slate-600 hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copy.navBundles}
            </button>

            <button
              type="button"
              onClick={() => {
                onNavigate('track');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 border-b ${
                currentView === 'track'
                  ? 'text-slate-950 border-slate-950'
                  : 'text-slate-600 border-transparent hover:text-slate-950'
              }`}
            >
              {copy.navTrack}
            </button>
          </nav>

          {/* Actions: Login/Register + Cart */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleAccountAction}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 hover:text-[#4C1D95] bg-slate-100/80 hover:bg-violet-50 border border-slate-200/80 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span>
                {isAdmin
                  ? copy.navAdmin
                  : isSignedIn
                  ? copy.navDashboard
                  : copy.loginRegister}
              </span>
            </button>

            {isSignedIn && (
              <button
                type="button"
                onClick={async () => {
                  setMobileMenuOpen(false);
                  await onSignOut();
                }}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-700 hover:text-white bg-rose-50 hover:bg-rose-600 border border-rose-200/90 hover:border-rose-600 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                aria-label={copy.logoutLabel}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{copy.logoutLabel}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-white bg-gradient-to-r from-[#0A1020] to-[#172038] hover:from-[#172038] hover:to-[#5B21B6] rounded-lg transition-all duration-200 shadow-sm hover:shadow-md hover:shadow-violet-950/15 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-offset-2"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="tabular-nums">{copy.bag} ({cartCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-slate-700 hover:text-slate-950 hover:bg-slate-50 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-3">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={copy.searchPlaceholder}
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5B21B6]/30"
              />
            </form>
            <div className="flex flex-wrap gap-1.5 pb-2 border-b border-slate-100">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategorySelect(cat)}
                  className="px-2.5 py-1.5 text-xs font-medium bg-slate-100 text-slate-700 hover:bg-violet-50 hover:text-[#4C1D95] rounded-md cursor-pointer"
                >
                  {language === 'bn' ? CATEGORY_LABELS_BN[cat] || cat : cat}
                </button>
              ))}
            </div>
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={handleAccountAction}
                className="w-full text-left px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-lg cursor-pointer"
              >
                {isAdmin
                  ? copy.navAdmin
                  : isSignedIn
                  ? copy.navDashboard
                  : copy.loginRegister}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('track');
                }}
                className="w-full text-left px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer"
              >
                {copy.navTrack}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('support');
                }}
                className="w-full text-left px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer"
              >
                {copy.navSupport}
              </button>
              {isSignedIn && (
                <button
                  type="button"
                  onClick={async () => {
                    setMobileMenuOpen(false);
                    await onSignOut();
                  }}
                  className="w-full text-left px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50 rounded-lg inline-flex items-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  {copy.logoutLabel}
                </button>
              )}
            </div>
          </div>
        )}
      </header>
    </div>
  );
};
