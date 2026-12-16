// Proxy server-side untuk feed jadwal dan link server dari blog milik pengguna.
// Browser tidak selalu dapat membaca endpoint sumber karena kebijakan CORS.
// Vercel akan menjalankan file ini sebagai endpoint /api/feed.

const DEFAULT_FEED_URL = 'https://match.linktasriadi.my.id';

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=120');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, OPTIONS');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const source = process.env.MATCH_FEED_URL || DEFAULT_FEED_URL;
  let upstream;
  try {
    upstream = new URL(source);
    if (!['https:', 'http:'].includes(upstream.protocol)) throw new Error('Invalid protocol');
  } catch (_) {
    return res.status(500).json({ error: 'MATCH_FEED_URL tidak valid' });
  }

  try {
    const response = await fetch(upstream.toString(), {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'User-Agent': 'ExcreationsStream/1.0 (+same-origin feed proxy)'
      },
      signal: AbortSignal.timeout(12000)
    });

    if (!response.ok) {
      return res.status(502).json({ error: 'Sumber feed mengembalikan HTTP ' + response.status });
    }

    const contentType = response.headers.get('content-type') || '';
    const raw = await response.text();
    let data;
    try {
      data = JSON.parse(raw);
    } catch (_) {
      return res.status(502).json({
        error: 'Respons sumber feed bukan JSON',
        contentType
      });
    }

    // Format array langsung dan object {data:[]} / {rows:[]} sama-sama didukung app.js.
    const rows = Array.isArray(data) ? data : (data && (data.data || data.rows));
    if (!Array.isArray(rows)) {
      return res.status(502).json({ error: 'Format JSON feed tidak berisi array data/rows' });
    }

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.status(200).send(JSON.stringify(data));
  } catch (error) {
    const message = error && error.name === 'TimeoutError'
      ? 'Koneksi ke sumber feed timeout'
      : 'Tidak dapat mengambil feed: ' + (error && error.message ? error.message : 'unknown error');
    return res.status(502).json({ error: message });
  }
};
