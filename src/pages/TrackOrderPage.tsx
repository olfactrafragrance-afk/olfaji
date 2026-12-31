import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  MessageCircle,
  Package,
  Search,
  Truck,
  XCircle,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useStore } from '../context/StoreContext';
import { TrackedOrder } from '../types';
import {
  buildWhatsAppUrl,
  DELIVERY_ZONE_LABELS,
  formatDateTime,
  formatKSh,
  ORDER_STATUS_META,
} from '../lib/format';
import { SectionHeading } from '../components/storefront/SectionHeading';

const STEPS = [
  { key: 'awaiting_verification', label: 'Awaiting Verification', icon: Clock },
  { key: 'payment_confirmed', label: 'Payment Confirmed', icon: CheckCircle2 },
  { key: 'preparing', label: 'Preparing Order', icon: Package },
  { key: 'out_for_delivery', label: 'Out for Delivery', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle2 },
];

export const TrackOrderPage: React.FC = () => {
  const { settings, configured } = useStore();
  const [searchParams] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get('order') || '');
  const [phone, setPhone] = useState(searchParams.get('phone') || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const performLookup = async (num: string, ph: string) => {
    setError(null);
    setOrder(null);
    if (!configured || !supabase) {
      setError('Order tracking requires your Supabase project to be connected.');
      return;
    }
    setLoading(true);
    try {
      const { data, error: rpcError } = await supabase.rpc('track_order', {
        p_order_number: num.trim(),
        p_phone: ph.trim(),
      });
      if (rpcError) throw rpcError;
      if (!data) {
        setError('No matching order found. Please double-check your Order Number and Phone Number.');
      } else {
        setOrder(data as TrackedOrder);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to look up order.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const o = searchParams.get('order');
    const p = searchParams.get('phone');
    if (o && p && configured) {
      void performLookup(o, p);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [configured]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void performLookup(orderNumber, phone);
  };

  const activeStep = order ? ORDER_STATUS_META[order.status].stepIndex : -1;

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Live Order Status"
        title="Track Your Order"
        subtitle="Enter your order number (e.g. OLF-XXXXXX) and the phone number used at checkout."
      />

      <form
        onSubmit={handleSubmit}
        className="card-luxury mx-auto mt-10 grid max-w-2xl grid-cols-1 gap-4 p-6 sm:grid-cols-12 sm:items-end"
      >
        <div className="sm:col-span-5">
          <label className="label-luxury">Order Number</label>
          <input
            type="text"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
            className="input-luxury font-mono uppercase"
            placeholder="OLF-XXXXXX"
          />
        </div>
        <div className="sm:col-span-4">
          <label className="label-luxury">Phone Number</label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="input-luxury"
            placeholder="07XXXXXXXX"
          />
        </div>
        <button type="submit" disabled={loading} className="btn-gold sm:col-span-3 py-3">
          <Search className="h-4 w-4" />
          {loading ? 'Checking...' : 'Track'}
        </button>
      </form>

      {error && (
        <div className="mx-auto mt-6 max-w-2xl rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-center text-sm text-rose-200">
          {error}
        </div>
      )}

      {order && (
        <div className="card-luxury mt-10 space-y-6 border-gold-400/30 p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gold-400/15 pb-5">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-ivory-400">Order Reference</p>
              <h2 className="font-mono text-2xl font-bold text-gold-200">{order.order_number}</h2>
              <p className="mt-1 text-xs text-ivory-400">
                Placed {formatDateTime(order.created_at)}
              </p>
            </div>
            <span
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
                ORDER_STATUS_META[order.status].badgeClass
              }`}
            >
              {ORDER_STATUS_META[order.status].label}
            </span>
          </div>

          {order.status === 'cancelled' ? (
            <div className="flex items-center gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
              <XCircle className="h-6 w-6 shrink-0" />
              <div>
                <p className="font-semibold">This order was cancelled.</p>
                {order.admin_notes && <p className="mt-0.5 text-xs">{order.admin_notes}</p>}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
              {STEPS.map((step, idx) => {
                const Icon = step.icon;
                const done = idx <= activeStep;
                return (
                  <div
                    key={step.key}
                    className={`flex flex-col items-center rounded-xl border p-3 text-center transition ${
                      done
                        ? 'border-gold-400/60 bg-gold-400/10 text-gold-200'
                        : 'border-gold-400/10 bg-[#090806] text-ivory-400'
                    }`}
                  >
                    <Icon className={`mb-1.5 h-5 w-5 ${done ? 'text-gold-400' : 'text-ivory-400/50'}`} />
                    <span className="text-[11px] font-medium leading-tight">{step.label}</span>
                  </div>
                );
              })}
            </div>
          )}

          {order.admin_notes && order.status !== 'cancelled' && (
            <div className="rounded-xl border border-gold-400/20 bg-gold-400/5 p-4 text-sm text-gold-100">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-300">
                Note from Store Manager
              </p>
              <p className="mt-1">{order.admin_notes}</p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2 rounded-2xl border border-gold-400/15 bg-[#090806] p-4 text-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-300">
                Delivery Details
              </p>
              <p className="font-medium text-ivory-50">{order.customer_name}</p>
              <p className="text-ivory-300">{DELIVERY_ZONE_LABELS[order.delivery_zone]}</p>
              <p className="text-ivory-400">
                {order.delivery_address}
                {order.delivery_town ? `, ${order.delivery_town}` : ''}
              </p>
              <p className="pt-1 text-xs text-ivory-400">
                M-Pesa Ref:{' '}
                <span className="font-mono text-gold-200">{order.payment_reference}</span>
              </p>
            </div>

            <div className="space-y-2 rounded-2xl border border-gold-400/15 bg-[#090806] p-4 text-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-300">
                Items Ordered
              </p>
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between gap-2 text-xs text-ivory-200">
                  <span>
                    {item.product_name} {item.product_size ? `(${item.product_size})` : ''} ×{' '}
                    {item.quantity}
                  </span>
                  <span className="text-gold-200">{formatKSh(item.line_total)}</span>
                </div>
              ))}
              <div className="space-y-1 border-t border-gold-400/15 pt-2 text-xs">
                <div className="flex justify-between text-ivory-400">
                  <span>Delivery</span>
                  <span>{order.delivery_fee === 0 ? 'FREE' : formatKSh(order.delivery_fee)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-gold-200">
                  <span>Total</span>
                  <span>{formatKSh(order.total_amount)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center">
            <a
              href={buildWhatsAppUrl(
                settings.whatsapp_number,
                `Hello Olfaji Fragrances! I'd like an update on my order ${order.order_number}.`
              )}
              target="_blank"
              rel="noreferrer"
              className="btn-outline-gold"
            >
              <MessageCircle className="h-4 w-4" />
              Need Help? Chat on WhatsApp
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
