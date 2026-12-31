import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Music2, ShieldCheck, Truck, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildTikTokUrl, buildWhatsAppUrl, formatKSh } from '../lib/format';
import { SectionHeading } from '../components/storefront/SectionHeading';

export const AboutPage: React.FC = () => {
  const { settings } = useStore();

  return (
    <div className="mx-auto max-w-7xl space-y-20 px-4 py-14 sm:px-6 lg:px-8">
      {/* Story */}
      <section className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-3xl border border-gold-400/30 shadow-gold">
            <img
              src="/images/about-olfacta.jpg"
              alt="Olfaji Fragrances by Wanjiru"
              className="w-full object-cover"
            />
          </div>
        </div>
        <div className="space-y-5 lg:col-span-7">
          <p className="text-xs font-medium uppercase tracking-[0.26em] text-gold-300">
            About Olfaji
          </p>
          <h1 className="gold-text font-display text-4xl font-semibold sm:text-6xl">
            A fragrance experience owned by {settings.owner_name}.
          </h1>
          <p className="text-sm leading-relaxed text-ivory-200 sm:text-base">
            Olfaji Fragrances was founded on the belief that everyone deserves a fragrance that
            represents who they are. Our vision is to make fragrance shopping more personal by
            bringing together designer perfumes, quality perfume oils and customised fragrance
            experiences under one brand.
          </p>
          <p className="text-sm leading-relaxed text-ivory-300 sm:text-base">
            We are passionate about helping people discover scents that complement their
            personalities, elevate their confidence and make everyday moments memorable.
          </p>
          <p className="font-display text-2xl italic text-gold-200">
            At Olfaji, we don&apos;t just sell fragrances. We help you find your signature.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/shop" className="btn-gold">
              Shop Our Collection
            </Link>
            <Link to="/blends" className="btn-outline-gold">
              Create Your Blend
            </Link>
          </div>
        </div>
      </section>

      {/* Delivery & Pay-First Policy */}
      <section>
        <SectionHeading
          eyebrow="How Ordering Works"
          title="Delivery & Pay-First Policy"
          subtitle="Clear, fair, and transparent — built for Chuka University students, Chuka residents, and clients across Kenya."
        />
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="card-luxury p-6 space-y-3">
            <Truck className="h-7 w-7 text-gold-400" />
            <h3 className="font-display text-2xl text-ivory-50">Chuka &amp; University</h3>
            <p className="text-sm leading-relaxed text-ivory-300">
              {settings.chuka_delivery_note} Simply include your hostel, campus gate, estate, or
              landmark at checkout.
            </p>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-400">
              Delivery Fee: FREE
            </p>
          </div>

          <div className="card-luxury p-6 space-y-3">
            <MapPin className="h-7 w-7 text-gold-400" />
            <h3 className="font-display text-2xl text-ivory-50">Outside Chuka</h3>
            <p className="text-sm leading-relaxed text-ivory-300">
              {settings.outside_chuka_note}
            </p>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-300">
              {settings.outside_chuka_fee > 0
                ? `Current Fee: ${formatKSh(settings.outside_chuka_fee)}`
                : 'Fee confirmed via WhatsApp before dispatch'}
            </p>
          </div>

          <div className="card-luxury p-6 space-y-3">
            <ShieldCheck className="h-7 w-7 text-gold-400" />
            <h3 className="font-display text-2xl text-ivory-50">Pay First Policy</h3>
            <p className="text-sm leading-relaxed text-ivory-300">
              All orders are paid before delivery is dispatched. Enter your M-Pesa confirmation
              code at checkout and track your order live as we verify and deliver it.
            </p>
            <Link to="/track" className="inline-flex items-center gap-1 text-xs font-semibold text-gold-300 hover:underline">
              Track an existing order →
            </Link>
          </div>
        </div>
      </section>

      {/* Contact Cards */}
      <section>
        <SectionHeading
          eyebrow="Get in Touch"
          title="Contact Olfaji Fragrances"
          subtitle="Have a question about scent pairing, bulk orders, custom blends, or delivery? Reach out anytime."
        />
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          <a
            href={buildWhatsAppUrl(
              settings.whatsapp_number,
              'Hello Olfaji Fragrances! I have a question about your scents.'
            )}
            target="_blank"
            rel="noreferrer"
            className="card-luxury group p-6 text-center hover:border-gold-400/60"
          >
            <MessageCircle className="mx-auto mb-3 h-8 w-8 text-gold-400" />
            <h3 className="font-display text-2xl text-ivory-50">WhatsApp</h3>
            <p className="mt-1 text-sm font-medium text-gold-200">{settings.whatsapp_number}</p>
            <p className="mt-2 text-xs text-ivory-400">Fastest response for orders &amp; blend advice</p>
          </a>

          <a
            href={`mailto:${settings.contact_email}`}
            className="card-luxury group p-6 text-center hover:border-gold-400/60"
          >
            <Mail className="mx-auto mb-3 h-8 w-8 text-gold-400" />
            <h3 className="font-display text-2xl text-ivory-50">Email</h3>
            <p className="mt-1 break-all text-sm font-medium text-gold-200">
              {settings.contact_email}
            </p>
            <p className="mt-2 text-xs text-ivory-400">Inquiries, partnerships &amp; support</p>
          </a>

          <a
            href={buildTikTokUrl(settings.tiktok_username)}
            target="_blank"
            rel="noreferrer"
            className="card-luxury group p-6 text-center hover:border-gold-400/60"
          >
            <Music2 className="mx-auto mb-3 h-8 w-8 text-gold-400" />
            <h3 className="font-display text-2xl text-ivory-50">TikTok Business</h3>
            <p className="mt-1 text-sm font-medium text-gold-200">
              @{settings.tiktok_username.replace(/^@/, '')}
            </p>
            <p className="mt-2 text-xs text-ivory-400">Watch scent reviews, unboxings &amp; restocks</p>
          </a>
        </div>
      </section>

      <div className="rounded-3xl border border-gold-400/25 bg-gradient-to-r from-[#141009] via-[#0B0907] to-[#141009] p-8 text-center">
        <Sparkles className="mx-auto mb-2 h-6 w-6 text-gold-400" />
        <p className="font-display text-3xl text-ivory-50">Ready to find your signature?</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link to="/shop" className="btn-gold">
            Explore Collection
          </Link>
          <Link to="/recommendations" className="btn-outline-gold">
            Recommend a Scent
          </Link>
        </div>
      </div>
    </div>
  );
};
