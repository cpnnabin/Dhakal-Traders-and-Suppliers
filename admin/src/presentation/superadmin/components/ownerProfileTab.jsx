import React, { useEffect, useState } from 'react';
import defaultOwnerPhoto from '../../../assets/dipak-sharma.jpg';
import { PUBLIC_SITE_URL } from '../../routes/appRoutes.jsx';
import ImageUploader from './imageUploader.jsx';
import NepaliInput from './nepaliInput.jsx';
import CopyButton from '../../widgets/ui/copyButton.jsx';

const SECTIONS = [
  { id: 'all', label: 'All Data' },
  { id: 'profile', label: 'Profile & Contact' },
  { id: 'bio', label: 'Summary & Bio' },
  { id: 'quotes', label: 'Quotes & Mission' },
  { id: 'kpis', label: 'Key Figures' },
  { id: 'credentials', label: 'Leadership & Honors' },
  { id: 'team', label: 'Team Members' },
];

const moveItem = (arr, index, delta) => {
  const target = index + delta;
  if (target < 0 || target >= arr.length) return arr;
  const next = [...arr];
  const [picked] = next.splice(index, 1);
  next.splice(target, 0, picked);
  return next;
};

function TeamMemberRow({ member, index, total, isAdmin, onSave, onDelete, onMove }) {
  const [draft, setDraft] = useState({
    nameEn: member.name_en || '',
    nameNe: member.name_ne || '',
    roleEn: member.role_en || '',
    roleNe: member.role_ne || '',
    deptEn: member.dept_en || '',
    phone: member.phone || '',
    email: member.email || '',
    isVisible: member.is_visible !== 0,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft({
      nameEn: member.name_en || '',
      nameNe: member.name_ne || '',
      roleEn: member.role_en || '',
      roleNe: member.role_ne || '',
      deptEn: member.dept_en || '',
      phone: member.phone || '',
      email: member.email || '',
      isVisible: member.is_visible !== 0,
    });
  }, [member]);

  const dirty =
    draft.nameEn !== (member.name_en || '') ||
    draft.nameNe !== (member.name_ne || '') ||
    draft.roleEn !== (member.role_en || '') ||
    draft.roleNe !== (member.role_ne || '') ||
    draft.deptEn !== (member.dept_en || '') ||
    draft.phone !== (member.phone || '') ||
    draft.email !== (member.email || '') ||
    draft.isVisible !== (member.is_visible !== 0);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(member.id, draft);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="adm-repeat-card">
      <div className="adm-repeat-head">
        <div className="adm-inline-actions">
          <span className="adm-index-badge">#{index + 1}</span>
          <strong style={{ color: '#003371' }}>{draft.nameEn || draft.nameNe || 'New Team Member'}</strong>
          {dirty && <span className="adm-dirty-pill">Unsaved</span>}
        </div>
        <div className="adm-inline-actions">
          <label className="adm-switch-label" style={{ fontSize: 12.5 }}>
            <input
              type="checkbox"
              disabled={!isAdmin}
              checked={draft.isVisible}
              onChange={(e) => setDraft((d) => ({ ...d, isVisible: e.target.checked }))}
            />
            Visible
          </label>
          <button
            type="button"
            className="adm-icon-btn"
            title="Move up"
            disabled={!isAdmin || index === 0}
            onClick={() => onMove(index, -1)}
          >
            ↑
          </button>
          <button
            type="button"
            className="adm-icon-btn"
            title="Move down"
            disabled={!isAdmin || index === total - 1}
            onClick={() => onMove(index, 1)}
          >
            ↓
          </button>
          <button
            type="button"
            className="gss-btn gss-btn--navy gss-btn--sm"
            disabled={!isAdmin || saving || !dirty}
            onClick={handleSave}
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
          <button
            type="button"
            className="gss-btn gss-btn--danger gss-btn--sm"
            disabled={!isAdmin}
            onClick={() => onDelete(member)}
          >
            Delete
          </button>
        </div>
      </div>

      <div className="adm-team-grid">
        <label className="gss-field">
          <span>Name (English)</span>
          <input
            type="text"
            className="gss-input"
            disabled={!isAdmin}
            placeholder="Dipak Sharma"
            value={draft.nameEn}
            onChange={(e) => setDraft((d) => ({ ...d, nameEn: e.target.value }))}
          />
        </label>
        <label className="gss-field">
          <span>नाम (नेपाली)</span>
          <NepaliInput
            disabled={!isAdmin}
            placeholder="दिपक शर्मा"
            value={draft.nameNe}
            onChange={(val) => setDraft((d) => ({ ...d, nameNe: val }))}
          />
        </label>
        <label className="gss-field">
          <span>Role (English)</span>
          <input
            type="text"
            className="gss-input"
            disabled={!isAdmin}
            placeholder="Proprietor"
            value={draft.roleEn}
            onChange={(e) => setDraft((d) => ({ ...d, roleEn: e.target.value }))}
          />
        </label>
        <label className="gss-field">
          <span>पद (नेपाली)</span>
          <NepaliInput
            disabled={!isAdmin}
            placeholder="प्रोप्राइटर"
            value={draft.roleNe}
            onChange={(val) => setDraft((d) => ({ ...d, roleNe: val }))}
          />
        </label>
        <label className="gss-field">
          <span>Phone</span>
          <input
            type="text"
            className="gss-input"
            disabled={!isAdmin}
            placeholder="+977-9857823400"
            value={draft.phone}
            onChange={(e) => setDraft((d) => ({ ...d, phone: e.target.value }))}
          />
        </label>
        <label className="gss-field">
          <span>Email</span>
          <input
            type="email"
            className="gss-input"
            disabled={!isAdmin}
            placeholder="name@dhakaltradersandsuppliers.com.np"
            value={draft.email}
            onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))}
          />
        </label>
      </div>
    </div>
  );
}

