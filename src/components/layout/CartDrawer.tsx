import React from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { CATEGORY_SHORT_LABELS, formatKSh } from '../../lib/format';

export const CartDrawer: React.FC = () => {
  const { items, isOpen, closeCart, updateQuantity, removeItem, subtotal, totalItems } = useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Drawer */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-gold-400/25 bg-[#0A0806] shadow-2xl">
        <div className="flex items-center justify-between border-b border-gold-400/20 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-gold-400" />
            <h2 className="font-display text-2xl font-medium text-ivory-50">
              Your Bag <span className="text-sm font-sans text-gold-300">({totalItems})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-gold-400/20 text-ivory-300 transition hover:border-gold-400 hover:text-gold-200"
            aria-label="Close bag"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-gold-400/25 bg-gold-400/5">
                <ShoppingBag className="h-7 w-7 text-gold-300/80" />
              </div>
              <h3 className="font-display text-2xl text-ivory-100">Your bag is empty</h3>
              <p className="mt-2 max-w-xs text-sm text-ivory-300">
                Explore our collection or request a personalised fragrance blend crafted for you.
              </p>
              <Link to="/shop" onClick={closeCart} className="btn-gold mt-6">
                Shop Collection
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="flex gap-4 rounded-2xl border border-gold-400/15 bg-[#120F0B] p-3.5"
                >
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-gold-400/15 bg-[#080705]">
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-gold-300/60">
                        Olfaji
                      </div>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="truncate font-display text-lg font-medium text-ivory-50">
                          {product.name}
                        </h4>
                        <button
                          type="button"
                          onClick={() => removeItem(product.id)}
                          className="text-ivory-400 transition hover:text-rose-400"
                          aria-label={`Remove ${product.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-xs text-ivory-400">
                        {CATEGORY_SHORT_LABELS[product.category]}
                        {product.size_label ? ` • ${product.size_label}` : ''} •{' '}
                        <span className="text-gold-300/90">{product.stock_quantity} in stock</span>
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-gold-400/25 bg-[#080705]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          className="flex h-7 w-7 items-center justify-center text-ivory-200 hover:text-gold-200"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold text-ivory-50">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          disabled={quantity >= product.stock_quantity}
                          className="flex h-7 w-7 items-center justify-center text-ivory-200 hover:text-gold-200 disabled:opacity-40"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-gold-200">
                        {formatKSh(product.price * quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-gold-400/20 bg-[#0D0B08] px-6 py-5 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-ivory-300">
                <span>Subtotal</span>
                <span className="font-semibold text-ivory-50">{formatKSh(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-ivory-400">
                <span>Delivery (Chuka &amp; Chuka Univ.)</span>
                <span className="text-emerald-400 font-medium">FREE</span>
              </div>
              <p className="text-[11px] text-ivory-400/90">
                Outside Chuka delivery fee &amp; pay-first instructions are calculated at checkout.
              </p>
            </div>
            <Link
              to="/checkout"
              onClick={closeCart}
              className="btn-gold w-full py-3.5"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
};
