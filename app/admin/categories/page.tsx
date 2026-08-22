'use client';
import { useEffect, useState } from 'react';
import api from '../../../lib/api';
import ImageUpload from '../../components/ImageUpload';

interface Category {
  _id: string;
  name: string;
  nameAr?: string;
  nameTr?: string;
  description?: string;
  descriptionAr?: string;
  descriptionTr?: string;
  image?: string;
  isActive: boolean;
  order: number;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [activeLangTab, setActiveLangTab] = useState<'en' | 'ar' | 'tr'>('en');

  const [form, setForm] = useState({
    name: '',
    nameAr: '',
    nameTr: '',
    description: '',
    descriptionAr: '',
    descriptionTr: '',
    image: '',
    order: '0',
    isActive: true,
  });
  const [saving, setSaving] = useState(false);

  const fetch = async () => {
    const res = await api.get<{ success: boolean; data: Category[] }>('/categories');
    setCategories(res.data);
    setLoading(false);
  };

  useEffect(() => {
    fetch();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setActiveLangTab('en');
    setForm({
      name: '',
      nameAr: '',
      nameTr: '',
      description: '',
      descriptionAr: '',
      descriptionTr: '',
      image: '',
      order: '0',
      isActive: true,
    });
    setShowModal(true);
  };

  const openEdit = (c: Category) => {
    setEditing(c);
    setActiveLangTab('en');
    setForm({
      name: c.name,
      nameAr: c.nameAr || '',
      nameTr: c.nameTr || '',
      description: c.description || '',
      descriptionAr: c.descriptionAr || '',
      descriptionTr: c.descriptionTr || '',
      image: c.image || '',
      order: String(c.order),
      isActive: c.isActive,
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name) {
      alert('Please fill in category name (EN).');
      return;
    }
    setSaving(true);
    try {
      const body = { ...form, order: Number(form.order) };
      if (editing) await api.put(`/categories/${editing._id}`, body);
      else await api.post('/categories', body);
      setShowModal(false);
      fetch();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this category?')) return;
    await api.delete(`/categories/${id}`);
    fetch();
  };

  return (
    <div style={{ padding: 32 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Menu Categories</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
            {categories.length} categories with 3-language translations and banners
          </p>
        </div>
        <button className="btn-primary" onClick={openCreate}>+ Add Category</button>
      </div>

      <div className="glass-card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>Loading categories...</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Banner</th>
                <th>Name (EN)</th>
                <th>Name (AR)</th>
                <th>Name (TR)</th>
                <th>Order</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c._id}>
                  <td>
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 10,
                        overflow: 'hidden',
                        background: '#150c1c',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '1px solid var(--border)',
                      }}
                    >
                      {c.image ? (
                        <img src={c.image} alt={c.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <span style={{ fontSize: 20 }}>🏷️</span>
                      )}
                    </div>
                  </td>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{c.name}</td>
                  <td dir="rtl">{c.nameAr || '—'}</td>
                  <td>{c.nameTr || '—'}</td>
                  <td>{c.order}</td>
                  <td>
                    <span className={`badge ${c.isActive ? 'badge-delivered' : 'badge-cancelled'}`}>
                      {c.isActive ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => openEdit(c)}>
                        Edit
                      </button>
                      <button className="btn-danger" style={{ padding: '6px 12px' }} onClick={() => handleDelete(c._id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 48 }}>
                    No categories yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 680 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, borderBottom: '1px solid var(--border)', paddingBottom: 14 }}>
              <div>
                <h2 style={{ fontSize: 20, fontWeight: 700 }}>
                  {editing ? `Edit Category: ${editing.name}` : '🏷️ Add Category'}
                </h2>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  Set category image, display order, and 3-language titles.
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
              {/* Category Image Upload */}
              <ImageUpload
                label="Category Banner / Icon (Upload or URL)"
                value={form.image}
                onChange={(url) => setForm({ ...form, image: url })}
              />

              {/* Multilingual Content Tabs */}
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
                        Name (EN) *
                      </label>
                      <input
                        className="input"
                        required
                        placeholder="e.g. Chocolates"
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
                        placeholder="Premium handcrafted chocolates..."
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
                        اسم الفئة بالعربية (AR)
                      </label>
                      <input
                        className="input"
                        dir="rtl"
                        placeholder="مثال: شوكولاتة فاخرة"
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
                        placeholder="شوكولاتة وحلويات حرفية فاخرة..."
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
                        Kategori Adı (TR)
                      </label>
                      <input
                        className="input"
                        placeholder="Örn: Lüks Çikolatalar"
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
                        placeholder="El yapımı taze lüks çikolatalar..."
                        value={form.descriptionTr}
                        onChange={(e) => setForm({ ...form, descriptionTr: e.target.value })}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Order & Status */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24, alignItems: 'center' }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 6 }}>
                    Display Order
                  </label>
                  <input
                    className="input"
                    type="number"
                    value={form.order}
                    onChange={(e) => setForm({ ...form, order: e.target.value })}
                  />
                </div>

                <div style={{ paddingTop: 20 }}>
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '12px 14px',
                      borderRadius: 12,
                      background: form.isActive ? 'rgba(34, 197, 94, 0.12)' : 'rgba(255,255,255,0.03)',
                      border: form.isActive ? '1px solid rgba(34, 197, 94, 0.3)' : '1px solid var(--border)',
                      cursor: 'pointer',
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    />
                    <span>🟢 Active / Visible in Menu</span>
                  </label>
                </div>
              </div>

              {/* Buttons */}
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={saving} style={{ padding: '12px 28px' }}>
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
