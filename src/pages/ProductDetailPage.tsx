import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Truck,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { buildWhatsAppUrl, CATEGORY_LABELS, formatKSh } from '../lib/format';
import { ProductCard } from '../components/storefront/ProductCard';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { products, settings, loading } = useStore();
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);

  const product = useMemo(() => products.find((p) => p.id === id), [products, id]);

  const related = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.id !== product.id && p.category === product.category)
      .slice(0, 4);
  }, [products, product]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="h-[460px] animate-pulse rounded-2xl border border-gold-400/15 bg-[#0D0B09]" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <Sparkles className="mx-auto mb-3 h-10 w-10 text-gold-400/80" />
        <h1 className="font-display text-4xl text-ivory-50">Fragrance Not Found</h1>
        <p className="mt-2 text-sm text-ivory-300">
          This item may have been removed or is currently unavailable.
        </p>
        <Link to="/shop" className="btn-gold mt-6">
          Back to Collection
        </Link>
      </div>
    );
  }

  const outOfStock = product.stock_quantity <= 0;
  const lowStock = !outOfStock && product.stock_quantity <= (product.low_stock_threshold ?? 3);

  const waHref = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Hello Olfaji Fragrances! I'm interested in "${product.name}" (${product.size_label || 'standard'}) priced at ${formatKSh(product.price)}.`
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        to="/shop"
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-gold-300 transition hover:text-gold-200"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Shop
      </Link>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Product Image */}
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-3xl border border-gold-400/25 bg-[#0D0B09]">
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.name}
                className="aspect-square w-full object-cover"
              />
            ) : (
              <div className="flex aspect-square w-full flex-col items-center justify-center bg-gradient-to-b from-[#17130D] to-[#080705] p-10 text-center">
                <Sparkles className="mb-3 h-14 w-14 text-gold-400/50" />
                <p className="font-display text-3xl text-gold-200">{product.name}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.2em] text-ivory-400">
                  {CATEGORY_LABELS[product.category]}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Product Details & Spec Table */}
        <div className="flex flex-col lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-gold-400/35 bg-gold-400/10 px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-gold-200">
                {CATEGORY_LABELS[product.category]}
              </span>
              {product.brand && (
                <span className="text-xs uppercase tracking-[0.2em] text-ivory-400">
                  {product.brand}
                </span>
              )}
            </div>

            <h1 className="gold-text mt-3 font-display text-4xl font-semibold sm:text-5xl">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-4">
              <p className="text-3xl font-bold text-gold-200">{formatKSh(product.price)}</p>
              {outOfStock ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-rose-500/10 px-3 py-1 text-xs font-medium text-rose-300">
                  <XCircle className="h-4 w-4" />
                  Out of stock
                </span>
              ) : lowStock ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
                  <AlertTriangle className="h-4 w-4" />
                  Only {product.stock_quantity} left in stock
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  {product.stock_quantity} in stock
                </span>
              )}
            </div>
          </div>

          {product.description && (
            <p className="text-sm leading-relaxed text-ivory-200 sm:text-base">
              {product.description}
            </p>
          )}

          {/* Specification Table matching Wanjiru's exact Product Information sheet */}
          <div className="overflow-hidden rounded-2xl border border-gold-400/20 bg-[#0D0B09]">
            <div className="border-b border-gold-400/15 bg-gold-400/5 px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold-200">
              Product Information
            </div>
            <dl className="divide-y divide-gold-400/10 text-sm">
              <div className="grid grid-cols-3 gap-4 px-5 py-3">
                <dt className="text-ivory-400">Category</dt>
                <dd className="col-span-2 text-ivory-100">{CATEGORY_LABELS[product.category]}</dd>
              </div>
              {product.size_label && (
                <div className="grid grid-cols-3 gap-4 px-5 py-3">
                  <dt className="text-ivory-400">Size</dt>
                  <dd className="col-span-2 text-ivory-100">{product.size_label}</dd>
                </div>
              )}
              {product.scent_family && (
                <div className="grid grid-cols-3 gap-4 px-5 py-3">
                  <dt className="text-ivory-400">Scent Profile</dt>
                  <dd className="col-span-2 text-ivory-100">{product.scent_family}</dd>
                </div>
              )}
              {product.top_notes && (
                <div className="grid grid-cols-3 gap-4 px-5 py-3">
                  <dt className="text-ivory-400">Top Notes</dt>
                  <dd className="col-span-2 text-ivory-100">{product.top_notes}</dd>
                </div>
              )}
              {product.middle_notes && (
                <div className="grid grid-cols-3 gap-4 px-5 py-3">
                  <dt className="text-ivory-400">Middle Notes</dt>
                  <dd className="col-span-2 text-ivory-100">{product.middle_notes}</dd>
                </div>
              )}
              {product.base_notes && (
                <div className="grid grid-cols-3 gap-4 px-5 py-3">
                  <dt className="text-ivory-400">Base Notes</dt>
                  <dd className="col-span-2 text-ivory-100">{product.base_notes}</dd>
                </div>
              )}
              <div className="grid grid-cols-3 gap-4 px-5 py-3">
                <dt className="text-ivory-400">Availability</dt>
                <dd className="col-span-2 font-medium text-ivory-100">
                  {outOfStock ? 'Out of stock' : `${product.stock_quantity} available in stock`}
                </dd>
              </div>
            </dl>
          </div>

          {/* Quantity & Actions */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {!outOfStock && (
              <div className="flex items-center justify-between rounded-full border border-gold-400/30 bg-[#0D0B09] px-2 py-1.5 sm:w-36">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-ivory-200 hover:bg-gold-400/10 hover:text-gold-200"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="text-sm font-semibold text-ivory-50">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.stock_quantity, q + 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-ivory-200 hover:bg-gold-400/10 hover:text-gold-200"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addItem(product, qty)}
              className="btn-gold flex-1 py-3.5"
            >
              <ShoppingBag className="h-4 w-4" />
              {outOfStock ? 'Currently Out of Stock' : `Add to Bag — ${formatKSh(product.price * qty)}`}
            </button>

            <a href={waHref} target="_blank" rel="noreferrer" className="btn-outline-gold py-3.5">
              <MessageCircle className="h-4 w-4" />
              Inquire
            </a>
          </div>

          {/* Delivery Policy Reminder */}
          <div className="flex items-start gap-3 rounded-2xl border border-gold-400/15 bg-[#0D0B09] p-4 text-xs text-ivory-300">
            <Truck className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" />
            <div className="space-y-1">
              <p className="font-semibold text-ivory-100">
                Free Delivery in Chuka &amp; Chuka University
              </p>
              <p>
                Payment is required before delivery is dispatched. Outside Chuka deliveries carry
                a delivery fee shown clearly at checkout.
              </p>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20 border-t border-gold-400/15 pt-14">
          <h2 className="gold-text font-display text-3xl font-semibold">
            You May Also Like
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
