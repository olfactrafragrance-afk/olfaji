import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CartItem, Product } from '../types';

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  totalItems: number;
  subtotal: number;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: Product, quantity?: number) => { ok: boolean; message?: string };
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  syncWithProducts: (latestProducts: Product[]) => void;
}

const STORAGE_KEY = 'olfaji_cart_v1';
const CartContext = createContext<CartContextValue | undefined>(undefined);

function readInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(readInitialCart);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback((product: Product, quantity = 1) => {
    if (product.stock_quantity <= 0) {
      return { ok: false, message: 'This fragrance is currently out of stock.' };
    }

    let cappedMessage: string | undefined;
    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        const nextQty = existing.quantity + quantity;
        if (nextQty > product.stock_quantity) {
          cappedMessage = `Only ${product.stock_quantity} left in stock.`;
          return prev.map((i) =>
            i.product.id === product.id
              ? { product, quantity: product.stock_quantity }
              : i
          );
        }
        return prev.map((i) =>
          i.product.id === product.id ? { product, quantity: nextQty } : i
        );
      }
      const initialQty = Math.min(quantity, product.stock_quantity);
      if (quantity > product.stock_quantity) {
        cappedMessage = `Only ${product.stock_quantity} left in stock.`;
      }
      return [...prev, { product, quantity: initialQty }];
    });

    setIsOpen(true);
    return { ok: true, message: cappedMessage };
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.product.id !== productId) return item;
          const clamped = Math.max(0, Math.min(quantity, item.product.stock_quantity));
          return { ...item, quantity: clamped };
        })
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const syncWithProducts = useCallback((latestProducts: Product[]) => {
    if (latestProducts.length === 0) return;
    setItems((prev) =>
      prev
        .map((item) => {
          const fresh = latestProducts.find((p) => p.id === item.product.id);
          if (!fresh || fresh.stock_quantity <= 0) return null;
          return {
            product: fresh,
            quantity: Math.min(item.quantity, fresh.stock_quantity),
          };
        })
        .filter((x): x is CartItem => x !== null)
    );
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        totalItems,
        subtotal,
        openCart,
        closeCart,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        syncWithProducts,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
