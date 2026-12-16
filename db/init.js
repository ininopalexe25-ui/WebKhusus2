'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { neon } = require('@neondatabase/serverless');

function loadLocalEnv() {
  const candidates = ['.env.local', '.env'];
  for (const name of candidates) {
    const filePath = path.join(process.cwd(), name);
    if (!fs.existsSync(filePath)) continue;
    if (typeof process.loadEnvFile === 'function') {
      process.loadEnvFile(filePath);
    }
  }
}

async function main() {
  loadLocalEnv();

  const dbUrl = (process.env.DATABASE_URL || process.env.POSTGRES_URL || '')
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .trim();
  if (!dbUrl) {
    console.error('Error: DATABASE_URL belum diatur. Isi DATABASE_URL dari Neon project WebKhusus2 ke file .env.local atau environment variable.');
    process.exit(1);
  }

  const sql = neon(dbUrl);

  await sql`
    CREATE TABLE IF NOT EXISTS replies (
      id BIGSERIAL PRIMARY KEY,
      message TEXT NOT NULL CHECK (char_length(message) BETWEEN 1 AND 1200),
      site_mode VARCHAR(24) NOT NULL DEFAULT 'atelier',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_replies_created_at
      ON replies (created_at DESC)
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS interactions (
      id BIGSERIAL PRIMARY KEY,
      event_type VARCHAR(32) NOT NULL,
      detail VARCHAR(120),
      site_mode VARCHAR(24) NOT NULL DEFAULT 'atelier',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_interactions_created_at
      ON interactions (created_at DESC)
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_interactions_event_type
      ON interactions (event_type)
  `;

  const rows = await sql`SELECT NOW() AS server_time`;
  console.log('Neon Postgres schema ready:', rows[0]?.server_time || 'OK');
}

main().catch((err) => {
  console.error('Gagal menginisialisasi schema Neon:', err.message);
  process.exit(1);
});
