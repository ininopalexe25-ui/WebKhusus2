'use strict';

const crypto = require('node:crypto');
const { neon } = require('@neondatabase/serverless');

const ALLOWED_MODES = new Set(['atelier', 'midnight', 'senja', 'botanical']);
const MAX_BODY_BYTES = 16 * 1024;

let cachedSql = null;
let cachedUrl = '';
let schemaPromise = null;

function getDatabaseUrl() {
  const raw = (process.env.DATABASE_URL || process.env.POSTGRES_URL || '').trim();
  return raw.replace(/^['"]|['"]$/g, '').trim();
}

function getSql() {
  const url = getDatabaseUrl();
  if (!url) return null;
  if (!cachedSql || cachedUrl !== url) {
    cachedUrl = url;
    cachedSql = neon(url);
    schemaPromise = null;
  }
  return cachedSql;
}

async function ensureSchema(sql) {
  if (!schemaPromise) {
    schemaPromise = (async () => {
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
    })().catch((err) => {
      schemaPromise = null;
      throw err;
    });
  }
  return schemaPromise;
}

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function sanitizeMode(value) {
  const mode = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return ALLOWED_MODES.has(mode) ? mode : 'atelier';
}

async function parseJsonBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body;
  }
  if (typeof req.body === 'string') {
    return JSON.parse(req.body || '{}');
  }
  if (Buffer.isBuffer(req.body)) {
    if (req.body.length > MAX_BODY_BYTES) {
      const err = new Error('Payload too large');
      err.statusCode = 413;
      throw err;
    }
    return JSON.parse(req.body.toString('utf8') || '{}');
  }

  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;

    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        const err = new Error('Payload too large');
        err.statusCode = 413;
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim();
        resolve(raw ? JSON.parse(raw) : {});
      } catch (_parseErr) {
        const err = new Error('Invalid JSON');
        err.statusCode = 400;
        reject(err);
      }
    });

    req.on('error', reject);
  });
}

function isAuthorizedAdmin(req) {
  const expected = (process.env.ADMIN_SECRET || '').trim();
  if (!expected) return false;

  const headers = req.headers || {};
  let provided = '';

  if (typeof headers['x-admin-secret'] === 'string') {
    provided = headers['x-admin-secret'].trim();
  } else if (typeof headers.authorization === 'string' && headers.authorization.startsWith('Bearer ')) {
    provided = headers.authorization.slice(7).trim();
  } else if (req.query && typeof req.query.secret === 'string') {
    provided = req.query.secret.trim();
  } else if (typeof req.url === 'string' && req.url.includes('?')) {
    try {
      const urlObj = new URL(req.url, 'http://localhost');
      provided = (urlObj.searchParams.get('secret') || '').trim();
    } catch (_err) {
      provided = '';
    }
  }

  if (!provided) return false;
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

module.exports = {
  getSql,
  ensureSchema,
  sendJson,
  sanitizeMode,
  parseJsonBody,
  isAuthorizedAdmin
};
