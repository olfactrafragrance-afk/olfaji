import React, { useMemo } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  AlertTriangle,
  Banknote,
  Clock,
  Package,
  ShoppingCart,
  Sparkles,
} from 'lucide-react';
import { BlendRequest, Order, Product, ProductCategory, ScentRequest } from '../../types';
import { CATEGORY_SHORT_LABELS, formatKSh, ORDER_STATUS_META } from '../../lib/format';

interface OverviewTabProps {
  products: Product[];
  orders: Order[];
  blendRequests: BlendRequest[];
  scentRequests: ScentRequest[];
  onNavigate: (tab: string) => void;
}

const GOLD_COLORS = ['#D4AF37', '#F2DFA8', '#9E7B20', '#6E5619'];

export const OverviewTab: React.FC<OverviewTabProps> = ({
  products,
  orders,
  blendRequests,
  scentRequests,
  onNavigate,
}) => {
  const paidOrders = useMemo(
    () =>
      orders.filter((o) =>
        ['payment_confirmed', 'preparing', 'out_for_delivery', 'delivered'].includes(o.status)
      ),
    [orders]
  );

  const totalRevenue = useMemo(
    () => paidOrders.reduce((sum, o) => sum + Number(o.total_amount), 0),
    [paidOrders]
  );

  const awaitingVerification = useMemo(
    () => orders.filter((o) => o.status === 'awaiting_verification').length,
    [orders]
  );

  const totalStockUnits = useMemo(
    () => products.reduce((sum, p) => sum + Number(p.stock_quantity), 0),
    [products]
  );

  const lowStockProducts = useMemo(
    () => products.filter((p) => p.stock_quantity <= (p.low_stock_threshold ?? 3)),
    [products]
  );

  const pendingRequestsCount = useMemo(
    () =>
      blendRequests.filter((b) => b.status === 'new').length +
      scentRequests.filter((s) => s.status === 'pending').length,
    [blendRequests, scentRequests]
  );

  // Revenue by day (real orders only)
  const revenueByDate = useMemo(() => {
    const map = new Map<string, { date: string; revenue: number; orders: number }>();
    [...paidOrders]
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
      .forEach((o) => {
        const key = new Date(o.created_at).toLocaleDateString('en-KE', {
          day: 'numeric',
          month: 'short',
        });
        const existing = map.get(key) ?? { date: key, revenue: 0, orders: 0 };
        existing.revenue += Number(o.total_amount);
        existing.orders += 1;
        map.set(key, existing);
      });
    return Array.from(map.values()).slice(-14);
  }, [paidOrders]);

  // Orders by status
  const statusData = useMemo(() => {
    return (Object.keys(ORDER_STATUS_META) as Array<keyof typeof ORDER_STATUS_META>).map(
      (key) => ({
        name: ORDER_STATUS_META[key].label.replace('Awaiting Payment Verification', 'Awaiting'),
        count: orders.filter((o) => o.status === key).length,
      })
    );
  }, [orders]);

  // Delivery zone breakdown
  const zoneData = useMemo(() => {
    const chukaUni = orders.filter((o) => o.delivery_zone === 'chuka_university').length;
    const chukaTown = orders.filter((o) => o.delivery_zone === 'chuka_town').length;
    const outside = orders.filter((o) => o.delivery_zone === 'outside_chuka').length;
    return [
      { name: 'Chuka Univ. (Free)', value: chukaUni },
      { name: 'Chuka Town (Free)', value: chukaTown },
      { name: 'Outside Chuka (Paid)', value: outside },
    ].filter((z) => z.value > 0);
  }, [orders]);

  // Revenue by category + top selling products
  const { categoryRevenue, topProducts } = useMemo(() => {
    const catMap = new Map<string, number>();
    const prodMap = new Map<string, { name: string; qty: number; revenue: number }>();

    paidOrders.forEach((o) => {
      (o.order_items ?? []).forEach((item) => {
        const catKey = (item.product_category || 'designer_perfume') as ProductCategory;
        const label = CATEGORY_SHORT_LABELS[catKey] || catKey;
        catMap.set(label, (catMap.get(label) ?? 0) + Number(item.line_total));

        const p = prodMap.get(item.product_name) ?? {
          name: item.product_name,
          qty: 0,
          revenue: 0,
        };
        p.qty += Number(item.quantity);
        p.revenue += Number(item.line_total);
        prodMap.set(item.product_name, p);
      });
    });

    return {
      categoryRevenue: Array.from(catMap.entries()).map(([name, revenue]) => ({
        name,
        revenue,
      })),
      topProducts: Array.from(prodMap.values())
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5),
    };
  }, [paidOrders]);

  return (
    <div className="space-y-8">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="card-luxury p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-ivory-400">
            <span>Verified Revenue</span>
            <Banknote className="h-4 w-4 text-gold-400" />
          </div>
          <p className="mt-3 text-2xl font-bold text-gold-200">{formatKSh(totalRevenue)}</p>
          <p className="mt-1 text-[11px] text-ivory-400">
            From {paidOrders.length} confirmed order{paidOrders.length === 1 ? '' : 's'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('orders')}
          className="card-luxury p-5 text-left hover:border-gold-400/50"
        >
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-ivory-400">
            <span>Pending Verify</span>
            <Clock className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-3 text-2xl font-bold text-ivory-50">{awaitingVerification}</p>
          <p className="mt-1 text-[11px] text-ivory-400">
            {orders.length} total order{orders.length === 1 ? '' : 's'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('products')}
          className="card-luxury p-5 text-left hover:border-gold-400/50"
        >
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-ivory-400">
            <span>Inventory Units</span>
            <Package className="h-4 w-4 text-gold-400" />
          </div>
          <p className="mt-3 text-2xl font-bold text-ivory-50">{totalStockUnits}</p>
          <p className="mt-1 text-[11px] text-ivory-400">
            Across {products.length} listed item{products.length === 1 ? '' : 's'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('products')}
          className="card-luxury p-5 text-left hover:border-gold-400/50"
        >
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-ivory-400">
            <span>Low / Out Stock</span>
            <AlertTriangle className="h-4 w-4 text-rose-400" />
          </div>
          <p className="mt-3 text-2xl font-bold text-ivory-50">{lowStockProducts.length}</p>
          <p className="mt-1 text-[11px] text-ivory-400">Items needing restock</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('blends')}
          className="card-luxury p-5 text-left hover:border-gold-400/50"
        >
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-ivory-400">
            <span>New Requests</span>
            <Sparkles className="h-4 w-4 text-gold-300" />
          </div>
          <p className="mt-3 text-2xl font-bold text-ivory-50">{pendingRequestsCount}</p>
          <p className="mt-1 text-[11px] text-ivory-400">Blends &amp; scent wishes</p>
        </button>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="card-luxury p-6 lg:col-span-7">
          <h3 className="font-display text-2xl text-ivory-50">Revenue Over Time</h3>
          <p className="text-xs text-ivory-400">Real confirmed &amp; delivered orders only</p>
          <div className="mt-4 h-64">
            {revenueByDate.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-gold-400/20 text-center text-sm text-ivory-400">
                <ShoppingCart className="mb-2 h-7 w-7 text-gold-400/40" />
                No confirmed orders yet. Real revenue charts populate automatically as orders come in.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueByDate}>
                  <defs>
                    <linearGradient id="goldArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(212,175,55,0.12)" />
                  <XAxis dataKey="date" stroke="#8F8574" fontSize={11} />
                  <YAxis stroke="#8F8574" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0D0B09',
                      border: '1px solid rgba(212,175,55,0.35)',
                      borderRadius: '12px',
                      color: '#F2ECE0',
                    }}
                    formatter={(val: number) => [formatKSh(val), 'Revenue']}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#D4AF37"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#goldArea)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="card-luxury p-6 lg:col-span-5">
          <h3 className="font-display text-2xl text-ivory-50">Delivery Zones</h3>
          <p className="text-xs text-ivory-400">Chuka free delivery vs outside Chuka</p>
          <div className="mt-4 h-64">
            {zoneData.length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-gold-400/20 px-6 text-center text-sm text-ivory-400">
                Order delivery breakdown will appear once customers start ordering.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={zoneData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={4}
                  >
                    {zoneData.map((_entry, idx) => (
                      <Cell key={idx} fill={GOLD_COLORS[idx % GOLD_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0D0B09',
                      border: '1px solid rgba(212,175,55,0.35)',
                      borderRadius: '12px',
                      color: '#F2ECE0',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          {zoneData.length > 0 && (
            <div className="mt-2 flex flex-wrap justify-center gap-3 text-xs text-ivory-300">
              {zoneData.map((z, idx) => (
                <span key={z.name} className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: GOLD_COLORS[idx % GOLD_COLORS.length] }}
                  />
                  {z.name}: {z.value}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="card-luxury p-6 lg:col-span-6">
          <h3 className="font-display text-2xl text-ivory-50">Orders by Status</h3>
          <div className="mt-4 h-60">
            {orders.length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-gold-400/20 text-sm text-ivory-400">
                No orders yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(212,175,55,0.12)" />
                  <XAxis dataKey="name" stroke="#8F8574" fontSize={10} />
                  <YAxis stroke="#8F8574" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0D0B09',
                      border: '1px solid rgba(212,175,55,0.35)',
                      borderRadius: '12px',
                      color: '#F2ECE0',
                    }}
                  />
                  <Bar dataKey="count" fill="#D4AF37" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="card-luxury p-6 lg:col-span-6">
          <h3 className="font-display text-2xl text-ivory-50">Revenue by Category</h3>
          <div className="mt-4 h-60">
            {categoryRevenue.length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-gold-400/20 text-sm text-ivory-400">
                No sales data yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryRevenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(212,175,55,0.12)" />
                  <XAxis dataKey="name" stroke="#8F8574" fontSize={11} />
                  <YAxis stroke="#8F8574" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0D0B09',
                      border: '1px solid rgba(212,175,55,0.35)',
                      borderRadius: '12px',
                      color: '#F2ECE0',
                    }}
                    formatter={(val: number) => [formatKSh(val), 'Revenue']}
                  />
                  <Bar dataKey="revenue" fill="#E5C675" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Top Selling Products */}
        <div className="card-luxury p-6">
          <h3 className="font-display text-2xl text-ivory-50">Top Selling Fragrances</h3>
          {topProducts.length === 0 ? (
            <p className="mt-4 text-sm text-ivory-400">No confirmed sales yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-gold-400/10 text-sm">
              {topProducts.map((p) => (
                <div key={p.name} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-medium text-ivory-100">{p.name}</p>
                    <p className="text-xs text-ivory-400">{p.qty} unit{p.qty === 1 ? '' : 's'} sold</p>
                  </div>
                  <span className="font-semibold text-gold-200">{formatKSh(p.revenue)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low Stock Alert List */}
        <div className="card-luxury p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-2xl text-ivory-50">Restock Alerts</h3>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="text-xs text-gold-300 hover:underline"
            >
              Manage inventory →
            </button>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="mt-4 text-sm text-ivory-400">
              {products.length === 0
                ? 'No products added yet. Head to Products to add your first fragrance.'
                : 'All listed fragrances are comfortably in stock!'}
            </p>
          ) : (
            <div className="mt-4 divide-y divide-gold-400/10 text-sm">
              {lowStockProducts.slice(0, 6).map((p) => (
                <div key={p.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-medium text-ivory-100">{p.name}</p>
                    <p className="text-xs text-ivory-400">
                      {CATEGORY_SHORT_LABELS[p.category]} {p.size_label ? `• ${p.size_label}` : ''}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      p.stock_quantity === 0
                        ? 'bg-rose-500/15 text-rose-300'
                        : 'bg-amber-500/15 text-amber-300'
                    }`}
                  >
                    {p.stock_quantity === 0 ? 'Out of stock' : `${p.stock_quantity} left`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
