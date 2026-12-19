import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { ArrowLeft, Check, Heart, ShieldCheck, Star, Trash2 } from 'lucide-react';
import { formatPrice, getProductVariants } from '../data/catalog';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Currency, Product, ProductVariant, ReviewRecord } from '../types';
import { ProductVisual } from './ProductVisual';

interface ProductDetailViewProps {
  product: Product;
  currency: Currency;
  wishlisted: boolean;
  user: User | null;
  isAdmin: boolean;
  onSignIn: () => Promise<void>;
  onToggleWishlist: (product: Product) => void;
  onAddToCart: (product: Product, variant: ProductVariant) => void;
  onBuyNow: (product: Product, variant: ProductVariant) => void;
  onBack: () => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  currency,
  wishlisted,
  user,
  isAdmin,
  onSignIn,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
  onBack,
}) => {
  const variants = getProductVariants(product);
  const [selectedVariantId, setSelectedVariantId] = useState(variants[0].id);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reviewNotice, setReviewNotice] = useState<string | null>(null);

  const selectedVariant =
    variants.find((v) => v.id === selectedVariantId) || variants[0];
  const computedPriceBdt = Math.round(
    product.basePriceBdt * selectedVariant.priceMultiplier
  );

  useEffect(() => {
    setSelectedVariantId(variants[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  const loadReviews = async () => {
    setLoadingReviews(true);
    try {
      const q = query(
        collection(db, 'reviews'),
        where('productId', '==', product.id),
        orderBy('createdAt', 'desc'),
        limit(20)
      );
      const snap = await getDocs(q);
      setReviews(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ReviewRecord, 'id'>) }))
      );
    } catch {
      // If composite index is still building, fetch bounded without orderBy
      try {
        const fallbackQ = query(
          collection(db, 'reviews'),
          where('productId', '==', product.id),
          limit(20)
        );
        const snap = await getDocs(fallbackQ);
        setReviews(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ReviewRecord, 'id'>) }))
        );
      } catch (err) {
        console.error('Review load skipped:', err);
        setReviews([]);
      }
    } finally {
      setLoadingReviews(false);
    }
  };

  useEffect(() => {
    loadReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : '4.9';

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const trimmed = comment.trim();
    if (trimmed.length < 4) {
      setReviewNotice('Please write at least 4 characters for your review.');
      return;
    }
    setSubmitting(true);
    setReviewNotice(null);
    try {
      const payload = {
        productId: product.id,
        userId: user.uid,
        authorName: (user.displayName || user.email?.split('@')[0] || 'Customer').slice(0, 80),
        rating,
        comment: trimmed.slice(0, 600),
        createdAt: serverTimestamp(),
      };
      await addDoc(collection(db, 'reviews'), payload);
      setComment('');
      setRating(5);
      setReviewNotice('Thank you! Your review has been published.');
      await loadReviews();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'reviews');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'reviews', id));
      setReviews((prev) => prev.filter((r) => r.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `reviews/${id}`);
    }
  };

  return (
    <main className="py-10 lg:py-14 bg-[#FAFAFA] min-h-[75vh]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-950 mb-8 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to catalog
        </button>

        {/* Contiguous PDP Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Sticky Gallery + Details */}
          <div className="lg:col-span-7 space-y-8">
            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white">
              <ProductVisual
                name={product.name}
                imageKey={product.imageKey}
                accentHex={product.accentHex}
                monogram={product.monogram}
                aspectClass="aspect-[4/3]"
              />
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="font-display text-xl font-semibold text-slate-950">
                  About {product.name}
                </h2>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                  {product.description}
                </p>
              </div>

              <div className="pt-6 border-t border-slate-200">
                <h3 className="text-sm font-semibold text-slate-950 mb-4">
                  What is included
                </h3>
                <ul className="space-y-2.5">
                  {product.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <Check className="w-4 h-4 text-[#1D4ED8] mt-0.5 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-slate-500">Delivery Method</p>
                  <p className="font-medium text-slate-900 mt-0.5">{product.deliveryType}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Estimated Delivery</p>
                  <p className="font-medium text-slate-900 mt-0.5">{product.deliveryEta}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Warranty Coverage</p>
                  <p className="font-medium text-slate-900 mt-0.5">{product.warranty}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Customer Rating</p>
                  <p className="font-medium text-slate-900 mt-0.5 tabular-nums">
                    {avgRating} / 5 ({reviews.length > 0 ? `${reviews.length} reviews` : 'Verified plan'})
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sticky Purchase Module */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                  <span>
                    {product.category} · {product.inStock ? 'In stock' : 'Out of stock'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(product)}
                    className={`inline-flex items-center gap-1 text-xs font-medium transition-colors cursor-pointer ${
                      wishlisted ? 'text-red-600' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <Heart className="w-3.5 h-3.5" fill={wishlisted ? 'currentColor' : 'none'} />
                    {wishlisted ? 'Saved' : 'Save'}
                  </button>
                </div>
                <h1 className="font-display text-3xl font-bold text-slate-950 tracking-tight">
                  {product.name}
                </h1>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  {product.shortDescription}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <p className="text-xs text-slate-500">Selected plan price</p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="font-mono text-3xl font-semibold text-slate-950 tabular-nums">
                    {formatPrice(computedPriceBdt, currency)}
                  </span>
                  <span className="text-xs text-slate-500">
                    for {selectedVariant.durationMonths}{' '}
                    {selectedVariant.durationMonths === 1 ? 'month' : 'months'}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-slate-900">Select plan &amp; duration</p>
                <div className="space-y-2">
                  {variants.map((variant) => {
                    const price = Math.round(product.basePriceBdt * variant.priceMultiplier);
                    const active = variant.id === selectedVariant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`w-full text-left px-4 py-3 rounded-lg border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                          active
                            ? 'border-[#1D4ED8] bg-blue-50/40'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-950 truncate">
                            {variant.label}
                          </p>
                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {variant.note}
                          </p>
                        </div>
                        <span className="font-mono text-sm font-semibold text-slate-950 tabular-nums shrink-0">
                          {formatPrice(price, currency)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={() => onBuyNow(product, selectedVariant)}
                  className="w-full py-3 px-4 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer disabled:bg-slate-200 disabled:text-slate-500"
                >
                  Buy Now
                </button>
                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={() => onAddToCart(product, selectedVariant)}
                  className="w-full py-3 px-4 text-sm font-medium text-slate-950 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                >
                  Add to Bag
                </button>
              </div>

              <div className="flex items-start gap-2.5 pt-4 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                <span>
                  Protected by securebuy.bold full-term replacement warranty. Pay locally in BDT (৳) with bKash, Nagad, Rocket, Upay, or card during checkout.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Reviews Section */}
        <section className="mt-16 pt-12 border-t border-slate-200">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5">
              <h2 className="font-display text-2xl font-bold text-slate-950">
                Customer Reviews
              </h2>
              <p className="text-sm text-slate-600 mt-1.5 mb-6">
                Share your experience with {product.name} delivery and reliability.
              </p>

              {user ? (
                <form
                  onSubmit={handleSubmitReview}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
                >
                  <div>
                    <p className="text-xs font-medium text-slate-700 mb-2">Your Rating</p>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setRating(num)}
                          className="p-1 cursor-pointer"
                          aria-label={`Rate ${num} stars`}
                        >
                          <Star
                            className={`w-5 h-5 ${
                              num <= rating ? 'text-amber-500' : 'text-slate-300'
                            }`}
                            fill={num <= rating ? 'currentColor' : 'none'}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="review-comment"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Comment
                    </label>
                    <textarea
                      id="review-comment"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      rows={3}
                      maxLength={600}
                      placeholder="How fast was delivery and how is the plan working?"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                      required
                    />
                  </div>
                  {reviewNotice && (
                    <p className="text-xs text-slate-700">{reviewNotice}</p>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {submitting ? 'Publishing...' : 'Publish Review'}
                  </button>
                </form>
              ) : (
                <div className="bg-white border border-slate-200 rounded-xl p-6">
                  <p className="text-sm font-medium text-slate-900">
                    Sign in to leave a review
                  </p>
                  <p className="text-xs text-slate-500 mt-1 mb-4">
                    Verified Google Sign-In prevents spam and keeps feedback trustworthy.
                  </p>
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
                  >
                    Sign in with Google
                  </button>
                </div>
              )}
            </div>

            <div className="lg:col-span-7">
              {loadingReviews ? (
                <p className="text-sm text-slate-500">Loading reviews...</p>
              ) : reviews.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
                  <p className="text-sm font-medium text-slate-900">No reviews yet</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Be the first verified buyer to review {product.name}.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="bg-white border border-slate-200 rounded-xl p-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-950">
                            {rev.authorName}
                          </p>
                          <div className="flex items-center gap-0.5 mt-1">
                            {[1, 2, 3, 4, 5].map((n) => (
                              <Star
                                key={n}
                                className={`w-3.5 h-3.5 ${
                                  n <= rev.rating ? 'text-amber-500' : 'text-slate-200'
                                }`}
                                fill={n <= rev.rating ? 'currentColor' : 'none'}
                              />
                            ))}
                          </div>
                        </div>
                        {(isAdmin || user?.uid === rev.userId) && (
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(rev.id)}
                            className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                            aria-label="Delete review"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                        {rev.comment}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};
