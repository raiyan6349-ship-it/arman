export type Currency = 'BDT' | 'USD';

export type ProductCategory =
  | 'AI Tools'
  | 'Streaming'
  | 'Design & Creative'
  | 'Productivity'
  | 'Education'
  | 'Cloud & Utilities';

export type DeliveryType =
  | 'Instant Delivery'
  | 'Email Invite'
  | 'Shared Profile'
  | 'Private Account'
  | 'License Key';

export type PaymentMethod = 'bKash' | 'Nagad' | 'Rocket' | 'Upay' | 'Card / Bank';

export type OrderStatus =
  | 'pending'
  | 'verifying'
  | 'provisioning'
  | 'delivered'
  | 'cancelled';

export type AppView =
  | 'home'
  | 'catalog'
  | 'product'
  | 'checkout'
  | 'track'
  | 'dashboard'
  | 'admin'
  | 'support';

export interface ProductVariant {
  id: string;
  label: string;
  durationMonths: number;
  priceMultiplier: number;
  note: string;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  shortDescription: string;
  description: string;
  deliveryType: DeliveryType;
  deliveryEta: string;
  warranty: string;
  basePriceBdt: number;
  featured: boolean;
  inStock: boolean;
  highlightTag?: string;
  imageKey: string;
  accentHex: string;
  monogram: string;
  features: string[];
  variants?: ProductVariant[];
}

export interface BundlePack {
  id: string;
  name: string;
  subtitle: string;
  productIds: string[];
  includedSummary: string;
  durationMonths: number;
  priceBdt: number;
  regularPriceBdt: number;
  accentHex: string;
  monogram: string;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  category: ProductCategory;
  variantLabel: string;
  durationMonths: number;
  unitPriceBdt: number;
  quantity: number;
  accentHex: string;
  monogram: string;
  imageKey: string;
  deliveryEta: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  defaultDeliveryEmail?: string;
  preferredCurrency: Currency;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderItemPayload {
  productId: string;
  name: string;
  variantLabel: string;
  durationMonths: number;
  quantity: number;
  unitPriceBdt: number;
}

export interface OrderRecord {
  orderCode: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  paymentMethod: PaymentMethod;
  senderNumber: string;
  transactionId: string;
  currency: Currency;
  subtotalBdt: number;
  discountBdt: number;
  totalBdt: number;
  couponCode?: string;
  accountEmailNote?: string;
  orderNotes?: string;
  status: OrderStatus;
  itemCount: number;
  summaryTitle: string;
  items: OrderItemPayload[];
  deliveryCredentials?: string;
  adminNote?: string;
  createdAt?: { toDate?: () => Date; seconds?: number };
  updatedAt?: { toDate?: () => Date; seconds?: number };
}

export interface OrderStatusRecord {
  orderCode: string;
  status: OrderStatus;
  itemCount: number;
  summaryTitle: string;
  deliveryEta: string;
  createdAt?: { toDate?: () => Date; seconds?: number };
  updatedAt?: { toDate?: () => Date; seconds?: number };
}

export interface ReviewRecord {
  id: string;
  productId: string;
  userId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt?: { toDate?: () => Date; seconds?: number };
}

export interface CouponRecord {
  code: string;
  discountPercent: number;
  minOrderBdt: number;
  active: boolean;
  description?: string;
  createdAt?: { toDate?: () => Date; seconds?: number };
  updatedAt?: { toDate?: () => Date; seconds?: number };
}

export interface SupportTicketRecord {
  id: string;
  userId: string;
  name: string;
  email: string;
  orderCode?: string;
  subject: string;
  message: string;
  status: 'open' | 'replied' | 'resolved';
  createdAt?: { toDate?: () => Date; seconds?: number };
  updatedAt?: { toDate?: () => Date; seconds?: number };
}
