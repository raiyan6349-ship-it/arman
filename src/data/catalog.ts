import { BundlePack, Currency, Product, ProductCategory, ProductVariant } from '../types';

export const STORE_IMAGES = {
  hero: '/src/assets/images/hero_digital_workspace_1797682305248.jpg',
  ai: '/src/assets/images/category_ai_suite_1797682301840.jpg',
  streaming: '/src/assets/images/category_streaming_cinema_1797682305343.jpg',
  design: '/src/assets/images/category_design_creative_1797682306110.jpg',
  productivity: '/src/assets/images/category_productivity_cloud_1797682305348.jpg',
  bundleDark: '/src/assets/images/bundle_studio_dark_1797682307192.jpg',
  prodChatgpt: '/src/assets/images/prod_chatgpt_ai_1797693593598.jpg',
  prodCanva: '/src/assets/images/prod_logo_canva_1797693810642.jpg',
  prodCapcut: '/src/assets/images/prod_logo_capcut_1797693810858.jpg',
  prodLightshot: '/src/assets/images/prod_logo_lightshot_1797693978294.jpg',
  prodGemini: '/src/assets/images/prod_logo_gemini_1797693976789.jpg',
  prodClaude: '/src/assets/images/prod_logo_claude_1797693978922.jpg',
  prodGrammarly: '/src/assets/images/prod_logo_grammarly_1797693980676.jpg',
  prodYoutube: '/src/assets/images/prod_logo_youtube_1797693808410.jpg',
  prodSpotify: '/src/assets/images/prod_logo_spotify_1797693810951.jpg',
  prodM365: '/src/assets/images/prod_logo_m365_1797693980342.jpg',
  prodGdrive: '/src/assets/images/prod_logo_gdrive_1797693979375.jpg',
} as const;

export const PRODUCT_IMAGE_OPTIONS: { key: keyof typeof STORE_IMAGES | 'prodDigitalTools'; label: string }[] = [
  { key: 'prodChatgpt', label: 'AI Sphere (ChatGPT)' },
  { key: 'prodGemini', label: 'Gemini Logo (3D Glass)' },
  { key: 'prodClaude', label: 'Claude Logo (3D Glass)' },
  { key: 'prodCanva', label: 'Canva Logo (3D Glass)' },
  { key: 'prodCapcut', label: 'CapCut Logo (3D Glass)' },
  { key: 'prodLightshot', label: 'Lightshot Logo (3D Glass)' },
  { key: 'prodGrammarly', label: 'Grammarly Logo (3D Glass)' },
  { key: 'prodYoutube', label: 'YouTube Logo (3D Glass)' },
  { key: 'prodSpotify', label: 'Spotify Logo (3D Glass)' },
  { key: 'prodM365', label: 'Microsoft 365 Logo (3D Glass)' },
  { key: 'prodGdrive', label: 'Google Drive Logo (3D Glass)' },
  { key: 'prodDigitalTools', label: 'Other Digital Tools (Store Tile)' },
  { key: 'bundleDark', label: 'Dark Studio Backdrop' },
  { key: 'hero', label: 'Modern Workspace' },
];

export const CATEGORIES: ('All' | ProductCategory)[] = [
  'All',
  'AI Tools',
  'Streaming',
  'Design & Creative',
  'Productivity',
  'Education',
  'Cloud & Utilities',
];

