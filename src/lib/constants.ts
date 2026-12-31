import { StoreSettings } from '../types';

export const BRAND_CONTACTS = {
  brandName: 'Olfaji Fragrances',
  ownerName: 'Wanjiru',
  location: 'Chuka, Kenya',
  email: 'olfactrafragrance@gmail.com',
  tiktokUsername: 'olfactra.fragranc',
  whatsappNumber: '0713004245',
};

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  id: 1,
  brand_name: BRAND_CONTACTS.brandName,
  owner_name: BRAND_CONTACTS.ownerName,
  location: BRAND_CONTACTS.location,
  contact_email: BRAND_CONTACTS.email,
  tiktok_username: BRAND_CONTACTS.tiktokUsername,
  whatsapp_number: BRAND_CONTACTS.whatsappNumber,
  outside_chuka_fee: 0,
  chuka_delivery_note: 'Free delivery for Chuka University students and nearby Chuka residents.',
  outside_chuka_note: 'Delivery outside Chuka attracts a delivery fee confirmed before dispatch.',
  mpesa_mode: 'unconfigured',
  mpesa_number: '',
  mpesa_account_name: '',
  payment_instructions: '',
  announcement_text:
    'Free delivery for Chuka University students & nearby residents • Pay first, then delivery is dispatched',
  store_open: true,
};

export const COLLECTION_CARDS = [
  {
    key: 'designer_perfume' as const,
    title: 'Designer Perfumes',
    tagline: 'Iconic scents, timeless luxury.',
    description:
      'Explore an exciting selection of designer fragrances for men and women. Discover sophisticated, fresh, floral, woody and captivating scents.',
    image: '/images/collection-designer.jpg',
    cta: 'Shop Designer Perfumes',
  },
  {
    key: 'perfume_oil' as const,
    title: 'Perfume Oils',
    tagline: 'Long-lasting. Concentrated. Divine.',
    description:
      'Experience concentrated fragrance oils in carefully selected scent profiles. Perfect for customers who appreciate intimate, rich fragrance experiences.',
    image: '/images/collection-oils.jpg',
    cta: 'Shop Perfume Oils',
  },
  {
    key: 'custom_blend' as const,
    title: 'Custom Fragrance Blends',
    tagline: 'The best of both worlds.',
    description:
      'Your fragrance, your rules. Combine selected designer perfumes and perfume oils to create a personalised scent that reflects your taste.',
    image: '/images/collection-blends.jpg',
    cta: 'Build Your Blend',
  },
];

export const SCENT_PROFILES = [
  'Sweet and warm',
  'Fresh and aquatic',
  'Floral and romantic',
  'Woody and smoky',
  'Spicy and bold',
  'Oud and oriental',
  'Citrus and energetic',
  'Not sure — help me choose',
];

export const BLEND_INTENSITIES = [
  { label: 'Light & Soft', detail: 'Airy everyday skin scent' },
  { label: 'Moderate', detail: 'Balanced projection for class & work' },
  { label: 'Bold & Lasting', detail: 'Noticeable trail for evenings & events' },
  { label: 'Extrait Concentration', detail: 'Maximum richness & longevity' },
];

export const BLEND_SIZES = ['10ml', '30ml', '50ml', '100ml'];
