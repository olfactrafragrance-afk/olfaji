import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Sparkles, MessageCircle, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCategory } from '../types';
import { buildWhatsAppUrl, CATEGORY_LABELS } from '../lib/format';
import { ProductCard } from '../components/storefront/ProductCard';
import { SectionHeading } from '../components/storefront/SectionHeading';

export const ShopPage: React.FC = () => {
  const { products, loading, settings } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = (searchParams.get('category') as ProductCategory | 'all') || 'all';
  const initialQuery = searchParams.get('q') || '';

  const [category, setCategory] = useState<ProductCategory | 'all'>(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'newest'>('featured');

  const handleCategoryChange = (next: ProductCategory | 'all') => {
    setCategory(next);
    const params = new URLSearchParams(searchParams);
    if (next === 'all') params.delete('category');
    else params.set('category', next);
    setSearchParams(params);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (inStockOnly && p.stock_quantity <= 0) return false;
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.description} ${p.scent_family} ${p.top_notes} ${p.middle_notes} ${p.base_notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'newest') {
      return [...list].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    }
    return list;
  }, [products, category, inStockOnly, query, sortBy]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="The Collection"
        title="Shop Olfaji Fragrances"
        subtitle="Browse real-time stock of designer perfumes, concentrated perfume oils, custom blends, and gift sets. Free delivery within Chuka & Chuka University."
      />

      {/* Filter Toolbar */}
      <div className="mt-10 space-y-4 rounded-2xl border border-gold-400/20 bg-[#0D0B09] p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleCategoryChange('all')}
            className={`rounded-full px-4 py-2 text-xs font-medium transition ${
              category === 'all'
                ? 'bg-gold-gradient text-black font-semibold'
                : 'border border-gold-400/25 text-ivory-200 hover:border-gold-400/60'
            }`}
          >
            All ({products.length})
          </button>
          {(Object.keys(CATEGORY_LABELS) as ProductCategory[]).map((cat) => {
            const count = products.filter((p) => p.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                  category === cat
                    ? 'bg-gold-gradient text-black font-semibold'
                    : 'border border-gold-400/25 text-ivory-200 hover:border-gold-400/60'
                }`}
              >
                {CATEGORY_LABELS[cat]} ({count})
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
          <div className="relative md:col-span-6">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-400/70" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, brand, scent note..."
              className="input-luxury pl-10 pr-9"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ivory-400 hover:text-gold-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="input-luxury"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-gold-400/20 bg-[#090807] px-4 py-3 text-xs text-ivory-200 md:col-span-3">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="h-4 w-4 accent-[#D4AF37]"
            />
            <span>In stock only</span>
          </label>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-96 animate-pulse rounded-2xl border border-gold-400/15 bg-[#0D0B09]" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card-luxury mt-10 flex flex-col items-center justify-center px-6 py-16 text-center">
          <Sparkles className="mb-3 h-9 w-9 text-gold-400/80" />
          <h3 className="font-display text-3xl text-ivory-50">
            {products.length === 0
              ? 'No products added yet'
              : 'No fragrances match your filters'}
          </h3>
          <p className="mt-2 max-w-md text-sm text-ivory-300">
            {products.length === 0
              ? 'The store manager is preparing our real product catalog. Recommend a fragrance you want stocked or message us on WhatsApp.'
              : 'Try clearing your search or switching category filters to see all available scents.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {products.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setInStockOnly(false);
                  handleCategoryChange('all');
                }}
                className="btn-outline-gold"
              >
                Reset Filters
              </button>
            )}
            <Link to="/recommendations" className="btn-gold">
              Recommend a Scent
            </Link>
            <a
              href={buildWhatsAppUrl(
                settings.whatsapp_number,
                'Hello Olfaji Fragrances! Is there a specific fragrance I can inquire about?'
              )}
              target="_blank"
              rel="noreferrer"
              className="btn-outline-gold"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Us
            </a>
          </div>
        </div>
      ) : (
        <>
          <p className="mt-6 text-xs text-ivory-400">
            Showing <span className="font-semibold text-gold-200">{filtered.length}</span> fragrance
            {filtered.length === 1 ? '' : 's'}
          </p>
          <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};
