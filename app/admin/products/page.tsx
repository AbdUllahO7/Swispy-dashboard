'use client';
import { useEffect, useState } from 'react';
import api from '../../../lib/api';
import ImageUpload from '../../components/ImageUpload';

interface Product {
  _id: string;
  name: string;
  nameAr?: string;
  nameTr?: string;
  description?: string;
  descriptionAr?: string;
  descriptionTr?: string;
  price: number;
  category: { _id: string; name: string; nameAr?: string; nameTr?: string } | null;
  isAvailable: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  canBeInBox: boolean;
  thumbnail?: string;
  images: string[];
}

interface Category {
  _id: string;
  name: string;
  nameAr?: string;
  nameTr?: string;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [activeLangTab, setActiveLangTab] = useState<'en' | 'ar' | 'tr'>('en');

  const [form, setForm] = useState({
    name: '',
    nameAr: '',
    nameTr: '',
    description: '',
    descriptionAr: '',
    descriptionTr: '',
    price: '',
    category: '',
    isAvailable: true,
    isFeatured: false,
    isBestSeller: false,
    canBeInBox: true,
    thumbnail: '',
  });
  const [saving, setSaving] = useState(false);

  const fetchProducts = async () => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (filterCat) params.set('category', filterCat);
    const res = await api.get<{ success: boolean; data: Product[] }>(`/products?${params}`);
    setProducts(res.data);
  };

  useEffect(() => {
    Promise.all([
      api.get<{ success: boolean; data: Category[] }>('/categories'),
    ])
      .then(([catRes]) => {
        setCategories(catRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [search, filterCat]);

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
      price: '',
      category: categories[0]?._id || '',
      isAvailable: true,
      isFeatured: false,
      isBestSeller: false,
      canBeInBox: true,
      thumbnail: '',
    });
    setShowModal(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setActiveLangTab('en');
    setForm({
      name: p.name,
      nameAr: p.nameAr || '',
      nameTr: p.nameTr || '',
      description: p.description || '',
      descriptionAr: p.descriptionAr || '',
      descriptionTr: p.descriptionTr || '',
      price: String(p.price),
      category: p.category?._id || '',
      isAvailable: p.isAvailable,
      isFeatured: p.isFeatured,
      isBestSeller: p.isBestSeller,
      canBeInBox: p.canBeInBox !== false,
      thumbnail: p.thumbnail || p.images?.[0] || '',
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.category) {
      alert('Please provide at least the English product name, category, and price.');
      return;
    }

    setSaving(true);
    try {
      const body = {
        ...form,
        price: Number(form.price),
        images: form.thumbnail ? [form.thumbnail] : [],
      };
      if (editing) await api.put(`/products/${editing._id}`, body);
      else await api.post('/products', body);
      setShowModal(false);
      fetchProducts();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: string) => {
    await api.patch(`/products/${id}/toggle`);
    fetchProducts();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    await api.delete(`/products/${id}`);
    fetchProducts();
  };

  return (
    <div style={{ padding: 32 }}>
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Products & Chocolates</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
            {products.length} products with multi-language titles & image management
          </p>
        </div>
        <button className="btn-primary" onClick={openCreate}>
          <span>+ Add Product</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div style={{ display: 'flex', gap: 14, marginBottom: 24 }}>
        <input
          className="input"
          style={{ maxWidth: 320 }}
          placeholder="🔍 Search chocolates (EN / AR / TR)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="input"
          style={{ maxWidth: 220 }}
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Products Table */}
      <div className="glass-card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>Loading chocolates...</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price (TL)</th>
                <th>Status</th>
                <th>Badges</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <div
                        style={{
                          width: 52,
                          height: 52,
                          borderRadius: 12,
                          background: '#130a17',
                          border: '1px solid var(--border)',
                          overflow: 'hidden',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {p.thumbnail || p.images?.[0] ? (
                          <img
                            src={p.thumbnail || p.images[0]}
                            alt={p.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = '/assets/1.jpg';
                            }}
                          />
                        ) : (
                          <span style={{ fontSize: 22 }}>🍫</span>
                        )}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14 }}>{p.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', gap: 8, marginTop: 2 }}>
                          {p.nameAr && <span dir="rtl">{p.nameAr}</span>}
                          {p.nameTr && <span>• {p.nameTr}</span>}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>{p.category?.name || '—'}</td>
                  <td style={{ fontWeight: 700, color: '#ec4899', fontSize: 15 }}>{p.price} TL</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => handleToggle(p._id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      <span className={`badge ${p.isAvailable ? 'badge-delivered' : 'badge-cancelled'}`}>
                        {p.isAvailable ? '● Available' : '○ Hidden'}
                      </span>
                    </button>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {p.isFeatured && <span className="badge badge-admin">Featured</span>}
                      {p.isBestSeller && (
                        <span className="badge badge-confirming" style={{ background: 'rgba(251,191,36,0.15)', color: '#fbbf24' }}>
                          Best Seller
                        </span>
                      )}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn-secondary" style={{ padding: '7px 14px', fontSize: 12 }} onClick={() => openEdit(p)}>
                        Edit
                      </button>
                      <button className="btn-danger" style={{ padding: '7px 12px' }} onClick={() => handleDelete(p._id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 48 }}>
                    No products found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Redesigned Edit/Add Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 720 }}>
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, borderBottom: '1px solid var(--border)', paddingBottom: 14 }}>
              <div>
                <h2 style={{ fontSize: 20, fontWeight: 700 }}>
                  {editing ? `Edit: ${editing.name}` : '✨ Add New Chocolate Product'}
                </h2>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  Set image, pricing, categories, and 3-language descriptions.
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
              {/* 1. Image Upload Section */}
              <ImageUpload
                label="Product Image (Upload from Computer or Paste Link)"
                value={form.thumbnail}
                onChange={(url) => setForm({ ...form, thumbnail: url })}
              />

              {/* 2. Core Attributes: Category & Price */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 22 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 6 }}>
                    Category *
                  </label>
                  <select
                    className="input"
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    <option value="">Select category...</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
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
                      placeholder="e.g. 35"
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
              <div style={{ marginBottom: 22, background: 'rgba(21, 12, 28, 0.6)', border: '1px solid var(--border)', borderRadius: 16, padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <label style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)' }}>
                    🌍 Translations & Content
                  </label>

                  {/* Tab Selector */}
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
                        transition: 'all 0.2s ease',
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
                        transition: 'all 0.2s ease',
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
                        transition: 'all 0.2s ease',
                      }}
                    >
                      🇹🇷 Türkçe {form.nameTr ? '✓' : ''}
                    </button>
                  </div>
                </div>

                {/* Tab 1: English Content */}
                {activeLangTab === 'en' && (
                  <div className="fade-in-up" style={{ display: 'grid', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 5 }}>
                        Product Name (EN) *
                      </label>
                      <input
                        className="input"
                        required
                        placeholder="e.g. Ruby Raspberry Truffle"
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
                        rows={3}
                        placeholder="Describe flavor notes, Swiss/Belgian cacao blend, fillings..."
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                      />
                    </div>
                  </div>
                )}

                {/* Tab 2: Arabic Content */}
                {activeLangTab === 'ar' && (
                  <div className="fade-in-up" style={{ display: 'grid', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 5 }}>
                        اسم المنتج بالعربية (AR)
                      </label>
                      <input
                        className="input"
                        dir="rtl"
                        placeholder="مثال: ترافل توت روبي الفاخر"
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
                        rows={3}
                        placeholder="شوكولاتة روبي مخملية غنية بهريس التوت البري الطبيعي..."
                        value={form.descriptionAr}
                        onChange={(e) => setForm({ ...form, descriptionAr: e.target.value })}
                        style={{ textAlign: 'right' }}
                      />
                    </div>
                  </div>
                )}

                {/* Tab 3: Turkish Content */}
                {activeLangTab === 'tr' && (
                  <div className="fade-in-up" style={{ display: 'grid', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 5 }}>
                        Ürün Adı (TR)
                      </label>
                      <input
                        className="input"
                        placeholder="Örn: Yakut Ahududulu Trüf"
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
                        rows={3}
                        placeholder="Taze yaban ahududusu püresi ve bitter kakao..."
                        value={form.descriptionTr}
                        onChange={(e) => setForm({ ...form, descriptionTr: e.target.value })}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* 4. Feature Switches */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginBottom: 26 }}>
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
                  <span>🟢 Available for Sale</span>
                </label>

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 14px',
                    borderRadius: 12,
                    background: form.isFeatured ? 'rgba(236, 72, 153, 0.15)' : 'rgba(255,255,255,0.03)',
                    border: form.isFeatured ? '1px solid rgba(236, 72, 153, 0.35)' : '1px solid var(--border)',
                    cursor: 'pointer',
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  <span>⭐ Featured Item</span>
                </label>

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 14px',
                    borderRadius: 12,
                    background: form.isBestSeller ? 'rgba(251, 191, 36, 0.12)' : 'rgba(255,255,255,0.03)',
                    border: form.isBestSeller ? '1px solid rgba(251, 191, 36, 0.3)' : '1px solid var(--border)',
                    cursor: 'pointer',
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={form.isBestSeller}
                    onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })}
                  />
                  <span>🔥 Best Seller Badge</span>
                </label>

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 14px',
                    borderRadius: 12,
                    background: form.canBeInBox ? 'rgba(192, 132, 252, 0.12)' : 'rgba(255,255,255,0.03)',
                    border: form.canBeInBox ? '1px solid rgba(192, 132, 252, 0.3)' : '1px solid var(--border)',
                    cursor: 'pointer',
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={form.canBeInBox}
                    onChange={(e) => setForm({ ...form, canBeInBox: e.target.checked })}
                  />
                  <span>🎁 Custom Box Selection</span>
                </label>
              </div>

              {/* Modal Actions */}
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={saving}
                  style={{ padding: '12px 28px', fontSize: 14 }}
                >
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