export function OwnerProfileTab({
  siteSettings,
  siteForm,
  setSiteForm,
  ownerBio,
  setOwnerBio,
  ownerQuotes,
  setOwnerQuotes,
  ownerMission,
  setOwnerMission,
  ownerKpis,
  setOwnerKpis,
  team,
  isAdmin,
  currentUserEmail,
  currentUserRole,
  onSwitchAccount,
  siteSaving,
  uploading,
  uploadOwnerImage,
  onOwnerImageUploaded,
  onReset,
  onSave,
  onCreateTeamMember,
  onUpdateTeamMember,
  onDeleteTeamMember,
  onReorderTeamMembers,
  showToast,
  isDirty,
}) {
  const [section, setSection] = useState('all');
  const [addingTeam, setAddingTeam] = useState(false);

  const show = (id) => section === 'all' || section === id;
  const leadership = Array.isArray(siteSettings?.ownerLeadership) ? siteSettings.ownerLeadership : [];
  const honors = Array.isArray(siteSettings?.ownerHonors) ? siteSettings.ownerHonors : [];
  const featuredQuoteEn = siteSettings?.ownerFeaturedQuoteEn || '';
  const featuredQuoteNe = siteSettings?.ownerFeaturedQuoteNe || '';
  const visionQuoteEn = siteSettings?.ownerVisionQuoteEn || '';
  const visionQuoteNe = siteSettings?.ownerVisionQuoteNe || '';
  const serviceEn = siteSettings?.ownerServiceEn || '';
  const serviceNe = siteSettings?.ownerServiceNe || '';

  const photoSrc = siteForm.ownerImageUrl?.trim() || defaultOwnerPhoto;
  const displayName = siteForm.ownerNameEn || siteForm.ownerNameNe || 'Dipak Sharma';
  const displayRole = siteForm.ownerRoleEn || siteForm.ownerRoleNe || 'Proprietor';
  const displayHometown = siteForm.ownerHometownEn || siteForm.ownerHometownNe || 'Bagchaur-9, Bathan, Salyan';

  const counts = {
    bio: ownerBio.length,
    quotes: ownerQuotes.length + ownerMission.length,
    kpis: ownerKpis.length,
    credentials: leadership.length + honors.length,
    team: team.length,
  };

  const handleAddTeam = async () => {
    setAddingTeam(true);
    try {
      await onCreateTeamMember({
        nameEn: '',
        nameNe: '',
        roleEn: '',
        roleNe: '',
        phone: '',
        email: '',
        isVisible: 1,
      });
      showToast('New team member row added — fill in details and click Save.');
    } catch (err) {
      showToast(err.message || 'Could not add team member', 'err');
    } finally {
      setAddingTeam(false);
    }
  };

  const handleSaveTeam = async (id, draft) => {
    try {
      await onUpdateTeamMember(id, {
        ...draft,
        isVisible: draft.isVisible ? 1 : 0,
      });
      showToast('Team member saved!');
    } catch (err) {
      showToast(err.message || 'Failed to update team member', 'err');
    }
  };

  const handleDeleteTeam = async (member) => {
    const label = member.name_en || member.name_ne || 'this team member';
    if (!window.confirm(`Remove "${label}" from the public staff list?`)) return;
    try {
      await onDeleteTeamMember(member.id);
      showToast(`Removed "${label}"`);
    } catch (err) {
      showToast(err.message || 'Delete failed', 'err');
    }
  };

  const handleMoveTeam = async (index, delta) => {
    if (!onReorderTeamMembers) return;
    const moved = moveItem(team, index, delta);
    if (moved === team) return;
    try {
      await onReorderTeamMembers(moved.map((m) => m.id));
      showToast('Team order updated!');
    } catch (err) {
      showToast(err.message || 'Could not reorder team', 'err');
    }
  };

  return (
    <form className="adm-tab-shell" onSubmit={onSave}>
      {/* Blog-style Top Editor Header */}
      <div className="adm-editor-bar">
        <div>
          <h2>Owner Profile &amp; Leadership</h2>
          <p>Update the Proprietor dossier, biography, quotes, mission pillars, key stats, and staff directory.</p>
        </div>
        <div className="adm-inline-actions">
          {isDirty && <span className="adm-dirty-pill">● Unsaved changes</span>}
          <a
            href={`${PUBLIC_SITE_URL}/chairman`}
            target="_blank"
            rel="noopener noreferrer"
            className="gss-btn gss-btn--outline gss-btn--sm"
          >
            Preview Dossier ↗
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

      {/* Live Founder Dossier Preview Card */}
      <div className="adm-owner-hero">
        <div className="adm-owner-hero-photo">
          <img
            src={photoSrc}
            alt={displayName}
            draggable={false}
            onError={(e) => {
              if (e.currentTarget.src !== defaultOwnerPhoto) {
                e.currentTarget.src = defaultOwnerPhoto;
              }
            }}
          />
        </div>
        <div className="adm-owner-hero-body">
          <span className="adm-owner-hero-eyebrow">Live Website Dossier Preview</span>
          <h3>{displayName}</h3>
          {siteForm.ownerNameNe && <div className="adm-owner-hero-ne">{siteForm.ownerNameNe}</div>}
          <p className="adm-owner-hero-role">
            {displayRole} · <span>{displayHometown}</span>
          </p>
          <div className="adm-owner-hero-meta">
            {siteForm.ownerPhone && (
              <CopyButton value={siteForm.ownerPhone} label={`📞 ${siteForm.ownerPhone}`} copyLabel="Copy" copiedLabel="Copied" />
            )}
            {siteForm.ownerEmail && (
              <CopyButton value={siteForm.ownerEmail} label={`✉ ${siteForm.ownerEmail}`} copyLabel="Copy" copiedLabel="Copied" />
            )}
            {siteForm.ownerWebsite && (
              <a href={siteForm.ownerWebsite} target="_blank" rel="noopener noreferrer" className="adm-hero-link">
                🌐 {siteForm.ownerWebsite.replace(/^https?:\/\//, '')}
              </a>
            )}
          </div>
          {ownerKpis.length > 0 && (
            <div className="adm-owner-hero-kpis">
              {ownerKpis.slice(0, 4).map((k, i) => (
                <div key={i} className="adm-hero-kpi">
                  <strong>{k.value || '—'}</strong>
                  <span>{k.labelEn || k.labelNe || 'Metric'}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Clean Inner Section Switcher */}
      <div className="adm-subtabs" role="tablist" aria-label="Owner profile sections">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={section === s.id}
            className={section === s.id ? 'is-active' : ''}
            onClick={() => setSection(s.id)}
          >
            {s.label}
            {counts[s.id] !== undefined && (
              <span className="adm-subtab-count">{counts[s.id]}</span>
            )}
          </button>
        ))}
      </div>

      {/* SECTION 1: PROFILE & CONTACT */}
      {show('profile') && (
        <div className="adm-split-2">
          <section className="gss-cpanel-card adm-card">
            <div className="adm-card-head">
              <div>
                <h3>Proprietor Portrait</h3>
                <p className="gss-muted">Shown on the homepage Proprietor card, /chairman, and /about-us/staff.</p>
              </div>
            </div>

            <ImageUploader
              label="Upload Portrait Photo"
              value={siteForm.ownerImageUrl}
              onUpload={uploadOwnerImage}
              onUploaded={onOwnerImageUploaded}
              uploading={uploading}
            />

            <label className="gss-field adm-mt-12">
              <span>Or paste photo URL</span>
              <input
                type="text"
                className="gss-input"
                placeholder="/images/dipak-sharma.jpg or https://..."
                value={siteForm.ownerImageUrl}
                onChange={(e) => setSiteForm((f) => ({ ...f, ownerImageUrl: e.target.value }))}
              />
            </label>
          </section>

          <section className="gss-cpanel-card adm-card">
            <div className="adm-card-head">
              <div>
                <h3>Identity &amp; Direct Contact</h3>
                <p className="gss-muted">All fields below are fully editable and power the public contact cards.</p>
              </div>
            </div>

            <div className="adm-lang-grid">
              <div className="adm-lang-col-head">English (EN)</div>
              <div className="adm-lang-col-head">Nepali (नेपाली)</div>

              <label className="gss-field">
                <span>Full Name (EN)</span>
                <input
                  type="text"
                  className="gss-input"
                  value={siteForm.ownerNameEn}
                  onChange={(e) => setSiteForm((f) => ({ ...f, ownerNameEn: e.target.value }))}
                />
              </label>
              <label className="gss-field">
                <span>पूरा नाम (नेपाली)</span>
                <NepaliInput
                  value={siteForm.ownerNameNe}
                  placeholder="दिपक शर्मा"
                  onChange={(val) => setSiteForm((f) => ({ ...f, ownerNameNe: val }))}
                />
              </label>

              <label className="gss-field">
                <span>Role / Title (EN)</span>
                <input
                  type="text"
                  className="gss-input"
                  value={siteForm.ownerRoleEn}
                  onChange={(e) => setSiteForm((f) => ({ ...f, ownerRoleEn: e.target.value }))}
                />
              </label>
              <label className="gss-field">
                <span>पद / जिम्मेवारी (नेपाली)</span>
                <NepaliInput
                  value={siteForm.ownerRoleNe}
                  placeholder="प्रोप्राइटर"
                  onChange={(val) => setSiteForm((f) => ({ ...f, ownerRoleNe: val }))}
                />
              </label>

              <label className="gss-field">
                <span>Hometown / Address (EN)</span>
                <input
                  type="text"
                  className="gss-input"
                  placeholder="Bagchaur-9, Bathan, Salyan"
                  value={siteForm.ownerHometownEn}
                  onChange={(e) => setSiteForm((f) => ({ ...f, ownerHometownEn: e.target.value }))}
                />
              </label>
              <label className="gss-field">
                <span>ठेगाना (नेपाली)</span>
                <NepaliInput
                  placeholder="बागचौर–९, बथान, सल्यान"
                  value={siteForm.ownerHometownNe}
                  onChange={(val) => setSiteForm((f) => ({ ...f, ownerHometownNe: val }))}
                />
              </label>

              <label className="gss-field">
                <span>Phone Number</span>
                <input
                  type="text"
                  className="gss-input"
                  placeholder="+977-9857823400"
                  value={siteForm.ownerPhone}
                  onChange={(e) => setSiteForm((f) => ({ ...f, ownerPhone: e.target.value }))}
                />
              </label>
              <label className="gss-field">
                <span>Email Address</span>
                <input
                  type="email"
                  className="gss-input"
                  placeholder="dipak.sharma@dhakaltradersandsuppliers.com.np"
                  value={siteForm.ownerEmail}
                  onChange={(e) => setSiteForm((f) => ({ ...f, ownerEmail: e.target.value }))}
                />
              </label>

              <label className="gss-field">
                <span>Social Handle</span>
                <input
                  type="text"
                  className="gss-input"
                  placeholder="@dipaksharma"
                  value={siteForm.ownerHandle}
                  onChange={(e) => setSiteForm((f) => ({ ...f, ownerHandle: e.target.value }))}
                />
              </label>
              <label className="gss-field">
                <span>Website URL</span>
                <input
                  type="url"
                  className="gss-input"
                  placeholder="https://dhakaltradersandsuppliers.com.np"
                  value={siteForm.ownerWebsite}
                  onChange={(e) => setSiteForm((f) => ({ ...f, ownerWebsite: e.target.value }))}
                />
              </label>
            </div>
          </section>
        </div>
      )}

      {/* SECTION 2: SUMMARY & BIOGRAPHY */}
      {show('bio') && (
        <div className="adm-stack">
          <section className="gss-cpanel-card adm-card">
            <div className="adm-card-head">
              <div>
                <h3>Short Intro Summary</h3>
                <p className="gss-muted">Appears at the top of the homepage Proprietor message card and /chairman.</p>
              </div>
            </div>
            <div className="adm-lang-grid">
              <label className="gss-field">
                <span>Summary (English)</span>
                <textarea
                  rows={4}
                  className="gss-textarea"
                  placeholder="Short introduction shown on the home page..."
                  value={siteForm.ownerSummaryEn}
                  onChange={(e) => setSiteForm((f) => ({ ...f, ownerSummaryEn: e.target.value }))}
                />
              </label>
              <label className="gss-field">
                <span>परिचय सारांश (नेपाली)</span>
                <textarea
                  rows={4}
                  className="gss-textarea"
                  placeholder="मुख्य पृष्ठमा देखिने छोटो परिचय..."
                  value={siteForm.ownerSummaryNe}
                  onChange={(e) => setSiteForm((f) => ({ ...f, ownerSummaryNe: e.target.value }))}
                />
              </label>
            </div>
          </section>

          <section className="gss-cpanel-card adm-card">
            <div className="adm-card-head">
              <div>
                <h3>Full Biography Paragraphs ({ownerBio.length})</h3>
                <p className="gss-muted">
                  Leave empty to keep the built-in full message letter, or add paragraphs to customize every line.
                </p>
              </div>
              <button
                type="button"
                className="gss-btn gss-btn--navy gss-btn--sm"
                onClick={() => setOwnerBio([...ownerBio, { en: '', ne: '' }])}
              >
                + Add Paragraph
              </button>
            </div>

            {ownerBio.length === 0 ? (
              <div className="adm-empty-state">
                No custom paragraphs saved — the website is displaying the default full Chairman letter.
              </div>
            ) : (
              <div className="adm-stack">
                {ownerBio.map((b, i) => (
                  <div key={i} className="adm-repeat-card">
                    <div className="adm-repeat-head">
                      <span className="adm-index-badge">Paragraph #{i + 1}</span>
                      <div className="adm-inline-actions">
                        <button
                          type="button"
                          className="adm-icon-btn"
                          title="Move up"
                          disabled={i === 0}
                          onClick={() => setOwnerBio(moveItem(ownerBio, i, -1))}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className="adm-icon-btn"
                          title="Move down"
                          disabled={i === ownerBio.length - 1}
                          onClick={() => setOwnerBio(moveItem(ownerBio, i, 1))}
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          className="gss-btn gss-btn--danger gss-btn--sm"
                          onClick={() => setOwnerBio(ownerBio.filter((_, ix) => ix !== i))}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <div className="adm-lang-grid">
                      <label className="gss-field">
                        <span>English</span>
                        <textarea
                          rows={3}
                          className="gss-textarea"
                          placeholder="English paragraph..."
                          value={b.en || ''}
                          onChange={(e) => {
                            const next = [...ownerBio];
                            next[i] = { ...next[i], en: e.target.value };
                            setOwnerBio(next);
                          }}
                        />
                      </label>
                      <label className="gss-field">
                        <span>नेपाली</span>
                        <textarea
                          rows={3}
                          className="gss-textarea"
                          placeholder="नेपाली अनुच्छेद..."
                          value={b.ne || ''}
                          onChange={(e) => {
                            const next = [...ownerBio];
                            next[i] = { ...next[i], ne: e.target.value };
                            setOwnerBio(next);
                          }}
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* SECTION 3: QUOTES & MISSION */}
      {show('quotes') && (
        <div className="adm-stack">
          <section className="gss-cpanel-card adm-card">
            <div className="adm-card-head">
              <div>
                <h3>Signature Quotes ({ownerQuotes.length})</h3>
                <p className="gss-muted">Highlighted pull-quotes shown live on the homepage Proprietor card and /chairman.</p>
              </div>
              <button
                type="button"
                className="gss-btn gss-btn--navy gss-btn--sm"
                onClick={() => setOwnerQuotes([...ownerQuotes, { en: '', ne: '' }])}
              >
                + Add Quote
              </button>
            </div>
            {ownerQuotes.length === 0 ? (
              <div className="adm-empty-state">No custom quotes — using default signature quote.</div>
            ) : (
              <div className="adm-stack">
                {ownerQuotes.map((q, i) => (
                  <div key={i} className="adm-repeat-card">
                    <div className="adm-repeat-head">
                      <span className="adm-index-badge">Quote #{i + 1}</span>
                      <div className="adm-inline-actions">
                        <button type="button" className="adm-icon-btn" disabled={i === 0} onClick={() => setOwnerQuotes(moveItem(ownerQuotes, i, -1))}>↑</button>
                        <button type="button" className="adm-icon-btn" disabled={i === ownerQuotes.length - 1} onClick={() => setOwnerQuotes(moveItem(ownerQuotes, i, 1))}>↓</button>
                        <button type="button" className="gss-btn gss-btn--danger gss-btn--sm" onClick={() => setOwnerQuotes(ownerQuotes.filter((_, ix) => ix !== i))}>Delete</button>
                      </div>
                    </div>
                    <div className="adm-lang-grid">
                      <label className="gss-field">
                        <span>English Quote</span>
                        <textarea
                          rows={2}
                          className="gss-textarea"
                          value={q.en || ''}
                          onChange={(e) => {
                            const next = [...ownerQuotes];
                            next[i] = { ...next[i], en: e.target.value };
                            setOwnerQuotes(next);
                          }}
                        />
                      </label>
                      <label className="gss-field">
                        <span>नेपाली उद्धरण</span>
                        <textarea
                          rows={2}
                          className="gss-textarea"
                          value={q.ne || ''}
                          onChange={(e) => {
                            const next = [...ownerQuotes];
                            next[i] = { ...next[i], ne: e.target.value };
                            setOwnerQuotes(next);
                          }}
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="gss-cpanel-card adm-card">
            <div className="adm-card-head">
              <div>
                <h3>Mission Points ({ownerMission.length})</h3>
                <p className="gss-muted">Core leadership commitments displayed beneath the Chairman letter.</p>
              </div>
              <button
                type="button"
                className="gss-btn gss-btn--navy gss-btn--sm"
                onClick={() => setOwnerMission([...ownerMission, { en: '', ne: '' }])}
              >
                + Add Mission Point
              </button>
            </div>
            {ownerMission.length === 0 ? (
              <div className="adm-empty-state">No custom mission points — using default leadership pillars.</div>
            ) : (
              <div className="adm-stack">
                {ownerMission.map((m, i) => (
                  <div key={i} className="adm-repeat-card">
                    <div className="adm-repeat-head">
                      <span className="adm-index-badge">Point #{i + 1}</span>
                      <div className="adm-inline-actions">
                        <button type="button" className="adm-icon-btn" disabled={i === 0} onClick={() => setOwnerMission(moveItem(ownerMission, i, -1))}>↑</button>
                        <button type="button" className="adm-icon-btn" disabled={i === ownerMission.length - 1} onClick={() => setOwnerMission(moveItem(ownerMission, i, 1))}>↓</button>
                        <button type="button" className="gss-btn gss-btn--danger gss-btn--sm" onClick={() => setOwnerMission(ownerMission.filter((_, ix) => ix !== i))}>Delete</button>
                      </div>
                    </div>
                    <div className="adm-lang-grid">
                      <label className="gss-field">
                        <span>English</span>
                        <textarea
                          rows={2}
                          className="gss-textarea"
                          value={m.en || ''}
                          onChange={(e) => {
                            const next = [...ownerMission];
                            next[i] = { ...next[i], en: e.target.value };
                            setOwnerMission(next);
                          }}
                        />
                      </label>
                      <label className="gss-field">
                        <span>नेपाली</span>
                        <textarea
                          rows={2}
                          className="gss-textarea"
                          value={m.ne || ''}
                          onChange={(e) => {
                            const next = [...ownerMission];
                            next[i] = { ...next[i], ne: e.target.value };
                            setOwnerMission(next);
                          }}
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* SECTION 4: KPI STRIP */}
      {show('kpis') && (
        <section className="gss-cpanel-card adm-card">
          <div className="adm-card-head">
            <div>
              <h3>Key Figures / KPI Strip ({ownerKpis.length})</h3>
              <p className="gss-muted">Short highlight numbers displayed alongside the Proprietor profile (e.g., 20+, 2062, 100%).</p>
            </div>
            <button
              type="button"
              className="gss-btn gss-btn--navy gss-btn--sm"
              onClick={() => setOwnerKpis([...ownerKpis, { value: '', labelEn: '', labelNe: '' }])}
            >
              + Add Figure
            </button>
          </div>
          {ownerKpis.length === 0 ? (
            <div className="adm-empty-state">No custom figures — using default milestone strip.</div>
          ) : (
            <div className="adm-stack">
              {ownerKpis.map((k, i) => (
                <div key={i} className="adm-repeat-card">
                  <div className="adm-repeat-head">
                    <span className="adm-index-badge">Stat #{i + 1}</span>
                    <div className="adm-inline-actions">
                      <button type="button" className="adm-icon-btn" disabled={i === 0} onClick={() => setOwnerKpis(moveItem(ownerKpis, i, -1))}>↑</button>
                      <button type="button" className="adm-icon-btn" disabled={i === ownerKpis.length - 1} onClick={() => setOwnerKpis(moveItem(ownerKpis, i, 1))}>↓</button>
                      <button type="button" className="gss-btn gss-btn--danger gss-btn--sm" onClick={() => setOwnerKpis(ownerKpis.filter((_, ix) => ix !== i))}>Delete</button>
                    </div>
                  </div>
                  <div className="adm-kpi-row-grid">
                    <label className="gss-field">
                      <span>Value</span>
                      <input
                        type="text"
                        className="gss-input"
                        placeholder="20+"
                        value={k.value || ''}
                        onChange={(e) => {
                          const next = [...ownerKpis];
                          next[i] = { ...next[i], value: e.target.value };
                          setOwnerKpis(next);
                        }}
                      />
                    </label>
                    <label className="gss-field">
                      <span>Label (English)</span>
                      <input
                        type="text"
                        className="gss-input"
                        placeholder="Years Leadership"
                        value={k.labelEn || ''}
                        onChange={(e) => {
                          const next = [...ownerKpis];
                          next[i] = { ...next[i], labelEn: e.target.value };
                          setOwnerKpis(next);
                        }}
                      />
                    </label>
                    <label className="gss-field">
                      <span>लेबल (नेपाली)</span>
                      <NepaliInput
                        placeholder="वर्ष नेतृत्व"
                        value={k.labelNe || ''}
                        onChange={(val) => {
                          const next = [...ownerKpis];
                          next[i] = { ...next[i], labelNe: val };
                          setOwnerKpis(next);
                        }}
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* SECTION 4B: LEADERSHIP PILLARS, FEATURED QUOTES, HONORS & SERVICE */}
      {show('credentials') && (featuredQuoteEn || featuredQuoteNe || leadership.length > 0 || honors.length > 0 || serviceEn) && (
        <section className="gss-cpanel-card adm-card">
          <div className="adm-card-head">
            <div>
              <h3>Executive Quotes, Leadership Pillars &amp; Honors</h3>
              <p className="gss-muted">
                All additional Proprietor content currently displayed on the public About Us page.
              </p>
            </div>
            <span className="adm-status-chip is-ok">Live on Website</span>
          </div>

          {(featuredQuoteEn || featuredQuoteNe || visionQuoteEn || visionQuoteNe) && (
            <div className="adm-lang-grid" style={{ marginBottom: 16 }}>
              {(featuredQuoteEn || featuredQuoteNe) && (
                <div className="adm-repeat-card" style={{ background: '#f0f9ff', borderColor: '#bae6fd' }}>
                  <span className="adm-index-badge">Featured Chairman Quote</span>
                  {featuredQuoteEn && <p style={{ margin: '8px 0 4px', fontWeight: 600, color: '#003371' }}>{featuredQuoteEn}</p>}
                  {featuredQuoteNe && <p style={{ margin: 0, fontSize: 13.5, color: '#334155' }}>{featuredQuoteNe}</p>}
                </div>
              )}
              {(visionQuoteEn || visionQuoteNe) && (
                <div className="adm-repeat-card" style={{ background: '#f8fafc' }}>
                  <span className="adm-index-badge">Vision Statement</span>
                  {visionQuoteEn && <p style={{ margin: '8px 0 4px', fontWeight: 600, color: '#003371' }}>{visionQuoteEn}</p>}
                  {visionQuoteNe && <p style={{ margin: 0, fontSize: 13.5, color: '#334155' }}>{visionQuoteNe}</p>}
                </div>
              )}
            </div>
          )}

          {leadership.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <div className="adm-lang-col-head" style={{ marginBottom: 10 }}>
                Core Leadership Pillars ({leadership.length})
              </div>
              <div className="adm-cred-grid">
                {leadership.map((item, idx) => (
                  <div key={idx} className="adm-repeat-card" style={{ background: '#ffffff' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontSize: 18 }}>{item.icon || '★'}</span>
                      <strong style={{ color: '#003371', fontSize: 14 }}>{item.titleEn}</strong>
                    </div>
                    <div style={{ fontSize: 12.5, color: '#0a4da2', fontWeight: 600, marginBottom: 4 }}>{item.titleNe}</div>
                    <p style={{ margin: '0 0 4px', fontSize: 12.5, color: '#475569' }}>{item.descEn}</p>
                    <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>{item.descNe}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="adm-lang-grid">
            {honors.length > 0 && (
              <div className="adm-repeat-card" style={{ background: '#ffffff' }}>
                <span className="adm-index-badge">Honors &amp; Recognition ({honors.length})</span>
                <ul className="adm-cred-list">
                  {honors.map((h, idx) => (
                    <li key={idx}>
                      <strong>★ {h.en}</strong>
                      <span>{h.ne}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {(serviceEn || serviceNe) && (
              <div className="adm-repeat-card" style={{ background: '#ffffff' }}>
                <span className="adm-index-badge">Community Service</span>
                {serviceEn && <p style={{ margin: '8px 0 6px', fontSize: 13, color: '#334155' }}>{serviceEn}</p>}
                {serviceNe && <p style={{ margin: 0, fontSize: 13, color: '#475569' }}>{serviceNe}</p>}
              </div>
            )}
          </div>
        </section>
      )}

      {/* SECTION 5: TEAM MEMBERS */}
      {show('team') && (
        <section className="gss-cpanel-card adm-card">
          <div className="adm-card-head">
            <div>
              <h3>Staff Directory ({team.length})</h3>
              <p className="gss-muted">
                Changes per staff card save immediately when you click its <strong>Save</strong> button.
              </p>
            </div>
            {isAdmin && (
              <button
                type="button"
                className="gss-btn gss-btn--navy gss-btn--sm"
                disabled={addingTeam}
                onClick={handleAddTeam}
              >
                {addingTeam ? 'Adding...' : '+ Add Team Member'}
              </button>
            )}
          </div>

          {!isAdmin && (
            <div className="gss-alert gss-alert--warn" style={{ marginBottom: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span>
                You are currently signed in as{' '}
                <strong>{currentUserEmail || 'a non-admin account'}</strong>{' '}
                (role: <strong>{currentUserRole || 'staff'}</strong>). Only{' '}
                <strong>admin</strong> accounts (e.g.,{' '}
                <code>info@dhakaltradersandsuppliers.com.np</code>) can add, edit, or remove staff directory entries.
              </span>
              {onSwitchAccount && (
                <button
                  type="button"
                  className="gss-btn gss-btn--outline gss-btn--sm"
                  onClick={onSwitchAccount}
                >
                  Sign Out &amp; Switch Account
                </button>
              )}
            </div>
          )}

          {team.length === 0 ? (
            <div className="adm-empty-state">
              {isAdmin
                ? 'No staff entries yet. Click “+ Add Team Member” to add one.'
                : 'No staff directory entries to display.'}
            </div>
          ) : (
            <div className="adm-stack">
              {team.map((m, i) => (
                <TeamMemberRow
                  key={m.id}
                  member={m}
                  index={i}
                  total={team.length}
                  isAdmin={isAdmin}
                  onSave={handleSaveTeam}
                  onDelete={handleDeleteTeam}
                  onMove={handleMoveTeam}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Sticky Save Bar (for Owner Profile fields: Profile/Bio/Quotes/Mission/KPIs) */}
      {section !== 'team' && (
        <div className="adm-sticky-bar">
          <div className="adm-sticky-bar-status">
            {isDirty ? (
              <span className="adm-text-warn">You have unsaved owner profile changes.</span>
            ) : (
              <span className="adm-text-ok">Owner profile matches what is live on the website.</span>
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
              {siteSaving ? 'Saving...' : 'Save Owner Profile'}
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
