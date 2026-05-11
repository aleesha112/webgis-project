// ============================================
// db.js — PostgreSQL Connection
// Password: alesha123 | Port: 5432
// ============================================

const { Pool } = require('pg');

const pool = new Pool({
  host:     'localhost',
  port:     5432,
  database: 'webgis_db',
  user:     'postgres',
  password: 'alesha123',
});

pool.connect((err, client, release) => {
  if (err) {
    console.error('❌ Database connection FAILED:', err.message);
    console.error('   → Make sure PostgreSQL is running');
    console.error('   → Make sure database "webgis_db" exists');
  } else {
    console.log('✅ PostgreSQL connected successfully!');
    release();
  }
});

module.exports = pool;
