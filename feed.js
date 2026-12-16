// Meneruskan data blog (SHEET_URL) lewat server Vercel supaya tidak kena CORS di browser.
// Alamat dikunci di sini (bukan dari parameter) supaya tidak bisa disalahgunakan.
const FEED = 'https://match.linktasriadi.my.id';

module.exports = async (req, res) => {
  try {
    const r = await fetch(FEED, {
      headers: { accept: 'application/json', 'user-agent': 'Mozilla/5.0 ExcreationsStream' },
      signal: AbortSignal.timeout(10000)
    });
    const body = await r.text();
    res.setHeader('Content-Type', r.headers.get('content-type') || 'application/json');
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120');
    res.status(r.status).send(body);
  } catch (e) {
    res.status(502).json({ error: String(e && e.message || e) });
  }
};
