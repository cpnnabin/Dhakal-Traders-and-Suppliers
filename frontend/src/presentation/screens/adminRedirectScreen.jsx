import React from 'react';
import dhakalLogo from '../../assets/dhakal-logo.png';
import AppConstants from '../../core/constants/appConstants.jsx';
import '../../styles/app.css';

const ADMIN_URL = AppConstants.adminUrl;

/**
 * Lightweight handoff screen shown on `/cpanel` and `/superadmin` in the public
 * storefront (`frontend/`) now that Admin runs as its own standalone app (`admin/`).
 */
export default function AdminRedirectScreen({ navigateTo }) {
  return (
    <div
      className="dt-app"
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        background: 'linear-gradient(155deg, #f1f5f9 0%, #e0f2fe 100%)',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 440,
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: 24,
          padding: '36px 32px',
          textAlign: 'center',
          boxShadow: '0 24px 60px -20px rgba(0, 51, 113, 0.22)',
        }}
      >
        <img
          src={dhakalLogo}
          alt="Dhakal Traders"
          style={{
            width: 72,
            height: 72,
            objectFit: 'contain',
            margin: '0 auto 16px',
            display: 'block',
            borderRadius: 16,
            padding: 6,
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
          }}
        />
        <span className="gss-eyebrow" style={{ display: 'block', marginBottom: 8 }}>
          Standalone Admin Panel
        </span>
        <h1 className="gss-h2" style={{ fontSize: 28, margin: '0 0 10px' }}>
          Dhakal Traders Admin
        </h1>
        <p className="gss-sub" style={{ fontSize: 14.5, margin: '0 0 24px', lineHeight: 1.6 }}>
          The cPanel &amp; Superadmin dashboard now runs in its own dedicated <code>admin/</code> app connected to the same backend API.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <a
            href={ADMIN_URL}
            className="gss-btn gss-btn--navy"
            style={{ width: '100%', justifyContent: 'center' }}
          >
            Open Admin Panel ({ADMIN_URL.replace(/^https?:\/\//, '')}) →
          </a>
          <button
            type="button"
            className="gss-btn gss-btn--outline"
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={() => navigateTo('/')}
          >
            ← Back to Website
          </button>
        </div>
      </div>
    </div>
  );
}
