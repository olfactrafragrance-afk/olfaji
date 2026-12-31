import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Copy,
  Check,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Truck,
  ArrowRight,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { supabase } from '../lib/supabase';
import { buildWhatsAppUrl, formatKSh } from '../lib/format';
import { DeliveryZone } from '../types';
import { SectionHeading } from '../components/storefront/SectionHeading';

interface PlacedOrderResult {
  order_number: string;
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  status: string;
}

export const CheckoutPage: React.FC = () => {
  const { items, subtotal, clearCart } = useCart();
  const { settings, configured, refreshStore } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>('chuka_university');
  const [deliveryTown, setDeliveryTown] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [payerPhone, setPayerPhone] = useState('');
  const [paymentReference, setPaymentReference] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedNum, setCopiedNum] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<PlacedOrderResult | null>(null);

  const deliveryFee = useMemo(() => {
    if (deliveryZone === 'outside_chuka') return Number(settings.outside_chuka_fee || 0);
    return 0;
  }, [deliveryZone, settings.outside_chuka_fee]);

  const totalAmount = subtotal + deliveryFee;

  const hasMpesaConfigured =
    settings.mpesa_mode !== 'unconfigured' && Boolean(settings.mpesa_number.trim());

  const handleCopyMpesa = async () => {
    if (!settings.mpesa_number) return;
    try {
      await navigator.clipboard.writeText(settings.mpesa_number);
      setCopiedNum(true);
      setTimeout(() => setCopiedNum(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (items.length === 0) {
      setError('Your bag is empty.');
      return;
    }
    if (!configured || !supabase) {
      setError(
        'Online checkout requires your Supabase database connection. Please configure .env or place your order via WhatsApp.'
      );
      return;
    }
    if (!paymentReference.trim()) {
      setError('Please enter your M-Pesa transaction/confirmation code (pay first before delivery).');
      return;
    }
    if (deliveryZone === 'outside_chuka' && !deliveryTown.trim()) {
      setError('Please specify your town / county for delivery outside Chuka.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = items.map((i) => ({
        product_id: i.product.id,
        quantity: i.quantity,
      }));

      const { data, error: rpcError } = await supabase.rpc('create_order', {
        p_customer_name: customerName.trim(),
        p_customer_phone: customerPhone.trim(),
        p_customer_email: customerEmail.trim(),
        p_delivery_zone: deliveryZone,
        p_delivery_town: deliveryZone === 'outside_chuka' ? deliveryTown.trim() : 'Chuka',
        p_delivery_address: deliveryAddress.trim(),
        p_payment_reference: paymentReference.trim().toUpperCase(),
        p_payer_phone: (payerPhone || customerPhone).trim(),
        p_customer_notes: customerNotes.trim(),
        p_items: payload,
      });

      if (rpcError) throw rpcError;

      setPlacedOrder(data as PlacedOrderResult);
      clearCart();
      await refreshStore();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order could not be placed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    const waConfirm = buildWhatsAppUrl(
      settings.whatsapp_number,
      `Hello Olfaji Fragrances! I just placed order ${placedOrder.order_number} for ${formatKSh(
        placedOrder.total_amount
      )} with M-Pesa code ${paymentReference.trim().toUpperCase()}. Please confirm payment.`
    );
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="card-luxury space-y-6 border-gold-400/40 p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/10">
            <CheckCircle2 className="h-9 w-9 text-emerald-400" />
          </div>
          <h1 className="gold-text font-display text-4xl font-semibold">
            Order Received!
          </h1>
          <p className="text-sm text-ivory-300">
            Thank you for choosing Olfaji Fragrances. Our store manager will verify your payment
            code and prepare your order for dispatch.
          </p>

          <div className="rounded-2xl border border-gold-400/25 bg-[#090806] p-5 text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-ivory-400">Order Number</span>
              <span className="font-mono font-bold text-gold-200">{placedOrder.order_number}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ivory-400">Subtotal</span>
              <span className="text-ivory-100">{formatKSh(placedOrder.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ivory-400">Delivery Fee</span>
              <span className="text-ivory-100">
                {placedOrder.delivery_fee === 0 ? 'FREE' : formatKSh(placedOrder.delivery_fee)}
              </span>
            </div>
            <div className="flex justify-between border-t border-gold-400/15 pt-2 text-base font-semibold">
              <span className="text-ivory-50">Total Paid</span>
              <span className="text-gold-200">{formatKSh(placedOrder.total_amount)}</span>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              to={`/track?order=${encodeURIComponent(placedOrder.order_number)}&phone=${encodeURIComponent(customerPhone)}`}
              className="btn-gold"
            >
              Track My Order
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a href={waConfirm} target="_blank" rel="noreferrer" className="btn-outline-gold">
              <MessageCircle className="h-4 w-4" />
              Confirm on WhatsApp
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <ShoppingBag className="mx-auto mb-3 h-10 w-10 text-gold-400/70" />
        <h1 className="font-display text-4xl text-ivory-50">Your Bag Is Empty</h1>
        <p className="mt-2 text-sm text-ivory-300">
          Add fragrances to your bag before proceeding to checkout.
        </p>
        <Link to="/shop" className="btn-gold mt-6">
          Shop Our Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Pay First • Verified Dispatch"
        title="Checkout"
        subtitle="Free delivery for Chuka University students & nearby residents. Orders outside Chuka include a delivery fee."
      />

      {!settings.store_open && (
        <div className="mx-auto mt-6 max-w-3xl rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-center text-sm text-amber-200">
          The store is currently paused and not accepting new orders. Please check back soon or message us on WhatsApp ({settings.whatsapp_number}).
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Customer, Delivery & Pay-First Payment Form */}
        <div className="space-y-6 lg:col-span-7">
          {/* Customer Details */}
          <div className="card-luxury space-y-4 p-6">
            <h2 className="font-display text-2xl text-gold-200">1. Customer Details</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-luxury">Full Name *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="input-luxury"
                  placeholder="Your full name"
                />
              </div>
              <div>
                <label className="label-luxury">Phone / WhatsApp *</label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="input-luxury"
                  placeholder="07XXXXXXXX"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label-luxury">Email (optional)</label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="input-luxury"
                  placeholder="you@example.com"
                />
              </div>
            </div>
          </div>

          {/* Delivery Zone */}
          <div className="card-luxury space-y-4 p-6">
            <div className="flex items-center gap-2">
              <Truck className="h-5 w-5 text-gold-400" />
              <h2 className="font-display text-2xl text-gold-200">2. Delivery Location</h2>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  id: 'chuka_university' as DeliveryZone,
                  title: 'Chuka University',
                  desc: 'Free delivery to hostels, campus gates, or meeting points.',
                  feeLabel: 'FREE',
                  free: true,
                },
                {
                  id: 'chuka_town' as DeliveryZone,
                  title: 'Chuka Town & Nearby Residents',
                  desc: 'Free delivery around Chuka town, Ndagani, Lowland, and nearby estates.',
                  feeLabel: 'FREE',
                  free: true,
                },
                {
                  id: 'outside_chuka' as DeliveryZone,
                  title: 'Outside Chuka',
                  desc: settings.outside_chuka_note,
                  feeLabel:
                    settings.outside_chuka_fee > 0
                      ? formatKSh(settings.outside_chuka_fee)
                      : 'Confirmed on WhatsApp',
                  free: false,
                },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className={`flex cursor-pointer items-start justify-between gap-4 rounded-xl border p-4 transition ${
                    deliveryZone === opt.id
                      ? 'border-gold-400 bg-gold-400/10'
                      : 'border-gold-400/15 bg-[#090806] hover:border-gold-400/40'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="deliveryZone"
                      checked={deliveryZone === opt.id}
                      onChange={() => setDeliveryZone(opt.id)}
                      className="mt-1 h-4 w-4 accent-[#D4AF37]"
                    />
                    <div>
                      <p className="text-sm font-semibold text-ivory-50">{opt.title}</p>
                      <p className="mt-0.5 text-xs text-ivory-400">{opt.desc}</p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                      opt.free
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-gold-400/15 text-gold-200'
                    }`}
                  >
                    {opt.feeLabel}
                  </span>
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
              {deliveryZone === 'outside_chuka' && (
                <div>
                  <label className="label-luxury">Town / County *</label>
                  <input
                    type="text"
                    required
                    value={deliveryTown}
                    onChange={(e) => setDeliveryTown(e.target.value)}
                    className="input-luxury"
                    placeholder="e.g. Meru, Embu, Nairobi..."
                  />
                </div>
              )}
              <div className={deliveryZone === 'outside_chuka' ? '' : 'sm:col-span-2'}>
                <label className="label-luxury">
                  {deliveryZone === 'chuka_university'
                    ? 'Hostel / Gate / Meeting Point *'
                    : deliveryZone === 'chuka_town'
                    ? 'Estate / Building / Landmark *'
                    : 'Delivery Address / Courier Pickup Stage *'}
                </label>
                <input
                  type="text"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="input-luxury"
                  placeholder="Exact drop-off instructions"
                />
              </div>
            </div>
          </div>

          {/* Pay First Section */}
          <div className="card-luxury space-y-4 border-gold-400/35 p-6">
            <div className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-gold-400" />
              <h2 className="font-display text-2xl text-gold-200">3. Pay First (M-Pesa)</h2>
            </div>

            <div className="rounded-xl border border-gold-400/25 bg-[#090806] p-4 text-sm space-y-2">
              {hasMpesaConfigured ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs uppercase tracking-[0.18em] text-gold-300">
                      {settings.mpesa_mode === 'till'
                        ? 'Lipa na M-Pesa • Buy Goods Till'
                        : settings.mpesa_mode === 'paybill'
                        ? 'Lipa na M-Pesa • Paybill'
                        : 'M-Pesa Send Money'}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyMpesa}
                      className="inline-flex items-center gap-1 text-xs text-gold-300 hover:text-gold-200"
                    >
                      {copiedNum ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedNum ? 'Copied' : 'Copy number'}
                    </button>
                  </div>
                  <p className="font-mono text-xl font-bold text-ivory-50">
                    {settings.mpesa_number}
                  </p>
                  {settings.mpesa_account_name && (
                    <p className="text-xs text-ivory-300">
                      Account / Name:{' '}
                      <span className="font-semibold text-gold-200">
                        {settings.mpesa_account_name}
                      </span>
                    </p>
                  )}
                  <p className="text-xs text-ivory-300">
                    Amount to pay:{' '}
                    <span className="font-semibold text-gold-200">{formatKSh(totalAmount)}</span>
                  </p>
                  {settings.payment_instructions && (
                    <p className="pt-1 text-xs text-ivory-400">{settings.payment_instructions}</p>
                  )}
                </>
              ) : (
                <div className="space-y-2 text-xs leading-relaxed text-ivory-300">
                  <p className="font-semibold text-gold-200">
                    Confirm exact payment number on WhatsApp before paying
                  </p>
                  <p>
                    The store manager has not published an automated M-Pesa Till/Paybill in Store
                    Settings yet. Please message{' '}
                    <a
                      href={buildWhatsAppUrl(
                        settings.whatsapp_number,
                        `Hello Olfaji Fragrances! I'd like to pay ${formatKSh(
                          totalAmount
                        )} for my order. Please send me the M-Pesa details.`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-gold-200 underline"
                    >
                      {settings.whatsapp_number} on WhatsApp
                    </a>{' '}
                    for payment details, then paste your M-Pesa code below.
                  </p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-luxury">M-Pesa Confirmation Code *</label>
                <input
                  type="text"
                  required
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value.toUpperCase())}
                  className="input-luxury font-mono uppercase"
                  placeholder="e.g. UK84ABC123"
                />
              </div>
              <div>
                <label className="label-luxury">Payer M-Pesa Phone</label>
                <input
                  type="tel"
                  value={payerPhone}
                  onChange={(e) => setPayerPhone(e.target.value)}
                  className="input-luxury"
                  placeholder="Same as phone above if blank"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label-luxury">Order Notes (optional)</label>
                <textarea
                  rows={2}
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  className="input-luxury resize-none"
                  placeholder="Preferred delivery time, gift note, or directions..."
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5">
          <div className="card-luxury sticky top-28 space-y-5 border-gold-400/30 p-6">
            <h2 className="font-display text-2xl text-ivory-50">Order Summary</h2>

            <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
              {items.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-3 border-b border-gold-400/10 pb-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ivory-50">{product.name}</p>
                    <p className="text-xs text-ivory-400">
                      {product.size_label ? `${product.size_label} • ` : ''}Qty: {quantity} ×{' '}
                      {formatKSh(product.price)}
                    </p>
                  </div>
                  <span className="shrink-0 font-semibold text-gold-200">
                    {formatKSh(product.price * quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-ivory-300">
                <span>Subtotal</span>
                <span>{formatKSh(subtotal)}</span>
              </div>
              <div className="flex justify-between text-ivory-300">
                <span>Delivery</span>
                <span className={deliveryFee === 0 ? 'font-semibold text-emerald-400' : 'text-ivory-100'}>
                  {deliveryFee === 0 ? 'FREE' : formatKSh(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-gold-400/20 pt-3 text-lg font-bold">
                <span className="text-ivory-50">Total</span>
                <span className="text-gold-200">{formatKSh(totalAmount)}</span>
              </div>
            </div>

            {deliveryZone === 'outside_chuka' && settings.outside_chuka_fee === 0 && (
              <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                Note: The outside-Chuka delivery fee is not yet fixed in Store Settings. We will
                confirm the exact courier/rider fee with you on WhatsApp before dispatch.
              </p>
            )}

            {error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !settings.store_open}
              className="btn-gold w-full py-3.5"
            >
              <ShieldCheck className="h-4 w-4" />
              {submitting ? 'Confirming Order...' : `Submit Paid Order (${formatKSh(totalAmount)})`}
            </button>

            <p className="text-center text-[11px] leading-relaxed text-ivory-400">
              By placing this order, you confirm that payment has been sent. Orders are dispatched
              after payment verification.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
};
