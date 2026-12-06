import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import pool from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS = path.join(__dirname, 'uploads');
fs.mkdirSync(UPLOADS, { recursive: true });

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET || JWT_SECRET.length < 16) {
  console.error('JWT_SECRET missing or too short in server/.env (use 16+ characters).');
  process.exit(1);
}

const app = express();
app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' }, contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));
app.use('/uploads', express.static(UPLOADS, { maxAge: '7d' }));

// ---------- helpers ----------
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const clean = (v, max = 5000) => (typeof v === 'string' ? v.trim().slice(0, max) : v);

const RESOURCES = {
  projects: { cols: ['title', 'description', 'tech', 'github_url', 'live_url', 'image_url', 'featured', 'sort_order'], ints: ['featured', 'sort_order'], required: 'title' },
  certificates: { cols: ['title', 'issuer', 'issue_date', 'credential_url', 'image_url', 'sort_order'], ints: ['sort_order'], required: 'title' },
  skills: { cols: ['name', 'category', 'level', 'sort_order'], ints: ['level', 'sort_order'], required: 'name' },
  education: { cols: ['degree', 'institution', 'period', 'description', 'sort_order'], ints: ['sort_order'], required: 'degree' },
  social_links: { cols: ['platform', 'url', 'sort_order'], ints: ['sort_order'], required: 'platform' }
};
const SETTING_KEYS = ['name', 'title', 'tagline', 'about', 'email', 'location', 'profile_image', 'resume_url', 'footer_text'];

function pick(def, body) {
  const out = {};
  for (const c of def.cols) {
    if (body[c] === undefined) continue;
    out[c] = def.ints.includes(c) ? Math.max(0, Math.min(100000, parseInt(body[c], 10) || 0)) : clean(body[c]);
  }
  return out;
}

// ---------- auth ----------
const auth = (req, res, next) => {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Not authenticated' });
  try { req.admin = jwt.verify(token, JWT_SECRET); next(); }
  catch { res.status(401).json({ error: 'Invalid or expired session' }); }
};

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many login attempts. Try again later.' } });
const contactLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many messages. Please try again later.' } });

app.post('/api/auth/login', loginLimiter, wrap(async (req, res) => {
  const email = clean(req.body.email, 190), password = req.body.password;
  if (!email || typeof password !== 'string') return res.status(400).json({ error: 'Email and password required' });
  const [rows] = await pool.query('SELECT * FROM admins WHERE email = ?', [email]);
  const ok = rows[0] && (await bcrypt.compare(password, rows[0].password_hash));
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ id: rows[0].id, email: rows[0].email }, JWT_SECRET, { expiresIn: '8h' });
  res.json({ token, email: rows[0].email });
}));
app.get('/api/auth/me', auth, (req, res) => res.json({ email: req.admin.email }));

app.post('/api/admin/password', auth, wrap(async (req, res) => {
  const { current, next: np } = req.body;
  if (typeof np !== 'string' || np.length < 10) return res.status(400).json({ error: 'New password must be at least 10 characters' });
  const [rows] = await pool.query('SELECT * FROM admins WHERE id = ?', [req.admin.id]);
  if (!rows[0] || !(await bcrypt.compare(current || '', rows[0].password_hash))) return res.status(401).json({ error: 'Current password is wrong' });
  await pool.query('UPDATE admins SET password_hash = ? WHERE id = ?', [await bcrypt.hash(np, 12), req.admin.id]);
  res.json({ ok: true });
}));

// ---------- public ----------
app.get('/api/health', (req, res) => res.json({ ok: true }));

app.get('/api/site', wrap(async (req, res) => {
  const [settingsRows] = await pool.query('SELECT `key`, `value` FROM settings');
  const settings = Object.fromEntries(settingsRows.map((r) => [r.key, r.value]));
  const data = { settings };
  for (const t of Object.keys(RESOURCES)) {
    const [rows] = await pool.query(`SELECT * FROM ${t} ORDER BY sort_order ASC, id ASC`);
    data[t] = rows;
  }
  res.json(data);
}));

