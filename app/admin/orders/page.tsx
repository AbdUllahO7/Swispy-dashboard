'use client';
import { useEffect, useState, useCallback } from 'react';
import api from '../../../lib/api';

interface DeliveryAddress {
  area?: string;
  street?: string;
  building?: string;
  floor?: string;
  notes?: string;
}

interface DeliveryArea {
  _id: string;
  name: string;
  nameAr?: string;
  deliveryFee: number;
  estimatedTime?: string;
}

interface OrderItem {
  product?: { _id: string; name: string; thumbnail?: string };
  name: string;
  price: number;
  quantity: number;
  selectedOption?: string;
  note?: string;
  customBoxDetails?: {
    size?: number;
    items?: { name: string; quantity: number }[];
    message?: string;
  };
}

interface Order {
  _id: string;
  orderNumber: string;
  customerInfo: {
    name: string;
    phone: string;
    email?: string;
  };
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  promoCode?: { code: string; discount: number };
  orderType: 'delivery' | 'pickup';
  deliveryArea?: DeliveryArea | string;
  deliveryAddress?: DeliveryAddress;
  deliveryDate?: string;
  deliveryTime?: string;
  paymentMethod: 'cash_on_delivery' | 'online' | string;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded' | string;
  status: 'pending' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled' | string;
  orderNotes?: string;
  createdAt: string;
}