export const DEFAULT_VARIANTS = (baseDeliveryType: string): ProductVariant[] => [
  {
    id: 'plan-1m',
    label: `${baseDeliveryType} · 1 Month`,
    durationMonths: 1,
    priceMultiplier: 1,
    note: 'Flexible monthly individual plan',
  },
  {
    id: 'plan-3m',
    label: 'Extended · 3 Months',
    durationMonths: 3,
    priceMultiplier: 2.75,
    note: 'Save ~8% vs monthly',
  },
  {
    id: 'plan-6m',
    label: 'Semi-Annual · 6 Months',
    durationMonths: 6,
    priceMultiplier: 5.2,
    note: 'Save ~13% vs monthly',
  },
  {
    id: 'plan-12m',
    label: 'Annual · 12 Months',
    durationMonths: 12,
    priceMultiplier: 9.6,
    note: 'Best value · Save 20%',
  },
];

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'chatgpt-subscription',
    name: 'ChatGPT Subscription',
    category: 'AI Tools',
    shortDescription: 'Individual AI subscription for reasoning, voice mode, file analysis, and creative drafting.',
    description:
      'Authorized individual subscription activation for ChatGPT with full personal privacy. Enjoy higher message limits, multimodal document analysis, web research, and image generation directly on your own dedicated access.',
    deliveryType: 'Private Account',
    deliveryEta: '5–15 min',
    warranty: 'Full-term individual plan support & replacement',
    basePriceBdt: 2490,
    featured: true,
    inStock: true,
    highlightTag: 'Authorized Plan',
    imageKey: 'prodChatgpt',
    accentHex: '#0F172A',
    monogram: 'GPT',
    features: [
      'Individual dedicated access — no shared login credentials',
      'Multimodal file uploads, data analysis & reasoning tools',
      'Fast response priority & voice mode support',
      'Full-term support and billing renewal assistance',
    ],
    variants: [
      { id: 'ind-1m', label: 'Individual Plan · 1 Month', durationMonths: 1, priceMultiplier: 1, note: 'Dedicated private access' },
      { id: 'ind-3m', label: 'Individual Plan · 3 Months', durationMonths: 3, priceMultiplier: 2.8, note: 'Save ~7% on 3-month cycle' },
      { id: 'ind-6m', label: 'Individual Plan · 6 Months', durationMonths: 6, priceMultiplier: 5.4, note: 'Save ~10% semi-annually' },
      { id: 'ind-12m', label: 'Individual Plan · 12 Months', durationMonths: 12, priceMultiplier: 10.2, note: 'Best annual value' },
    ],
  },
  {
    id: 'canva-premium',
    name: 'Canva Premium',
    category: 'Design & Creative',
    shortDescription: 'Direct authorized activation for Brand Kits, Magic Resize, background remover, and stock media.',
    description:
      'Activated straight on your own personal Canva account via authorized workspace invite without sharing your password. Create presentations, social graphics, pitch decks, and videos while keeping every design private.',
    deliveryType: 'Email Invite',
    deliveryEta: '5–15 min',
    warranty: 'Full-term activation warranty',
    basePriceBdt: 290,
    featured: true,
    inStock: true,
    highlightTag: 'Direct Invite',
    imageKey: 'prodCanva',
    accentHex: '#0284C7',
    monogram: 'CV',
    features: [
      'Activated directly on your personal email address',
      'No password sharing required at any point',
      'Premium stock library, Brand Kits & background remover',
      'All personal projects remain completely private',
    ],
    variants: [
      { id: 'inv-1m', label: 'Email Invite · 1 Month', durationMonths: 1, priceMultiplier: 1, note: 'Keep all existing designs' },
      { id: 'inv-6m', label: 'Email Invite · 6 Months', durationMonths: 6, priceMultiplier: 4.5, note: 'Save 25% vs monthly' },
      { id: 'inv-12m', label: 'Email Invite · 12 Months', durationMonths: 12, priceMultiplier: 7.5, note: 'Best annual value' },
    ],
  },
  {
    id: 'capcut-premium',
    name: 'CapCut Premium',
    category: 'Design & Creative',
    shortDescription: 'Pro video editing license with auto-captions, cloud sync, and watermark-free 4K exports.',
    description:
      'Authorized individual CapCut Premium plan for desktop and mobile creators. Unlock AI captioning, color grading tools, vocal isolation, premium transitions, and crisp watermark-free 4K exports.',
    deliveryType: 'Private Account',
    deliveryEta: '10–20 min',
    warranty: 'Full-term subscription warranty',
    basePriceBdt: 480,
    featured: true,
    inStock: true,
    highlightTag: 'Creator Pick',
    imageKey: 'prodCapcut',
    accentHex: '#111827',
    monogram: 'CC',
    features: [
      'Individual licensed access for desktop & mobile',
      'Watermark-free 4K exports & AI auto-captions',
      'Full library of effects, LUTs & audio cleanup tools',
      'Guided setup & renewal support in BDT',
    ],
  },
  {
    id: 'lightshot-premium',
    name: 'Lightshot Premium',
    category: 'Cloud & Utilities',
    shortDescription: 'Authorized screenshot productivity bundle, cloud backup guidance, and utility add-ons.',
    description:
      'Complete screenshot capture and annotation workflow package designed for teams, developers, and educators. Only verified, store-authorized licenses and cloud utility integrations are delivered.',
    deliveryType: 'License Key',
    deliveryEta: 'Instant (5 min)',
    warranty: 'Verified license & setup support',
    basePriceBdt: 250,
    featured: false,
    inStock: true,
    imageKey: 'prodLightshot',
    accentHex: '#6D28D9',
    monogram: 'LS',
    features: [
      'Authorized utility license & cloud workflow pack',
      'Fast annotation, sharing & archive organization guide',
      'Windows & macOS setup support included',
      'Delivered cleanly as an instant digital key',
    ],
  },
  {
    id: 'gemini-subscription',
    name: 'Gemini Subscription',
    category: 'AI Tools',
    shortDescription: 'Google AI plan with advanced Gemini models, Workspace integration, and cloud benefits.',
    description:
      'Upgrade your personal Google account with an authorized individual AI subscription. Access advanced Gemini reasoning models across Docs, Gmail, research workflows, and expanded cloud storage.',
    deliveryType: 'Email Invite',
    deliveryEta: '10–20 min',
    warranty: 'Full-term individual plan support',
    basePriceBdt: 1950,
    featured: true,
    inStock: true,
    highlightTag: 'New',
    imageKey: 'prodGemini',
    accentHex: '#1D4ED8',
    monogram: 'GM',
    features: [
      'Activated on your own personal Google account',
      'Deep integration with Gmail, Docs & Drive',
      'Expanded cloud storage & priority model access',
      'Zero shared passwords — complete account privacy',
    ],
  },
  {
    id: 'claude-subscription',
    name: 'Claude Subscription',
    category: 'AI Tools',
    shortDescription: 'Dedicated individual AI plan for long-context writing, coding workflows, and Projects.',
    description:
      'Built for software engineers, researchers, and writers who require extended context windows, Projects knowledge folders, and structured code generation on an authorized individual account.',
    deliveryType: 'Private Account',
    deliveryEta: '10–25 min',
    warranty: 'Full-term individual plan warranty',
    basePriceBdt: 2550,
    featured: true,
    inStock: true,
    imageKey: 'prodClaude',
    accentHex: '#C2410C',
    monogram: 'CL',
    features: [
      'Individual dedicated profile with full chat privacy',
      'Extended context window for PDFs & large repositories',
      'Interactive Artifacts & structured Projects workspace',
      'Fast local BDT billing & renewal assistance',
    ],
  },
  {
    id: 'grammarly-premium',
    name: 'Grammarly Premium',
    category: 'Education',
    shortDescription: 'Individual writing assistant with clarity rewrites, tone coaching, and citation checks.',
    description:
      'Authorized individual Grammarly activation for students, professionals, and researchers. Write crisp proposals, academic papers, and emails with real-time tone adjustments and plagiarism checks.',
    deliveryType: 'Email Invite',
    deliveryEta: '5–15 min',
    warranty: 'Full-term replacement warranty',
    basePriceBdt: 750,
    featured: false,
    inStock: true,
    imageKey: 'prodGrammarly',
    accentHex: '#047857',
    monogram: 'GR',
    features: [
      'Private individual activation — no shared inbox or docs',
      'Full-sentence clarity rewrites & tone guidance',
      'Plagiarism checking & academic citation helper',
      'Works seamlessly in browser, Word & Google Docs',
    ],
  },
  {
    id: 'youtube-premium',
    name: 'YouTube Premium',
    category: 'Streaming',
    shortDescription: 'Ad-free YouTube, background playback, offline downloads, and YouTube Music included.',
    description:
      'Authorized individual activation delivered straight to your personal Google email. Enjoy uninterrupted ad-free viewing across phone, desktop, and smart TV alongside YouTube Music.',
    deliveryType: 'Email Invite',
    deliveryEta: '10–20 min',
    warranty: 'Full-term activation warranty',
    basePriceBdt: 290,
    featured: true,
    inStock: true,
    highlightTag: 'Popular',
    imageKey: 'prodYoutube',
    accentHex: '#DC2626',
    monogram: 'YT',
    features: [
      'Direct activation on your own Google account',
      'Ad-free playback across mobile, web & TV',
      'Background play & offline video downloads',
      'Includes YouTube Music individual benefits',
    ],
  },
  {
    id: 'spotify-premium',
    name: 'Spotify Premium',
    category: 'Streaming',
    shortDescription: 'Ad-free high-quality audio streaming, unlimited skips, and offline playlists.',
    description:
      'Authorized individual Spotify Premium activation on your personal email. Listen offline with lossless-grade audio settings, unlimited skips, and curated daily mixes on all devices.',
    deliveryType: 'Email Invite',
    deliveryEta: '10–20 min',
    warranty: 'Full-term subscription warranty',
    basePriceBdt: 240,
    featured: false,
    inStock: true,
    imageKey: 'prodSpotify',
    accentHex: '#15803D',
    monogram: 'SP',
    features: [
      'Activated cleanly on your own personal Spotify email',
      'Ad-free listening & unlimited track skips',
      'Offline playlist downloads for travel',
      'High-bitrate audio streaming on mobile & desktop',
    ],
  },
  {
    id: 'microsoft-365',
    name: 'Microsoft 365',
    category: 'Productivity',
    shortDescription: 'Word, Excel, PowerPoint, Outlook & 1TB OneDrive cloud storage via authorized license.',
    description:
      'Genuine desktop and mobile Office suite with 1TB personal OneDrive storage. Works across Windows, macOS, iOS, and Android with complete document privacy.',
    deliveryType: 'License Key',
    deliveryEta: '10–20 min',
    warranty: 'Full-term license warranty',
    basePriceBdt: 390,
    featured: false,
    inStock: true,
    imageKey: 'prodM365',
    accentHex: '#4338CA',
    monogram: 'M3',
    features: [
      'Word, Excel, PowerPoint, OneNote & Outlook apps',
      '1TB private OneDrive cloud storage',
      'Works across laptop, tablet & smartphone',
      'Authorized activation with full setup support',
    ],
  },
  {
    id: 'google-one-cloud',
    name: 'Google One 2TB',
    category: 'Cloud & Utilities',
    shortDescription: '2TB private cloud storage across Google Drive, Gmail, and Google Photos.',
    description:
      'Upgrade your existing Google account safely with 2TB expanded capacity. All photos, documents, and backups stay 100% private and visible only to you.',
    deliveryType: 'Email Invite',
    deliveryEta: '10–20 min',
    warranty: 'Full-term storage warranty',
    basePriceBdt: 360,
    featured: false,
    inStock: true,
    imageKey: 'prodGdrive',
    accentHex: '#0369A1',
    monogram: 'G1',
    features: [
      '2TB storage across Drive, Gmail & Photos',
      '100% private — zero file visibility to others',
      'Works on your existing personal Gmail address',
      'Automatic device backup & restore',
    ],
  },
  {
    id: 'other-digital-tools',
    name: 'Other Digital Tools',
    category: 'Productivity',
    shortDescription: 'Custom authorized software licenses, productivity utilities, and digital tool requests.',
    description:
      'Looking for an authorized software license, cloud utility, or productivity tool not listed above? Submit your requirement at checkout or via support and our team will source an eligible individual license with transparent BDT pricing.',
    deliveryType: 'Instant Delivery',
    deliveryEta: '15–45 min',
    warranty: 'Authorized license verification guarantee',
    basePriceBdt: 500,
    featured: false,
    inStock: true,
    highlightTag: 'Custom Request',
    imageKey: 'prodDigitalTools',
    accentHex: '#5B21B6',
    monogram: 'DT',
    features: [
      'Only authorized licenses & eligible plans sourced',
      'Transparent BDT (৳) quote before final fulfillment',
      'Local payment via bKash, Nagad, Rocket or card',
      'Direct support from our Dhaka desk',
    ],
  },
];

