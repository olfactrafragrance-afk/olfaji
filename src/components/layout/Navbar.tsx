import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  ShoppingBag,
  ShieldCheck,
  Sparkles,
  Truck,
  Heart,
  X,
  User,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';

export const Navbar: React.FC = () => {
  const { totalItems, openCart } = useCart();
  const { settings } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm tracking-wide transition relative py-1 ${
      isActive
        ? 'text-gold-300 font-medium after:absolute after:left-0 after:right-0 after:-bottom-1 after:h-[1.5px] after:bg-gold-400'
        : 'text-ivory-200/85 hover:text-gold-200'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-gold-400/20 bg-[#050505]/95 backdrop-blur-md">
      {/* Top Announcement Bar */}
      <div className="border-b border-gold-400/15 bg-[#0A0806]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-1 px-4 py-2 text-[11px] tracking-wide text-gold-200/90 sm:justify-between">
          <div className="flex items-center gap-2">
            <Truck className="h-3.5 w-3.5 text-gold-400" />
            <span>Free Delivery in Chuka &amp; Chuka University • Pay First Policy</span>
          </div>
          <div className="hidden items-center gap-2 md:flex">
            <Sparkles className="h-3.5 w-3.5 text-gold-400" />
            <span>Designer Perfumes • Oils • Personalised Blends</span>
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <Heart className="h-3.5 w-3.5 text-gold-400" />
            <span>{settings.store_open ? 'Accepting Orders' : 'Orders Temporarily Paused'}</span>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3 shrink-0" aria-label="Olfaji Fragrances Home">
          <img
            src="/images/olfaji-logo.jpg"
            alt="Olfaji Fragrances by Wanjiru"
            className="logo-blend h-14 w-auto object-contain sm:h-16"
          />
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/shop" className={navLinkClass}>
            Shop
          </NavLink>
          <NavLink to="/shop?category=designer_perfume" className="text-sm tracking-wide text-ivory-200/85 hover:text-gold-200 transition">
            Designer Perfumes
          </NavLink>
          <NavLink to="/shop?category=perfume_oil" className="text-sm tracking-wide text-ivory-200/85 hover:text-gold-200 transition">
            Perfume Oils
          </NavLink>
          <NavLink to="/blends" className={navLinkClass}>
            Blends
          </NavLink>
          <NavLink to="/track" className={navLinkClass}>
            Track Order
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-400/20 text-ivory-200 transition hover:border-gold-400/60 hover:text-gold-200"
            aria-label="Search fragrances"
          >
            {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
          </button>

          <Link
            to="/admin"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-400/20 text-ivory-200 transition hover:border-gold-400/60 hover:text-gold-200"
            aria-label="Store Manager Dashboard"
            title="Store Manager Dashboard"
          >
            <User className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={openCart}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-gold-400/35 bg-gold-400/10 text-gold-200 transition hover:border-gold-300 hover:bg-gold-400/20"
            aria-label="Open shopping bag"
          >
            <ShoppingBag className="h-4 w-4" />
            {totalItems > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gold-gradient px-1 text-[10px] font-bold text-black">
                {totalItems}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-400/20 text-ivory-200 lg:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-gold-400/15 bg-[#0A0806] px-4 py-3">
          <form onSubmit={handleSearch} className="mx-auto flex max-w-2xl items-center gap-3">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search designer perfumes, perfume oils, notes, or brands..."
              className="input-luxury py-2.5"
              autoFocus
            />
            <button type="submit" className="btn-gold shrink-0 py-2.5 px-5">
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-gold-400/20 bg-[#080705] px-4 py-5 lg:hidden">
          <div className="flex flex-col space-y-3">
            {[
              { label: 'Home', to: '/' },
              { label: 'Shop All Fragrances', to: '/shop' },
              { label: 'Designer Perfumes', to: '/shop?category=designer_perfume' },
              { label: 'Perfume Oils', to: '/shop?category=perfume_oil' },
              { label: 'Personalised Blends', to: '/blends' },
              { label: 'Recommendations & Requests', to: '/recommendations' },
              { label: 'Track My Order', to: '/track' },
              { label: 'About Olfaji', to: '/about' },
              { label: 'Store Manager Login', to: '/admin' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-xl border border-gold-400/10 bg-[#0F0D0A] px-4 py-3 text-sm text-ivory-100 transition hover:border-gold-400/40 hover:text-gold-200"
              >
                <span>{item.label}</span>
                {item.to === '/admin' && <ShieldCheck className="h-4 w-4 text-gold-400" />}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};
