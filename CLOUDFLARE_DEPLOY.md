# Separate Cloudflare Deployment Guide (Backend, Frontend, Admin)

All three apps now have their own independent Cloudflare config — zero mixed configs.

| App | Folder | Cloudflare Product | Target Name / Domain | Config |
|---|---|---|---|---|
| **Backend API** | `backend/` | **Worker + D1** (`dhakaltraders`) | `dhakaltraders-api` (`api.dhakaltradersandsuppliers.com.np`) | `backend/wrangler.jsonc` |
| **Frontend Website** | `frontend/` | **Pages** (static) | `dhakaltradersandsuppliers` (`dhakaltradersandsuppliers.com.np`, `dhakaltradersmern.pages.dev`) | `frontend/wrangler.jsonc` |
| **Admin Dashboard** | `admin/` | **Pages** (static) | `dhakaltraders-admin` (`admin.dhakaltradersandsuppliers.com.np`) | `admin/wrangler.jsonc` |

## 0. Switch Wrangler to Account `fc03c95e0bbea50a015856ae4a22a315`
```powershell
Remove-Item Env:CLOUDFLARE_ACCOUNT_ID -ErrorAction SilentlyContinue
npx wrangler logout
npx wrangler login
npx wrangler whoami   # confirm account fc03c95e0bbea50a015856ae4a22a315 appears
```

## 1. Back Up & Migrate D1 Database (`dhakaltraders`)
```powershell
cd d:\inventory_management-main\TODO-APP-PCPS\backend
npx wrangler d1 export dhakaltraders --remote --output backup-before-deploy.sql
npx wrangler d1 execute dhakaltraders --remote --file ..\migrations\0002_dhakal_d1_schema.sql
npx wrangler d1 execute dhakaltraders --remote --file ..\migrations\0003_dhakal_d1_seed.sql
```
*(Both migrations are idempotent: `CREATE TABLE IF NOT EXISTS` and `INSERT OR IGNORE`, so existing live rows are preserved.)*

## 2. Deploy Backend Worker (`dhakaltraders-api`)
```powershell
cd d:\inventory_management-main\TODO-APP-PCPS\backend
npx wrangler secret put JWT_SECRET   # enter a strong random 32+ char secret
npx wrangler deploy
```
Then attach custom domain **`api.dhakaltradersandsuppliers.com.np`** in Cloudflare Dashboard → Workers → `dhakaltraders-api` → Settings → Domains & Routes.

## 3. Build & Deploy Frontend (`dhakaltradersandsuppliers`)
```powershell
cd d:\inventory_management-main\TODO-APP-PCPS\frontend
$env:VITE_API_URL = "https://api.dhakaltradersandsuppliers.com.np"
$env:VITE_ADMIN_URL = "https://admin.dhakaltradersandsuppliers.com.np"
npm run build
npx wrangler pages deploy dist --project-name dhakaltradersandsuppliers --branch main
```

## 4. Build & Deploy Admin (`dhakaltraders-admin`)
```powershell
cd d:\inventory_management-main\TODO-APP-PCPS\admin
$env:VITE_API_URL = "https://api.dhakaltradersandsuppliers.com.np"
npm run build
npx wrangler pages project create dhakaltraders-admin   # first time only
npx wrangler pages deploy dist --project-name dhakaltraders-admin --branch main
```
Then attach custom domain **`admin.dhakaltradersandsuppliers.com.np`** in Cloudflare Dashboard → Pages → `dhakaltraders-admin` → Custom Domains.

## Notes
- Your local Node.js Express server (`npm start` in `backend/`) still works unchanged for local dev.
- The old `worker/` folder at the repo root is only for the legacy Task Manager app — do not deploy it over `dhakaltraders-api`.
- For production image uploads in Admin, bind an R2 bucket (`MEDIA`) or paste hosted image URLs.
