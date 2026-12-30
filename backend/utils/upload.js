const multer = require('multer');
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');
const { fileTypeFromBuffer } = require('file-type');

const { db, UPLOAD_DIR } = require('../models/inventoryDb');

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

/**
 * Allowed MIME types (image only). SVG is intentionally excluded because it
 * can carry executable scripts.
 */
const ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const storage = multer.memoryStorage(); // process in memory, never write raw upload

const fileFilter = (_req, file, cb) => {
  // Reject by extension hint as a first (weak) gate; real check happens on bytes.
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext)) {
    return cb(new Error('Only image files (jpg, jpeg, png, webp, gif) are allowed.'), false);
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

/**
 * Process an uploaded image: verify real type from bytes, convert to WebP,
 * strip metadata, cap dimensions, persist to disk + media table.
 * Returns the media row { id, url, filename, mime, size_bytes }.
 */
const processAndStoreImage = async (buffer, originalName, uploadedBy) => {
  // 1. Detect real MIME from file bytes (not the client-provided name).
  const detected = await fileTypeFromBuffer(buffer);
  if (!detected || !ALLOWED_MIMES.includes(detected.mime)) {
    throw new Error('Only image files (jpg, jpeg, png, webp, gif) are allowed.');
  }

  // 2. Convert to WebP, strip all metadata, cap at 1600 px on the longest side,
  //    and apply a subtle diagonal watermark to deter direct reuse.
  const watermarkSvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1600">
      <text x="10%" y="50%" font-family="sans-serif" font-size="120" font-weight="bold"
            fill="rgba(0,51,113,0.08)" transform="rotate(-30, 200, 850)" text-anchor="middle"
            letter-spacing="6">DHAKAL TRADERS</text>
      <text x="90%" y="50%" font-family="sans-serif" font-size="120" font-weight="bold"
            fill="rgba(0,51,113,0.08)" transform="rotate(-30, 1400, 850)" text-anchor="middle"
            letter-spacing="6">DHAKAL TRADERS</text>
    </svg>`,
  );
  const webpBuffer = await sharp(buffer)
    .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82, effort: 4 })
    .toBuffer();
  const watermarked = await sharp(webpBuffer)
    .composite([{ input: watermarkSvg, blend: 'dest-over' }])
    .toBuffer();

  const info = await sharp(watermarked).metadata();

  // 3. Unique filename (never keep the client name).
  const unique = `${Date.now()}-${Math.floor(Math.random() * 1e9)}.webp`;
  const filePath = path.join(UPLOAD_DIR, unique);
  fs.writeFileSync(filePath, watermarked);

  const url = `/uploads/${unique}`;
  const media = db.prepare(
    `INSERT INTO media (url, filename, mime, size_bytes, width, height, uploaded_by, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    url,
    unique,
    'image/webp',
    watermarked.length,
    info.width || null,
    info.height || null,
    uploadedBy || null,
    new Date().toISOString(),
  );

  return db.prepare('SELECT * FROM media WHERE id = ?').get(media.lastInsertRowid);
};

module.exports = { upload, processAndStoreImage, UPLOAD_DIR };
