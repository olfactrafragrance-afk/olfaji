import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { CartDrawer } from './CartDrawer';
import { WhatsAppFloat } from './WhatsAppFloat';
import { useStore } from '../../context/StoreContext';
import { useCart } from '../../context/CartContext';

export const StoreLayout: React.FC = () => {
  const { pathname } = useLocation();
  const { products } = useStore();
  const { syncWithProducts } = useCart();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  useEffect(() => {
    if (products.length > 0) {
      syncWithProducts(products);
    }
  }, [products, syncWithProducts]);

  return (
    <div className="flex min-h-screen flex-col bg-[#050505] text-ivory-100">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <WhatsAppFloat />
    </div>
  );
};
