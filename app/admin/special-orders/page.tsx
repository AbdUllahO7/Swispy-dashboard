'use client';
import { useEffect, useState, useCallback } from 'react';
import api from '../../../lib/api';

interface SpecialOrder {
  _id: string; orderNumber: string; type: string;
  customerInfo: { name: string; phone: string; email?: string };
  status: string; paymentStatus: string;
  total: number; quotedPrice?: number;
  giftDetails?: { recipientName?: string; giftMessage?: string };
  eventDetails?: { eventType?: string; eventDate?: string; guestCount?: number };
  createdAt: string;
}

const STATUSES = ['new','reviewing','confirmed','payment_pending','paid','preparing','out_for_delivery','completed','cancelled'];
const TYPE_ICONS: Record<string,string> = { gift: '🎁', event: '🎉', custom_box: '📦' };
const TYPE_COLORS: Record<string,string> = { gift: '#f472b6', event: '#c084fc', custom_box: '#60a5fa' };

export default function SpecialOrdersPage() {
  const [orders, setOrders] = useState<SpecialOrder[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<SpecialOrder | null>(null);
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [quotedPrice, setQuotedPrice] = useState('');
  const [adminNotes, setAdminNotes] = useState('');

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filterType) params.set('type', filterType);
    if (filterStatus) params.set('status', filterStatus);
    const res = await api.get<{ success: boolean; data: SpecialOrder[]; total: number }>(`/special-orders?${params}`);
    setOrders(res.data);
    setTotal(res.total);
    setLoading(false);
  }, [filterType, filterStatus]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const updateStatus = async (id: string, updates: Record<string, string | number>) => {
    await api.put(`/special-orders/${id}/status`, updates);
    fetchOrders();
    setSelected(null);
  };

  return (
    <div style={{ padding: 32 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Special Orders</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{total} orders — Gifts · Events · Custom Boxes</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
        <select className="input-field" style={{ maxWidth: 180 }} value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="">All Types</option>
          <option value="gift">🎁 Gift</option>
          <option value="event">🎉 Event</option>
          <option value="custom_box">📦 Custom Box</option>
        </select>
        <select className="input-field" style={{ maxWidth: 200 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}
        </select>
      </div>

      <div className="glass-card" style={{ overflow: 'hidden' }}>
        {loading ? <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div> : (
          <table className="data-table">
            <thead>
              <tr><th>Order #</th><th>Type</th><th>Customer</th><th>Status</th><th>Total</th><th>Date</th><th>Action</th></tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o._id}>
                  <td style={{ fontWeight: 700, color: TYPE_COLORS[o.type] || 'var(--pink-400)' }}>{o.orderNumber}</td>
                  <td><span style={{ fontSize: 16 }}>{TYPE_ICONS[o.type]} </span><span style={{ fontSize: 13, textTransform: 'capitalize' }}>{o.type.replace('_',' ')}</span></td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{o.customerInfo.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{o.customerInfo.phone}</div>
                  </td>
                  <td><span className={`badge badge-${o.status}`}>{o.status.replace('_',' ')}</span></td>
                  <td style={{ fontWeight: 600 }}>{o.quotedPrice ? `${o.quotedPrice} TL` : o.total ? `${o.total} TL` : 'Pending Quote'}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button className="btn-secondary" style={{ padding: '6px 10px', fontSize: 11 }} onClick={() => { setSelected(o); setQuotedPrice(String(o.quotedPrice || '')); setAdminNotes(''); }}>
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 48 }}>No special orders</td></tr>}
            </tbody>
          </table>
        )}
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal-box" style={{ maxWidth: 600 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <div>
                <h2 style={{ fontSize: 20, fontWeight: 700 }}>{selected.orderNumber}</h2>
                <span style={{ fontSize: 13, color: TYPE_COLORS[selected.type] }}>{TYPE_ICONS[selected.type]} {selected.type.replace('_',' ')}</span>
              </div>
              <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 20 }}>✕</button>
            </div>

            <div className="glass-card" style={{ padding: 16, marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>CUSTOMER INFO</div>
              <div style={{ fontWeight: 600 }}>{selected.customerInfo.name}</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{selected.customerInfo.phone} {selected.customerInfo.email && `· ${selected.customerInfo.email}`}</div>
            </div>

            {selected.type === 'gift' && selected.giftDetails && (
              <div className="glass-card" style={{ padding: 16, marginBottom: 16 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>GIFT DETAILS</div>
                <div style={{ fontSize: 14 }}><strong>Recipient:</strong> {selected.giftDetails.recipientName || '—'}</div>
                {selected.giftDetails.giftMessage && <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4, fontStyle: 'italic' }}>&ldquo;{selected.giftDetails.giftMessage}&rdquo;</div>}
              </div>
            )}

            {selected.type === 'event' && selected.eventDetails && (
              <div className="glass-card" style={{ padding: 16, marginBottom: 16 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>EVENT DETAILS</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 13 }}>
                  <div><strong>Type:</strong> {selected.eventDetails.eventType}</div>
                  <div><strong>Guests:</strong> {selected.eventDetails.guestCount}</div>
                  {selected.eventDetails.eventDate && <div><strong>Date:</strong> {new Date(selected.eventDetails.eventDate).toLocaleDateString()}</div>}
                </div>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div>
                <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Update Status</label>
                <select className="input-field" defaultValue={selected.status} id="status-select">
                  {STATUSES.map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Quoted Price (TL)</label>
                <input className="input-field" type="number" value={quotedPrice} onChange={e => setQuotedPrice(e.target.value)} placeholder="Enter quoted price" />
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Admin Notes</label>
              <textarea className="input-field" rows={3} value={adminNotes} onChange={e => setAdminNotes(e.target.value)} placeholder="Internal notes..." />
            </div>

            <button className="btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => {
              const statusEl = document.getElementById('status-select') as HTMLSelectElement;
              const updates: Record<string, string | number> = { status: statusEl.value };
              if (quotedPrice) updates.quotedPrice = Number(quotedPrice);
              if (adminNotes) updates.adminNotes = adminNotes;
              updateStatus(selected._id, updates);
            }}>
              Save Changes
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
