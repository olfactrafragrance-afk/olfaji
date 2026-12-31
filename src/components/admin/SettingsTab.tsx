import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { MpesaMode, StoreSettings } from '../../types';

interface SettingsTabProps {
  settings: StoreSettings;
  onRefresh: () => Promise<void>;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({ settings, onRefresh }) => {
  const [form, setForm] = useState<StoreSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSaving(true);
    setMessage(null);
    try {
      const { error } = await supabase
        .from('store_settings')
        .update({
          brand_name: form.brand_name.trim(),
          owner_name: form.owner_name.trim(),
          location: form.location.trim(),
          contact_email: form.contact_email.trim(),
          tiktok_username: form.tiktok_username.trim().replace(/^@/, ''),
          whatsapp_number: form.whatsapp_number.trim(),
          outside_chuka_fee: Math.max(0, Number(form.outside_chuka_fee) || 0),
          chuka_delivery_note: form.chuka_delivery_note.trim(),
          outside_chuka_note: form.outside_chuka_note.trim(),
          mpesa_mode: form.mpesa_mode,
          mpesa_number: form.mpesa_number.trim(),
          mpesa_account_name: form.mpesa_account_name.trim(),
          payment_instructions: form.payment_instructions.trim(),
          announcement_text: form.announcement_text.trim(),
          store_open: form.store_open,
        })
        .eq('id', 1);
      if (error) throw error;
      setMessage({ type: 'ok', text: 'Store settings saved and live on the website!' });
      await onRefresh();
    } catch (err) {
      setMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to save settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-3xl space-y-6">
      <div>
        <h2 className="font-display text-3xl text-ivory-50">Store Settings</h2>
        <p className="text-xs text-ivory-400">
          Configure your real M-Pesa payment details, outside-Chuka delivery fee, and brand contacts.
        </p>
      </div>

      {/* M-Pesa Pay-First Config */}
      <div className="card-luxury space-y-4 border-gold-400/30 p-6">
        <h3 className="font-display text-2xl text-gold-200">Pay-First M-Pesa Details</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label-luxury">Payment Mode</label>
            <select
              value={form.mpesa_mode}
              onChange={(e) => setForm({ ...form, mpesa_mode: e.target.value as MpesaMode })}
              className="input-luxury"
            >
              <option value="unconfigured">Not Configured (Confirm on WhatsApp)</option>
              <option value="till">Buy Goods Till Number</option>
              <option value="paybill">Paybill Number</option>
              <option value="send_money">M-Pesa Send Money</option>
            </select>
          </div>
          <div>
            <label className="label-luxury">Till / Paybill / Phone Number</label>
            <input
              type="text"
              value={form.mpesa_number}
              onChange={(e) => setForm({ ...form, mpesa_number: e.target.value })}
              className="input-luxury"
              placeholder="Enter your real M-Pesa number"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-luxury">Account Name / Business Name</label>
            <input
              type="text"
              value={form.mpesa_account_name}
              onChange={(e) => setForm({ ...form, mpesa_account_name: e.target.value })}
              className="input-luxury"
              placeholder="Shown to customers before paying"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-luxury">Extra Payment Instructions</label>
            <textarea
              rows={2}
              value={form.payment_instructions}
              onChange={(e) => setForm({ ...form, payment_instructions: e.target.value })}
              className="input-luxury resize-none"
              placeholder="e.g. Pay full total before dispatch, then paste the M-Pesa code."
            />
          </div>
        </div>
      </div>

      {/* Delivery Fee */}
      <div className="card-luxury space-y-4 p-6">
        <h3 className="font-display text-2xl text-gold-200">Delivery Settings</h3>
        <p className="text-xs text-ivory-400">
          Chuka University and Chuka Town are always FREE delivery. Set the standard fee for deliveries outside Chuka.
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label-luxury">Outside Chuka Delivery Fee (KSh)</label>
            <input
              type="number"
              min="0"
              step="10"
              value={form.outside_chuka_fee}
              onChange={(e) =>
                setForm({ ...form, outside_chuka_fee: Number(e.target.value) })
              }
              className="input-luxury"
            />
          </div>
          <label className="flex cursor-pointer items-center gap-3 self-end rounded-xl border border-gold-400/20 bg-[#090806] px-4 py-3 text-sm text-ivory-100">
            <input
              type="checkbox"
              checked={form.store_open}
              onChange={(e) => setForm({ ...form, store_open: e.target.checked })}
              className="h-4 w-4 accent-[#D4AF37]"
            />
            <span>Store Open (Accepting Orders)</span>
          </label>
          <div className="sm:col-span-2">
            <label className="label-luxury">Chuka Delivery Note</label>
            <input
              type="text"
              value={form.chuka_delivery_note}
              onChange={(e) => setForm({ ...form, chuka_delivery_note: e.target.value })}
              className="input-luxury"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-luxury">Outside Chuka Delivery Note</label>
            <input
              type="text"
              value={form.outside_chuka_note}
              onChange={(e) => setForm({ ...form, outside_chuka_note: e.target.value })}
              className="input-luxury"
            />
          </div>
        </div>
      </div>

      {/* Contacts */}
      <div className="card-luxury space-y-4 p-6">
        <h3 className="font-display text-2xl text-gold-200">Brand &amp; Contact Information</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label-luxury">Brand Name</label>
            <input
              type="text"
              value={form.brand_name}
              onChange={(e) => setForm({ ...form, brand_name: e.target.value })}
              className="input-luxury"
            />
          </div>
          <div>
            <label className="label-luxury">Owner Name</label>
            <input
              type="text"
              value={form.owner_name}
              onChange={(e) => setForm({ ...form, owner_name: e.target.value })}
              className="input-luxury"
            />
          </div>
          <div>
            <label className="label-luxury">Email</label>
            <input
              type="email"
              value={form.contact_email}
              onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
              className="input-luxury"
            />
          </div>
          <div>
            <label className="label-luxury">WhatsApp Number</label>
            <input
              type="text"
              value={form.whatsapp_number}
              onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
              className="input-luxury"
            />
          </div>
          <div>
            <label className="label-luxury">TikTok Username</label>
            <input
              type="text"
              value={form.tiktok_username}
              onChange={(e) => setForm({ ...form, tiktok_username: e.target.value })}
              className="input-luxury"
            />
          </div>
          <div>
            <label className="label-luxury">Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="input-luxury"
            />
          </div>
        </div>
      </div>

      {message && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            message.type === 'ok'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
              : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
          }`}
        >
          {message.text}
        </div>
      )}

      <button type="submit" disabled={saving} className="btn-gold px-8 py-3.5">
        <Save className="h-4 w-4" />
        {saving ? 'Saving...' : 'Save Store Settings'}
      </button>
    </form>
  );
};
