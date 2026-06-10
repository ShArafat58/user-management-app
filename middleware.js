const jwt = require('jsonwebtoken');
const pool = require('./db');

// প্রতিটা সুরক্ষিত request এর আগে এটা চলবে
async function auth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: 'NO_AUTH' });

    const payload = jwt.verify(token, process.env.JWT_SECRET);

    
    const [rows] = await pool.query('SELECT id, status FROM users WHERE id = ?', [payload.id]);
    if (rows.length === 0) return res.status(401).json({ error: 'NO_USER' });   
    if (rows[0].status === 'blocked') return res.status(403).json({ error: 'BLOCKED' });

    req.userId = payload.id;
    next();   
  } catch (e) {
    return res.status(401).json({ error: 'INVALID' });
  }
}

module.exports = auth;