export const BUNDLES: BundlePack[] = [
  {
    id: 'bundle-creator-studio',
    name: 'Creator Studio Pack',
    subtitle: 'Design, edit, and publish from one authorized stack',
    productIds: ['canva-premium', 'capcut-premium', 'youtube-premium'],
    includedSummary: 'Canva Premium + CapCut Premium + YouTube Premium',
    durationMonths: 1,
    priceBdt: 890,
    regularPriceBdt: 1060,
    accentHex: '#5B21B6',
    monogram: 'CS',
  },
  {
    id: 'bundle-ai-work',
    name: 'AI & Writing Suite',
    subtitle: 'Research, write, and ship faster with individual access',
    productIds: ['gemini-subscription', 'grammarly-premium', 'microsoft-365'],
    includedSummary: 'Gemini Subscription + Grammarly Premium + Microsoft 365',
    durationMonths: 1,
    priceBdt: 2690,
    regularPriceBdt: 3090,
    accentHex: '#0F172A',
    monogram: 'AI',
  },
  {
    id: 'bundle-stream-cloud',
    name: 'Entertainment & Cloud Pack',
    subtitle: 'Ad-free video, music, and 2TB private backup',
    productIds: ['youtube-premium', 'spotify-premium', 'google-one-cloud'],
    includedSummary: 'YouTube Premium + Spotify Premium + Google One 2TB',
    durationMonths: 1,
    priceBdt: 750,
    regularPriceBdt: 890,
    accentHex: '#1E3A8A',
    monogram: 'EC',
  },
];

