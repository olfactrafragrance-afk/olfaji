import React, { useMemo, useState } from 'react';
import {
  Edit3,
  Minus,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Product, ProductCategory } from '../../types';
import { CATEGORY_LABELS, formatKSh } from '../../lib/format';

interface ProductsTabProps {
  products: Product[];
  onRefresh: () => Promise<void>;
}

const EMPTY_FORM = {
  name: '',
  brand: '',
  category: 'designer_perfume' as ProductCategory,
  size_label: '50ml',
  scent_family: '',
  top_notes: '',
  middle_notes: '',
  base_notes: '',
  description: '',
  price: '',
  stock_quantity: '1',
  low_stock_threshold: '3',
  image_url: '',
  is_featured: false,
  is_active: true,
};

export const ProductsTab: React.FC<ProductsTabProps> = ({ products, onRefresh }) => {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<ProductCategory | 'all'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter !== 'all' && p.category !== catFilter) return false;
      if (q && !`${p.name} ${p.brand} ${p.description}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, search, catFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name,
      brand: p.brand,
      category: p.category,
      size_label: p.size_label,
      scent_family: p.scent_family,
      top_notes: p.top_notes,
      middle_notes: p.middle_notes,
      base_notes: p.base_notes,
      description: p.description,
      price: String(p.price),
      stock_quantity: String(p.stock_quantity),
      low_stock_threshold: String(p.low_stock_threshold ?? 3),
      image_url: p.image_url,
      is_featured: p.is_featured,
      is_active: p.is_active,
    });
    setError(null);
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !supabase) return;
    setUploading(true);
    setError(null);
    try {
      const ext = file.name.split('.').pop() || 'jpg';
      const path = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from('product-images')
        .upload(path, file, { upsert: true });
      if (upErr) throw upErr;
      const { data } = supabase.storage.from('product-images').getPublicUrl(path);
      setForm((prev) => ({ ...prev, image_url: data.publicUrl }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setError(null);

    const priceNum = Number(form.price);
    const stockNum = Math.max(0, Math.floor(Number(form.stock_quantity)));
    const lowNum = Math.max(0, Math.floor(Number(form.low_stock_threshold)));

    if (!form.name.trim()) {
      setError('Product name is required.');
      return;
    }
    if (Number.isNaN(priceNum) || priceNum < 0) {
      setError('Enter a valid price in KSh.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        brand: form.brand.trim(),
        category: form.category,
        size_label: form.size_label.trim(),
        scent_family: form.scent_family.trim(),
        top_notes: form.top_notes.trim(),
        middle_notes: form.middle_notes.trim(),
        base_notes: form.base_notes.trim(),
        description: form.description.trim(),
        price: priceNum,
        stock_quantity: stockNum,
        low_stock_threshold: lowNum,
        image_url: form.image_url.trim(),
        is_featured: form.is_featured,
        is_active: form.is_active,
      };

      if (editing) {
        const { error: err } = await supabase
          .from('products')
          .update(payload)
          .eq('id', editing.id);
        if (err) throw err;
      } else {
        const { error: err } = await supabase.from('products').insert(payload);
        if (err) throw err;
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const adjustStock = async (p: Product, delta: number) => {
    if (!supabase) return;
    const next = Math.max(0, p.stock_quantity + delta);
    await supabase.from('products').update({ stock_quantity: next }).eq('id', p.id);
    await onRefresh();
  };

  const handleDelete = async (p: Product) => {
    if (!supabase) return;
    if (!window.confirm(`Delete "${p.name}" from your catalog?`)) return;
    await supabase.from('products').delete().eq('id', p.id);
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-3xl text-ivory-50">Products &amp; Inventory</h2>
          <p className="text-xs text-ivory-400">
            Add real fragrances, edit descriptions &amp; prices, and update exact stock quantities.
          </p>
        </div>
        <button type="button" onClick={openAdd} className="btn-gold">
          <Plus className="h-4 w-4" />
          Add New Product
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-400/70" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="input-luxury pl-10"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value as ProductCategory | 'all')}
          className="input-luxury sm:w-56"
        >
          <option value="all">All Categories</option>
          {(Object.keys(CATEGORY_LABELS) as ProductCategory[]).map((cat) => (
            <option key={cat} value={cat}>
              {CATEGORY_LABELS[cat]}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="card-luxury p-12 text-center">
          <Sparkles className="mx-auto mb-3 h-8 w-8 text-gold-400/60" />
          <h3 className="font-display text-2xl text-ivory-50">
            {products.length === 0 ? 'Your catalog is empty' : 'No matching products'}
          </h3>
          <p className="mt-1 text-sm text-ivory-400">
            {products.length === 0
              ? 'Click "Add New Product" to post your first real perfume or oil.'
              : 'Adjust your search or category filter.'}
          </p>
          {products.length === 0 && (
            <button type="button" onClick={openAdd} className="btn-gold mt-5">
              <Plus className="h-4 w-4" />
              Add Your First Fragrance
            </button>
          )}
        </div>
      ) : (
        <div className="card-luxury overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-gold-400/15 bg-gold-400/5 text-xs uppercase tracking-[0.14em] text-gold-200">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">In Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gold-400/10">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-gold-400/20 bg-[#090806]">
                          {p.image_url ? (
                            <img src={p.image_url} alt={p.name} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[10px] text-gold-300/60">
                              N/A
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-ivory-50">{p.name}</p>
                          <p className="truncate text-xs text-ivory-400">
                            {p.brand || 'Unbranded'} {p.size_label ? `• ${p.size_label}` : ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-ivory-300">
                      {CATEGORY_LABELS[p.category]}
                    </td>
                    <td className="px-4 py-3 font-semibold text-gold-200">
                      {formatKSh(p.price)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/20 bg-[#090806] px-1.5 py-1">
                        <button
                          type="button"
                          onClick={() => void adjustStock(p, -1)}
                          disabled={p.stock_quantity <= 0}
                          className="flex h-6 w-6 items-center justify-center rounded-full text-ivory-300 hover:bg-gold-400/15 disabled:opacity-30"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span
                          className={`min-w-[28px] text-center text-xs font-bold ${
                            p.stock_quantity === 0
                              ? 'text-rose-400'
                              : p.stock_quantity <= p.low_stock_threshold
                              ? 'text-amber-300'
                              : 'text-emerald-300'
                          }`}
                        >
                          {p.stock_quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => void adjustStock(p, 1)}
                          className="flex h-6 w-6 items-center justify-center rounded-full text-ivory-300 hover:bg-gold-400/15"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                            p.is_active
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-zinc-500/20 text-zinc-300'
                          }`}
                        >
                          {p.is_active ? 'Visible' : 'Hidden'}
                        </span>
                        {p.is_featured && (
                          <span className="rounded-full bg-gold-400/20 px-2.5 py-0.5 text-[11px] font-medium text-gold-200">
                            Featured
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="rounded-lg border border-gold-400/25 p-2 text-gold-200 hover:border-gold-400 hover:bg-gold-400/10"
                          title="Edit product"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(p)}
                          className="rounded-lg border border-rose-500/25 p-2 text-rose-300 hover:border-rose-400 hover:bg-rose-500/10"
                          title="Delete product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSave}
            className="card-luxury relative max-h-[92vh] w-full max-w-2xl overflow-y-auto border-gold-400/35 p-6 sm:p-7 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-gold-400/15 pb-4">
              <h3 className="gold-text font-display text-3xl font-semibold">
                {editing ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-gold-400/20 text-ivory-300 hover:text-gold-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-luxury">Product Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-luxury"
                  placeholder="Exact fragrance name"
                />
              </div>
              <div>
                <label className="label-luxury">Brand / House</label>
                <input
                  type="text"
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  className="input-luxury"
                  placeholder="e.g. Designer house name"
                />
              </div>
              <div>
                <label className="label-luxury">Category *</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as ProductCategory })}
                  className="input-luxury"
                >
                  {(Object.keys(CATEGORY_LABELS) as ProductCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-luxury">Size (e.g. 10ml, 50ml, 100ml)</label>
                <input
                  type="text"
                  value={form.size_label}
                  onChange={(e) => setForm({ ...form, size_label: e.target.value })}
                  className="input-luxury"
                  placeholder="50ml"
                />
              </div>
              <div>
                <label className="label-luxury">Price (KSh) *</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="input-luxury"
                  placeholder="0"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-luxury">Stock Qty *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.stock_quantity}
                    onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })}
                    className="input-luxury"
                  />
                </div>
                <div>
                  <label className="label-luxury">Low Alert</label>
                  <input
                    type="number"
                    min="0"
                    value={form.low_stock_threshold}
                    onChange={(e) => setForm({ ...form, low_stock_threshold: e.target.value })}
                    className="input-luxury"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="label-luxury">Scent Profile / Family</label>
              <input
                type="text"
                value={form.scent_family}
                onChange={(e) => setForm({ ...form, scent_family: e.target.value })}
                className="input-luxury"
                placeholder="e.g. Sweet & Warm, Woody, Floral, Fresh"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="label-luxury">Top Notes</label>
                <input
                  type="text"
                  value={form.top_notes}
                  onChange={(e) => setForm({ ...form, top_notes: e.target.value })}
                  className="input-luxury"
                  placeholder="Optional"
                />
              </div>
              <div>
                <label className="label-luxury">Middle Notes</label>
                <input
                  type="text"
                  value={form.middle_notes}
                  onChange={(e) => setForm({ ...form, middle_notes: e.target.value })}
                  className="input-luxury"
                  placeholder="Optional"
                />
              </div>
              <div>
                <label className="label-luxury">Base Notes</label>
                <input
                  type="text"
                  value={form.base_notes}
                  onChange={(e) => setForm({ ...form, base_notes: e.target.value })}
                  className="input-luxury"
                  placeholder="Optional"
                />
              </div>
            </div>

            <div>
              <label className="label-luxury">Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="input-luxury resize-none"
                placeholder="Describe the scent profile, longevity, and best occasions..."
              />
            </div>

            <div className="space-y-2">
              <label className="label-luxury">Product Image (Upload or Paste URL)</label>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <input
                  type="url"
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                  className="input-luxury flex-1"
                  placeholder="https://... or upload below"
                />
                <label className="btn-outline-gold shrink-0 cursor-pointer py-2.5 text-xs">
                  <Upload className="h-4 w-4" />
                  {uploading ? 'Uploading...' : 'Upload Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleImageUpload(e)}
                    className="hidden"
                  />
                </label>
              </div>
              {form.image_url && (
                <img
                  src={form.image_url}
                  alt="Preview"
                  className="mt-2 h-24 w-24 rounded-xl border border-gold-400/25 object-cover"
                />
              )}
            </div>

            <div className="flex flex-wrap gap-6 pt-1">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ivory-200">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                  className="h-4 w-4 accent-[#D4AF37]"
                />
                <span>Feature on Homepage</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ivory-200">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="h-4 w-4 accent-[#D4AF37]"
                />
                <span>Visible in Storefront</span>
              </label>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                {error}
              </div>
            )}

            <div className="flex justify-end gap-3 border-t border-gold-400/15 pt-4">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-outline-gold">
                Cancel
              </button>
              <button type="submit" disabled={saving || uploading} className="btn-gold">
                {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
