'use client';
import React, { useState, useRef } from 'react';
import api from '../../lib/api';

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}

export default function ImageUpload({ value, onChange, label = 'Product Image' }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setError('Image file is too large (Maximum size: 10MB)');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const res = await api.uploadImage(file);
      if (res.url) {
        onChange(res.url);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to upload image');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div style={{ marginBottom: 22 }}>
      <label style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8, fontWeight: 700 }}>
        {label}
      </label>

      <div
        style={{
          background: 'rgba(21, 12, 28, 0.7)',
          border: '1.5px dashed rgba(244, 114, 182, 0.3)',
          borderRadius: 16,
          padding: 16,
          display: 'flex',
          gap: 16,
          alignItems: 'center',
          transition: 'all 0.2s ease',
        }}
      >
        {/* Thumbnail Preview */}
        <div
          style={{
            width: 84,
            height: 84,
            borderRadius: 14,
            background: '#130917',
            border: '1px solid rgba(244, 114, 182, 0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            flexShrink: 0,
            boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
            position: 'relative',
          }}
        >
          {value ? (
            <img
              src={value}
              alt="Preview"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/assets/1.jpg';
              }}
            />
          ) : (
            <span style={{ fontSize: 32, opacity: 0.35 }}>📸</span>
          )}
        </div>

        {/* Action Controls */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 8 }}>
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="btn-primary"
              style={{ padding: '9px 18px', fontSize: 13, borderRadius: 10 }}
            >
              {uploading ? '⏳ Uploading...' : '📁 Upload Photo'}
            </button>

            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="btn-danger"
                style={{ padding: '9px 14px', fontSize: 12 }}
              >
                ✕ Remove
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowUrlInput(!showUrlInput)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--pink-400)',
                fontSize: 12,
                cursor: 'pointer',
                textDecoration: 'underline',
                padding: '4px 8px',
              }}
            >
              {showUrlInput ? 'Hide URL field' : 'Or enter image link'}
            </button>
          </div>

          <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            JPG, PNG, WEBP, or GIF up to 10MB. Stored directly on server.
          </p>

          {showUrlInput && (
            <div style={{ marginTop: 10 }}>
              <input
                type="text"
                className="input"
                placeholder="https://... or /assets/1.jpg"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                style={{ fontSize: 12, padding: '8px 12px' }}
              />
            </div>
          )}

          {error && (
            <div style={{ color: '#f87171', fontSize: 12, marginTop: 6, fontWeight: 500 }}>
              ⚠️ {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
