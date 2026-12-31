import React, { useEffect, useState } from 'react';
import { Star, Sparkles, Send, MessageSquareHeart } from 'lucide-react';
import { SectionHeading } from './SectionHeading';
import { supabase } from '../../lib/supabase';
import { useStore } from '../../context/StoreContext';
import { CustomerReview, ProductCategory } from '../../types';
import { CATEGORY_LABELS, formatDate } from '../../lib/format';

export const RecommendationsSection: React.FC = () => {
  const { configured, products } = useStore();
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(configured);

  // Recommend a scent form
  const [reqName, setReqName] = useState('');
  const [reqContact, setReqContact] = useState('');
  const [scentName, setScentName] = useState('');
  const [brandName, setBrandName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('designer_perfume');
  const [reqNotes, setReqNotes] = useState('');
  const [reqSaving, setReqSaving] = useState(false);
  const [reqMessage, setReqMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Customer review form
  const [revName, setRevName] = useState('');
  const [revLocation, setRevLocation] = useState('Chuka University');
  const [revRating, setRevRating] = useState(5);
  const [revProduct, setRevProduct] = useState('');
  const [revComment, setRevComment] = useState('');
  const [revSaving, setRevSaving] = useState(false);
  const [revMessage, setRevMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [showReviewForm, setShowReviewForm] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setLoadingReviews(false);
      return;
    }
    let active = true;
    supabase
      .from('customer_reviews')
      .select('*')
      .eq('is_approved', true)
      .order('created_at', { ascending: false })
      .limit(6)
      .then(({ data }) => {
        if (!active) return;
        setReviews(data ?? []);
        setLoadingReviews(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleScentRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setReqMessage(null);
    if (!configured || !supabase) {
      setReqMessage({
        type: 'err',
        text: 'Please connect Supabase to save scent recommendations online, or reach us on WhatsApp.',
      });
      return;
    }
    setReqSaving(true);
    try {
      const { error } = await supabase.from('scent_requests').insert({
        customer_name: reqName.trim(),
        customer_contact: reqContact.trim(),
        scent_name: scentName.trim(),
        brand_name: brandName.trim(),
        category,
        notes: reqNotes.trim(),
        status: 'pending',
      });
      if (error) throw error;
      setReqMessage({
        type: 'ok',
        text: 'Thank you! Your fragrance recommendation has been sent to Wanjiru for review.',
      });
      setReqName('');
      setReqContact('');
      setScentName('');
      setBrandName('');
      setReqNotes('');
    } catch (err) {
      setReqMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to send recommendation.',
      });
    } finally {
      setReqSaving(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRevMessage(null);
    if (!configured || !supabase) {
      setRevMessage({
        type: 'err',
        text: 'Please connect Supabase to submit reviews.',
      });
      return;
    }
    setRevSaving(true);
    try {
      const { error } = await supabase.from('customer_reviews').insert({
        customer_name: revName.trim(),
        customer_location: revLocation.trim(),
        rating: revRating,
        comment: revComment.trim(),
        product_name: revProduct.trim(),
        is_approved: false,
      });
      if (error) throw error;
      setRevMessage({
        type: 'ok',
        text: 'Thank you for sharing! Your recommendation will appear here once approved by the store manager.',
      });
      setRevName('');
      setRevComment('');
      setRevProduct('');
      setRevRating(5);
    } catch (err) {
      setRevMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to submit review.',
      });
    } finally {
      setRevSaving(false);
    }
  };

  return (
    <div className="space-y-16">
      {/* Real Customer Reviews / Recommendations */}
      <div>
        <SectionHeading
          eyebrow="Voice of Our Clients"
          title="Customer Recommendations"
          subtitle="Genuine reviews from real Olfaji Fragrances clients. No fabricated testimonials — every review is moderated and verified."
        />

        {loadingReviews ? (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-44 animate-pulse rounded-2xl border border-gold-400/15 bg-[#0D0B09]" />
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="card-luxury mx-auto mt-10 max-w-2xl p-8 text-center">
            <MessageSquareHeart className="mx-auto mb-3 h-9 w-9 text-gold-400/80" />
            <h3 className="font-display text-2xl text-ivory-50">
              Be the first to share your experience
            </h3>
            <p className="mt-2 text-sm text-ivory-300">
              We publish only genuine recommendations from real Olfaji customers. Tried one of our
              fragrances or custom blends? Tell others how it made you feel!
            </p>
            <button
              type="button"
              onClick={() => setShowReviewForm((v) => !v)}
              className="btn-outline-gold mt-6"
            >
              {showReviewForm ? 'Hide Review Form' : 'Write a Recommendation'}
            </button>
          </div>
        ) : (
          <>
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map((review) => (
                <article key={review.id} className="card-luxury flex flex-col p-6">
                  <div className="mb-3 flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`h-4 w-4 ${
                          idx < review.rating
                            ? 'fill-gold-400 text-gold-400'
                            : 'text-ivory-400/30'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="flex-1 text-sm leading-relaxed text-ivory-200">
                    “{review.comment}”
                  </p>
                  {review.product_name && (
                    <p className="mt-3 text-xs text-gold-300/90">
                      Scent: {review.product_name}
                    </p>
                  )}
                  <div className="mt-4 flex items-center justify-between border-t border-gold-400/10 pt-3 text-xs">
                    <span className="font-semibold text-ivory-50">{review.customer_name}</span>
                    <span className="text-ivory-400">
                      {review.customer_location || formatDate(review.created_at)}
                    </span>
                  </div>
                </article>
              ))}
            </div>
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setShowReviewForm((v) => !v)}
                className="btn-outline-gold"
              >
                {showReviewForm ? 'Close Review Form' : 'Share Your Recommendation'}
              </button>
            </div>
          </>
        )}

        {showReviewForm && (
          <form
            onSubmit={handleReviewSubmit}
            className="card-luxury mx-auto mt-8 max-w-2xl space-y-4 border-gold-400/30 p-6 sm:p-8"
          >
            <h4 className="font-display text-2xl text-gold-200">Leave a Customer Recommendation</h4>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-luxury">Your Name *</label>
                <input
                  type="text"
                  required
                  value={revName}
                  onChange={(e) => setRevName(e.target.value)}
                  className="input-luxury"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="label-luxury">Location</label>
                <input
                  type="text"
                  value={revLocation}
                  onChange={(e) => setRevLocation(e.target.value)}
                  className="input-luxury"
                  placeholder="Chuka University / Town / City"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-luxury">Rating</label>
                <div className="flex items-center gap-2 pt-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRevRating(star)}
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`h-6 w-6 transition ${
                          star <= revRating
                            ? 'fill-gold-400 text-gold-400'
                            : 'text-ivory-400/40 hover:text-gold-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="label-luxury">Fragrance Purchased (optional)</label>
                <input
                  type="text"
                  list="olfaji-products-list"
                  value={revProduct}
                  onChange={(e) => setRevProduct(e.target.value)}
                  className="input-luxury"
                  placeholder="Name of scent or blend"
                />
                <datalist id="olfaji-products-list">
                  {products.map((p) => (
                    <option key={p.id} value={p.name} />
                  ))}
                </datalist>
              </div>
            </div>
            <div>
              <label className="label-luxury">Your Experience *</label>
              <textarea
                rows={3}
                required
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                className="input-luxury resize-none"
                placeholder="Tell future clients what you loved about your fragrance or delivery..."
              />
            </div>
            {revMessage && (
              <div
                className={`rounded-xl border px-4 py-3 text-sm ${
                  revMessage.type === 'ok'
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                    : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                }`}
              >
                {revMessage.text}
              </div>
            )}
            <button type="submit" disabled={revSaving} className="btn-gold">
              <Send className="h-4 w-4" />
              {revSaving ? 'Submitting...' : 'Submit Recommendation'}
            </button>
          </form>
        )}
      </div>

      {/* Recommend a Scent to Add to the Website */}
      <div className="card-luxury overflow-hidden border-gold-400/30 bg-gradient-to-br from-[#120F0A] via-[#0C0A08] to-[#080705] p-6 sm:p-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-3.5 py-1 text-xs uppercase tracking-[0.2em] text-gold-200">
              <Sparkles className="h-3.5 w-3.5 text-gold-400" />
              Scent Wishlist
            </div>
            <h3 className="gold-text font-display text-3xl font-semibold sm:text-4xl">
              Recommend a Scent You&apos;d Love to See Stocked
            </h3>
            <p className="text-sm leading-relaxed text-ivory-300">
              Looking for a specific designer perfume, concentrated oil, or signature house
              that isn&apos;t on Olfaji yet? Suggest it here and we&apos;ll consider adding it
              to our next restock.
            </p>
          </div>

          <form onSubmit={handleScentRequest} className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-luxury">Your Name *</label>
                <input
                  type="text"
                  required
                  value={reqName}
                  onChange={(e) => setReqName(e.target.value)}
                  className="input-luxury"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="label-luxury">WhatsApp / Email (optional)</label>
                <input
                  type="text"
                  value={reqContact}
                  onChange={(e) => setReqContact(e.target.value)}
                  className="input-luxury"
                  placeholder="So we can notify you when stocked"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-1">
                <label className="label-luxury">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ProductCategory)}
                  className="input-luxury"
                >
                  {(Object.keys(CATEGORY_LABELS) as ProductCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-1">
                <label className="label-luxury">Fragrance Name *</label>
                <input
                  type="text"
                  required
                  value={scentName}
                  onChange={(e) => setScentName(e.target.value)}
                  className="input-luxury"
                  placeholder="e.g. Perfume name"
                />
              </div>
              <div className="sm:col-span-1">
                <label className="label-luxury">Brand / House</label>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  className="input-luxury"
                  placeholder="Optional brand"
                />
              </div>
            </div>

            <div>
              <label className="label-luxury">Size or Notes (optional)</label>
              <input
                type="text"
                value={reqNotes}
                onChange={(e) => setReqNotes(e.target.value)}
                className="input-luxury"
                placeholder="Preferred bottle size or why you love it..."
              />
            </div>

            {reqMessage && (
              <div
                className={`rounded-xl border px-4 py-3 text-sm ${
                  reqMessage.type === 'ok'
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                    : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                }`}
              >
                {reqMessage.text}
              </div>
            )}

            <button type="submit" disabled={reqSaving} className="btn-gold">
              <Send className="h-4 w-4" />
              {reqSaving ? 'Sending...' : 'Recommend This Scent'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