export const FALLBACK_COUPONS: Record<string, { discountPercent: number; minOrderBdt: number; description: string }> = {
  SECURE10: { discountPercent: 10, minOrderBdt: 300, description: '10% off orders above ৳300' },
  WELCOME15: { discountPercent: 15, minOrderBdt: 500, description: '15% first-order welcome discount' },
  BUNDLE20: { discountPercent: 20, minOrderBdt: 1500, description: '20% off orders above ৳1,500' },
};

export const TESTIMONIALS = [
  {
    name: 'Tanvir Hossain',
    role: 'Product Designer',
    company: 'Dhaka',
    quote: 'Got my Canva Premium invite and Microsoft 365 license in under 10 minutes using bKash. Zero card declines and everything stayed on my personal email.',
  },
  {
    name: 'Nusrat Jahan',
    role: 'Graduate Researcher',
    company: 'Chattogram',
    quote: 'I switched from chasing international debit cards to securebuy.bold for Grammarly Premium and Gemini Subscription. Renewals are predictable and support is responsive.',
  },
  {
    name: 'Rafiqul Islam',
    role: 'Video Editor',
    company: 'Sylhet',
    quote: 'The Creator Studio Pack saved my team every month. Clean order tracking, private individual plans, and transparent BDT pricing.',
  },
];

