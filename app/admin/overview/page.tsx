'use client';
import { useEffect, useState } from 'react';
import api from '../../../lib/api';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface AnalyticsSummary {
  totalOrders: number;
  monthOrders: number;
  totalRevenue: number;
  monthRevenue: number;
  lastMonthRevenue: number;
  totalCustomers: number;
  totalProducts: number;
  pendingSpecialOrders: number;
  recentOrders: RecentOrder[];
  revenueTrend: { _id: { year: number; month: number }; revenue: number; count: number }[];
  ordersByStatus: { _id: string; count: number }[];
}

interface RecentOrder {
  _id: string;
  orderNumber: string;
  customerInfo: { name: string; phone: string };
  total: number;
  status: string;
  createdAt: string;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const STATUS_COLORS: Record<string, string> = {
  pending: '#fbbf24', confirmed: '#60a5fa', preparing: '#c084fc',
  out_for_delivery: '#4ade80', delivered: '#34d399', cancelled: '#f87171',
};

export default function OverviewPage() {
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<{ success: boolean; data: AnalyticsSummary }>('/analytics/summary')
      .then(res => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const trendData = data?.revenueTrend.map(r => ({
    name: MONTHS[r._id.month - 1],
    revenue: r.revenue,
    orders: r.count,
  })) || [];

  const pieData = data?.ordersByStatus.map(o => ({
    name: o._id, value: o.count, color: STATUS_COLORS[o._id] || '#9ca3af',
  })) || [];

  const revenueGrowth = data && data.lastMonthRevenue > 0
    ? (((data.monthRevenue - data.lastMonthRevenue) / data.lastMonthRevenue) * 100).toFixed(1)
    : null;

  const stats = data ? [
    { label: 'Total Orders', value: data.totalOrders.toLocaleString(), sub: `+${data.monthOrders} this month`, icon: '📦', color: '#60a5fa' },
    { label: 'Total Revenue', value: `${data.totalRevenue.toLocaleString()} TL`, sub: revenueGrowth ? `${Number(revenueGrowth) >= 0 ? '+' : ''}${revenueGrowth}% vs last month` : `${data.monthRevenue.toLocaleString()} TL this month`, icon: '💰', color: '#4ade80' },
    { label: 'Customers', value: data.totalCustomers.toLocaleString(), sub: 'Total registered', icon: '👥', color: '#c084fc' },
    { label: 'Special Orders', value: data.pendingSpecialOrders.toString(), sub: 'Pending review', icon: '✨', color: '#f472b6' },
  ] : [];

  if (loading) return (
    <div style={{ padding: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>⏳</div>
        <p>Loading analytics...</p>
      </div>
    </div>
  );

  return (
    <div style={{ padding: 32 }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>
          Good morning 👋
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 15 }}>Here&apos;s what&apos;s happening with Swispy today.</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 32 }}>
        {stats.map((s, i) => (
          <div key={s.label} className="glass-card fade-in-up" style={{ padding: 24, animationDelay: `${i * 0.08}s` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div style={{ fontSize: 28 }}>{s.icon}</div>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: s.color }} className="pulse-dot" />
            </div>
            <div style={{ fontSize: 26, fontWeight: 700, marginBottom: 4, color: 'var(--text-primary)' }}>{s.value}</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 12, color: s.color }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginBottom: 32 }}>
        {/* Revenue Trend */}
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Revenue Trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ec4899" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(244,114,182,0.1)" />
              <XAxis dataKey="name" stroke="#6b7280" tick={{ fontSize: 12 }} />
              <YAxis stroke="#6b7280" tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{ background: '#211629', border: '1px solid rgba(244,114,182,0.2)', borderRadius: 10, color: '#f9fafb' }}
                formatter={(v: any) => [`${Number(v || 0).toLocaleString()} TL`, 'Revenue']}
              />
              <Area type="monotone" dataKey="revenue" stroke="#ec4899" strokeWidth={2} fill="url(#colorRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Orders by status */}
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Orders by Status</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                {pieData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: '#211629', border: '1px solid rgba(244,114,182,0.2)', borderRadius: 10, color: '#f9fafb' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
            {pieData.map(p => (
              <div key={p.name} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: p.color }} />
                <span style={{ color: 'var(--text-muted)', textTransform: 'capitalize' }}>{p.name.replace('_', ' ')}</span>
                <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{p.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="glass-card" style={{ padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600 }}>Recent Orders</h3>
          <a href="/admin/orders" style={{ fontSize: 13, color: 'var(--pink-400)', textDecoration: 'none' }}>View all →</a>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Order #</th>
              <th>Customer</th>
              <th>Total</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {data?.recentOrders.map(order => (
              <tr key={order._id}>
                <td style={{ fontWeight: 600, color: 'var(--pink-400)' }}>{order.orderNumber}</td>
                <td>{order.customerInfo.name}</td>
                <td style={{ fontWeight: 600 }}>{order.total.toLocaleString()} TL</td>
                <td><span className={`badge badge-${order.status}`}>{order.status.replace('_', ' ')}</span></td>
                <td style={{ color: 'var(--text-muted)' }}>{new Date(order.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
            {(!data?.recentOrders || data.recentOrders.length === 0) && (
              <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No orders yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
