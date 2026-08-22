'use client';
import { useEffect, useState } from 'react';
import api from '../../../lib/api';

interface SettingsData {
  whatsappNumber: string;
  phone: string;
  email: string;
  instagramUrl: string;
  tiktokUrl: string;
  storeAddress: string;
  storeAddressAr?: string;
  currency: string;
  freeDeliveryThreshold: number;
  whatsappProvider?: string;
  whatsappInstanceId?: string;
  whatsappApiKey?: string;
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsData>({
    whatsappNumber: '+905551025285',
    phone: '+90 555 102 52 85',
    email: 'contact@swispy.com',
    instagramUrl: 'https://www.instagram.com/swispy.official',
    tiktokUrl: 'https://www.tiktok.com/@swispy.official',
    storeAddress: 'Flagship Boutique, Istanbul',
    storeAddressAr: 'البوتيك الرئيسي، إسطنبول',
    currency: 'TL',
    freeDeliveryThreshold: 300,
    whatsappProvider: 'ultramsg',
    whatsappInstanceId: '',
    whatsappApiKey: '',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  const fetchSettings = async () => {
    try {
      const res = await api.get<{ success: boolean; data: SettingsData }>('/settings');
      if (res.data) setSettings(res.data);
    } catch (err) {
      console.error('Failed to load settings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/settings', settings);
      setToast('Business & WhatsApp gateway settings updated successfully! ✅');
      setTimeout(() => setToast(''), 4000);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
        <p style={{ color: 'var(--text-muted)' }}>Loading business settings...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: 32 }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Business & Channel Settings</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
          Manage your WhatsApp order phone number, automated dispatch gateway, and store configuration.
        </p>
      </div>

      {toast && (
        <div
          style={{
            padding: '14px 18px',
            background: 'rgba(34, 197, 94, 0.15)',
            border: '1px solid rgba(34, 197, 94, 0.3)',
            borderRadius: 12,
            color: '#4ade80',
            fontSize: 14,
            fontWeight: 600,
            marginBottom: 20,
          }}
        >
          {toast}
        </div>
      )}

      <form onSubmit={handleSave} style={{ maxWidth: 840 }}>
        {/* WhatsApp & Direct Order Channel */}
        <div className="glass-card" style={{ padding: 24, marginBottom: 24 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>💬</span> WhatsApp Order Phone Number
          </h2>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
            Orders placed on the website are instantly directed to this WhatsApp recipient.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 700 }}>
                WhatsApp Number (with Country Code) *
              </label>
              <input
                type="text"
                required
                className="input"
                placeholder="+905551025285"
                value={settings.whatsappNumber}
                onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                style={{ fontFamily: 'monospace', fontWeight: 600 }}
              />
              <span style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, display: 'block' }}>
                Format: +905551025285
              </span>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 700 }}>
                Display Contact Phone
              </label>
              <input
                type="text"
                className="input"
                placeholder="+90 555 102 52 85"
                value={settings.phone}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* 100% Full-Auto WhatsApp Server Gateway */}
        <div className="glass-card" style={{ padding: 24, marginBottom: 24, border: '1.5px solid rgba(236, 72, 153, 0.35)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>⚡</span> 100% Automated WhatsApp Background Gateway (UltraMsg / API)
            </h2>
            <span className="badge badge-admin" style={{ fontSize: 11 }}>
              Full Auto Dispatch
            </span>
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 18 }}>
            Enables the backend server to automatically send the complete order notification directly to your WhatsApp without needing the customer to click Send in their browser.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 700 }}>
                UltraMsg / Gateway Instance ID
              </label>
              <input
                type="text"
                className="input"
                placeholder="e.g. instance12345"
                value={settings.whatsappInstanceId || ''}
                onChange={(e) => setSettings({ ...settings, whatsappInstanceId: e.target.value })}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 700 }}>
                API Token / Secret Key
              </label>
              <input
                type="password"
                className="input"
                placeholder="Enter API token..."
                value={settings.whatsappApiKey || ''}
                onChange={(e) => setSettings({ ...settings, whatsappApiKey: e.target.value })}
              />
            </div>

            <div style={{ gridColumn: 'span 2' }}>
              <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                💡 <em>Tip: If you use UltraMsg (ultramsg.com) or any WhatsApp API instance, paste your Instance ID and Token above. Orders will be sent silently in the background by the server 24/7!</em>
              </p>
            </div>
          </div>
        </div>

        {/* Social Media Channels */}
        <div className="glass-card" style={{ padding: 24, marginBottom: 24 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>🌐</span> Social Media Links
          </h2>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
            Official profile links shown across the website header and footer.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 700 }}>
                Instagram Profile URL
              </label>
              <input
                type="url"
                className="input"
                placeholder="https://www.instagram.com/swispy.official"
                value={settings.instagramUrl}
                onChange={(e) => setSettings({ ...settings, instagramUrl: e.target.value })}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 700 }}>
                TikTok Profile URL
              </label>
              <input
                type="url"
                className="input"
                placeholder="https://www.tiktok.com/@swispy.official"
                value={settings.tiktokUrl}
                onChange={(e) => setSettings({ ...settings, tiktokUrl: e.target.value })}
              />
            </div>

            <div style={{ gridColumn: 'span 2' }}>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 700 }}>
                Business Email Address
              </label>
              <input
                type="email"
                className="input"
                placeholder="contact@swispy.com"
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Store & Currency Configuration */}
        <div className="glass-card" style={{ padding: 24, marginBottom: 28 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>🏪</span> Store & Currency
          </h2>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
            Store location and pricing currency.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 700 }}>
                Store Currency Symbol
              </label>
              <select
                className="input"
                value={settings.currency}
                onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
              >
                <option value="TL">Turkish Lira (TL / ₺)</option>
                <option value="SAR">Saudi Riyal (SAR / ر.س)</option>
                <option value="USD">US Dollar ($)</option>
                <option value="EUR">Euro (€)</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 700 }}>
                Free Delivery Threshold ({settings.currency})
              </label>
              <input
                type="number"
                className="input"
                value={settings.freeDeliveryThreshold}
                onChange={(e) => setSettings({ ...settings, freeDeliveryThreshold: Number(e.target.value) })}
              />
            </div>

            <div style={{ gridColumn: 'span 2' }}>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 700 }}>
                Store Location / Flagship Boutique Address
              </label>
              <input
                type="text"
                className="input"
                value={settings.storeAddress}
                onChange={(e) => setSettings({ ...settings, storeAddress: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <button
          type="submit"
          disabled={saving}
          className="btn-primary"
          style={{ padding: '14px 34px', fontSize: 15, fontWeight: 700, borderRadius: 12 }}
        >
          {saving ? 'Saving Changes...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}
