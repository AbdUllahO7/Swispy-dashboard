'use client';
import { useEffect, useState } from 'react';
import api from '../../../lib/api';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

interface Summary {
  totalOrders: number; monthOrders: number;
  totalRevenue: number; monthRevenue: number; lastMonthRevenue: number;
  totalCustomers: number; totalProducts: number;
  revenueTrend: { _id: { year: number; month: number }; revenue: number; count: number }[];
  ordersByStatus: { _id: string; count: number }[];
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function AnalyticsPage() {
  const [data, setData] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<{ success: boolean; data: Summary }>('/analytics/summary')
      .then(res => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const trendData = data?.revenueTrend.map(r => ({
    name: MONTHS[r._id.month - 1],
    revenue: r.revenue,
    orders: r.count,
  })) || [];

  const statusData = data?.ordersByStatus.map(o => ({
    name: o._id.replace('_', ' '), count: o.count,
  })) || [];

  const revenueGrowth = data && data.lastMonthRevenue > 0
    ? (((data.monthRevenue - data.lastMonthRevenue) / data.lastMonthRevenue) * 100).toFixed(1)
    : null;

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Loading analytics...</div>;

  return (
    <div style={{ padding: 32 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Analytics</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Sales data and performance metrics</p>
      </div>

      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 32 }}>
        {[
          { label: 'Total Revenue', value: `${data?.totalRevenue.toLocaleString()} TL`, sub: `${data?.monthRevenue.toLocaleString()} TL this month`, icon: '💰', color: '#4ade80' },
          { label: 'Total Orders', value: data?.totalOrders.toLocaleString(), sub: `+${data?.monthOrders} this month`, icon: '📦', color: '#60a5fa' },
          { label: 'Total Customers', value: data?.totalCustomers.toLocaleString(), sub: 'Registered', icon: '👥', color: '#c084fc' },
          { label: 'Monthly Growth', value: revenueGrowth ? `${Number(revenueGrowth) >= 0 ? '+' : ''}${revenueGrowth}%` : 'N/A', sub: 'Revenue vs last month', icon: '📈', color: Number(revenueGrowth) >= 0 ? '#4ade80' : '#f87171' },
        ].map(kpi => (
          <div key={kpi.label} className="glass-card" style={{ padding: 24 }}>
            <div style={{ fontSize: 28, marginBottom: 12 }}>{kpi.icon}</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: kpi.color, marginBottom: 4 }}>{kpi.value}</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{kpi.label}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 20, marginBottom: 24 }}>
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Revenue Over Time</h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ec4899" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(244,114,182,0.08)" />
              <XAxis dataKey="name" stroke="#6b7280" tick={{ fontSize: 12 }} />
              <YAxis stroke="#6b7280" tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ background: '#211629', border: '1px solid rgba(244,114,182,0.2)', borderRadius: 10, color: '#f9fafb' }} formatter={(v: any) => [`${Number(v || 0).toLocaleString()} TL`, 'Revenue']} />
              <Area type="monotone" dataKey="revenue" stroke="#ec4899" strokeWidth={2.5} fill="url(#revGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Orders by Status</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={statusData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(244,114,182,0.08)" horizontal={false} />
              <XAxis type="number" stroke="#6b7280" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" stroke="#6b7280" tick={{ fontSize: 11 }} width={90} />
              <Tooltip contentStyle={{ background: '#211629', border: '1px solid rgba(244,114,182,0.2)', borderRadius: 10, color: '#f9fafb' }} />
              <Bar dataKey="count" fill="#ec4899" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Monthly orders chart */}
      <div className="glass-card" style={{ padding: 24 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Monthly Order Volume</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(244,114,182,0.08)" />
            <XAxis dataKey="name" stroke="#6b7280" tick={{ fontSize: 12 }} />
            <YAxis stroke="#6b7280" tick={{ fontSize: 12 }} />
            <Tooltip contentStyle={{ background: '#211629', border: '1px solid rgba(244,114,182,0.2)', borderRadius: 10, color: '#f9fafb' }} />
            <Bar dataKey="orders" fill="#c084fc" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
