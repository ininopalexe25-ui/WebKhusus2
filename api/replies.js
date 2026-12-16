'use strict';

const {
  getSql,
  ensureSchema,
  sendJson,
  sanitizeMode,
  parseJsonBody,
  isAuthorizedAdmin
} = require('./_db');

module.exports = async function handler(req, res) {
  const sql = getSql();

  if (req.method === 'POST') {
    if (!sql) {
      return sendJson(res, 503, { ok: false, error: 'Database belum terhubung.' });
    }

    let body;
    try {
      body = await parseJsonBody(req);
    } catch (err) {
      return sendJson(res, err.statusCode || 400, { ok: false, error: 'Format data tidak valid.' });
    }

    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message) {
      return sendJson(res, 400, { ok: false, error: 'Pesan balasan tidak boleh kosong.' });
    }
    if (message.length > 1200) {
      return sendJson(res, 400, { ok: false, error: 'Pesan balasan maksimal 1200 karakter.' });
    }

    const siteMode = sanitizeMode(body.mode);

    try {
      await ensureSchema(sql);
      const rows = await sql`
        INSERT INTO replies (message, site_mode)
        VALUES (${message}, ${siteMode})
        RETURNING id, created_at
      `;
      return sendJson(res, 201, {
        ok: true,
        id: rows[0]?.id,
        createdAt: rows[0]?.created_at
      });
    } catch (_err) {
      return sendJson(res, 500, { ok: false, error: 'Gagal menyimpan balasan.' });
    }
  }

  if (req.method === 'GET') {
    if (!isAuthorizedAdmin(req)) {
      return sendJson(res, 403, { ok: false, error: 'Akses ditolak.' });
    }
    if (!sql) {
      return sendJson(res, 503, { ok: false, error: 'Database belum terhubung.' });
    }

    try {
      await ensureSchema(sql);
      const replies = await sql`
        SELECT id, message, site_mode, created_at
        FROM replies
        ORDER BY created_at DESC
        LIMIT 100
      `;
      const summary = await sql`
        SELECT event_type, COUNT(*)::int AS total, MAX(created_at) AS last_at
        FROM interactions
        GROUP BY event_type
        ORDER BY event_type ASC
      `;
      return sendJson(res, 200, { ok: true, replies, summary });
    } catch (_err) {
      return sendJson(res, 500, { ok: false, error: 'Gagal membaca data.' });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
};
