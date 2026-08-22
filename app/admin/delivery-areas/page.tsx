'use client';
import { useEffect, useState } from 'react';
import api from '../../../lib/api';

interface DeliveryArea { _id: string; name: string; nameAr?: string; deliveryFee: number; minimumOrder: number; estimatedTime: string; isActive: boolean; }

export default function DeliveryAreasPage() {
  const [areas, setAreas] = useState<DeliveryArea[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<DeliveryArea | null>(null);
  const [form, setForm] = useState({ name: '', nameAr: '', deliveryFee: '', minimumOrder: '0', estimatedTime: '30-45 min', isActive: true });
  const [saving, setSaving] = useState(false);

  const fetch = async () => { const r = await api.get<{success:boolean;data:DeliveryArea[]}>('/delivery-areas'); setAreas(r.data); setLoading(false); };
  useEffect(() => { fetch(); }, []);

  const openEdit = (a: DeliveryArea) => {
    setEditing(a);
    setForm({ name: a.name, nameAr: a.nameAr||'', deliveryFee: String(a.deliveryFee), minimumOrder: String(a.minimumOrder), estimatedTime: a.estimatedTime, isActive: a.isActive });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.deliveryFee) return;
    setSaving(true);
    try {
      const body = { ...form, deliveryFee: Number(form.deliveryFee), minimumOrder: Number(form.minimumOrder) };
      if (editing) await api.put(`/delivery-areas/${editing._id}`, body);
      else await api.post('/delivery-areas', body);
      setShowModal(false);
      fetch();
    } catch(err) { alert(err instanceof Error ? err.message : 'Error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this delivery area?')) return;
    await api.delete(`/delivery-areas/${id}`);
    fetch();
  };

  return (
    <div style={{ padding: 32 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Delivery Areas</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{areas.length} zones configured</p>
        </div>
        <button className="btn-primary" onClick={() => { setEditing(null); setForm({ name: '', nameAr: '', deliveryFee: '', minimumOrder: '0', estimatedTime: '30-45 min', isActive: true }); setShowModal(true); }}>+ Add Zone</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
        {loading ? <div style={{ color: 'var(--text-muted)', padding: 48 }}>Loading...</div> : areas.map(a => (
          <div key={a._id} className="glass-card" style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div style={{ fontSize: 28 }}>🗺️</div>
              <span className={`badge ${a.isActive ? 'badge-delivered' : 'badge-cancelled'}`}>{a.isActive ? 'Active' : 'Off'}</span>
            </div>
            <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 2 }}>{a.name}</h3>
            {a.nameAr && <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }} dir="rtl">{a.nameAr}</p>}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 16 }}>
              <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 8, padding: '10px 12px' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>DELIVERY FEE</div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{a.deliveryFee} TL</div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 8, padding: '10px 12px' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>MIN ORDER</div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{a.minimumOrder} TL</div>
              </div>
            </div>
            <div style={{ marginTop: 12, fontSize: 12, color: 'var(--pink-400)', display: 'flex', alignItems: 'center', gap: 6 }}>
              🕐 {a.estimatedTime}
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button className="btn-secondary" style={{ flex: 1, justifyContent: 'center', padding: '8px' }} onClick={() => openEdit(a)}>Edit</button>
              <button className="btn-danger" style={{ padding: '8px 14px' }} onClick={() => handleDelete(a._id)}>Delete</button>
            </div>
          </div>
        ))}
        {areas.length === 0 && !loading && <div style={{ color: 'var(--text-muted)', padding: 48 }}>No delivery areas configured</div>}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 24 }}>{editing ? 'Edit Area' : 'Add Delivery Area'}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Zone Name (EN) *</label>
                <input className="input-field" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Riyadh - Zone 1" />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Zone Name (AR)</label>
                <input className="input-field" value={form.nameAr} onChange={e => setForm({...form, nameAr: e.target.value})} placeholder="الرياض" dir="rtl" />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Delivery Fee (TL) *</label>
                <input className="input-field" type="number" value={form.deliveryFee} onChange={e => setForm({...form, deliveryFee: e.target.value})} placeholder="15" />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Minimum Order (TL)</label>
                <input className="input-field" type="number" value={form.minimumOrder} onChange={e => setForm({...form, minimumOrder: e.target.value})} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Estimated Time</label>
                <input className="input-field" value={form.estimatedTime} onChange={e => setForm({...form, estimatedTime: e.target.value})} placeholder="30-45 min" />
              </div>
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.isActive} onChange={e => setForm({...form, isActive: e.target.checked})} />
                  Active Zone
                </label>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 28, justifyContent: 'flex-end' }}>
              <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Zone'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
