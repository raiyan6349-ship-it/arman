import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { AdminView } from './components/AdminView';
import { AuthLampModal } from './components/AuthLampModal';
import { CartDrawer } from './components/CartDrawer';
import { CatalogView } from './components/CatalogView';
import { CheckoutView } from './components/CheckoutView';
import { DashboardView } from './components/DashboardView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { ProductDetailView } from './components/ProductDetailView';
import { SupportView } from './components/SupportView';
import { TrackOrderView } from './components/TrackOrderView';
import { WhatsAppButton } from './components/WhatsAppButton';
import { DEFAULT_PRODUCTS, getProductVariants } from './data/catalog';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from './lib/firebase';
import {
  AppView,
  BundlePack,
  CartItem,
  Currency,
  Product,
  ProductCategory,
  ProductVariant,
  UserProfile,
} from './types';
import { Language } from './lib/i18n';

const CART_STORAGE_KEY = 'kivo_cart_v1';
const CURRENCY_STORAGE_KEY = 'kivo_currency_v1';
const LANGUAGE_STORAGE_KEY = 'securebuy_lang_v1';

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [catalogQuery, setCatalogQuery] = useState('');
  const [catalogCategory, setCatalogCategory] = useState<'All' | ProductCategory>('All');
  const [trackCode, setTrackCode] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [currency, setCurrency] = useState<Currency>(() => {
    try {
      const saved = localStorage.getItem(CURRENCY_STORAGE_KEY);
      return saved === 'USD' ? 'USD' : 'BDT';
    } catch {
      return 'BDT';
    }
  });

  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
      return saved === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  });

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountPercent: number;
  } | null>(null);

  const [remoteProducts, setRemoteProducts] = useState<Product[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  useEffect(() => {
    testConnection();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore storage errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, currency);
    } catch {
      // ignore storage errors
    }
  }, [currency]);

  useEffect(() => {
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
      document.documentElement.lang = language;
    } catch {
      // ignore storage errors
    }
  }, [language]);

  const loadProducts = useCallback(async () => {
    try {
      const snap = await getDocs(query(collection(db, 'products'), limit(50)));
      setRemoteProducts(snap.docs.map((d) => d.data() as Product));
    } catch {
      // Fallback to built-in catalog silently if rules or network block unauthenticated reads
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Merge Firestore catalog overrides on top of curated default catalog
  const products = useMemo(() => {
    if (remoteProducts.length === 0) return DEFAULT_PRODUCTS;
    const map = new Map<string, Product>();
    DEFAULT_PRODUCTS.forEach((p) => map.set(p.id, p));
    remoteProducts.forEach((p) => {
      const base = map.get(p.id);
      const isLegacyGenericKey =
        p.imageKey === 'ai' ||
        p.imageKey === 'design' ||
        p.imageKey === 'streaming' ||
        p.imageKey === 'productivity' ||
        p.imageKey === 'bundleDark' ||
        p.imageKey === 'hero';
      const resolvedImageKey =
        base && isLegacyGenericKey ? base.imageKey : p.imageKey || base?.imageKey || 'hero';
      map.set(p.id, {
        ...p,
        imageKey: resolvedImageKey,
        variants: p.variants || base?.variants,
      });
    });
    return Array.from(map.values());
  }, [remoteProducts]);

  const isAdmin = useMemo(() => {
    if (!user || !user.emailVerified) return false;
    return user.email === BOOTSTRAPPED_ADMIN_EMAIL;
  }, [user]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setUserProfile(null);
        setWishlistIds(new Set());
        return;
      }

      try {
        const userRef = doc(db, 'users', nextUser.uid);
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          setUserProfile(snap.data() as UserProfile);
        } else {
          const profile: UserProfile = {
            uid: nextUser.uid,
            displayName: (nextUser.displayName || nextUser.email?.split('@')[0] || 'Customer').slice(0, 80),
            email: (nextUser.email || '').slice(0, 120),
            preferredCurrency: currency,
          };
          await setDoc(userRef, {
            ...profile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setUserProfile(profile);
        }
      } catch (err) {
        console.error('User profile sync skipped:', err);
      }

      try {
        const wSnap = await getDocs(
          query(collection(db, 'wishlists', nextUser.uid, 'items'), limit(50))
        );
        setWishlistIds(new Set(wSnap.docs.map((d) => d.id)));
      } catch {
        setWishlistIds(new Set());
      }
    });
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleOpenAuth = useCallback(async () => {
    setAuthModalOpen(true);
  }, []);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in successfully.');
    } catch (err) {
      console.error('Sign-in cancelled or failed:', err);
      showToast('Sign-in was cancelled or blocked.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setView('home');
    showToast('Signed out.');
  };

  const handleNavigate = (nextView: AppView, orderCode?: string) => {
    if (nextView === 'track' && orderCode) {
      setTrackCode(orderCode);
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setView('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchCatalog = (q: string, cat: 'All' | ProductCategory = 'All') => {
    setCatalogQuery(q);
    setCatalogCategory(cat);
    setView('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addItemToCart = (product: Product, variant: ProductVariant, openDrawer = true) => {
    const unitPriceBdt = Math.round(product.basePriceBdt * variant.priceMultiplier);
    const key = `${product.id}__${variant.id}`;
    setCartItems((prev) => {
      const idx = prev.findIndex((i) => i.key === key);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: Math.min(20, next[idx].quantity + 1) };
        return next;
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          category: product.category,
          variantLabel: variant.label,
          durationMonths: variant.durationMonths,
          unitPriceBdt,
          quantity: 1,
          accentHex: product.accentHex,
          monogram: product.monogram,
          imageKey: product.imageKey,
          deliveryEta: product.deliveryEta,
        },
      ];
    });
    if (openDrawer) {
      setCartOpen(true);
    } else {
      showToast(`Added ${product.name} to bag.`);
    }
  };

  const handleQuickAdd = (product: Product) => {
    const firstVariant = getProductVariants(product)[0];
    addItemToCart(product, firstVariant, true);
  };

  const handleBuyNow = (product: Product, variant: ProductVariant) => {
    addItemToCart(product, variant, false);
    setView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddBundle = (bundle: BundlePack) => {
    const key = `bundle__${bundle.id}`;
    setCartItems((prev) => {
      const idx = prev.findIndex((i) => i.key === key);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: Math.min(10, next[idx].quantity + 1) };
        return next;
      }
      return [
        ...prev,
        {
          key,
          productId: bundle.id,
          name: bundle.name,
          category: 'Productivity',
          variantLabel: `${bundle.includedSummary} · ${bundle.durationMonths} Month`,
          durationMonths: bundle.durationMonths,
          unitPriceBdt: bundle.priceBdt,
          quantity: 1,
          accentHex: bundle.accentHex,
          monogram: bundle.monogram,
          imageKey: 'bundleDark',
          deliveryEta: '10–25 min',
        },
      ];
    });
    setCartOpen(true);
  };

  const handleToggleWishlist = async (product: Product) => {
    if (!user) {
      showToast('Sign in to save items to your wishlist.');
      return;
    }
    const ref = doc(db, 'wishlists', user.uid, 'items', product.id);
    const exists = wishlistIds.has(product.id);
    try {
      if (exists) {
        await deleteDoc(ref);
        setWishlistIds((prev) => {
          const next = new Set(prev);
          next.delete(product.id);
          return next;
        });
        showToast(`Removed ${product.name} from saved.`);
      } else {
        await setDoc(ref, {
          productId: product.id,
          userId: user.uid,
          name: product.name.slice(0, 100),
          createdAt: serverTimestamp(),
        });
        setWishlistIds((prev) => new Set(prev).add(product.id));
        showToast(`Saved ${product.name} to wishlist.`);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `wishlists/${user.uid}/items/${product.id}`);
    }
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleOrderSuccess = () => {
    setCartItems([]);
    setAppliedCoupon(null);
    showToast('Order placed! Track fulfillment anytime.');
  };

  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#0F172A]">
        <Header
          currentView={view}
          onNavigate={handleNavigate}
          onSearchCatalog={handleSearchCatalog}
          cartCount={cartCount}
          onOpenCart={() => setCartOpen(true)}
          currency={currency}
          onToggleCurrency={setCurrency}
          language={language}
          onToggleLanguage={setLanguage}
          isAdmin={isAdmin}
          isSignedIn={Boolean(user)}
          onSignIn={handleOpenAuth}
          onSignOut={handleSignOut}
        />

        <div className="flex-1">
          {view === 'home' && (
            <HomeView
              products={products}
              currency={currency}
              language={language}
              wishlistIds={wishlistIds}
              onToggleWishlist={handleToggleWishlist}
              onSelectProduct={handleSelectProduct}
              onQuickAdd={handleQuickAdd}
              onAddBundle={handleAddBundle}
              onNavigate={handleNavigate}
              onSearchCatalog={handleSearchCatalog}
            />
          )}

          {view === 'catalog' && (
            <CatalogView
              key={`${catalogQuery}-${catalogCategory}`}
              products={products}
              currency={currency}
              wishlistIds={wishlistIds}
              initialQuery={catalogQuery}
              initialCategory={catalogCategory}
              onToggleWishlist={handleToggleWishlist}
              onSelectProduct={handleSelectProduct}
              onQuickAdd={handleQuickAdd}
            />
          )}

          {view === 'product' && selectedProduct && (
            <ProductDetailView
              product={selectedProduct}
              currency={currency}
              wishlisted={wishlistIds.has(selectedProduct.id)}
              user={user}
              isAdmin={isAdmin}
              onSignIn={handleOpenAuth}
              onToggleWishlist={handleToggleWishlist}
              onAddToCart={(p, v) => addItemToCart(p, v, true)}
              onBuyNow={handleBuyNow}
              onBack={() => handleNavigate('catalog')}
            />
          )}

          {view === 'checkout' && (
            <CheckoutView
              items={cartItems}
              currency={currency}
              appliedCoupon={appliedCoupon}
              user={user}
              userProfile={userProfile}
              onSignIn={handleOpenAuth}
              onOrderSuccess={handleOrderSuccess}
              onNavigate={handleNavigate}
            />
          )}

          {view === 'track' && <TrackOrderView initialOrderCode={trackCode} />}

          {view === 'dashboard' && (
            <DashboardView
              user={user}
              userProfile={userProfile}
              isAdmin={isAdmin}
              currency={currency}
              products={products}
              wishlistIds={wishlistIds}
              onSignIn={handleOpenAuth}
              onSignOut={handleSignOut}
              onProfileUpdated={(profile) => {
                setUserProfile(profile);
                setCurrency(profile.preferredCurrency);
              }}
              onToggleWishlist={handleToggleWishlist}
              onSelectProduct={handleSelectProduct}
              onNavigate={handleNavigate}
            />
          )}

          {view === 'admin' && (
            <AdminView
              isAdmin={isAdmin}
              currency={currency}
              onCatalogChanged={loadProducts}
              onSignOut={handleSignOut}
            />
          )}

          {view === 'support' && (
            <SupportView user={user} onSignIn={handleOpenAuth} />
          )}
        </div>

        <Footer onNavigate={handleNavigate} isAdmin={isAdmin} language={language} />

        <WhatsAppButton language={language} />

        <CartDrawer
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          items={cartItems}
          currency={currency}
          appliedCoupon={appliedCoupon}
          onApplyCoupon={setAppliedCoupon}
          onUpdateQuantity={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onCheckout={() => {
            setCartOpen(false);
            handleNavigate('checkout');
          }}
        />

        <AuthLampModal
          open={authModalOpen}
          language={language}
          onClose={() => setAuthModalOpen(false)}
          onGoogleSignIn={handleSignIn}
          onSuccess={showToast}
        />

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-6 right-6 z-50 px-4 py-2.5 text-sm font-medium text-white bg-[#0F172A] rounded-lg shadow-lg border border-white/10"
          >
            {toast}
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
