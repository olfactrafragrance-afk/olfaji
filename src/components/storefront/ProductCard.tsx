import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Sparkles, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { Product } from '../../types';
import { CATEGORY_LABELS, formatKSh } from '../../lib/format';
import { useCart } from '../../context/CartContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addItem } = useCart();

  const outOfStock = product.stock_quantity <= 0;
  const lowStock = !outOfStock && product.stock_quantity <= (product.low_stock_threshold ?? 3);

  const notesSummary = [product.top_notes, product.middle_notes, product.base_notes]
    .filter(Boolean)
    .join(' • ');

  return (
    <article className="card-luxury group flex flex-col overflow-hidden hover:border-gold-400/50 hover:shadow-gold">
      {/* Image */}
      <Link
        to={`/product/${product.id}`}
        className="relative aspect-[4/4] w-full overflow-hidden bg-[#090806]"
      >
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#15110C] to-[#080705] p-6 text-center">
            <Sparkles className="mb-2 h-8 w-8 text-gold-400/50" />
            <span className="font-display text-xl text-gold-200/70">Olfaji</span>
            <span className="text-[11px] uppercase tracking-[0.2em] text-ivory-400">
              {CATEGORY_LABELS[product.category]}
            </span>
          </div>
        )}

        {/* Top badges */}
        <div className="absolute left-3 right-3 top-3 flex items-start justify-between gap-2">
          <span className="rounded-full border border-gold-400/35 bg-black/75 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-gold-200 backdrop-blur-sm">
            {CATEGORY_LABELS[product.category]}
          </span>
          {product.is_featured && (
            <span className="rounded-full bg-gold-gradient px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-black">
              Featured
            </span>
          )}
        </div>

        {/* Stock pill overlay */}
        <div className="absolute bottom-3 left-3">
          {outOfStock ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/40 bg-black/85 px-2.5 py-1 text-[11px] font-medium text-rose-300 backdrop-blur-sm">
              <XCircle className="h-3.5 w-3.5" />
              Out of stock
            </span>
          ) : lowStock ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/50 bg-black/85 px-2.5 py-1 text-[11px] font-medium text-amber-300 backdrop-blur-sm">
              <AlertTriangle className="h-3.5 w-3.5" />
              Only {product.stock_quantity} in stock
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-black/85 px-2.5 py-1 text-[11px] font-medium text-emerald-300 backdrop-blur-sm">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {product.stock_quantity} in stock
            </span>
          )}
        </div>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            {product.brand && (
              <p className="truncate text-[11px] uppercase tracking-[0.18em] text-gold-300/80">
                {product.brand}
              </p>
            )}
            <Link to={`/product/${product.id}`}>
              <h3 className="truncate font-display text-2xl font-medium text-ivory-50 transition group-hover:text-gold-200">
                {product.name}
              </h3>
            </Link>
          </div>
          {product.size_label && (
            <span className="shrink-0 rounded-md border border-gold-400/20 bg-gold-400/5 px-2 py-0.5 text-xs text-ivory-200">
              {product.size_label}
            </span>
          )}
        </div>

        {product.description && (
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ivory-300">
            {product.description}
          </p>
        )}

        {notesSummary && (
          <p className="mt-3 line-clamp-1 border-t border-gold-400/10 pt-2.5 text-[11px] text-ivory-400">
            <span className="font-medium text-gold-300/85">Notes:</span> {notesSummary}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-ivory-400">Price</p>
            <p className="text-lg font-semibold text-gold-200">{formatKSh(product.price)}</p>
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addItem(product, 1)}
            className="btn-gold px-4 py-2.5 text-xs"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {outOfStock ? 'Sold Out' : 'Add to Bag'}
          </button>
        </div>
      </div>
    </article>
  );
};
