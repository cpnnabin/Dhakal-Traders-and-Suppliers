# Connecting External WhatsApp CRM (`wacrm`) to Dhakal Traders

Per the official `wacrm` (`fabulacrm.tech`) architecture, **run `wacrm` as a separate Next.js + Supabase service** — do **not** merge its code into this Express + SQLite app.

- **This App (`dhakaltradersandsuppliers.com.np`):** Products, live stock, orders, website CMS, blog, and `/cpanel`.
- **External `wacrm` (`crm.dhakaltradersandsuppliers.com.np`):** Official Meta WhatsApp Business Cloud API chats, pipelines, templates, broadcasts, and automations.

## 1. Set Up `wacrm` Separately
Follow the official 4 guides:
1. **Supabase:** Create a project, copy `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`. Push migrations in order:
   ```bash
   npx supabase login
   npx supabase link --project-ref <your-project-ref>
   npx supabase db push
   ```
   Under **Authentication → URL Configuration**, set:
   - Site URL: `https://crm.dhakaltradersandsuppliers.com.np`
   - Redirect URLs: `https://crm.dhakaltradersandsuppliers.com.np/**` and `http://localhost:3000/**`
   Keep the 3 Storage buckets (`avatars`, `flow-media`, `chat-media`) **private**.
2. **Encryption Key:** Generate once (do not casually replace later; rotate via `ENCRYPTION_KEYS`):
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
3. **Meta WhatsApp Business API:** Create a Business app, create a **System User** token (`whatsapp_business_management`, `whatsapp_business_messaging`), set `META_APP_SECRET` (required for `X-Hub-Signature-256` verification), and subscribe webhook `https://crm.dhakaltradersandsuppliers.com.np/api/whatsapp/webhook` to:
   - `messages`
   - `message_template_status_update`
   - `message_template_quality_update`
   - `message_template_components_update`
4. **Deploy HTTPS & Optional Cron:** Deploy on Hostinger Managed Node.js (or Docker). If using Wait steps in automations, generate `AUTOMATION_CRON_SECRET` and ping every minute:
   ```bash
   curl -s -H "x-cron-secret: <AUTOMATION_CRON_SECRET>" https://crm.dhakaltradersandsuppliers.com.np/api/automations/cron
   ```

## 2. Connect This Backend → `wacrm`
In `backend/.env` (never commit secrets!), configure:
```env
CRM_SYNC_ENABLED=true
CRM_BASE_URL=https://crm.dhakaltradersandsuppliers.com.np
CRM_API_KEY=<your-wacrm-api-token>
```
When enabled, [`backend/services/wacrmService.js`](backend/services/wacrmService.js) asynchronously forwards new website contacts, quote inquiries, and sale order buyers to `${CRM_BASE_URL}/api/v1/contacts` (5s timeout, non-blocking). Check status (JWT-protected) via:
```
GET /api/crm/external-status
```
Staff can jump straight to the CRM using the **`Open CRM ↗`** button in `/cpanel`.

## 3. Security Checklist
- Rotate `SUPABASE_SERVICE_ROLE_KEY`, `META_APP_SECRET`, and any leaked credentials if a `.env.local` file was ever shared inside a zip.
- Rotate `ENCRYPTION_KEY` using `ENCRYPTION_KEYS=2:<new key>` + `npm run secrets:reencrypt` instead of overwriting key `1`.
- Never commit `.env`, `.env.local`, or `backend/data/*.sqlite`.
- Add `messages/ne.json` in `wacrm` later if Nepali UI is needed.
