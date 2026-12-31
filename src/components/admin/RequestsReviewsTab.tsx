import React, { useState } from 'react';
import { CheckCircle2, EyeOff, MessageSquareHeart, Star, Trash2, Sparkles } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { CustomerReview, ScentRequest, ScentRequestStatus } from '../../types';
import {
  CATEGORY_LABELS,
  formatDate,
  SCENT_REQUEST_STATUS_META,
} from '../../lib/format';

interface RequestsReviewsTabProps {
  scentRequests: ScentRequest[];
  reviews: CustomerReview[];
  onRefresh: () => Promise<void>;
}

const REQ_STATUSES = Object.keys(SCENT_REQUEST_STATUS_META) as ScentRequestStatus[];

export const RequestsReviewsTab: React.FC<RequestsReviewsTabProps> = ({
  scentRequests,
  reviews,
  onRefresh,
}) => {
  const [subTab, setSubTab] = useState<'requests' | 'reviews'>('requests');

  const updateScentStatus = async (id: string, status: ScentRequestStatus) => {
    if (!supabase) return;
    await supabase.from('scent_requests').update({ status }).eq('id', id);
    await onRefresh();
  };

  const deleteScentRequest = async (id: string) => {
    if (!supabase) return;
    if (!window.confirm('Delete this scent request?')) return;
    await supabase.from('scent_requests').delete().eq('id', id);
    await onRefresh();
  };

  const toggleReviewApproval = async (review: CustomerReview) => {
    if (!supabase) return;
    await supabase
      .from('customer_reviews')
      .update({ is_approved: !review.is_approved })
      .eq('id', review.id);
    await onRefresh();
  };

  const deleteReview = async (id: string) => {
    if (!supabase) return;
    if (!window.confirm('Delete this customer review?')) return;
    await supabase.from('customer_reviews').delete().eq('id', id);
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl text-ivory-50">
            Scent Requests &amp; Recommendations
          </h2>
          <p className="text-xs text-ivory-400">
            Review perfumes customers want stocked and moderate genuine customer reviews before they go live.
          </p>
        </div>

        <div className="flex rounded-full border border-gold-400/25 bg-[#0A0806] p-1">
          <button
            type="button"
            onClick={() => setSubTab('requests')}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
              subTab === 'requests' ? 'bg-gold-gradient text-black font-semibold' : 'text-ivory-300'
            }`}
          >
            Scent Wishes ({scentRequests.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('reviews')}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
              subTab === 'reviews' ? 'bg-gold-gradient text-black font-semibold' : 'text-ivory-300'
            }`}
          >
            Customer Reviews ({reviews.length})
          </button>
        </div>
      </div>

      {subTab === 'requests' ? (
        scentRequests.length === 0 ? (
          <div className="card-luxury p-12 text-center">
            <Sparkles className="mx-auto mb-3 h-8 w-8 text-gold-400/60" />
            <h3 className="font-display text-2xl text-ivory-50">No scent requests yet</h3>
            <p className="mt-1 text-sm text-ivory-400">
              When customers suggest perfumes to add to the website, they will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {scentRequests.map((req) => (
              <div key={req.id} className="card-luxury flex flex-col justify-between gap-4 p-5">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-2xl text-ivory-50">{req.scent_name}</h3>
                      <p className="text-xs text-gold-300">
                        {req.brand_name ? `${req.brand_name} • ` : ''}
                        {CATEGORY_LABELS[req.category]}
                      </p>
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                        SCENT_REQUEST_STATUS_META[req.status].badgeClass
                      }`}
                    >
                      {SCENT_REQUEST_STATUS_META[req.status].label}
                    </span>
                  </div>
                  {req.notes && <p className="text-xs text-ivory-300">{req.notes}</p>}
                  <p className="text-[11px] text-ivory-400">
                    Requested by <span className="text-ivory-200">{req.customer_name}</span>
                    {req.customer_contact ? ` (${req.customer_contact})` : ''} • {formatDate(req.created_at)}
                  </p>
                </div>

                <div className="flex items-center gap-2 border-t border-gold-400/10 pt-3">
                  <select
                    value={req.status}
                    onChange={(e) => void updateScentStatus(req.id, e.target.value as ScentRequestStatus)}
                    className="input-luxury flex-1 py-2 text-xs"
                  >
                    {REQ_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {SCENT_REQUEST_STATUS_META[st].label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => void deleteScentRequest(req.id)}
                    className="rounded-lg border border-rose-500/25 p-2 text-rose-300 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : reviews.length === 0 ? (
        <div className="card-luxury p-12 text-center">
          <MessageSquareHeart className="mx-auto mb-3 h-8 w-8 text-gold-400/60" />
          <h3 className="font-display text-2xl text-ivory-50">No customer reviews yet</h3>
          <p className="mt-1 text-sm text-ivory-400">
            Reviews submitted on the storefront wait here for your approval before going live.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reviews.map((rev) => (
            <div key={rev.id} className="card-luxury flex flex-col justify-between gap-4 p-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < rev.rating ? 'fill-gold-400 text-gold-400' : 'text-ivory-400/30'
                        }`}
                      />
                    ))}
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                      rev.is_approved
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-amber-500/15 text-amber-300'
                    }`}
                  >
                    {rev.is_approved ? 'Published' : 'Pending Approval'}
                  </span>
                </div>
                <p className="text-sm text-ivory-200">“{rev.comment}”</p>
                <p className="text-xs text-ivory-400">
                  <span className="font-medium text-ivory-100">{rev.customer_name}</span>
                  {rev.customer_location ? ` • ${rev.customer_location}` : ''}
                  {rev.product_name ? ` • ${rev.product_name}` : ''}
                </p>
              </div>
              <div className="flex gap-2 border-t border-gold-400/10 pt-3">
                <button
                  type="button"
                  onClick={() => void toggleReviewApproval(rev)}
                  className={
                    rev.is_approved
                      ? 'btn-outline-gold flex-1 py-2 text-xs'
                      : 'btn-gold flex-1 py-2 text-xs'
                  }
                >
                  {rev.is_approved ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      Hide from Store
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve &amp; Publish
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => void deleteReview(rev.id)}
                  className="rounded-lg border border-rose-500/25 px-3 text-rose-300 hover:bg-rose-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
