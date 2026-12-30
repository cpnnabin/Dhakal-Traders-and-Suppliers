import React, { useState } from 'react';
import dhakalLogo from '../../../assets/dhakal-logo.png';
import { PUBLIC_SITE_URL } from '../../routes/appRoutes.jsx';
import ImageUploader from './imageUploader.jsx';
import NepaliInput from './nepaliInput.jsx';

export function WebsiteSettingsTab({
  siteForm,
  setSiteForm,
  siteSettings,
  siteSaving,
  uploading,
  uploadLogo,
  onLogoUploaded,
  onReset,
  onSave,
  onOpenOwnerTab,
  onOpenSeoTab,
  isDirty,
}) {
  const [previewLang, setPreviewLang] = useState('en');

  const logoSrc = siteForm.logoUrl?.trim() || dhakalLogo;
  const brandName =
    previewLang === 'ne'
      ? siteForm.siteNameNe || siteForm.siteNameEn || 'ढकाल ट्रेडर्स'
      : siteForm.siteNameEn || 'Dhakal Traders';
  const tagline =
    previewLang === 'ne'
      ? siteForm.taglineNe || siteForm.taglineEn || 'सल्यान · वि.सं. २०६२'
      : siteForm.taglineEn || 'SALYAN · EST. 2062';

  const hasCustomLogo = Boolean(siteForm.logoUrl?.trim());

  return (
    <form className="adm-tab-shell" onSubmit={onSave}>
      {/* Top Blog-style Editor Header */}
      <div className="adm-editor-bar">
        <div>
          <h2>Website Settings</h2>
          <p>Manage your brand logo, bilingual site name, and tagline across the header and footer.</p>
        </div>
        <div className="adm-inline-actions">
          {isDirty && <span className="adm-dirty-pill">● Unsaved changes</span>}
          <a
            href={`${PUBLIC_SITE_URL}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="gss-btn gss-btn--outline gss-btn--sm"
          >
            View Website ↗
          </a>
          <button
            type="submit"
            className="gss-btn gss-btn--navy gss-btn--sm"
            disabled={siteSaving}
          >
            {siteSaving ? 'Saving...' : '💾 Save & Publish'}
          </button>
        </div>
      </div>

      {/* Live Header & Footer Preview */}
      <div className="gss-cpanel-card adm-card">
        <div className="adm-card-head">
          <div>
            <h3>Live Brand Preview</h3>
            <p className="gss-muted">Instant preview of how your branding appears on the live website.</p>
          </div>
          <div className="adm-seg-toggle" role="tablist" aria-label="Preview language">
            <button
              type="button"
              className={previewLang === 'en' ? 'is-active' : ''}
              onClick={() => setPreviewLang('en')}
            >
              English
            </button>
            <button
              type="button"
              className={previewLang === 'ne' ? 'is-active' : ''}
              onClick={() => setPreviewLang('ne')}
            >
              नेपाली
            </button>
          </div>
        </div>

        <div className="adm-brand-preview-grid">
          {/* Header Strip Preview */}
          <div className="adm-brand-preview-box">
            <span className="adm-preview-tag">Header Strip</span>
            <div className="adm-mock-header">
              <div className="adm-mock-brand">
                <img src={logoSrc} alt="Header logo preview" />
                <div>
                  <strong>{brandName}</strong>
                  <span>{tagline}</span>
                </div>
              </div>
              <div className="adm-mock-nav-dots">
                <span>{previewLang === 'ne' ? 'गृहपृष्ठ' : 'Home'}</span>
                <span>{previewLang === 'ne' ? 'हाम्रो बारेमा' : 'About Us'}</span>
                <span>{previewLang === 'ne' ? 'समाचार' : 'News & Events'}</span>
                <span>{previewLang === 'ne' ? 'पसल' : 'Shop'}</span>
                <span>{previewLang === 'ne' ? 'सम्पर्क' : 'Contact'}</span>
              </div>
            </div>
          </div>

          {/* Footer Strip Preview */}
          <div className="adm-brand-preview-box">
            <span className="adm-preview-tag">Footer Strip</span>
            <div className="adm-mock-footer">
              <div className="adm-mock-brand adm-mock-brand--dark">
                <img src={logoSrc} alt="Footer logo preview" />
                <div>
                  <strong>{brandName}</strong>
                  <span>{tagline}</span>
                </div>
              </div>
              <small>© {new Date().getFullYear()}</small>
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Configuration Grid */}
      <div className="adm-split-2">
        {/* Card 1: Website Logo */}
        <section className="gss-cpanel-card adm-card">
          <div className="adm-card-head">
            <div>
              <h3>Brand Logo</h3>
              <p className="gss-muted">PNG or JPG recommended (square works best, max 5 MB).</p>
            </div>
            <span className={`adm-status-chip ${hasCustomLogo ? 'is-ok' : ''}`}>
              {hasCustomLogo ? 'Custom Logo' : 'Default Logo'}
            </span>
          </div>

          <div className="adm-logo-stage">
            <div className="adm-logo-swatch adm-logo-swatch--light">
              <img src={logoSrc} alt="Logo on light background" />
              <span>Light surface</span>
            </div>
            <div className="adm-logo-swatch adm-logo-swatch--dark">
              <img src={logoSrc} alt="Logo on dark background" />
              <span>Dark footer</span>
            </div>
          </div>

          <ImageUploader
            label="Upload New Logo"
            value={siteForm.logoUrl}
            onUpload={uploadLogo}
            onUploaded={onLogoUploaded}
            uploading={uploading}
          />

          <label className="gss-field adm-mt-12">
            <span>Or paste logo URL</span>
            <input
              type="text"
              className="gss-input"
              placeholder="https://... or /images/..."
              value={siteForm.logoUrl}
              onChange={(e) => setSiteForm((f) => ({ ...f, logoUrl: e.target.value }))}
            />
          </label>

          {hasCustomLogo && (
            <div className="adm-inline-actions adm-mt-10">
              <button
                type="button"
                className="gss-btn gss-btn--outline gss-btn--sm"
                onClick={() => setSiteForm((f) => ({ ...f, logoUrl: '' }))}
              >
                Use Default Logo
              </button>
            </div>
          )}
        </section>

        {/* Card 2: Bilingual Site Branding */}
        <section className="gss-cpanel-card adm-card">
          <div className="adm-card-head">
            <div>
              <h3>Site Name &amp; Tagline</h3>
              <p className="gss-muted">Displayed in both English and Nepali modes across the site.</p>
            </div>
          </div>

          <div className="adm-lang-grid">
            <div className="adm-lang-col-head">English (EN)</div>
            <div className="adm-lang-col-head">Nepali (नेपाली)</div>

            <label className="gss-field">
              <span>Site Name (English)</span>
              <input
                type="text"
                className="gss-input"
                placeholder="Dhakal Traders"
                value={siteForm.siteNameEn}
                onChange={(e) => setSiteForm((f) => ({ ...f, siteNameEn: e.target.value }))}
              />
            </label>
            <label className="gss-field">
              <span>साइटको नाम (नेपाली)</span>
              <NepaliInput
                placeholder="ढकाल ट्रेडर्स"
                value={siteForm.siteNameNe}
                onChange={(val) => setSiteForm((f) => ({ ...f, siteNameNe: val }))}
              />
            </label>

            <label className="gss-field">
              <span>Tagline (English)</span>
              <input
                type="text"
                className="gss-input"
                placeholder="SALYAN · EST. 2062"
                value={siteForm.taglineEn}
                onChange={(e) => setSiteForm((f) => ({ ...f, taglineEn: e.target.value }))}
              />
            </label>
            <label className="gss-field">
              <span>ट्यागलाइन (नेपाली)</span>
              <NepaliInput
                placeholder="सल्यान · वि.सं. २०६२"
                value={siteForm.taglineNe}
                onChange={(val) => setSiteForm((f) => ({ ...f, taglineNe: val }))}
              />
            </label>
          </div>

          {/* Quick Links to Related Settings */}
          <div className="adm-shortcut-box adm-mt-16">
            <div>
              <strong>Looking for Proprietor, Contact or Search Settings?</strong>
              <p className="gss-muted" style={{ margin: '2px 0 0', fontSize: 13 }}>
                Proprietor photo, phone, email, biography, quotes &amp; KPIs live in <strong>Owner Profile</strong>.
                Google &amp; AI keywords live in <strong>SEO &amp; AI Search</strong>.
              </p>
            </div>
            <div className="adm-inline-actions">
              <button
                type="button"
                className="gss-btn gss-btn--outline gss-btn--sm"
                onClick={onOpenOwnerTab}
              >
                Open Owner Profile →
              </button>
              <button
                type="button"
                className="gss-btn gss-btn--outline gss-btn--sm"
                onClick={onOpenSeoTab}
              >
                SEO &amp; AI Search →
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Sticky Save Action Bar */}
      <div className="adm-sticky-bar">
        <div className="adm-sticky-bar-status">
          {siteSettings ? (
            isDirty ? (
              <span className="adm-text-warn">You have unsaved branding changes.</span>
            ) : (
              <span className="adm-text-ok">All website branding settings are up to date.</span>
            )
          ) : (
            <span className="gss-muted">Loading settings...</span>
          )}
        </div>
        <div className="adm-inline-actions">
          <button
            type="button"
            className="gss-btn gss-btn--outline"
            disabled={siteSaving}
            onClick={onReset}
          >
            Reset
          </button>
          <button
            type="submit"
            className="gss-btn gss-btn--navy"
            disabled={siteSaving}
          >
            {siteSaving ? 'Saving...' : 'Save Website Settings'}
          </button>
        </div>
      </div>
    </form>
  );
}
