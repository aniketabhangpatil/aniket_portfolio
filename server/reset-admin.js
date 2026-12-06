import 'dotenv/config';
import bcrypt from 'bcryptjs';
import pool from './db.js';

const email = (process.env.ADMIN_EMAIL || '').trim();
const password = process.env.ADMIN_PASSWORD || '';
if (!email || !password) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env first.');
  process.exit(1);
}
try {
  await pool.query('DELETE FROM admins');
  await pool.query('INSERT INTO admins (email, password_hash) VALUES (?,?)', [email, await bcrypt.hash(password, 12)]);
  console.log('Admin reset done.');
  console.log(`  Username : "${email}"`);
  console.log(`  Password : ${password.length} characters (if this number is smaller than expected, your password contains a # or quote - wrap it in double quotes in .env)`);
} catch (e) {
  console.error('Reset failed:', e.code || e.message);
  process.exit(1);
}
process.exit(0);
