// Perantara (serverless, Vercel) untuk data ESPN: browser memanggil /api/espn?url=...
// supaya terhindar dari CORS / pemblokiran. Hanya host ESPN yang diizinkan.
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  try {
    const raw = (req.query && req.query.url) || new URL(req.url, 'http://x').searchParams.get('url');
    const u = new URL(raw);
    if (u.protocol !== 'https:' || u.hostname !== 'site.api.espn.com') { res.status(400).json({ error: 'host tidak diizinkan' }); return; }
    const r = await fetch(u.toString(), { headers: { 'user-agent': 'Mozilla/5.0', accept: 'application/json' } });
    const body = await r.text();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=15, stale-while-revalidate=30');
    res.status(r.status).send(body);
  } catch (e) {
    res.status(502).json({ error: 'gagal mengambil data' });
  }
};
