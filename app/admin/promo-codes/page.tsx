'use client';
import { useEffect, useState } from 'react';
import api from '../../../lib/api';

interface PromoCode { _id: string; code: string; type: string; value: number; minOrderAmount: number; maxUses: number; usedCount: number; expiresAt?: string; isActive: boolean; appliesTo: string; }

export default function PromoCodesPage() {
  const [codes, setCodes] = useState<PromoCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ code: '', type: 'percentage', value: '', minOrderAmount: '0', maxUses: '100', expiresAt: '', appliesTo: 'all', isActive: true });
  const [saving, setSaving] = useState(false);

  const fetch = async () => { const r = await api.get<{success:boolean;data:PromoCode[]}>('/promo-codes'); setCodes(r.data); setLoading(false); };
  useEffect(() => { fetch(); }, []);

  const handleSave = async () => {
    if (!form.code || !form.value) return;
    setSaving(true);
    try {
      await api.post('/promo-codes', { ...form, value: Number(form.value), minOrderAmount: Number(form.minOrderAmount), maxUses: Number(form.maxUses), code: form.code.toUpperCase() });
      setShowModal(false);
      fetch();
    } catch(err) { alert(err instanceof Error ? err.message : 'Error'); }
    finally { setSaving(false); }
  };

  const handleToggle = async (id: string, isActive: boolean) => {
    await api.put(`/promo-codes/${id}`, { isActive: !isActive });
    fetch();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this promo code?')) return;
    await api.delete(`/promo-codes/${id}`);
    fetch();
  };

  return (
    <div style={{ padding: 32 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Promo Codes</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{codes.filter(c => c.isActive).length} active codes</p>
        </div>
        <button className="btn-primary" onClick={() => { setForm({ code: '', type: 'percentage', value: '', minOrderAmount: '0', maxUses: '100', expiresAt: '', appliesTo: 'all', isActive: true }); setShowModal(true); }}>+ Create Code</button>
      </div>

      <div className="glass-card" style={{ overflow: 'hidden' }}>
        {loading ? <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div> : (
          <table className="data-table">
            <thead>
              <tr><th>Code</th><th>Type</th><th>Value</th><th>Used / Max</th><th>Min Order</th><th>Expires</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {codes.map(c => (
                <tr key={c._id}>
                  <td style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--pink-400)', letterSpacing: '0.05em' }}>{c.code}</td>
                  <td><span className="badge badge-admin" style={{ textTransform: 'capitalize' }}>{c.type}</span></td>
                  <td style={{ fontWeight: 600 }}>{c.type === 'percentage' ? `${c.value}%` : `${c.value} TL`}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontWeight: 600 }}>{c.usedCount}</span>
                      <span style={{ color: 'var(--text-muted)' }}>/ {c.maxUses}</span>
                      <div style={{ flex: 1, height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 2 }}>
                        <div style={{ width: `${Math.min(100, (c.usedCount/c.maxUses)*100)}%`, height: '100%', background: c.usedCount >= c.maxUses ? '#f87171' : '#ec4899', borderRadius: 2 }} />
                      </div>
                    </div>
                  </td>
                  <td>{c.minOrderAmount} TL</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{c.expiresAt ? new Date(c.expiresAt).toLocaleDateString() : '∞ No expiry'}</td>
                  <td>
                    <button onClick={() => handleToggle(c._id, c.isActive)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                      <span className={`badge ${c.isActive ? 'badge-delivered' : 'badge-cancelled'}`}>{c.isActive ? 'Active' : 'Disabled'}</span>
                    </button>
                  </td>
                  <td>
                    <button className="btn-danger" style={{ padding: '6px 12px' }} onClick={() => handleDelete(c._id)}>Delete</button>
                  </td>
                </tr>
              ))}
              {codes.length === 0 && <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 48 }}>No promo codes yet</td></tr>}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 24 }}>Create Promo Code</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Code *</label>
                <input className="input-field" value={form.code} onChange={e => setForm({...form, code: e.target.value.toUpperCase()})} placeholder="SUMMER20" style={{ textTransform: 'uppercase', fontFamily: 'monospace', fontWeight: 700, letterSpacing: '0.1em' }} />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Type</label>
                <select className="input-field" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (TL)</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Value *</label>
                <input className="input-field" type="number" value={form.value} onChange={e => setForm({...form, value: e.target.value})} placeholder={form.type === 'percentage' ? '20' : '10'} />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Min Order (TL)</label>
                <input className="input-field" type="number" value={form.minOrderAmount} onChange={e => setForm({...form, minOrderAmount: e.target.value})} />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Max Uses</label>
                <input className="input-field" type="number" value={form.maxUses} onChange={e => setForm({...form, maxUses: e.target.value})} />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Expiry Date</label>
                <input className="input-field" type="date" value={form.expiresAt} onChange={e => setForm({...form, expiresAt: e.target.value})} />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Applies To</label>
                <select className="input-field" value={form.appliesTo} onChange={e => setForm({...form, appliesTo: e.target.value})}>
                  <option value="all">All Orders</option>
                  <option value="normal">Normal Orders Only</option>
                  <option value="special">Special Orders Only</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 28, justifyContent: 'flex-end' }}>
              <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Creating...' : 'Create Code'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
