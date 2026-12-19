import React from 'react';
import { Heart, Plus } from 'lucide-react';
import { formatPrice } from '../data/catalog';
import { Currency, Product } from '../types';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  currency: Currency;
  wishlisted: boolean;
  onToggleWishlist: (product: Product) => void;
  onSelect: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  currency,
  wishlisted,
  onToggleWishlist,
  onSelect,
  onQuickAdd,
}) => {
  return (
    <article className="group bg-white/95 backdrop-blur-sm border border-slate-200/90 rounded-xl overflow-hidden flex flex-col transition-all duration-300 ease-out hover:-translate-y-1 hover:border-violet-300/70 hover:shadow-xl hover:shadow-slate-900/[0.08]">
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="text-left block w-full relative cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-inset"
      >
        <ProductVisual
          name={product.name}
          imageKey={product.imageKey}
          accentHex={product.accentHex}
          monogram={product.monogram}
          aspectClass="aspect-[4/3]"
        />
      </button>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
          <div className="flex items-center gap-1.5 min-w-0 truncate">
            <span className="truncate">{product.category}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{product.deliveryEta}</span>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product);
            }}
            className={`p-1 -m-1 rounded-md transition-colors duration-200 cursor-pointer shrink-0 ${
              wishlisted ? 'text-red-600' : 'text-slate-400 hover:text-violet-700'
            }`}
            aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          >
            <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="text-left cursor-pointer"
        >
          <h3 className="text-base font-semibold text-slate-950 group-hover:text-[#4C1D95] transition-colors duration-200 leading-snug">
            {product.name}
          </h3>
        </button>

        <p className="text-sm text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
          {product.shortDescription}
        </p>

        <div className="mt-auto pt-5 flex items-end justify-between gap-3 border-t border-slate-100 mt-5">
          <div>
            <p className="text-[11px] text-slate-500">
              {product.highlightTag ? product.highlightTag : product.deliveryType}
            </p>
            <p className="text-base font-semibold font-mono text-slate-950 tabular-nums mt-0.5">
              {formatPrice(product.basePriceBdt, currency)}
              <span className="text-xs font-sans font-normal text-slate-500"> / mo</span>
            </p>
          </div>

          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => onQuickAdd(product)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-gradient-to-r from-[#0A1020] to-[#172038] hover:from-[#172038] hover:to-[#5B21B6] rounded-lg transition-all duration-200 shadow-sm hover:shadow-md hover:shadow-violet-900/15 whitespace-nowrap shrink-0 cursor-pointer disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed"
          >
            <Plus className="w-3.5 h-3.5" />
            {product.inStock ? 'Add' : 'Out of stock'}
          </button>
        </div>
      </div>
    </article>
  );
};
