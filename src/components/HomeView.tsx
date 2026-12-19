import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Copy,
  CreditCard,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  BUNDLES,
  CATEGORIES,
  FALLBACK_COUPONS,
  FAQS,
  formatPrice,
  getImageForKey,
  STORE_IMAGES,
  TESTIMONIALS,
} from '../data/catalog';
import { CATEGORY_LABELS_BN, Language, UI_COPY } from '../lib/i18n';
import { AppView, BundlePack, Currency, Product, ProductCategory } from '../types';
import { ProductCard } from './ProductCard';

interface HomeViewProps {
  products: Product[];
  currency: Currency;
  language: Language;
  wishlistIds: Set<string>;
  onToggleWishlist: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onAddBundle: (bundle: BundlePack) => void;
  onNavigate: (view: AppView) => void;
  onSearchCatalog: (query: string, category?: 'All' | ProductCategory) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  products,
  currency,
  language,
  wishlistIds,
  onToggleWishlist,
  onSelectProduct,
  onQuickAdd,
  onAddBundle,
  onNavigate,
  onSearchCatalog,
}) => {
  const [heroQuery, setHeroQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'All' | ProductCategory>('All');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const copy = UI_COPY[language];

  const featuredProducts = products.filter((p) => p.featured).slice(0, 3);
  const bestSellingIds = new Set(['chatgpt-subscription', 'canva-premium', 'youtube-premium']);
  const bestSellingProducts = products
    .filter((p) => bestSellingIds.has(p.id))
    .slice(0, 3);
  const fallbackBest =
    bestSellingProducts.length === 3 ? bestSellingProducts : products.slice(0, 3);

  const visibleProducts = products
    .filter((p) => (activeCategory === 'All' ? true : p.category === activeCategory))
    .slice(0, 6);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchCatalog(heroQuery, 'All');
  };

  const handleCopyPromo = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode((prev) => (prev === code ? null : prev)), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const whyItems = [
    { icon: Zap, title: copy.why1Title, desc: copy.why1Desc },
    { icon: Sparkles, title: copy.why2Title, desc: copy.why2Desc },
    { icon: ShieldCheck, title: copy.why3Title, desc: copy.why3Desc },
    { icon: CreditCard, title: copy.why4Title, desc: copy.why4Desc },
  ];

  return (
    <main>
      {/* 1. Attractive Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#F9FAFF] to-[#F4F5FA] border-b border-slate-200/80">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-0 w-[520px] h-[520px] rounded-full opacity-[0.12] blur-3xl"
          style={{ background: 'radial-gradient(circle, #6D28D9 0%, #1E293B 60%, transparent 100%)' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-0 w-[380px] h-[380px] rounded-full opacity-[0.07] blur-3xl"
          style={{ background: 'radial-gradient(circle, #1E3A8A 0%, transparent 70%)' }}
        />
        <div className="relative max-w-[1280px] mx-auto px-4 sm:px-6 pt-12 pb-12 lg:pt-16 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center animate-soft-in">
              <p className="text-xs font-medium text-[#5B21B6] mb-4">{copy.heroKicker}</p>
              <h1
                className="font-display font-bold text-slate-950 tracking-tight leading-[1.06] max-w-xl"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.65rem)',
                  textWrap: 'balance',
                }}
              >
                {copy.heroTitle}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 mt-5 leading-relaxed max-w-lg">
                {copy.heroSubtitle}
              </p>

              <form onSubmit={handleHeroSearch} className="mt-8 flex flex-col sm:flex-row gap-2.5 max-w-lg">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder={copy.searchPlaceholder}
                    className="w-full pl-10 pr-4 py-3 text-sm bg-white/80 backdrop-blur-md border border-slate-200/90 rounded-lg text-slate-900 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#5B21B6]/50 focus:border-[#5B21B6] focus:bg-white transition-all duration-200"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 text-sm font-medium text-white bg-gradient-to-r from-[#0A1020] via-[#172038] to-[#4C1D95] hover:from-[#172038] hover:to-[#6D28D9] rounded-lg transition-all duration-200 shadow-md shadow-indigo-950/15 hover:shadow-lg hover:shadow-violet-900/20 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copy.searchBtn}
                </button>
              </form>

              <div className="mt-5 flex flex-wrap items-center gap-6 text-sm">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('catalog');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 font-medium text-slate-950 hover:text-[#5B21B6] transition-colors cursor-pointer"
                >
                  {copy.browseCatalog}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('track');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="font-medium text-slate-600 hover:text-slate-950 transition-colors cursor-pointer"
                >
                  {copy.trackOrder}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 animate-soft-in">
              <div className="group relative w-full h-full min-h-[280px] sm:min-h-[380px] lg:min-h-[430px] rounded-2xl overflow-hidden bg-[#0A1020] border border-slate-200/80 shadow-2xl shadow-indigo-950/10">
                {!heroImgFailed ? (
                  <img
                    src={STORE_IMAGES.hero}
                    alt="Minimalist digital workspace showcasing laptops, tablet, and headphones"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#060A14] via-[#0F172A] to-[#4C1D95]" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#060A14]/75 via-[#060A14]/15 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4 text-white bg-[#0A1020]/55 backdrop-blur-md border border-white/15 rounded-xl px-5 py-4">
                  <div>
                    <p className="text-xs text-slate-200">{copy.avgFulfillment}</p>
                    <p className="font-display text-2xl font-semibold tracking-tight tabular-nums">
                      {copy.avgFulfillmentVal}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-200">{copy.activePlansFrom}</p>
                    <p className="font-mono text-xl font-semibold tabular-nums text-violet-200">
                      {formatPrice(199, currency)}/mo
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Trust strip below hero */}
          <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-sm font-semibold text-slate-950">{copy.trust1Title}</p>
              <p className="text-xs text-slate-600 mt-1">{copy.trust1Sub}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-950">{copy.trust2Title}</p>
              <p className="text-xs text-slate-600 mt-1">{copy.trust2Sub}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-950">{copy.trust3Title}</p>
              <p className="text-xs text-slate-600 mt-1">{copy.trust3Sub}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-950">{copy.trust4Title}</p>
              <p className="text-xs text-slate-600 mt-1">{copy.trust4Sub}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Products */}
      <section className="py-16 bg-white border-b border-slate-200/80" id="featured">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
            <div>
              <h2 className="font-display text-3xl font-bold text-slate-950 tracking-tight">
                {copy.featuredTitle}
              </h2>
              <p className="text-sm text-slate-600 mt-2">{copy.featuredSub}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                onNavigate('catalog');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5B21B6] hover:text-[#4C1D95] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
            >
              {copy.viewAll} ({products.length})
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {featuredProducts.map((product) => (
              <ProductCard
                key={`feat-${product.id}`}
                product={product}
                currency={currency}
                wishlisted={wishlistIds.has(product.id)}
                onToggleWishlist={onToggleWishlist}
                onSelect={onSelectProduct}
                onQuickAdd={onQuickAdd}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 3. Popular Subscriptions (Filterable) */}
      <section className="py-16 lg:py-20 bg-[#FAFAFA]" id="catalog">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <h2 className="font-display text-3xl font-bold text-slate-950 tracking-tight">
                {copy.popularTitle}
              </h2>
              <p className="text-sm text-slate-600 mt-2">{copy.popularSub}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                onNavigate('catalog');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5B21B6] hover:text-[#4C1D95] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
            >
              {copy.viewAll} ({products.length})
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div
            className="flex items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl overflow-x-auto mb-8 max-w-full"
            role="tablist"
            aria-label="Filter subscriptions by category"
          >
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {language === 'bn' ? CATEGORY_LABELS_BN[cat] || cat : cat}
                </button>
              );
            })}
          </div>

          {visibleProducts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
              <p className="text-base font-medium text-slate-900">
                No plans match this category right now.
              </p>
              <button
                type="button"
                onClick={() => setActiveCategory('All')}
                className="mt-4 px-4 py-2 text-sm font-medium text-slate-900 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Show all plans
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  currency={currency}
                  wishlisted={wishlistIds.has(product.id)}
                  onToggleWishlist={onToggleWishlist}
                  onSelect={onSelectProduct}
                  onQuickAdd={onQuickAdd}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Best-Selling Products */}
      <section className="py-16 bg-white border-y border-slate-200/80" id="bestsellers">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="mb-9">
            <h2 className="font-display text-3xl font-bold text-slate-950 tracking-tight">
              {copy.bestSellingTitle}
            </h2>
            <p className="text-sm text-slate-600 mt-2">{copy.bestSellingSub}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {fallbackBest.map((product) => (
              <ProductCard
                key={`best-${product.id}`}
                product={product}
                currency={currency}
                wishlisted={wishlistIds.has(product.id)}
                onToggleWishlist={onToggleWishlist}
                onSelect={onSelectProduct}
                onQuickAdd={onQuickAdd}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 5. Special Offers & Combo Bundles (Dark Navy Glassmorphic Band) */}
      <section
        className="bg-gradient-to-b from-[#060A14] via-[#0B1021] to-[#060A14] text-white py-20 relative overflow-hidden"
        id="bundles"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[780px] h-[360px] opacity-25 blur-3xl"
          style={{ background: 'radial-gradient(ellipse, #6D28D9 0%, #1E1B4B 55%, transparent 100%)' }}
        />
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <img
            src={STORE_IMAGES.bundleDark}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#060A14]/88 via-[#0B1021]/78 to-[#060A14]" />

        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
                {copy.specialOffersTitle}
              </h2>
              <p className="text-sm sm:text-base text-slate-300 mt-2 max-w-xl">
                {copy.specialOffersSub}
              </p>
            </div>
          </div>

          {/* Copyable Promo Codes Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
            {Object.entries(FALLBACK_COUPONS).map(([code, info]) => {
              const isCopied = copiedCode === code;
              return (
                <div
                  key={code}
                  className="glass-dark rounded-xl px-5 py-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-sm font-semibold text-violet-300">{code}</p>
                    <p className="text-xs text-slate-300 mt-0.5 truncate">{info.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyPromo(code)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-white/10 hover:bg-violet-600/60 border border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {isCopied ? copy.copied : copy.copyCode}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {BUNDLES.map((bundle) => {
              const savings = bundle.regularPriceBdt - bundle.priceBdt;
              const includedProducts = bundle.productIds
                .map((id) => products.find((p) => p.id === id))
                .filter((p): p is Product => Boolean(p));

              return (
                <div
                  key={bundle.id}
                  className="group glass-dark rounded-2xl p-6 h-full flex flex-col justify-between transition-all duration-300 ease-out hover:-translate-y-1 hover:border-violet-400/40 hover:shadow-2xl hover:shadow-violet-950/30"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <div className="flex items-center -space-x-2.5 group-hover:space-x-1.5 transition-all duration-300">
                        {includedProducts.length > 0 ? (
                          includedProducts.map((prod, idx) => (
                            <div
                              key={prod.id}
                              title={prod.name}
                              style={{ zIndex: includedProducts.length - idx }}
                              className="relative w-11 h-11 rounded-xl overflow-hidden bg-[#070B16] border border-white/25 ring-2 ring-[#0B1021] shadow-lg transition-transform duration-300 group-hover:scale-105 shrink-0"
                            >
                              <img
                                src={getImageForKey(prod.imageKey)}
                                alt={prod.name}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ))
                        ) : (
                          <div
                            className="w-11 h-11 rounded-xl text-white font-display font-bold text-sm flex items-center justify-center border border-white/15"
                            style={{ backgroundColor: bundle.accentHex }}
                          >
                            {bundle.monogram}
                          </div>
                        )}
                      </div>
                      <span className="text-xs font-mono text-violet-300 tabular-nums whitespace-nowrap shrink-0">
                        Save {formatPrice(savings, currency)}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-white">
                      {bundle.name}
                    </h3>
                    <p className="text-sm text-slate-300 mt-1.5 min-h-[2.75rem]">
                      {bundle.subtitle}
                    </p>
                    <p className="text-xs text-slate-400 mt-4 pt-4 border-t border-white/10 leading-relaxed min-h-[3.25rem]">
                      Includes: {bundle.includedSummary}
                    </p>
                  </div>

                  <div className="mt-6 flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs text-slate-400 line-through font-mono tabular-nums">
                        {formatPrice(bundle.regularPriceBdt, currency)}
                      </p>
                      <p className="text-2xl font-mono font-semibold text-white tabular-nums">
                        {formatPrice(bundle.priceBdt, currency)}
                        <span className="text-xs font-sans font-normal text-slate-400"> / mo</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAddBundle(bundle)}
                      className="px-4 py-2.5 text-xs font-medium text-slate-950 bg-white hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {copy.addBundle}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 3-step fulfillment flow */}
          <div className="mt-16 pt-12 border-t border-white/10 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <p className="font-mono text-xs text-violet-400 mb-2">{copy.step1Label}</p>
              <h3 className="font-display text-lg font-semibold text-white">
                {copy.step1Title}
              </h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">{copy.step1Desc}</p>
            </div>
            <div>
              <p className="font-mono text-xs text-violet-400 mb-2">{copy.step2Label}</p>
              <h3 className="font-display text-lg font-semibold text-white">
                {copy.step2Title}
              </h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">{copy.step2Desc}</p>
            </div>
            <div>
              <p className="font-mono text-xs text-violet-400 mb-2">{copy.step3Label}</p>
              <h3 className="font-display text-lg font-semibold text-white">
                {copy.step3Title}
              </h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">{copy.step3Desc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Why Choose Us */}
      <section className="py-16 lg:py-20 bg-[#FAFAFA] border-b border-slate-200/80" id="why-us">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-12">
            <h2 className="font-display text-3xl font-bold text-slate-950 tracking-tight">
              {copy.whyChooseTitle}
            </h2>
            <p className="text-sm text-slate-600 mt-2">{copy.whyChooseSub}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {whyItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white/90 backdrop-blur-sm border border-slate-200/90 rounded-xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-violet-300/70 hover:shadow-lg hover:shadow-slate-900/5"
                >
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#0A1020] to-[#5B21B6] text-white flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-slate-950">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Customer Reviews & FAQ */}
      <section className="py-16 lg:py-20 bg-white" id="faq">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <div className="lg:col-span-5">
              <h2 className="font-display text-3xl font-bold text-slate-950 tracking-tight">
                {copy.trustedTitle}
              </h2>
              <p className="text-sm text-slate-600 mt-2 mb-8">{copy.trustedSub}</p>

              <div className="space-y-6">
                {TESTIMONIALS.map((t) => (
                  <blockquote
                    key={t.name}
                    className="pb-6 border-b border-slate-200 last:border-b-0 last:pb-0"
                  >
                    <p className="text-sm text-slate-700 leading-relaxed">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                    <footer className="mt-3 text-xs text-slate-500">
                      <span className="font-semibold text-slate-900">{t.name}</span>
                      <span aria-hidden="true"> · </span>
                      <span>
                        {t.role}, {t.company}
                      </span>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <h2 className="font-display text-3xl font-bold text-slate-950 tracking-tight">
                {copy.faqTitle}
              </h2>
              <p className="text-sm text-slate-600 mt-2 mb-8">{copy.faqSub}</p>

              <div className="divide-y divide-slate-200 border-y border-slate-200">
                {FAQS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={item.q}>
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                        aria-expanded={isOpen}
                      >
                        <span className="text-base font-medium text-slate-950">
                          {item.q}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="pb-5 pr-8 text-sm text-slate-600 leading-relaxed">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 p-6 bg-gradient-to-r from-[#F8F9FC] via-white to-[#F5F3FF] border border-slate-200/90 rounded-xl shadow-sm">
                <div>
                  <p className="text-sm font-semibold text-slate-950">
                    {copy.needHelpTitle}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">{copy.needHelpSub}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('support');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-[#0A1020] to-[#172038] hover:from-[#172038] hover:to-[#5B21B6] rounded-lg transition-all duration-200 shadow-sm hover:shadow-md whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copy.contactSupport}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
