import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES } from '../data/catalog';
import { Currency, Product, ProductCategory } from '../types';
import { ProductCard } from './ProductCard';

interface CatalogViewProps {
  products: Product[];
  currency: Currency;
  wishlistIds: Set<string>;
  initialQuery: string;
  initialCategory: 'All' | ProductCategory;
  onToggleWishlist: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

export const CatalogView: React.FC<CatalogViewProps> = ({
  products,
  currency,
  wishlistIds,
  initialQuery,
  initialCategory,
  onToggleWishlist,
  onSelectProduct,
  onQuickAdd,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<'All' | ProductCategory>(initialCategory);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (inStockOnly && !p.inStock) return false;
      if (q) {
        const hay = `${p.name} ${p.category} ${p.shortDescription} ${p.deliveryType}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.basePriceBdt - b.basePriceBdt;
      if (sortBy === 'price-desc') return b.basePriceBdt - a.basePriceBdt;
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      return Number(b.featured) - Number(a.featured);
    });
  }, [products, query, category, sortBy, inStockOnly]);

  return (
    <main className="py-12 lg:py-16 bg-[#FAFAFA] min-h-[70vh]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight">
            All Subscriptions &amp; Digital Tools
          </h1>
          <p className="text-sm text-slate-600 mt-2 max-w-2xl">
            Browse verified AI tools, streaming plans, creative suites, and cloud utilities. We only list store-authorized individual plans, personal email invites, and license keys — never unauthorized shared accounts.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 mb-8 space-y-4">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by service name, category, or delivery type..."
                className="w-full pl-10 pr-9 py-2.5 text-sm bg-[#FAFAFA] border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:bg-white"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
              <div className="inline-flex items-center gap-2 text-sm text-slate-600">
                <SlidersHorizontal className="w-4 h-4 text-slate-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="py-2.5 px-3 bg-[#FAFAFA] border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] cursor-pointer"
                  aria-label="Sort products"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                </select>
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer whitespace-nowrap px-2">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded border-slate-300 text-[#1D4ED8] focus:ring-[#1D4ED8]"
                />
                In stock only
              </label>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0F172A] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-950'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 mb-6 tabular-nums">
          <span>Showing {filtered.length} of {products.length} plans</span>
          {(query || category !== 'All' || inStockOnly) && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('All');
                setInStockOnly(false);
              }}
              className="text-[#1D4ED8] hover:underline font-medium cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-16 text-center">
            <p className="text-base font-semibold text-slate-900">No matching subscriptions</p>
            <p className="text-sm text-slate-500 mt-1 mb-5">
              Try a broader keyword or clear your category filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('All');
                setInStockOnly(false);
              }}
              className="px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {filtered.map((product) => (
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
    </main>
  );
};
