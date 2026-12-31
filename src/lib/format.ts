import {
  BlendRequestStatus,
  DeliveryZone,
  OrderStatus,
  ProductCategory,
  ScentRequestStatus,
} from '../types';

export function formatKSh(amount: number | string | null | undefined): string {
  const num = Number(amount ?? 0);
  if (Number.isNaN(num)) return 'KSh 0';
  return `KSh ${num.toLocaleString('en-KE', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function normalizeKenyanPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('254')) return digits;
  if (digits.startsWith('0') && digits.length >= 10) return `254${digits.slice(1)}`;
  if (digits.length === 9 && (digits.startsWith('7') || digits.startsWith('1'))) {
    return `254${digits}`;
  }
  return digits;
}

export function buildWhatsAppUrl(phone: string, message?: string): string {
  const normalized = normalizeKenyanPhone(phone);
  const base = `https://wa.me/${normalized}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function buildTikTokUrl(username: string): string {
  const clean = username.replace(/^@/, '').trim();
  return `https://www.tiktok.com/@${clean}`;
}

export function formatDate(dateString: string): string {
  try {
    return new Intl.DateTimeFormat('en-KE', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(dateString));
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateString: string): string {
  try {
    return new Intl.DateTimeFormat('en-KE', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(dateString));
  } catch {
    return dateString;
  }
}

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  designer_perfume: 'Designer Perfume',
  perfume_oil: 'Perfume Oil',
  custom_blend: 'Custom Blend',
  gift_set: 'Gift Set',
};

export const CATEGORY_SHORT_LABELS: Record<ProductCategory, string> = {
  designer_perfume: 'Designer',
  perfume_oil: 'Perfume Oil',
  custom_blend: 'Blend',
  gift_set: 'Gift Set',
};

export const DELIVERY_ZONE_LABELS: Record<DeliveryZone, string> = {
  chuka_university: 'Chuka University (Free Delivery)',
  chuka_town: 'Chuka Town & Nearby (Free Delivery)',
  outside_chuka: 'Outside Chuka (Paid Delivery)',
};

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string; stepIndex: number }
> = {
  awaiting_verification: {
    label: 'Awaiting Payment Verification',
    badgeClass: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
    stepIndex: 0,
  },
  payment_confirmed: {
    label: 'Payment Confirmed',
    badgeClass: 'border-sky-500/40 bg-sky-500/10 text-sky-300',
    stepIndex: 1,
  },
  preparing: {
    label: 'Preparing Your Order',
    badgeClass: 'border-gold-400/50 bg-gold-400/15 text-gold-200',
    stepIndex: 2,
  },
  out_for_delivery: {
    label: 'Out for Delivery',
    badgeClass: 'border-purple-500/40 bg-purple-500/10 text-purple-300',
    stepIndex: 3,
  },
  delivered: {
    label: 'Delivered',
    badgeClass: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
    stepIndex: 4,
  },
  cancelled: {
    label: 'Cancelled',
    badgeClass: 'border-rose-500/40 bg-rose-500/10 text-rose-300',
    stepIndex: -1,
  },
};

export const BLEND_STATUS_META: Record<
  BlendRequestStatus,
  { label: string; badgeClass: string }
> = {
  new: { label: 'New Request', badgeClass: 'border-amber-500/40 bg-amber-500/10 text-amber-300' },
  consulting: { label: 'Consulting', badgeClass: 'border-sky-500/40 bg-sky-500/10 text-sky-300' },
  quoted: { label: 'Quoted', badgeClass: 'border-gold-400/50 bg-gold-400/15 text-gold-200' },
  in_progress: { label: 'Blending', badgeClass: 'border-purple-500/40 bg-purple-500/10 text-purple-300' },
  completed: { label: 'Completed', badgeClass: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300' },
  cancelled: { label: 'Cancelled', badgeClass: 'border-rose-500/40 bg-rose-500/10 text-rose-300' },
};

export const SCENT_REQUEST_STATUS_META: Record<
  ScentRequestStatus,
  { label: string; badgeClass: string }
> = {
  pending: { label: 'Pending Review', badgeClass: 'border-amber-500/40 bg-amber-500/10 text-amber-300' },
  considering: { label: 'Considering', badgeClass: 'border-sky-500/40 bg-sky-500/10 text-sky-300' },
  added: { label: 'Added to Store', badgeClass: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300' },
  declined: { label: 'Declined', badgeClass: 'border-rose-500/40 bg-rose-500/10 text-rose-300' },
};

export function generateRequestCode(prefix = 'BLD'): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${out}`;
}
