/**
 * External WhatsApp CRM (wacrm / fabulacrm.tech) integration bridge.
 *
 * Per architecture guidance, wacrm runs as a separate Next.js + Supabase service
 * (e.g. https://crm.dhakaltradersandsuppliers.com.np) handling official Meta
 * WhatsApp Cloud API chats, pipelines, templates, broadcasts, and automations.
 *
 * This Express backend stays the source of truth for products, stock, orders,
 * and website CMS, and asynchronously forwards new contacts/inquiries/buyers
 * to wacrm's `/api/v1/contacts` endpoint when configured.
 */

const normalizeUrl = (raw) => String(raw || '').trim().replace(/\/+$/, '');

const getConfig = () => {
  const url = normalizeUrl(process.env.CRM_BASE_URL);
  const apiKey = String(process.env.CRM_API_KEY || '').trim();
  const enabled = String(process.env.CRM_SYNC_ENABLED || '').toLowerCase() === 'true';
  return { url, apiKey, enabled };
};

const getWacrmStatus = () => {
  const { url, apiKey, enabled } = getConfig();
  const configured = Boolean(url && apiKey);
  return {
    enabled,
    configured,
    syncActive: Boolean(enabled && configured),
    url: url || null,
    defaultSuggestedUrl: 'https://crm.dhakaltradersandsuppliers.com.np',
    apiEndpoint: url ? `${url}/api/v1/contacts` : null,
  };
};

/**
 * Non-blocking push of a contact/lead/buyer to wacrm.
 * Never throws or delays checkout/inquiry responses if wacrm is offline.
 */
const syncContactToWacrm = ({
  name = '',
  phone = '',
  email = '',
  address = '',
  source = 'website',
  notes = '',
} = {}) => {
  const { url, apiKey, enabled } = getConfig();
  if (!enabled || !url || !apiKey) return;
  if (!String(phone || '').trim() && !String(email || '').trim()) return;

  const payload = {
    name: String(name || 'Website Guest').trim(),
    phone: String(phone || '').trim(),
    email: String(email || '').trim() || undefined,
    notes: [
      address ? `Address: ${String(address).trim()}` : '',
      notes ? String(notes).trim() : '',
      `Source: ${source}`,
    ]
      .filter(Boolean)
      .join(' | '),
    source,
  };

  // Fire-and-forget with strict timeout
  fetch(`${url}/api/v1/contacts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
    signal: typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(5000) : undefined,
  })
    .then((res) => {
      if (!res.ok) {
        console.warn(`[wacrm] Contact sync returned HTTP ${res.status} (${source})`);
      }
    })
    .catch((err) => {
      console.warn(`[wacrm] Contact sync skipped (${source}):`, err.message);
    });
};

module.exports = { getWacrmStatus, syncContactToWacrm };
