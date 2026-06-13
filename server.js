const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
require('dotenv').config();
const pool = require('./db');
const auth = require('./middleware');

const app = express();
app.use(cors());
app.use(express.json());

// ---------- REGISTER ----------
app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'EMPTY' });
  try {
    const hash = await bcrypt.hash(password, 10);
    await pool.query(
      'INSERT INTO users (name, email, password_hash, status) VALUES (?,?,?,?)',
      [name, email, hash, 'unverified']
    );
    res.json({ ok: true });
  } catch (e) {
    console.error('REGISTER ERROR:', e.code, '|', e.message);
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'EMAIL_EXISTS' });
    res.status(500).json({ error: 'SERVER' });
  }
});
// ---------- LOGIN ----------
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'EMPTY' });
  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) return res.status(401).json({ error: 'BAD_CREDENTIALS' });
    const user = rows[0];
    if (user.status === 'blocked') return res.status(403).json({ error: 'BLOCKED' });
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'BAD_CREDENTIALS' });

    await pool.query('UPDATE users SET last_login_at = NOW() WHERE id = ?', [user.id]);
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, name: user.name });
  } catch (e) {
    res.status(500).json({ error: 'SERVER' });
  }
});

// ===== নিচের সবগুলোতে auth লাগবে =====

// ---------- USER LIST ----------
app.get('/api/users', auth, async (req, res) => {
  const [rows] = await pool.query(
    `SELECT id, name, email, status, registered_at, last_login_at
     FROM users
     ORDER BY last_login_at IS NULL, last_login_at DESC`
  );
  res.json(rows);
});

// ---------- BLOCK ----------
app.post('/api/users/block', auth, async (req, res) => {
  const { ids } = req.body;
  if (Array.isArray(ids) && ids.length)
    await pool.query('UPDATE users SET status=? WHERE id IN (?)', ['blocked', ids]);
  res.json({ ok: true });
});

// ---------- UNBLOCK ----------
app.post('/api/users/unblock', auth, async (req, res) => {
  const { ids } = req.body;
  if (Array.isArray(ids) && ids.length)
    await pool.query('UPDATE users SET status=? WHERE id IN (?)', ['active', ids]);
  res.json({ ok: true });
});

// ---------- DELETE ----------
app.post('/api/users/delete', auth, async (req, res) => {
  const { ids } = req.body;
  if (Array.isArray(ids) && ids.length)
    await pool.query('DELETE FROM users WHERE id IN (?)', [ids]);
  res.json({ ok: true });
});

// ---------- DELETE UNVERIFIED ----------
app.post('/api/users/delete-unverified', auth, async (req, res) => {
  await pool.query('DELETE FROM users WHERE status=?', ['unverified']);
  res.json({ ok: true });
});

// startup এ DB connect + টেবিল না থাকলে বানিয়ে নাও
async function initDb() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(191) NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        status ENUM('unverified','active','blocked') NOT NULL DEFAULT 'unverified',
        registered_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        last_login_at DATETIME NULL
      )
    `);
    try {
      await pool.query('CREATE UNIQUE INDEX uniq_users_email ON users(email)');
    } catch (e) { /* index আগে থেকেই আছে — সমস্যা নেই */ }
    console.log('DB ready ✅');
  } catch (e) {
    console.error('DB init error ❌', e.code, e.message);
  }
}
initDb();

// ---------- React build serve করা ----------
app.use(express.static(path.join(__dirname, 'client', 'dist')));

// API ছাড়া বাকি সব route এ React এর index.html পাঠাও
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'client', 'dist', 'index.html'));
});

// ---------- server চালু ----------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Server on', PORT));