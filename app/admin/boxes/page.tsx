'use client';
import { useEffect, useState } from 'react';
import api from '../../../lib/api';
import ImageUpload from '../../components/ImageUpload';

interface Box {
  _id: string;
  name: 'FLIRT' | 'SECRET' | 'SIGNATURE' | string;
  nameAr?: string;
  nameTr?: string;
  description?: string;
  descriptionAr?: string;
  descriptionTr?: string;
  size: number;
  price: number;
  image?: string;
  isAvailable: boolean;
  allowCustomSelection: boolean;
}

export default function BoxesPage() {
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Box | null>(null);
  const [activeLangTab, setActiveLangTab] = useState<'en' | 'ar' | 'tr'>('en');

  const [form, setForm] = useState({
    name: 'FLIRT',
    nameAr: '',
    nameTr: '',
    description: '',
    descriptionAr: '',
    descriptionTr: '',
    size: '6',
    price: '',
    image: '',
    isAvailable: true,
    allowCustomSelection: true,
  });
  const [saving, setSaving] = useState(false);

  const fetch = async () => {
    const r = await api.get<{ success: boolean; data: Box[] }>('/boxes');
    setBoxes(r.data);
    setLoading(false);
  };

  useEffect(() => {
    fetch();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setActiveLangTab('en');
    setForm({
      name: 'FLIRT',
      nameAr: '',
      nameTr: '',
      description: '',
      descriptionAr: '',
      descriptionTr: '',
      size: '6',
      price: '',
      image: '',
      isAvailable: true,
      allowCustomSelection: true,
    });
    setShowModal(true);
  };

  const openEdit = (b: Box) => {
    setEditing(b);
    setActiveLangTab('en');
    setForm({
      name: b.name,
      nameAr: b.nameAr || '',
      nameTr: b.nameTr || '',
      description: b.description || '',
      descriptionAr: b.descriptionAr || '',
      descriptionTr: b.descriptionTr || '',
      size: String(b.size),
      price: String(b.price),
      image: b.image || '',
      isAvailable: b.isAvailable,
      allowCustomSelection: b.allowCustomSelection,
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.size) {
      alert('Please fill in box name, price, and piece count.');
      return;
    }

    setSaving(true);
    try {
      const body = {
        ...form,
        size: Number(form.size),
        price: Number(form.price),
      };
      if (editing) await api.put(`/boxes/${editing._id}`, body);
      else await api.post('/boxes', body);
      setShowModal(false);
      fetch();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error');
    } finally {
      setSaving(false);
    }
  };

  const BOX_ICONS: Record<string, string> = { FLIRT: '💝', SECRET: '🎁', SIGNATURE: '👑' };
  const BOX_COLORS: Record<string, string> = { FLIRT: '#f472b6', SECRET: '#c084fc', SIGNATURE: '#fbbf24' };

  return (
    <div style={{ padding: 32 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Curated Boxes</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
            Manage box sizes, packaging artwork, and 3-language descriptions
          </p>
        </div>
        <button className="btn-primary" onClick={openCreate}>
          + Add Box
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 48 }}>Loading boxes...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 32 }}>
          {boxes.map((b) => (
            <div
              key={b._id}
              className="glass-card"
              style={{ padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
            >
              <div>
                <div
                  style={{
                    position: 'relative',
                    height: 180,
                    borderRadius: 14,
                    overflow: 'hidden',
                    background: '#140a18',
                    marginBottom: 16,
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {b.image ? (
                    <img
                      src={b.image}
                      alt={b.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = '/assets/1.jpg';
                      }}
                    />
                  ) : (
                    <span style={{ fontSize: 52 }}>{BOX_ICONS[b.name] || '🎁'}</span>
                  )}
                  <span
                    className={`badge ${b.isAvailable ? 'badge-delivered' : 'badge-cancelled'}`}
                    style={{ position: 'absolute', top: 10, right: 10 }}
                  >
                    {b.isAvailable ? 'Active' : 'Hidden'}
                  </span>
                </div>

                <h3
                  style={{
                    fontSize: 20,
                    fontWeight: 700,
                    color: BOX_COLORS[b.name] || 'var(--pink-400)',
                    marginBottom: 4,
                  }}
                >
                  {b.name}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 16, minHeight: 36 }}>
                  {b.description || `${b.size} pieces curated assortment`}
                </p>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: '#ec4899' }}>
                      {b.price} <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>TL</span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{b.size} pieces</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 12, color: b.allowCustomSelection ? '#4ade80' : 'var(--text-muted)', fontWeight: 600 }}>
                      {b.allowCustomSelection ? '✓ Custom Selection' : '○ Pre-selected'}
                    </div>
                  </div>
                </div>
              </div>

              <button
                className="btn-secondary"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => openEdit(b)}
              >
                Edit Box & Artwork
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 700 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, borderBottom: '1px solid var(--border)', paddingBottom: 14 }}>
              <div>
                <h2 style={{ fontSize: 20, fontWeight: 700 }}>
                  {editing ? `Edit Box: ${editing.name}` : '🎁 Add New Curated Box'}
                </h2>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  Set artwork, capacity, price, and multilingual descriptions.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: 20, cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave}>
              {/* 1. Box Artwork Upload */}
              <ImageUpload
                label="Box Artwork / Photo (Upload from Computer or Paste Link)"
                value={form.image}
                onChange={(url) => setForm({ ...form, image: url })}
              />

              {/* 2. Pieces & Price */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 6 }}>
                    Pieces Count *
                  </label>
                  <input
                    className="input"
                    type="number"
                    required
                    min="1"
                    placeholder="e.g. 6, 12, 20"
                    value={form.size}
                    onChange={(e) => setForm({ ...form, size: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 6 }}>
                    Price in Turkish Lira (TL) *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      className="input"
                      type="number"
                      required
                      min="0"
                      step="any"
                      placeholder="e.g. 180"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      style={{ paddingRight: 48 }}
                    />
                    <span style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 12, fontWeight: 700, color: 'var(--pink-400)' }}>
                      TL
                    </span>
                  </div>
                </div>
              </div>

              {/* 3. Multilingual Content Tabs */}
              <div style={{ marginBottom: 20, background: 'rgba(21, 12, 28, 0.6)', border: '1px solid var(--border)', borderRadius: 16, padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <label style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)' }}>
                    🌍 Translations & Content
                  </label>

                  <div style={{ display: 'flex', gap: 6, background: '#120817', padding: 4, borderRadius: 10, border: '1px solid rgba(244,114,182,0.15)' }}>
                    <button
                      type="button"
                      onClick={() => setActiveLangTab('en')}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 8,
                        fontSize: 12,
                        fontWeight: 600,
                        border: 'none',
                        cursor: 'pointer',
                        background: activeLangTab === 'en' ? 'var(--pink-500)' : 'transparent',
                        color: activeLangTab === 'en' ? '#fff' : 'var(--text-muted)',
                      }}
                    >
                      🇺🇸 English {form.name ? '✓' : ''}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveLangTab('ar')}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 8,
                        fontSize: 12,
                        fontWeight: 600,
                        border: 'none',
                        cursor: 'pointer',
                        background: activeLangTab === 'ar' ? 'var(--pink-500)' : 'transparent',
                        color: activeLangTab === 'ar' ? '#fff' : 'var(--text-muted)',
                      }}
                    >
                      🇸🇦 العربية {form.nameAr ? '✓' : ''}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveLangTab('tr')}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 8,
                        fontSize: 12,
                        fontWeight: 600,
                        border: 'none',
                        cursor: 'pointer',
                        background: activeLangTab === 'tr' ? 'var(--pink-500)' : 'transparent',
                        color: activeLangTab === 'tr' ? '#fff' : 'var(--text-muted)',
                      }}
                    >
                      🇹🇷 Türkçe {form.nameTr ? '✓' : ''}
                    </button>
                  </div>
                </div>

                {activeLangTab === 'en' && (
                  <div className="fade-in-up" style={{ display: 'grid', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 5 }}>
                        Box Name (EN) *
                      </label>
                      <input
                        className="input"
                        required
                        placeholder="e.g. FLIRT"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 5 }}>
                        Description (EN)
                      </label>
                      <textarea
                        className="input"
                        rows={2}
                        placeholder="An intimate box of 6 handcrafted chocolates..."
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                      />
                    </div>
                  </div>
                )}

                {activeLangTab === 'ar' && (
                  <div className="fade-in-up" style={{ display: 'grid', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 5 }}>
                        اسم البوكس بالعربية (AR)
                      </label>
                      <input
                        className="input"
                        dir="rtl"
                        placeholder="مثال: بوكس فليرت"
                        value={form.nameAr}
                        onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
                        style={{ textAlign: 'right' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 5 }}>
                        الوصف بالعربية (AR)
                      </label>
                      <textarea
                        className="input"
                        dir="rtl"
                        rows={2}
                        placeholder="بوكس أنيق يحتوي على 6 قطع شوكولاتة فاخرة..."
                        value={form.descriptionAr}
                        onChange={(e) => setForm({ ...form, descriptionAr: e.target.value })}
                        style={{ textAlign: 'right' }}
                      />
                    </div>
                  </div>
                )}

                {activeLangTab === 'tr' && (
                  <div className="fade-in-up" style={{ display: 'grid', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 5 }}>
                        Kutu Adı (TR)
                      </label>
                      <input
                        className="input"
                        placeholder="Örn: FLIRT Kutusu"
                        value={form.nameTr}
                        onChange={(e) => setForm({ ...form, nameTr: e.target.value })}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 5 }}>
                        Açıklama (TR)
                      </label>
                      <textarea
                        className="input"
                        rows={2}
                        placeholder="Kişisel keyif veya romantik anlar için el yapımı..."
                        value={form.descriptionTr}
                        onChange={(e) => setForm({ ...form, descriptionTr: e.target.value })}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* 4. Options */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginBottom: 24 }}>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 14px',
                    borderRadius: 12,
                    background: form.isAvailable ? 'rgba(34, 197, 94, 0.12)' : 'rgba(255,255,255,0.03)',
                    border: form.isAvailable ? '1px solid rgba(34, 197, 94, 0.3)' : '1px solid var(--border)',
                    cursor: 'pointer',
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                  />
                  <span>🟢 Available for Ordering</span>
                </label>

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 14px',
                    borderRadius: 12,
                    background: form.allowCustomSelection ? 'rgba(192, 132, 252, 0.12)' : 'rgba(255,255,255,0.03)',
                    border: form.allowCustomSelection ? '1px solid rgba(192, 132, 252, 0.3)' : '1px solid var(--border)',
                    cursor: 'pointer',
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={form.allowCustomSelection}
                    onChange={(e) => setForm({ ...form, allowCustomSelection: e.target.checked })}
                  />
                  <span>✨ Allow Flavor Customization</span>
                </label>
              </div>

              {/* Buttons */}
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={saving} style={{ padding: '12px 28px' }}>
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Box'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
