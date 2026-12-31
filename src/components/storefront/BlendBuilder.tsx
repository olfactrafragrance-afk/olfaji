import React, { useMemo, useState } from 'react';
import { Check, Copy, MessageCircle, Send, Sparkles } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { BLEND_INTENSITIES, BLEND_SIZES, SCENT_PROFILES } from '../../lib/constants';
import { buildWhatsAppUrl, generateRequestCode } from '../../lib/format';
import { supabase } from '../../lib/supabase';
import { DeliveryZone } from '../../types';

const BASE_OPTIONS = [
  'Designer perfume',
  'Perfume oil',
  'Designer perfume + perfume oil',
];

const ADDITION_OPTIONS = [
  'Perfume oil',
  'Designer perfume',
  'No additional fragrance',
];

interface BlendBuilderProps {
  compact?: boolean;
}

export const BlendBuilder: React.FC<BlendBuilderProps> = ({ compact = false }) => {
  const { products, settings, configured } = useStore();

  const designerProducts = useMemo(
    () => products.filter((p) => p.category === 'designer_perfume' && p.stock_quantity > 0),
    [products]
  );
  const oilProducts = useMemo(
    () => products.filter((p) => p.category === 'perfume_oil' && p.stock_quantity > 0),
    [products]
  );

  const [baseOption, setBaseOption] = useState(BASE_OPTIONS[0]);
  const [additionOption, setAdditionOption] = useState(ADDITION_OPTIONS[0]);
  const [selectedDesigner, setSelectedDesigner] = useState('');
  const [selectedOil, setSelectedOil] = useState('');
  const [scentProfile, setScentProfile] = useState(SCENT_PROFILES[0]);
  const [intensity, setIntensity] = useState(BLEND_INTENSITIES[1].label);
  const [preferredSize, setPreferredSize] = useState('50ml');
  const [needsAssistance, setNeedsAssistance] = useState(false);
  const [notes, setNotes] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>('chuka_university');

  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  const summaryText = useMemo(() => {
    const lines = [
      'Olfaji Fragrances — Custom Blend Request',
      `Base: ${baseOption}`,
      `Addition: ${additionOption}`,
      selectedDesigner ? `Preferred Designer Perfume: ${selectedDesigner}` : null,
      selectedOil ? `Preferred Perfume Oil: ${selectedOil}` : null,
      `Scent Profile: ${scentProfile}`,
      `Intensity: ${intensity}`,
      `Size: ${preferredSize}`,
      needsAssistance ? 'Assistance Requested: Yes, please recommend complementary scent profiles.' : null,
      notes.trim() ? `Notes: ${notes.trim()}` : null,
      customerName.trim() ? `Name: ${customerName.trim()}` : null,
      customerPhone.trim() ? `Phone: ${customerPhone.trim()}` : null,
    ].filter(Boolean);
    return lines.join('\n');
  }, [
    baseOption,
    additionOption,
    selectedDesigner,
    selectedOil,
    scentProfile,
    intensity,
    preferredSize,
    needsAssistance,
    notes,
    customerName,
    customerPhone,
  ]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmittedCode(null);

    if (!customerName.trim() || !customerPhone.trim()) {
      setSubmitError('Please enter your name and WhatsApp/phone number so we can reach you with a quote.');
      return;
    }

    if (!configured || !supabase) {
      setSubmitError(
        'Online request saving requires Supabase setup. You can still send your blend request directly via WhatsApp below!'
      );
      return;
    }

    setSubmitting(true);
    try {
      const code = generateRequestCode('BLD');
      const { error } = await supabase.from('blend_requests').insert({
        request_code: code,
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        customer_email: customerEmail.trim(),
        delivery_zone: deliveryZone,
        base_option: baseOption,
        addition_option: additionOption,
        selected_designer_product: selectedDesigner,
        selected_oil_product: selectedOil,
        scent_profile: scentProfile,
        intensity,
        preferred_size: preferredSize,
        needs_assistance: needsAssistance,
        notes: notes.trim(),
        status: 'new',
      });
      if (error) throw error;
      setSubmittedCode(code);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Could not submit your blend request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`grid grid-cols-1 gap-10 ${compact ? 'lg:grid-cols-12' : 'lg:grid-cols-12'}`}>
      {/* Left: Brand Intro Copy (Wanjiru's exact wording) */}
      <div className="lg:col-span-5 space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-gold-200">
          <Sparkles className="h-3.5 w-3.5 text-gold-400" />
          Personalised Blending
        </div>

        <h2 className="gold-text font-display text-4xl font-semibold leading-tight sm:text-5xl">
          Not every scent has to come ready-made. Create yours!
        </h2>

        <p className="text-sm leading-relaxed text-ivory-200 sm:text-base">
          At Olfaji, we understand that everyone has a different fragrance preference.
          That&apos;s why we offer personalised blending options.
        </p>

        <div className="space-y-2.5 rounded-2xl border border-gold-400/20 bg-[#0E0C09] p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
            Customers can:
          </p>
          <ul className="space-y-2.5 text-sm text-ivory-200">
            {[
              'Select a designer perfume.',
              'Choose a complementary perfume oil.',
              'Request a combination of both.',
              'Select their preferred fragrance intensity and size.',
              'Request assistance choosing complementary scent profiles.',
            ].map((line) => (
              <li key={line} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sm leading-relaxed text-ivory-300">
          Our goal is to help you discover a fragrance combination that feels personal and distinctive.
        </p>

        <p className="text-xs italic text-gold-200/75">
          Custom blends are subject to ingredient compatibility and availability.
        </p>

        <div className="overflow-hidden rounded-2xl border border-gold-400/20">
          <img
            src="/images/collection-blends.jpg"
            alt="Artisan perfumer creating a custom golden fragrance blend"
            className="h-56 w-full object-cover sm:h-64"
          />
        </div>
      </div>

      {/* Right: Interactive Build Your Blend Form */}
      <form
        onSubmit={handleSubmit}
        className="card-luxury lg:col-span-7 p-6 sm:p-8 space-y-6 border-gold-400/30"
      >
        <div className="border-b border-gold-400/15 pb-4">
          <h3 className="font-display text-3xl font-medium text-ivory-50">
            Build Your Blend
          </h3>
          <p className="mt-1 text-xs text-ivory-400">
            Configure your personalised scent below. Submit to our store manager or send straight to WhatsApp.
          </p>
        </div>

        {/* Base & Addition */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <p className="label-luxury">Choose your fragrance base</p>
            <div className="space-y-2">
              {BASE_OPTIONS.map((option) => (
                <label
                  key={option}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition ${
                    baseOption === option
                      ? 'border-gold-400 bg-gold-400/10 text-gold-100'
                      : 'border-gold-400/15 bg-[#090806] text-ivory-300 hover:border-gold-400/40'
                  }`}
                >
                  <input
                    type="radio"
                    name="baseOption"
                    checked={baseOption === option}
                    onChange={() => setBaseOption(option)}
                    className="h-4 w-4 accent-[#D4AF37]"
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <p className="label-luxury">Select your preferred addition</p>
            <div className="space-y-2">
              {ADDITION_OPTIONS.map((option) => (
                <label
                  key={option}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition ${
                    additionOption === option
                      ? 'border-gold-400 bg-gold-400/10 text-gold-100'
                      : 'border-gold-400/15 bg-[#090806] text-ivory-300 hover:border-gold-400/40'
                  }`}
                >
                  <input
                    type="radio"
                    name="additionOption"
                    checked={additionOption === option}
                    onChange={() => setAdditionOption(option)}
                    className="h-4 w-4 accent-[#D4AF37]"
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Live stocked product dropdowns when available */}
        {(designerProducts.length > 0 || oilProducts.length > 0) && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {designerProducts.length > 0 && (
              <div>
                <label className="label-luxury">Pick a stocked designer perfume (optional)</label>
                <select
                  value={selectedDesigner}
                  onChange={(e) => setSelectedDesigner(e.target.value)}
                  className="input-luxury"
                >
                  <option value="">Choose later / suggest one for me</option>
                  {designerProducts.map((p) => (
                    <option key={p.id} value={`${p.name} (${p.size_label || 'standard'})`}>
                      {p.name} {p.size_label ? `— ${p.size_label}` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {oilProducts.length > 0 && (
              <div>
                <label className="label-luxury">Pick a stocked perfume oil (optional)</label>
                <select
                  value={selectedOil}
                  onChange={(e) => setSelectedOil(e.target.value)}
                  className="input-luxury"
                >
                  <option value="">Choose later / suggest one for me</option>
                  {oilProducts.map((p) => (
                    <option key={p.id} value={`${p.name} (${p.size_label || 'standard'})`}>
                      {p.name} {p.size_label ? `— ${p.size_label}` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        {/* Scent Profile */}
        <div>
          <label className="label-luxury">What scent profile do you love?</label>
          <select
            value={scentProfile}
            onChange={(e) => setScentProfile(e.target.value)}
            className="input-luxury"
          >
            {SCENT_PROFILES.map((profile) => (
              <option key={profile} value={profile}>
                {profile}
              </option>
            ))}
          </select>
        </div>

        {/* Intensity */}
        <div>
          <p className="label-luxury">Preferred fragrance intensity</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {BLEND_INTENSITIES.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => setIntensity(item.label)}
                className={`rounded-xl border px-3.5 py-2.5 text-left transition ${
                  intensity === item.label
                    ? 'border-gold-400 bg-gold-400/10'
                    : 'border-gold-400/15 bg-[#090806] hover:border-gold-400/40'
                }`}
              >
                <p className="text-sm font-medium text-ivory-50">{item.label}</p>
                <p className="text-[11px] text-ivory-400">{item.detail}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Preferred size */}
        <div>
          <p className="label-luxury">Choose your preferred size</p>
          <div className="grid grid-cols-4 gap-2.5">
            {BLEND_SIZES.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setPreferredSize(size)}
                className={`rounded-full border py-2.5 text-sm font-medium transition ${
                  preferredSize === size
                    ? 'border-gold-400 bg-gold-gradient text-black font-semibold'
                    : 'border-gold-400/20 bg-[#090806] text-ivory-200 hover:border-gold-400/50'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {/* Assistance toggle */}
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gold-400/15 bg-[#090806] p-3.5 text-sm text-ivory-200">
          <input
            type="checkbox"
            checked={needsAssistance}
            onChange={(e) => setNeedsAssistance(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[#D4AF37]"
          />
          <span>
            Request assistance choosing complementary scent profiles
            <span className="block text-xs text-ivory-400">
              Wanjiru will personally recommend a pairing tailored to your style and occasion.
            </span>
          </span>
        </label>

        {/* Notes */}
        <div>
          <label className="label-luxury">Any particular fragrance or request?</label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Tell us the perfumes, oils, or moods you love..."
            className="input-luxury resize-none"
          />
        </div>

        {/* Contact details */}
        <div className="grid grid-cols-1 gap-4 border-t border-gold-400/15 pt-5 sm:grid-cols-2">
          <div>
            <label className="label-luxury">Your Name *</label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Faith Njeri"
              className="input-luxury"
            />
          </div>
          <div>
            <label className="label-luxury">WhatsApp / Phone *</label>
            <input
              type="tel"
              required
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="e.g. 0712345678"
              className="input-luxury"
            />
          </div>
          <div>
            <label className="label-luxury">Email (optional)</label>
            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-luxury"
            />
          </div>
          <div>
            <label className="label-luxury">Delivery Area</label>
            <select
              value={deliveryZone}
              onChange={(e) => setDeliveryZone(e.target.value as DeliveryZone)}
              className="input-luxury"
            >
              <option value="chuka_university">Chuka University (Free)</option>
              <option value="chuka_town">Chuka Town &amp; Nearby (Free)</option>
              <option value="outside_chuka">Outside Chuka (Delivery Fee Applies)</option>
            </select>
          </div>
        </div>

        {submitError && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {submitError}
          </div>
        )}

        {submittedCode && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            Your custom blend request has been received! Reference code:{' '}
            <span className="font-mono font-bold text-white">{submittedCode}</span>. We&apos;ll
            reach out on WhatsApp shortly with availability and pricing.
          </div>
        )}

        {/* Action buttons */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="submit" disabled={submitting} className="btn-gold flex-1">
            <Send className="h-4 w-4" />
            {submitting ? 'Submitting...' : 'Submit Blend Request'}
          </button>

          <button type="button" onClick={handleCopy} className="btn-outline-gold flex-1 sm:flex-none">
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied!' : 'Copy request'}
          </button>

          <a
            href={buildWhatsAppUrl(settings.whatsapp_number, summaryText)}
            target="_blank"
            rel="noreferrer"
            className="btn-outline-gold flex-1 sm:flex-none"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>
        </div>
      </form>
    </div>
  );
};
