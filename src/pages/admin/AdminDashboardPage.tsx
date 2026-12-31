import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  ExternalLink,
  LogOut,
  Menu,
  MessageSquareHeart,
  Package,
  RefreshCw,
  Settings,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import {
  BlendRequest,
  CustomerReview,
  Order,
  Product,
  ScentRequest,
} from '../../types';
import { AdminLogin } from '../../components/admin/AdminLogin';
import { OverviewTab } from '../../components/admin/OverviewTab';
import { ProductsTab } from '../../components/admin/ProductsTab';
import { OrdersTab } from '../../components/admin/OrdersTab';
import { BlendsTab } from '../../components/admin/BlendsTab';
import { RequestsReviewsTab } from '../../components/admin/RequestsReviewsTab';
import { SettingsTab } from '../../components/admin/SettingsTab';

type AdminTab = 'overview' | 'products' | 'orders' | 'blends' | 'requests' | 'settings';

export const AdminDashboardPage: React.FC = () => {
  const { user, isAdmin, loading: authLoading, signOut } = useAuth();
  const { settings, refreshStore } = useStore();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [blendRequests, setBlendRequests] = useState<BlendRequest[]>([]);
  const [scentRequests, setScentRequests] = useState<ScentRequest[]>([]);
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  const loadAll = useCallback(async () => {
    if (!supabase || !isAdmin) return;
    setLoadingData(true);
    try {
      const [prodRes, ordRes, blendRes, reqRes, revRes] = await Promise.all([
        supabase.from('products').select('*').order('created_at', { ascending: false }),
        supabase
          .from('orders')
          .select('*, order_items(*)')
          .order('created_at', { ascending: false }),
        supabase.from('blend_requests').select('*').order('created_at', { ascending: false }),
        supabase.from('scent_requests').select('*').order('created_at', { ascending: false }),
        supabase.from('customer_reviews').select('*').order('created_at', { ascending: false }),
      ]);

      setProducts(
        (prodRes.data ?? []).map((p) => ({
          ...p,
          price: Number(p.price),
          stock_quantity: Number(p.stock_quantity),
          low_stock_threshold: Number(p.low_stock_threshold ?? 3),
        }))
      );
      setOrders(
        (ordRes.data ?? []).map((o) => ({
          ...o,
          subtotal: Number(o.subtotal),
          delivery_fee: Number(o.delivery_fee),
          total_amount: Number(o.total_amount),
        }))
      );
      setBlendRequests(blendRes.data ?? []);
      setScentRequests(reqRes.data ?? []);
      setReviews(revRes.data ?? []);
      await refreshStore();
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin, refreshStore]);

  useEffect(() => {
    if (isAdmin) {
      void loadAll();
    }
  }, [isAdmin, loadAll]);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050505] text-gold-200">
        Loading manager portal...
      </div>
    );
  }

  if (!isSupabaseConfigured || !user || !isAdmin) {
    return <AdminLogin />;
  }

  const awaitingCount = orders.filter((o) => o.status === 'awaiting_verification').length;
  const newBlendsCount = blendRequests.filter((b) => b.status === 'new').length;
  const pendingWishRev =
    scentRequests.filter((s) => s.status === 'pending').length +
    reviews.filter((r) => !r.is_approved).length;

  const navItems: Array<{
    key: AdminTab;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }> = [
    { key: 'overview', label: 'Analytics & Overview', icon: BarChart3 },
    { key: 'products', label: 'Products & Stock', icon: Package, badge: products.length },
    { key: 'orders', label: 'Orders', icon: ShoppingBag, badge: awaitingCount || undefined },
    { key: 'blends', label: 'Custom Blends', icon: Sparkles, badge: newBlendsCount || undefined },
    {
      key: 'requests',
      label: 'Wishes & Reviews',
      icon: MessageSquareHeart,
      badge: pendingWishRev || undefined,
    },
    { key: 'settings', label: 'Store Settings', icon: Settings },
  ];

  const handleNav = (key: AdminTab) => {
    setTab(key);
    setSidebarOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-[#050505] text-ivory-100">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-gold-400/20 bg-[#0A0806] transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-gold-400/15 px-5 py-5">
          <Link to="/" className="flex items-center gap-2">
            <img
              src="/images/olfaji-logo.jpg"
              alt="Olfaji"
              className="logo-blend h-11 w-auto object-contain"
            />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="text-ivory-400 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4 py-3 text-[10px] uppercase tracking-[0.22em] text-gold-300/80">
          Store Manager
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {navItems.map(({ key, label, icon: Icon, badge }) => (
            <button
              key={key}
              type="button"
              onClick={() => handleNav(key)}
              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm transition ${
                tab === key
                  ? 'bg-gold-gradient font-semibold text-black'
                  : 'text-ivory-300 hover:bg-gold-400/10 hover:text-gold-200'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4" />
                {label}
              </span>
              {typeof badge === 'number' && badge > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    tab === key ? 'bg-black/20 text-black' : 'bg-gold-400/20 text-gold-200'
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="space-y-2 border-t border-gold-400/15 p-4 text-xs">
          <p className="truncate text-ivory-400" title={user.email}>
            {user.email}
          </p>
          <Link
            to="/"
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-gold-400/20 py-2 text-gold-200 hover:border-gold-400/50"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Live Storefront
          </Link>
          <button
            type="button"
            onClick={() => void signOut()}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/25 py-2 text-rose-300 hover:bg-rose-500/10"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-gold-400/20 bg-[#070605]/95 px-4 py-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gold-400/25 text-ivory-200 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-2xl font-medium text-ivory-50">
                {settings.brand_name}
              </h1>
              <p className="text-[11px] text-gold-300/80">
                {settings.store_open ? 'Store Open • Accepting Orders' : 'Store Paused'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadAll()}
            disabled={loadingData}
            className="btn-outline-gold px-4 py-2 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {tab === 'overview' && (
            <OverviewTab
              products={products}
              orders={orders}
              blendRequests={blendRequests}
              scentRequests={scentRequests}
              onNavigate={(t) => setTab(t as AdminTab)}
            />
          )}
          {tab === 'products' && (
            <ProductsTab products={products} onRefresh={loadAll} />
          )}
          {tab === 'orders' && <OrdersTab orders={orders} onRefresh={loadAll} />}
          {tab === 'blends' && (
            <BlendsTab requests={blendRequests} onRefresh={loadAll} />
          )}
          {tab === 'requests' && (
            <RequestsReviewsTab
              scentRequests={scentRequests}
              reviews={reviews}
              onRefresh={loadAll}
            />
          )}
          {tab === 'settings' && (
            <SettingsTab settings={settings} onRefresh={loadAll} />
          )}
        </main>
      </div>
    </div>
  );
};
