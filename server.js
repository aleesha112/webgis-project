// ============================================
// server.js — Node.js + Express Backend
// WebGIS Assignment 4
// ============================================

const express = require('express');
const cors    = require('cors');
const pool    = require('./db');

const app  = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// ── Root ──
app.get('/', (req, res) => {
  res.json({ message: '🌍 WebGIS Backend is running!', status: 'OK' });
});

// ── GET all cities ──
app.get('/api/cities', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM cities ORDER BY population DESC');
    res.json({ success: true, count: result.rows.length, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET all routes ──
app.get('/api/routes', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM routes');
    res.json({ success: true, count: result.rows.length, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET all regions ──
app.get('/api/regions', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM regions');
    res.json({ success: true, count: result.rows.length, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── Search cities by name or country ──
app.get('/api/search', async (req, res) => {
  const { q } = req.query;
  if (!q) return res.json({ success: false, error: 'No query provided' });
  try {
    const result = await pool.query(
      `SELECT * FROM cities WHERE LOWER(name) LIKE $1 OR LOWER(country) LIKE $1`,
      [`%${q.toLowerCase()}%`]
    );
    res.json({ success: true, count: result.rows.length, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── Start server ──
app.listen(PORT, () => {
  console.log(`\n🚀 WebGIS Server started!`);
  console.log(`   URL        → http://localhost:${PORT}`);
  console.log(`   Cities     → http://localhost:${PORT}/api/cities`);
  console.log(`   Routes     → http://localhost:${PORT}/api/routes`);
  console.log(`   Regions    → http://localhost:${PORT}/api/regions`);
  console.log(`   Search     → http://localhost:${PORT}/api/search?q=karachi\n`);
});
