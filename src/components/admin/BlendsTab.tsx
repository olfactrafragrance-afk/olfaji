import React, { useState } from 'react';
import { MessageCircle, Sparkles } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { BlendRequest, BlendRequestStatus } from '../../types';
import {
  BLEND_STATUS_META,
  buildWhatsAppUrl,
  DELIVERY_ZONE_LABELS,
  formatDateTime,
  formatKSh,
} from '../../lib/format';

interface BlendsTabProps {
  requests: BlendRequest[];
  onRefresh: () => Promise<void>;
}

const STATUS_KEYS = Object.keys(BLEND_STATUS_META) as BlendRequestStatus[];

export const BlendsTab: React.FC<BlendsTabProps> = ({ requests, onRefresh }) => {
  const [savingId, setSavingId] = useState<string | null>(null);
  const [quotes, setQuotes] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});

  const updateRequest = async (req: BlendRequest, nextStatus: BlendRequestStatus) => {
    if (!supabase) return;
    setSavingId(req.id);
    const quoteRaw = quotes[req.id] ?? (req.quoted_price != null ? String(req.quoted_price) : '');
    const parsedQuote = quoteRaw.trim() === '' ? null : Number(quoteRaw);
    await supabase
      .from('blend_requests')
      .update({
        status: nextStatus,
        quoted_price: parsedQuote != null && !Number.isNaN(parsedQuote) ? parsedQuote : null,
        admin_notes: notes[req.id] ?? req.admin_notes,
      })
      .eq('id', req.id);
    setSavingId(null);
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl text-ivory-50">Custom Blend Requests</h2>
        <p className="text-xs text-ivory-400">
          Review personalised fragrance blend submissions, send quotes, and coordinate pairing on WhatsApp.
        </p>
      </div>

      {requests.length === 0 ? (
        <div className="card-luxury p-12 text-center">
          <Sparkles className="mx-auto mb-3 h-8 w-8 text-gold-400/60" />
          <h3 className="font-display text-2xl text-ivory-50">No blend requests yet</h3>
          <p className="mt-1 text-sm text-ivory-400">
            Requests submitted through “Build Your Blend” will show up here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((req) => {
            const meta = BLEND_STATUS_META[req.status];
            const quoteValue = quotes[req.id] ?? (req.quoted_price != null ? String(req.quoted_price) : '');
            const waText = `Hello ${req.customer_name}! Thank you for your custom blend request (${req.request_code}) at Olfaji Fragrances. ${
              quoteValue ? `Your quoted price for the ${req.preferred_size} blend is ${formatKSh(quoteValue)}.` : 'Let us discuss your preferred scent pairing!'
            }`;
            return (
              <div key={req.id} className="card-luxury space-y-4 p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gold-400/15 pb-3">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-base font-bold text-gold-200">
                        {req.request_code}
                      </span>
                      <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}>
                        {meta.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-ivory-400">{formatDateTime(req.created_at)}</p>
                  </div>
                  <div className="text-right text-sm">
                    <p className="font-semibold text-ivory-50">{req.customer_name}</p>
                    <p className="text-xs text-ivory-300">{req.customer_phone}</p>
                    <p className="text-[11px] text-ivory-400">{DELIVERY_ZONE_LABELS[req.delivery_zone]}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs text-ivory-200">
                  <div className="space-y-1.5 rounded-xl border border-gold-400/15 bg-[#090806] p-4">
                    <p><span className="text-ivory-400">Base:</span> {req.base_option}</p>
                    <p><span className="text-ivory-400">Addition:</span> {req.addition_option}</p>
                    {req.selected_designer_product && (
                      <p><span className="text-ivory-400">Designer Pick:</span> {req.selected_designer_product}</p>
                    )}
                    {req.selected_oil_product && (
                      <p><span className="text-ivory-400">Oil Pick:</span> {req.selected_oil_product}</p>
                    )}
                    <p><span className="text-ivory-400">Profile:</span> {req.scent_profile}</p>
                    <p><span className="text-ivory-400">Intensity:</span> {req.intensity}</p>
                    <p><span className="text-ivory-400">Size:</span> {req.preferred_size}</p>
                    {req.needs_assistance && (
                      <p className="font-medium text-gold-300">Requested assistance choosing notes</p>
                    )}
                    {req.notes && <p className="pt-1 italic text-ivory-300">“{req.notes}”</p>}
                  </div>

                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="label-luxury">Status</label>
                        <select
                          value={req.status}
                          disabled={savingId === req.id}
                          onChange={(e) => void updateRequest(req, e.target.value as BlendRequestStatus)}
                          className="input-luxury py-2 text-xs"
                        >
                          {STATUS_KEYS.map((st) => (
                            <option key={st} value={st}>
                              {BLEND_STATUS_META[st].label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="label-luxury">Quote (KSh)</label>
                        <input
                          type="number"
                          min="0"
                          value={quoteValue}
                          onChange={(e) => setQuotes((prev) => ({ ...prev, [req.id]: e.target.value }))}
                          className="input-luxury py-2 text-xs"
                          placeholder="0"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="label-luxury">Manager Notes</label>
                      <textarea
                        rows={2}
                        value={notes[req.id] ?? req.admin_notes}
                        onChange={(e) => setNotes((prev) => ({ ...prev, [req.id]: e.target.value }))}
                        className="input-luxury resize-none py-2 text-xs"
                        placeholder="Compatibility notes, blend formula..."
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={savingId === req.id}
                        onClick={() => void updateRequest(req, req.status)}
                        className="btn-outline-gold flex-1 py-2 text-xs"
                      >
                        Save Details
                      </button>
                      <a
                        href={buildWhatsAppUrl(req.customer_phone, waText)}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-gold flex-1 py-2 text-xs"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Reply on WhatsApp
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
