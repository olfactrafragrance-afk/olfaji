import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Music2, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { buildTikTokUrl, buildWhatsAppUrl } from '../../lib/format';

export const Footer: React.FC = () => {
  const { settings } = useStore();
  const whatsappHref = buildWhatsAppUrl(
    settings.whatsapp_number,
    'Hello Olfaji Fragrances! I would like to inquire about your fragrances.'
  );
  const tiktokHref = buildTikTokUrl(settings.tiktok_username);

  return (
    <footer className="border-t border-gold-400/20 bg-[#070605]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <img
              src="/images/olfaji-logo.jpg"
              alt="Olfaji Fragrances"
              className="logo-blend h-20 w-auto object-contain"
            />
            <p className="text-sm leading-relaxed text-ivory-300">
              A fragrance experience owned by {settings.owner_name}. Designer perfumes,
              concentrated perfume oils, and personalised fragrance blends in{' '}
              {settings.location}.
            </p>
            <p className="text-xs italic text-gold-200/80">
              “Because your scent should be as unique as you are.”
            </p>
          </div>

          {/* Explore */}
          <div>
            <h3 className="mb-4 font-display text-xl font-medium text-gold-200">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-ivory-300">
              <li>
                <Link to="/shop" className="transition hover:text-gold-200">
                  Shop Our Collection
                </Link>
              </li>
              <li>
                <Link to="/shop?category=designer_perfume" className="transition hover:text-gold-200">
                  Designer Perfumes
                </Link>
              </li>
              <li>
                <Link to="/shop?category=perfume_oil" className="transition hover:text-gold-200">
                  Concentrated Perfume Oils
                </Link>
              </li>
              <li>
                <Link to="/blends" className="transition hover:text-gold-200">
                  Personalised Blends
                </Link>
              </li>
              <li>
                <Link to="/recommendations" className="transition hover:text-gold-200">
                  Customer Recommendations
                </Link>
              </li>
            </ul>
          </div>

          {/* Delivery & Orders */}
          <div>
            <h3 className="mb-4 font-display text-xl font-medium text-gold-200">
              Orders &amp; Delivery
            </h3>
            <ul className="space-y-2.5 text-sm text-ivory-300">
              <li>
                <Link to="/track" className="transition hover:text-gold-200">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-gold-200">
                  About Olfaji
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="transition hover:text-gold-200">
                  Pay-First Checkout Policy
                </Link>
              </li>
              <li className="pt-1 text-xs leading-relaxed text-ivory-400">
                Free delivery for Chuka University students &amp; nearby residents.
                Orders outside Chuka incur a delivery fee before dispatch.
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 font-display text-xl font-medium text-gold-200">
              Connect With Us
            </h3>
            <ul className="space-y-3 text-sm text-ivory-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <span>{settings.location} (Serving Chuka University &amp; Beyond)</span>
              </li>
              <li>
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="flex items-center gap-2.5 transition hover:text-gold-200 break-all"
                >
                  <Mail className="h-4 w-4 shrink-0 text-gold-400" />
                  <span>{settings.contact_email}</span>
                </a>
              </li>
              <li>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 transition hover:text-gold-200"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-gold-400" />
                  <span>WhatsApp: {settings.whatsapp_number}</span>
                </a>
              </li>
              <li>
                <a
                  href={tiktokHref}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 transition hover:text-gold-200"
                >
                  <Music2 className="h-4 w-4 shrink-0 text-gold-400" />
                  <span>TikTok: @{settings.tiktok_username.replace(/^@/, '')}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="gold-divider my-8" />

        <div className="flex flex-col items-center justify-between gap-4 text-xs text-ivory-400 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.brand_name}. Owned by {settings.owner_name}. All rights reserved.
          </p>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/20 px-3 py-1.5 text-gold-200/80 transition hover:border-gold-400/50 hover:text-gold-200"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Store Manager Dashboard
          </Link>
        </div>
      </div>
    </footer>
  );
};
