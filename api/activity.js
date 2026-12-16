'use strict';

const {
  getSql,
  ensureSchema,
  sendJson,
  sanitizeMode,
  parseJsonBody
} = require('./_db');

const ALLOWED_EVENTS = new Set([
  'opened_note',
  'open_when',
  'heart_touch',
  'final_seal',
  'scratch_reveal',
  'star_wish',
  'keepsake_download'
]);

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  const sql = getSql();
  if (!sql) {
    return sendJson(res, 202, { ok: false, skipped: 'database_not_configured' });
  }

  let body;
  try {
    body = await parseJsonBody(req);
  } catch (err) {
    return sendJson(res, err.statusCode || 400, { ok: false, error: 'Format data tidak valid.' });
  }

  const eventType = typeof body.eventType === 'string' ? body.eventType.trim() : '';
  if (!ALLOWED_EVENTS.has(eventType)) {
    return sendJson(res, 400, { ok: false, error: 'Jenis aktivitas tidak dikenal.' });
  }

  const rawDetail = typeof body.detail === 'string' ? body.detail.trim() : '';
  const detail = rawDetail ? rawDetail.slice(0, 120) : null;
  const siteMode = sanitizeMode(body.mode);

  try {
    await ensureSchema(sql);
    await sql`
      INSERT INTO interactions (event_type, detail, site_mode)
      VALUES (${eventType}, ${detail}, ${siteMode})
    `;
    return sendJson(res, 201, { ok: true });
  } catch (_err) {
    return sendJson(res, 500, { ok: false, error: 'Gagal mencatat aktivitas.' });
  }
};