const ORDER_STATUSES = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];
const PAYMENT_STATUSES = ['pending', 'paid', 'failed', 'refunded'];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Order | null>(null);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [page, setPage] = useState(1);
  const limit = 15;

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (search) params.set('search', search);
    if (filterStatus) params.set('status', filterStatus);
    const res = await api.get<{ success: boolean; data: Order[]; total: number }>(`/orders?${params}`);
    setOrders(res.data);
    setTotal(res.total);
    setLoading(false);
  }, [search, filterStatus, page]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const updateStatus = async (id: string, status?: string, paymentStatus?: string) => {
    const body: Record<string, string> = {};
    if (status) body.status = status;
    if (paymentStatus) body.paymentStatus = paymentStatus;
    await api.put(`/orders/${id}/status`, body);
    fetchOrders();
    if (selected?._id === id) {
      setSelected((prev) => (prev ? { ...prev, ...body } : null));
    }
  };

  const getStatusBadgeClass = (s: string) => {
    switch (s) {
      case 'delivered':
        return 'badge-delivered';
      case 'confirmed':
        return 'badge-confirmed';
      case 'preparing':
        return 'badge-preparing';
      case 'out_for_delivery':
        return 'badge-out_for_delivery';
      case 'cancelled':
        return 'badge-cancelled';
      case 'pending':
      default:
        return 'badge-pending';
    }
  };

  return (
    <div style={{ padding: 32 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Orders Management</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
            {total} total customer orders with full delivery & payment tracking
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div style={{ display: 'flex', gap: 14, marginBottom: 24 }}>
        <input
          className="input"
          style={{ maxWidth: 320 }}
          placeholder="🔍 Search order #, customer, or phone..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          className="input"
          style={{ maxWidth: 200 }}
          value={filterStatus}
          onChange={(e) => {
            setFilterStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace('_', ' ').toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      {/* Orders Table */}
      <div className="glass-card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>Loading orders...</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Delivery Option</th>
                <th>Payment</th>
                <th>Total</th>
                <th>Order Status</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td>
                    <button
                      type="button"
                      onClick={() => setSelected(o)}
                      style={{
                        background: 'none',
                        border: 'none',
                        fontWeight: 700,
                        color: 'var(--pink-400)',
                        cursor: 'pointer',
                        fontSize: 14,
                        textDecoration: 'underline',
                      }}
                    >
                      {o.orderNumber}
                    </button>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{o.customerInfo.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{o.customerInfo.phone}</div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                      {o.orderType === 'delivery' ? (
                        <span className="badge badge-preparing" style={{ fontSize: 11 }}>
                          🚗 Delivery
                        </span>
                      ) : (
                        <span className="badge badge-admin" style={{ fontSize: 11 }}>
                          🏪 Pickup
                        </span>
                      )}
                    </div>
                  </td>
                  <td>
                    <span
                      className={`badge ${o.paymentMethod === 'cash_on_delivery' ? 'badge-confirming' : 'badge-confirmed'}`}
                      style={{ fontSize: 11 }}
                    >
                      {o.paymentMethod === 'cash_on_delivery' ? '💵 COD' : '💳 Online Card'}
                    </span>
                  </td>
                  <td style={{ fontWeight: 700, color: '#ec4899', fontSize: 15 }}>{o.total} TL</td>
                  <td>
                    <select
                      className="input"
                      style={{ padding: '4px 10px', fontSize: 12, width: 'auto' }}
                      value={o.status}
                      onChange={(e) => updateStatus(o._id, e.target.value)}
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s.replace('_', ' ')}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                    {new Date(o.createdAt).toLocaleDateString()}
                  </td>
                  <td>
                    <button
                      className="btn-secondary"
                      style={{ padding: '6px 12px', fontSize: 12 }}
                      onClick={() => setSelected(o)}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 48 }}>
                    No orders found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {total > limit && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 24 }}>
          <button className="btn-secondary" style={{ padding: '8px 16px' }} disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
            ← Prev
          </button>
          <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>
            Page {page} of {Math.ceil(total / limit)}
          </span>
          <button
            className="btn-secondary"
            style={{ padding: '8px 16px' }}
            disabled={page >= Math.ceil(total / limit)}
            onClick={() => setPage((p) => p + 1)}
          >
            Next →
          </button>
        </div>
      )}

      {/* Rich Order Details Modal */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal-box" style={{ maxWidth: 720 }} onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 20,
                borderBottom: '1px solid var(--border)',
                paddingBottom: 14,
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <h2 style={{ fontSize: 22, fontWeight: 700 }}>{selected.orderNumber}</h2>
                  <span className={`badge ${getStatusBadgeClass(selected.status)}`}>
                    {selected.status.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  Placed on {new Date(selected.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 22 }}
              >
                ✕
              </button>
            </div>

            {/* Grid 1: Customer Contact & Payment Method */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              {/* Customer Box */}
              <div
                style={{
                  background: 'rgba(21, 12, 28, 0.7)',
                  border: '1px solid var(--border)',
                  borderRadius: 14,
                  padding: 16,
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>
                  👤 Customer Contact
                </div>
                <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>
                  {selected.customerInfo.name}
                </div>
                <div style={{ fontSize: 13, color: 'var(--pink-400)', marginTop: 2, fontWeight: 600 }}>
                  📞 {selected.customerInfo.phone}
                </div>
                {selected.customerInfo.email ? (
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                    ✉️ {selected.customerInfo.email}
                  </div>
                ) : (
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2, fontStyle: 'italic' }}>
                    No email provided
                  </div>
                )}
              </div>

              {/* Payment Info Box */}
              <div
                style={{
                  background: 'rgba(21, 12, 28, 0.7)',
                  border: '1px solid var(--border)',
                  borderRadius: 14,
                  padding: 16,
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>
                  💳 Payment Details
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span
                    className={`badge ${selected.paymentMethod === 'cash_on_delivery' ? 'badge-confirming' : 'badge-confirmed'}`}
                    style={{ fontSize: 12, padding: '4px 12px' }}
                  >
                    {selected.paymentMethod === 'cash_on_delivery' ? '💵 Cash On Delivery (COD)' : '💳 Online Card Payment'}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)' }}>
                  <span>Status:</span>
                  <span className={`badge ${selected.paymentStatus === 'paid' ? 'badge-delivered' : 'badge-pending'}`}>
                    {selected.paymentStatus.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            {/* Grid 2: Delivery Option & Full Address */}
            <div
              style={{
                background: 'rgba(21, 12, 28, 0.7)',
                border: '1px solid var(--border)',
                borderRadius: 14,
                padding: 16,
                marginBottom: 16,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  📍 Delivery & Fulfillment Information
                </div>
                <span
                  className={`badge ${selected.orderType === 'delivery' ? 'badge-preparing' : 'badge-admin'}`}
                  style={{ fontSize: 12 }}
                >
                  {selected.orderType === 'delivery' ? '🚗 Home Delivery' : '🏪 Store Pickup'}
                </span>
              </div>

              {selected.orderType === 'delivery' ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
                  <div>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block' }}>Delivery Area / Zone:</span>
                    <strong style={{ fontSize: 14, color: 'var(--text-primary)' }}>
                      {typeof selected.deliveryArea === 'object' && selected.deliveryArea?.name
                        ? `${selected.deliveryArea.name} ${selected.deliveryArea.nameAr ? `(${selected.deliveryArea.nameAr})` : ''}`
                        : selected.deliveryAddress?.area || 'Standard Zone'}
                    </strong>
                  </div>

                  <div>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block' }}>Preferred Schedule:</span>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>
                      🕒 {selected.deliveryTime || 'Immediate / ASAP'} {selected.deliveryDate ? `• 📅 ${selected.deliveryDate}` : ''}
                    </span>
                  </div>

                  <div style={{ gridColumn: '1 / -1', background: '#120817', padding: 12, borderRadius: 10, border: '1px solid rgba(244,114,182,0.1)' }}>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 2 }}>
                      Street & Building Address:
                    </span>
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                      {selected.deliveryAddress?.street ? (
                        <>
                          <span>{selected.deliveryAddress.street}</span>
                          {selected.deliveryAddress.building && (
                            <span style={{ color: 'var(--pink-400)', marginLeft: 8 }}>
                              (Bldg/Apt: {selected.deliveryAddress.building})
                            </span>
                          )}
                        </>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No street address recorded</span>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  Customer will collect items directly from the boutique branch.
                </div>
              )}
            </div>

            {/* Grid 3: Ordered Items List & Financial Breakdown */}
            <div
              style={{
                background: 'rgba(21, 12, 28, 0.7)',
                border: '1px solid var(--border)',
                borderRadius: 14,
                padding: 16,
                marginBottom: 20,
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 12 }}>
                🍫 Order Items ({selected.items.length})
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {selected.items.map((item, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 12px',
                      background: '#14091a',
                      borderRadius: 10,
                      border: '1px solid rgba(244,114,182,0.08)',
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14 }}>
                          {item.name}
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                          × {item.quantity}
                        </span>
                      </div>

                      {/* Custom Box Selected Chocolates Breakdown */}
                      {item.customBoxDetails?.items && item.customBoxDetails.items.length > 0 ? (
                        <div style={{ marginTop: 8, padding: '8px 12px', background: 'rgba(236,72,153,0.08)', borderRadius: 8, border: '1px solid rgba(236,72,153,0.2)' }}>
                          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--pink-400)', marginBottom: 5, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <span>🎁</span> Custom Box Flavors ({item.customBoxDetails.size || 6} Pieces):
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            {item.customBoxDetails.items.map((choc, cIdx) => (
                              <span
                                key={cIdx}
                                style={{
                                  fontSize: 11,
                                  background: '#190a20',
                                  padding: '3px 8px',
                                  borderRadius: 6,
                                  border: '1px solid rgba(244,114,182,0.18)',
                                  color: 'var(--text-secondary)',
                                }}
                              >
                                <strong style={{ color: '#ec4899', marginRight: 3 }}>{choc.quantity}x</strong>
                                {choc.name}
                              </span>
                            ))}
                          </div>
                          {item.customBoxDetails.message && (
                            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6, fontStyle: 'italic' }}>
                              💌 Gift Card: &quot;{item.customBoxDetails.message}&quot;
                            </div>
                          )}
                        </div>
                      ) : item.note ? (
                        <div style={{ fontSize: 11, color: 'var(--pink-400)', marginTop: 4 }}>
                          📝 {item.note}
                        </div>
                      ) : item.selectedOption ? (
                        <div style={{ fontSize: 11, color: 'var(--pink-400)', marginTop: 4 }}>
                          Flavor: {item.selectedOption}
                        </div>
                      ) : null}
                    </div>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 14, marginLeft: 16 }}>
                      {item.price * item.quantity} TL
                    </span>
                  </div>
                ))}
              </div>

              {/* Price Breakdown */}
              <div style={{ marginTop: 14, borderTop: '1px solid var(--border)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-secondary)' }}>
                  <span>Subtotal</span>
                  <span>{selected.subtotal} TL</span>
                </div>

                {selected.discount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#4ade80', fontWeight: 600 }}>
                    <span>
                      🏷️ Promo Discount {selected.promoCode?.code ? `(${selected.promoCode.code})` : ''}
                    </span>
                    <span>-{selected.discount} TL</span>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-secondary)' }}>
                  <span>🚚 Delivery Fee</span>
                  <span>{selected.deliveryFee} TL</span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    fontWeight: 800,
                    fontSize: 18,
                    marginTop: 6,
                    borderTop: '1px solid var(--border)',
                    paddingTop: 8,
                  }}
                >
                  <span>Grand Total</span>
                  <span style={{ color: '#ec4899', fontSize: 20 }}>{selected.total} TL</span>
                </div>
              </div>
            </div>

            {/* Status Update Controls */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, borderTop: '1px solid var(--border)', paddingTop: 16 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
                  Update Order Status
                </label>
                <select
                  className="input"
                  value={selected.status}
                  onChange={(e) => updateStatus(selected._id, e.target.value)}
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s.replace('_', ' ').toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
                  Update Payment Status
                </label>
                <select
                  className="input"
                  value={selected.paymentStatus}
                  onChange={(e) => updateStatus(selected._id, undefined, e.target.value)}
                >
                  {PAYMENT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