app.post('/api/contact', contactLimiter, wrap(async (req, res) => {
  const name = clean(req.body.name, 120), email = clean(req.body.email, 190);
  const subject = clean(req.body.subject || '', 190), message = clean(req.body.message, 4000);
  if (req.body.website) return res.json({ ok: true }); // honeypot
  if (!name || !message || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Valid name, email and message are required' });
  await pool.query('INSERT INTO messages (name,email,subject,message) VALUES (?,?,?,?)', [name, email, subject, message]);
  res.json({ ok: true });
}));

// ---------- admin: settings ----------
app.put('/api/admin/settings', auth, wrap(async (req, res) => {
  for (const k of SETTING_KEYS) {
    if (req.body[k] === undefined) continue;
    await pool.query('INSERT INTO settings (`key`,`value`) VALUES (?,?) ON DUPLICATE KEY UPDATE `value`=VALUES(`value`)', [k, clean(String(req.body[k]))]);
  }
  res.json({ ok: true });
}));

// ---------- admin: uploads ----------
const IMG = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };
const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOADS,
    filename: (req, file, cb) => cb(null, crypto.randomBytes(12).toString('hex') + (file.mimetype === 'application/pdf' ? '.pdf' : IMG[file.mimetype] || ''))
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const kind = req.params.kind;
    const ok = kind === 'resume' ? file.mimetype === 'application/pdf' : kind === 'image' && IMG[file.mimetype];
    cb(ok ? null : new Error(kind === 'resume' ? 'Resume must be a PDF' : 'Image must be JPG, PNG, WEBP or GIF'), !!ok);
  }
});
app.post('/api/admin/upload/:kind', auth, (req, res, next) => {
  if (!['image', 'resume'].includes(req.params.kind)) return res.status(400).json({ error: 'Unknown upload type' });
  upload.single('file')(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message });
    if (!req.file) return res.status(400).json({ error: 'No file received' });
    res.json({ url: `/uploads/${req.file.filename}` });
  });
});

// ---------- admin: messages ----------
app.get('/api/admin/messages', auth, wrap(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM messages ORDER BY created_at DESC, id DESC');
  res.json(rows);
}));
app.patch('/api/admin/messages/:id/read', auth, wrap(async (req, res) => {
  await pool.query('UPDATE messages SET is_read = ? WHERE id = ?', [req.body.is_read ? 1 : 0, req.params.id]);
  res.json({ ok: true });
}));
app.delete('/api/admin/messages/:id', auth, wrap(async (req, res) => {
  await pool.query('DELETE FROM messages WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
}));

// ---------- admin: generic CRUD ----------
app.use('/api/admin/:res', auth, (req, res, next) => (RESOURCES[req.params.res] ? next() : res.status(404).json({ error: 'Unknown resource' })));
app.get('/api/admin/:res', wrap(async (req, res) => {
  const [rows] = await pool.query(`SELECT * FROM ${req.params.res} ORDER BY sort_order ASC, id ASC`);
  res.json(rows);
}));
app.post('/api/admin/:res', wrap(async (req, res) => {
  const def = RESOURCES[req.params.res], data = pick(def, req.body);
  if (!data[def.required]) return res.status(400).json({ error: `${def.required} is required` });
  const keys = Object.keys(data);
  const [r] = await pool.query(`INSERT INTO ${req.params.res} (${keys.join(',')}) VALUES (${keys.map(() => '?').join(',')})`, keys.map((k) => data[k]));
  res.status(201).json({ id: r.insertId });
}));
app.put('/api/admin/:res/:id', wrap(async (req, res) => {
  const def = RESOURCES[req.params.res], data = pick(def, req.body);
  if (data[def.required] === '') return res.status(400).json({ error: `${def.required} is required` });
  const keys = Object.keys(data);
  if (!keys.length) return res.status(400).json({ error: 'Nothing to update' });
  await pool.query(`UPDATE ${req.params.res} SET ${keys.map((k) => `${k}=?`).join(',')} WHERE id=?`, [...keys.map((k) => data[k]), req.params.id]);
  res.json({ ok: true });
}));
app.delete('/api/admin/:res/:id', wrap(async (req, res) => {
  await pool.query(`DELETE FROM ${req.params.res} WHERE id=?`, [req.params.id]);
  res.json({ ok: true });
}));

// ---------- serve built client (production) ----------
const DIST = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(DIST)) {
  app.use(express.static(DIST));
  app.get(/^\/(?!api|uploads).*/, (req, res) => res.sendFile(path.join(DIST, 'index.html')));
}

app.use((err, req, res, next) => { // eslint-disable-line
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

// ---------- startup ----------
async function ensureAdmin() {
  const email = process.env.ADMIN_EMAIL, password = process.env.ADMIN_PASSWORD;
  if (!email || !password) { console.warn('ADMIN_EMAIL / ADMIN_PASSWORD not set; no admin created.'); return; }
  const [rows] = await pool.query('SELECT id FROM admins WHERE email = ?', [email]);
  if (!rows.length) {
    await pool.query('INSERT INTO admins (email, password_hash) VALUES (?,?)', [email, await bcrypt.hash(password, 12)]);
    console.log(`Admin account created: ${email}`);
  }
}
const PORT = Number(process.env.PORT || 5000);
try {
  await pool.query('SELECT 1');
  await ensureAdmin();
  app.listen(PORT, () => console.log(`Aniket.dev API running on http://localhost:${PORT}`));
} catch (e) {
  console.error('\nCould not connect to MySQL:', e.code || e.message);
  console.error('Check DB_* values in server/.env and that you ran database/schema.sql and seed.sql.');
  process.exit(1);
}