export const FAQS = [
  {
    q: 'How fast will I receive my subscription after payment?',
    a: 'Most authorized digital plans including Canva Premium invites, Spotify & YouTube activations, and license keys are delivered within 5–15 minutes after verifying your transaction ID. You can view delivered details directly inside your Account Dashboard.',
  },
  {
    q: 'Which local payment methods do you accept?',
    a: 'We accept bKash, Nagad, Rocket, Upay, and standard Card / Bank transfers in Bangladeshi Taka (BDT ৳). You can also toggle pricing to USD for quick comparison.',
  },
  {
    q: 'Do you sell unauthorized shared accounts?',
    a: 'No. We strictly distribute eligible individual subscriptions, personal email invites, and authorized license keys. We never offer unauthorized shared logins or misrepresent official brand partnerships.',
  },
  {
    q: 'Do subscriptions include a replacement warranty?',
    a: 'Yes. Every eligible order carries full-term support and replacement coverage for the purchased duration. If you experience any activation issue before your expiry date, open a ticket from your Dashboard.',
  },
  {
    q: 'How do I track my order after checkout?',
    a: 'After completing checkout you receive a unique Order Code (for example KV-84A29F). Use the Track Order page anytime to check live fulfillment progress without signing in, or sign in to view full receipts and delivery notes.',
  },
];

export const USD_RATE = 122;

export function formatPrice(amountBdt: number, currency: Currency): string {
  const safe = Math.max(0, Math.round(amountBdt));
  if (currency === 'USD') {
    const usd = safe / USD_RATE;
    return `$${usd.toFixed(2)}`;
  }
  return `৳${safe.toLocaleString('en-US')}`;
}

export function getImageForKey(key: string): string {
  switch (key) {
    case 'prodChatgpt':
      return STORE_IMAGES.prodChatgpt;
    case 'prodCanva':
      return STORE_IMAGES.prodCanva;
    case 'prodCapcut':
      return STORE_IMAGES.prodCapcut;
    case 'prodLightshot':
      return STORE_IMAGES.prodLightshot;
    case 'prodGemini':
      return STORE_IMAGES.prodGemini;
    case 'prodClaude':
      return STORE_IMAGES.prodClaude;
    case 'prodGrammarly':
      return STORE_IMAGES.prodGrammarly;
    case 'prodYoutube':
      return STORE_IMAGES.prodYoutube;
    case 'prodSpotify':
      return STORE_IMAGES.prodSpotify;
    case 'prodM365':
      return STORE_IMAGES.prodM365;
    case 'prodGdrive':
      return STORE_IMAGES.prodGdrive;
    case 'prodDigitalTools':
      return STORE_IMAGES.bundleDark;
    case 'ai':
      return STORE_IMAGES.ai;
    case 'streaming':
      return STORE_IMAGES.streaming;
    case 'design':
      return STORE_IMAGES.design;
    case 'productivity':
      return STORE_IMAGES.productivity;
    case 'bundleDark':
      return STORE_IMAGES.bundleDark;
    case 'hero':
      return STORE_IMAGES.hero;
    default:
      return STORE_IMAGES.hero;
  }
}

export function generateOrderCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `KV-${suffix}`;
}

export function getProductVariants(product: Product): ProductVariant[] {
  if (product.variants && product.variants.length > 0) {
    return product.variants;
  }
  return DEFAULT_VARIANTS(product.deliveryType);
}
