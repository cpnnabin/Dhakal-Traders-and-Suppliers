# Dhakal Traders & Suppliers

Official website, online storefront, News & Events portal, standalone Admin CMS, and API for **Dhakal Traders & Suppliers** (*ढकाल ट्रेडर्स एण्ड सप्लायर्स*), Bathan, Bagchaur Municipality–9, Salyan, Nepal (Est. 2062 B.S.).

## Live URLs
- **Website & Storefront:** https://dhakaltradersandsuppliers.com.np/
- **Admin CMS Portal:** https://admin.dhakaltradersandsuppliers.com.np/
- **API Worker:** https://dhakaltraders-api.dhakaltradersandsuppliers.workers.dev
- **Sitemap:** https://dhakaltradersandsuppliers.com.np/sitemap.xml
- **AI Discovery Feed:** https://dhakaltradersandsuppliers.com.np/llms.txt

## Project Structure

```text
├── frontend/     # Public React (Vite) website, Storefront, News & Events + Cloudflare Pages Functions (SSR/OG)
├── admin/        # Standalone React (Vite) Admin CMS, Inventory, Quick POS & Udharo, SEO & CRM
├── backend/      # Node.js/Express REST API (local SQLite) + Cloudflare Worker (`worker/index.js`) bound to D1
├── migrations/   # Cloudflare D1 schema & seed SQL migrations
└── worker/       # Standalone worker entry utilities
```

## Key Features
- Bilingual **Nepali / English** interface with live Roman → नेपाली & Preeti typing in Admin
- Full multi-page site: Home, About Us (`Introduction`, `Our History`, `Mission & Vision`, `Message from Proprietor`, `Our Staff`), News & Events, Facilities (4 sub-pages + weekly dispatch table), Shop, Gallery, Contact, Careers, and Salyan local SEO pages (`/timur`, `/timur-achar`, `/kiwi`, `/aalu`, `/suntala`)
- Live database-backed CMS for Home sections, About/Facilities/Careers pages, Gallery, Hub Carousel, FAQs, News & Events, Proprietor Profile, Website Branding, and SEO/AI discovery
- Inventory management, cart & order checkout, and Quick POS & Udharo tools in the Admin portal
- Server-side OG/Twitter preview tags, dynamic `sitemap.xml`, `llms.txt`, and Schema.org JSON-LD (`LocalBusiness`, `WholesaleStore`, `Person`)

## Local Development

```bash
# 1. Backend API (http://localhost:5002)
npm --prefix backend install
npm --prefix backend start

# 2. Public Frontend (http://localhost:5173)
npm --prefix frontend install
npm --prefix frontend run dev

# 3. Admin CMS (http://localhost:5174)
npm --prefix admin install
npm --prefix admin run dev
```

Copy `backend/.env.example` to `backend/.env` before running locally. Never commit `.env` files, SQLite databases, or credentials.

## Contact
- **Proprietor:** Dipak Sharma (*दिपक शर्मा*)
- **Address:** Bathan, Bagchaur Municipality–9, Salyan, Karnali Province, Nepal
- **Phone / WhatsApp:** +977-9857823400, +977-9844966734
- **Email:** info@dhakaltradersandsuppliers.com.np · dipak.sharma@dhakaltradersandsuppliers.com.np
