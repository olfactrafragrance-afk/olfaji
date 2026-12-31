import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { DEFAULT_STORE_SETTINGS } from '../lib/constants';
import { Product, StoreSettings } from '../types';

interface StoreContextValue {
  settings: StoreSettings;
  products: Product[];
  loading: boolean;
  error: string | null;
  configured: boolean;
  refreshStore: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);

  const refreshStore = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const [settingsRes, productsRes] = await Promise.all([
        supabase.from('store_settings').select('*').eq('id', 1).maybeSingle(),
        supabase
          .from('products')
          .select('*')
          .eq('is_active', true)
          .order('is_featured', { ascending: false })
          .order('created_at', { ascending: false }),
      ]);

      if (settingsRes.data) {
        setSettings({
          ...DEFAULT_STORE_SETTINGS,
          ...settingsRes.data,
          outside_chuka_fee: Number(settingsRes.data.outside_chuka_fee ?? 0),
        });
      }

      if (productsRes.error) {
        setError(productsRes.error.message);
      } else {
        setProducts(
          (productsRes.data ?? []).map((p) => ({
            ...p,
            price: Number(p.price),
            stock_quantity: Number(p.stock_quantity),
            low_stock_threshold: Number(p.low_stock_threshold ?? 3),
          }))
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load store data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshStore();
  }, [refreshStore]);

  return (
    <StoreContext.Provider
      value={{
        settings,
        products,
        loading,
        error,
        configured: isSupabaseConfigured,
        refreshStore,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
