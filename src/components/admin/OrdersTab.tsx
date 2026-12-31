import React, { useMemo, useState } from 'react';
import { MessageCircle, Search, ShoppingBag } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Order, OrderStatus } from '../../types';
import {
  buildWhatsAppUrl,
  DELIVERY_ZONE_LABELS,
  formatDateTime,
  formatKSh,
  ORDER_STATUS_META,
} from '../../lib/format';

interface OrdersTabProps {
  orders: Order[];
  onRefresh: () => Promise<void>;
}

const STATUS_OPTIONS = Object.keys(ORDER_STATUS_META) as OrderStatus[];

export const OrdersTab: React.FC<OrdersTabProps> = ({ orders, onRefresh }) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (q) {
        const hay = `${o.order_number} ${o.customer_name} ${o.customer_phone} ${o.payment_reference} ${o.delivery_address}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, search, statusFilter]);

  const updateOrder = async (order: Order, nextStatus: OrderStatus) => {
    if (!supabase) return;
    setError(null);
    setUpdatingId(order.id);
    try {
      const note = notesDraft[order.id] ?? order.admin_notes;
      const { error: rpcErr } = await supabase.rpc('admin_update_order_status', {
        p_order_id: order.id,
        p_new_status: nextStatus,
        p_admin_notes: note,
      });
      if (rpcErr) throw rpcErr;
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update order status.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl text-ivory-50">Orders &amp; Payment Verification</h2>
        <p className="text-xs text-ivory-400">
          Verify M-Pesa codes first, then move orders to Preparing → Out for Delivery → Delivered. Cancelling automatically restores stock.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setStatusFilter('all')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
            statusFilter === 'all'
              ? 'bg-gold-gradient text-black font-semibold'
              : 'border border-gold-400/20 text-ivory-300 hover:border-gold-400/50'
          }`}
        >
          All ({orders.length})
        </button>
        {STATUS_OPTIONS.map((st) => {
          const count = orders.filter((o) => o.status === st).length;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
                statusFilter === st
                  ? 'bg-gold-gradient text-black font-semibold'
                  : 'border border-gold-400/20 text-ivory-300 hover:border-gold-400/50'
              }`}
            >
              {ORDER_STATUS_META[st].label} ({count})
            </button>
          );
        })}
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-400/70" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search order #, phone, name, M-Pesa code..."
          className="input-luxury pl-10"
        />
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="card-luxury p-12 text-center">
          <ShoppingBag className="mx-auto mb-3 h-8 w-8 text-gold-400/60" />
          <h3 className="font-display text-2xl text-ivory-50">No orders yet</h3>
          <p className="mt-1 text-sm text-ivory-400">
            Real customer orders will appear here immediately after checkout.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const meta = ORDER_STATUS_META[order.status];
            const waMsg = `Hello ${order.customer_name}! Regarding your Olfaji Fragrances order ${order.order_number} (${formatKSh(
              order.total_amount
            )}): Status is now "${meta.label}".`;
            return (
              <div key={order.id} className="card-luxury space-y-4 p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gold-400/15 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-lg font-bold text-gold-200">
                        {order.order_number}
                      </span>
                      <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}>
                        {meta.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-ivory-400">
                      {formatDateTime(order.created_at)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-gold-200">{formatKSh(order.total_amount)}</p>
                    <p className="text-[11px] text-ivory-400">
                      Items {formatKSh(order.subtotal)} • Delivery{' '}
                      {order.delivery_fee === 0 ? 'FREE' : formatKSh(order.delivery_fee)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 text-sm">
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-gold-300">Customer &amp; Delivery</p>
                    <p className="font-semibold text-ivory-50">{order.customer_name}</p>
                    <p className="text-xs text-ivory-300">{order.customer_phone}</p>
                    <p className="text-xs text-ivory-300">{DELIVERY_ZONE_LABELS[order.delivery_zone]}</p>
                    <p className="text-xs text-ivory-400">
                      {order.delivery_address}
                      {order.delivery_town ? `, ${order.delivery_town}` : ''}
                    </p>
                    {order.customer_notes && (
                      <p className="pt-1 text-xs italic text-gold-200/80">
                        “{order.customer_notes}”
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-gold-300">Payment &amp; Items</p>
                    <p className="text-xs text-ivory-200">
                      M-Pesa Code:{' '}
                      <span className="rounded bg-gold-400/15 px-2 py-0.5 font-mono font-bold text-gold-200">
                        {order.payment_reference}
                      </span>
                    </p>
                    <p className="text-xs text-ivory-400">Payer Phone: {order.payer_phone}</p>
                    <div className="mt-2 space-y-1 border-t border-gold-400/10 pt-2">
                      {(order.order_items ?? []).map((item, idx) => (
                        <div key={idx} className="flex justify-between text-xs text-ivory-200">
                          <span>
                            {item.product_name} {item.product_size ? `(${item.product_size})` : ''} × {item.quantity}
                          </span>
                          <span>{formatKSh(item.line_total)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-gold-300">Manage Order</p>
                    <select
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(e) => void updateOrder(order, e.target.value as OrderStatus)}
                      className="input-luxury py-2 text-xs"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {ORDER_STATUS_META[st].label}
                        </option>
                      ))}
                    </select>
                    <textarea
                      rows={2}
                      value={notesDraft[order.id] ?? order.admin_notes}
                      onChange={(e) =>
                        setNotesDraft((prev) => ({ ...prev, [order.id]: e.target.value }))
                      }
                      placeholder="Manager note shown to customer on /track..."
                      className="input-luxury resize-none py-2 text-xs"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={updatingId === order.id}
                        onClick={() => void updateOrder(order, order.status)}
                        className="btn-outline-gold flex-1 py-2 text-xs"
                      >
                        Save Note
                      </button>
                      <a
                        href={buildWhatsAppUrl(order.customer_phone, waMsg)}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-gold flex-1 py-2 text-xs"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
