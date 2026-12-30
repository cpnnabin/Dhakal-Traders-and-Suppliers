/**
 * One-time helper to generate a salted PBKDF2-SHA256 SQL INSERT for a new D1 admin user.
 * Usage (run locally — never commit or share the password):
 *   node scripts/create-admin.mjs "Dipak Sharma" "dipak.sharma@dhakaltradersandsuppliers.com.np" "YourStrongPassword"
 *
 * Outputs a SQL command you can execute directly with Wrangler against remote D1 `dhakaltraders`.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [name, email, password] = process.argv.slice(2);
if (!name || !email || !password || password.length < 8) {
  console.error('Usage: node scripts/create-admin.mjs "<Name>" "<Email>" "<Password (8+ chars)>"');
  process.exit(1);
}

const salt = crypto.randomBytes(16);
const derived = crypto.pbkdf2Sync(password, salt, 100000, 32, 'sha256');
const hash = `pbkdf2$${salt.toString('hex')}$${derived.toString('hex')}`;
const id = crypto.randomUUID();
const now = new Date().toISOString();
const esc = (s) => String(s).replace(/'/g, "''");

const sql = `INSERT OR REPLACE INTO web_users (id, name, email, password, role, created_at) VALUES ('${id}', '${esc(name)}', '${esc(email.trim().toLowerCase())}', '${hash}', 'admin', '${now}');\n`;
const outPath = path.join(os.tmpdir(), 'dhakal-create-admin.sql');
fs.writeFileSync(outPath, sql, 'utf8');
console.log(`Generated temporary SQL at: ${outPath}`);
console.log('Run this command to create the admin in live D1, then delete the file:');
console.log(`  npx wrangler d1 execute dhakaltraders --remote --file "${outPath}"`);
console.log(`  Remove-Item "${outPath}" -Force`);
