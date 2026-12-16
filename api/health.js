'use strict';

const { getSql, sendJson } = require('./_db');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  const sql = getSql();
  if (!sql) {
    return sendJson(res, 200, { ok: true, database: 'not_configured' });
  }

  try {
    await sql`SELECT 1 AS ok`;
    return sendJson(res, 200, { ok: true, database: 'connected' });
  } catch (_err) {
    return sendJson(res, 503, { ok: false, database: 'unreachable' });
  }
};
