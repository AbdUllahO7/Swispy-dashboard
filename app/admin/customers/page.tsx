'use client';
import { useEffect, useState, useCallback } from 'react';
import api from '../../../lib/api';

interface Customer { _id: string; name: string; email?: string; phone: string; totalOrders: number; totalSpent: number; lastOrderDate?: string; isActive: boolean; }

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const limit = 20;

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (search) params.set('search', search);
    const res = await api.get<{ success: boolean; data: Customer[]; total: number }>(`/customers?${params}`);
    setCustomers(res.data);
    setTotal(res.total);
    setLoading(false);
  }, [search, page]);

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

  return (
    <div style={{ padding: 32 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Customers</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{total} customers registered</p>
      </div>

      <div style={{ marginBottom: 24 }}>
        <input className="input-field" style={{ maxWidth: 300 }} placeholder="Search by name, phone, or email..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
      </div>

      <div className="glass-card" style={{ overflow: 'hidden' }}>
        {loading ? <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div> : (
          <table className="data-table">
            <thead>
              <tr><th>Customer</th><th>Phone</th><th>Orders</th><th>Total Spent</th><th>Last Order</th><th>Status</th></tr>
            </thead>
            <tbody>
              {customers.map(c => (
                <tr key={c._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #db2777, #ec4899)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: 'white' }}>
                        {c.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 500 }}>{c.name}</div>
                        {c.email && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.email}</div>}
                      </div>
                    </div>
                  </td>
                  <td>{c.phone}</td>
                  <td style={{ fontWeight: 600 }}>{c.totalOrders}</td>
                  <td style={{ fontWeight: 600, color: '#4ade80' }}>{c.totalSpent.toLocaleString()} TL</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{c.lastOrderDate ? new Date(c.lastOrderDate).toLocaleDateString() : '—'}</td>
                  <td><span className={`badge ${c.isActive ? 'badge-delivered' : 'badge-cancelled'}`}>{c.isActive ? 'Active' : 'Inactive'}</span></td>
                </tr>
              ))}
              {customers.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 48 }}>No customers yet</td></tr>}
            </tbody>
          </table>
        )}
      </div>

      {total > limit && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
          <button className="btn-secondary" style={{ padding: '8px 16px' }} disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
          <span style={{ padding: '8px 16px', color: 'var(--text-muted)', fontSize: 14 }}>Page {page} of {Math.ceil(total / limit)}</span>
          <button className="btn-secondary" style={{ padding: '8px 16px' }} disabled={page >= Math.ceil(total / limit)} onClick={() => setPage(p => p + 1)}>Next →</button>
        </div>
      )}
    </div>
  );
}
