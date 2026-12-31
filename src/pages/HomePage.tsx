import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Diamond,
  Gift,
  Headphones,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { COLLECTION_CARDS } from '../lib/constants';
import { buildWhatsAppUrl } from '../lib/format';
import { ProductCard } from '../components/storefront/ProductCard';
import { SectionHeading } from '../components/storefront/SectionHeading';
import { BlendBuilder } from '../components/storefront/BlendBuilder';
import { RecommendationsSection } from '../components/storefront/RecommendationsSection';

export const HomePage: React.FC = () => {
  const { products, settings, loading } = useStore();

  const featuredProducts = useMemo(() => {
    const featured = products.filter((p) => p.is_featured);
    return (featured.length > 0 ? featured : products).slice(0, 8);
  }, [products]);

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsapp_number,
    'Hello Olfaji Fragrances! I would like to know what fragrances are currently in stock.'
  );

  return (
    <div className="bg-[#050505]">
      {/* HERO SECTION */}
      <section className="relative min-h-[82vh] w-full overflow-hidden border-b border-gold-400/20">
        <img
          src="/images/hero-olfacta.jpg"
          alt="Olfaji Fragrances luxury amber crystal perfume bottle on dark obsidian marble"
          className="absolute inset-0 h-full w-full object-cover object-right md:object-center"
        />
        {/* Luxury dark gradient scrim so copy is ultra-legible */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-[#050505]/88 to-[#050505]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-[#050505]/30" />

        <div className="relative mx-auto flex min-h-[82vh] max-w-7xl items-center px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-6">
            <p className="font-script text-3xl text-gold-200 sm:text-4xl">
              Welcome to
            </p>
            <h1 className="gold-text font-display text-6xl font-semibold leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">
              Olfaji
              <span className="mt-2 block font-sans text-sm font-medium uppercase tracking-[0.42em] text-gold-200 sm:text-base">
                — Fragrances —
              </span>
            </h1>

            <p className="font-display text-2xl italic text-ivory-50 sm:text-3xl">
              Discover the art of smelling extraordinary.
            </p>

            <p className="max-w-xl text-sm leading-relaxed text-ivory-200/90 sm:text-base">
              At Olfaji Fragrances, we believe fragrance is more than just a finishing touch;
              it&apos;s an expression of personality, confidence and individuality.
              Explore our exclusive selection of designer perfumes, concentrated perfume oils
              and personalised fragrance blends. Whether you prefer a classic designer scent,
              the richness of perfume oils or a unique combination of both, we give you the
              freedom to choose your fragrance your way.
            </p>

            <p className="text-sm font-medium italic text-gold-200">
              Because your scent should be as unique as you are.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link to="/shop" className="btn-gold px-8 py-4 text-xs font-bold uppercase tracking-[0.18em]">
                Shop Our Collection
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/blends" className="btn-outline-gold px-7 py-4 text-xs uppercase tracking-[0.16em]">
                Create Your Blend
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs text-ivory-300">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-4 w-4 text-gold-400" />
                Free delivery in Chuka &amp; Chuka University
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-gold-400" />
                Pay first • Verified dispatch
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* OUR COLLECTIONS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Curated For You"
          title="Our Collections"
          subtitle="Find your perfect fragrance — from iconic designer scents to concentrated oils and custom blends."
          scriptTitle
        />

        <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-3">
          {COLLECTION_CARDS.map((card) => {
            const count =
              card.key === 'custom_blend'
                ? products.filter((p) => p.category === 'custom_blend').length
                : products.filter((p) => p.category === card.key).length;

            const target =
              card.key === 'custom_blend' ? '/blends' : `/shop?category=${card.key}`;

            return (
              <Link
                key={card.key}
                to={target}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-gold-400/25 bg-[#0D0B08] transition duration-300 hover:border-gold-300/70 hover:shadow-gold"
              >
                <div className="relative h-64 w-full overflow-hidden">
                  <img
                    src={card.image}
                    alt={card.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D0B08] via-[#0D0B08]/35 to-transparent" />
                  {count > 0 && (
                    <span className="absolute right-3 top-3 rounded-full border border-gold-400/40 bg-black/75 px-3 py-1 text-[11px] font-medium text-gold-200 backdrop-blur-sm">
                      {count} available
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6 text-center">
                  <h3 className="font-display text-3xl font-medium text-ivory-50 transition group-hover:text-gold-200">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium uppercase tracking-[0.18em] text-gold-300/90">
                    {card.tagline}
                  </p>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-ivory-300">
                    {card.description}
                  </p>
                  <span className="btn-outline-gold mx-auto mt-6 px-5 py-2 text-xs">
                    {card.cta}
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="border-y border-gold-400/20 bg-[#0A0806]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 md:grid-cols-5 lg:px-8">
          {[
            { icon: Diamond, label: 'Premium Quality', sub: 'Hand-picked fragrances' },
            { icon: ShieldCheck, label: 'Pay First & Verified', sub: 'Safe M-Pesa confirmation' },
            { icon: Truck, label: 'Free in Chuka', sub: 'University & nearby residents' },
            { icon: Headphones, label: 'Personal Support', sub: `WhatsApp ${settings.whatsapp_number}` },
            { icon: Gift, label: 'Perfect for Gifting', sub: 'Unforgettable signatures' },
          ].map(({ icon: Icon, label, sub }) => (
            <div key={label} className="flex flex-col items-center gap-1.5 text-center">
              <Icon className="h-6 w-6 text-gold-400" />
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ivory-100">
                {label}
              </p>
              <p className="text-[11px] text-ivory-400">{sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* LIVE INVENTORY / IN-STOCK SHOWCASE (Zero Fake Data) */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            align="left"
            eyebrow="Live Stock"
            title="Available Fragrances"
            subtitle="Every product below is pulled live from our inventory with real-time stock quantities."
          />
          {products.length > 0 && (
            <Link to="/shop" className="btn-outline-gold shrink-0">
              View All ({products.length})
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>

        {loading ? (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-96 animate-pulse rounded-2xl border border-gold-400/15 bg-[#0D0B09]"
              />
            ))}
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="card-luxury mt-10 flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-gold-400/30 bg-gold-400/10">
              <Sparkles className="h-7 w-7 text-gold-300" />
            </div>
            <h3 className="font-display text-3xl text-ivory-50">
              New Fragrances Are Being Curated
            </h3>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-ivory-300">
              Our shelf is currently being updated with fresh designer perfumes and concentrated
              oils. We never display placeholder or fake stock — check back soon, recommend a
              scent you want us to bring in, or chat with us directly on WhatsApp.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <a href={whatsappHref} target="_blank" rel="noreferrer" className="btn-gold">
                <MessageCircle className="h-4 w-4" />
                Ask on WhatsApp
              </a>
              <Link to="/recommendations" className="btn-outline-gold">
                Recommend a Scent
              </Link>
              <Link to="/admin" className="btn-outline-gold">
                Manager: Add Products
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* PERSONALISED BLENDING SECTION */}
      <section className="border-t border-gold-400/20 bg-[#080705] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BlendBuilder compact />
        </div>
      </section>

      {/* ABOUT OLFAJI SECTION */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-gold-400/30 shadow-gold">
              <img
                src="/images/about-olfacta.jpg"
                alt="Olfaji Fragrances matte-black gift bag and luxury amber bottle"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-5 -right-3 rounded-2xl border border-gold-400/35 bg-[#0A0806]/95 px-5 py-3 shadow-xl backdrop-blur-md sm:right-4">
              <p className="text-[10px] uppercase tracking-[0.2em] text-gold-300">Owned by</p>
              <p className="font-script text-3xl text-gold-200">{settings.owner_name}</p>
            </div>
          </div>

          <div className="space-y-5 lg:col-span-7">
            <p className="text-xs font-medium uppercase tracking-[0.26em] text-gold-300">
              Our Story
            </p>
            <h2 className="gold-text font-display text-4xl font-semibold sm:text-5xl">
              About Olfaji
            </h2>
            <p className="font-display text-2xl italic text-gold-200/90">
              A fragrance experience owned by {settings.owner_name}.
            </p>
            <p className="text-sm leading-relaxed text-ivory-200 sm:text-base">
              Olfaji Fragrances was founded on the belief that everyone deserves a fragrance
              that represents who they are. Our vision is to make fragrance shopping more
              personal by bringing together designer perfumes, quality perfume oils and
              customised fragrance experiences under one brand.
            </p>
            <p className="text-sm leading-relaxed text-ivory-300 sm:text-base">
              We are passionate about helping people discover scents that complement their
              personalities, elevate their confidence and make everyday moments memorable.
            </p>
            <p className="font-display text-xl italic text-gold-200">
              At Olfaji, we don&apos;t just sell fragrances. We help you find your signature.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/about" className="btn-gold">
                Learn More
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/track" className="btn-outline-gold">
                Track Your Order
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CUSTOMER RECOMMENDATIONS & SCENT WISHLIST */}
      <section className="border-t border-gold-400/20 bg-[#080705] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RecommendationsSection />
        </div>
      </section>
    </div>
  );
};
