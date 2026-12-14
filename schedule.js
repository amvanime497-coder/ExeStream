// Sumber jadwal CADANGAN (selain ESPN): TheSportsDB. Dipakai app.js kalau ESPN tidak punya jadwal liga itu.
// Dipanggil browser: /api/schedule?p=soccer/idn.1   (p = kode liga yang sama dengan di FEEDS app.js)
const TSDB = 'https://www.thesportsdb.com/api/v1/json/3';
const IDS = { 'soccer/idn.1': 4790, 'soccer/eng.1': 4328, 'soccer/esp.1': 4335, 'soccer/ita.1': 4332, 'soccer/ger.1': 4331, 'soccer/fra.1': 4334,
  'soccer/uefa.champions': 4480, 'soccer/uefa.europa': 4481, 'soccer/usa.1': 4346, 'soccer/ned.1': 4337, 'soccer/por.1': 4344, 'soccer/tur.1': 4339,
  'soccer/eng.2': 4329, 'basketball/nba': 4387, 'basketball/wnba': 4516 };

async function get(path) {
  const r = await fetch(TSDB + path, { headers: { 'user-agent': 'Mozilla/5.0', accept: 'application/json' }, signal: AbortSignal.timeout(9000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}
const seasons = now => { const d = new Date(now), y = d.getUTCFullYear(), a = d.getUTCMonth() >= 6 ? y : y - 1; return [`${a}-${a + 1}`, String(y)]; };
const whenOf = e => {
  if (e.strTimestamp) { let t = String(e.strTimestamp).replace(' ', 'T'); if (!/z$|[+-]\d\d:?\d\d$/i.test(t)) t += 'Z'; const v = Date.parse(t); if (v) return v; }
  return e.dateEvent ? Date.parse(e.dateEvent + 'T' + String(e.strTime || '12:00:00').slice(0, 8) + 'Z') || 0 : 0;
};
const stateOf = (e, at, now) => {
  const s = String(e.strStatus || '');
  if (/postpon|cancel|abandon|suspend/i.test(s) || /finish|^ft$|aet|pen|after/i.test(s)) return 'post';
  if (/^(1h|2h|ht|et|live)$|progress|half|extra/i.test(s) && !/not started/i.test(s)) return 'in';
  if (at < now - 4 * 36e5) return 'post';
  return 'pre';
};

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const q = req.query || Object.fromEntries(new URL(req.url, 'http://x').searchParams);
    const id = IDS[q.p]; if (!id) { res.status(404).json({ error: 'liga belum didukung sumber cadangan' }); return; }
    const now = Date.now(), fwd = Math.min(+q.fwd || 120, 400);
    const paths = [`/eventsnextleague.php?id=${id}`].concat(seasons(now).map(s => `/eventsseason.php?id=${id}&s=${s}`));
    const rs = await Promise.allSettled(paths.map(get));
    if (rs.every(r => r.status === 'rejected')) throw rs[0].reason;
    const seen = new Set(), events = [];
    for (const r of rs) {
      if (r.status !== 'fulfilled') continue;
      for (const e of (r.value.events || [])) {
        if (!e || seen.has(e.idEvent)) continue; seen.add(e.idEvent);
        const at = whenOf(e); if (!at || at > now + fwd * 864e5) continue;
        const st = stateOf(e, at, now); if (st === 'post') continue;
        const t = e.strHomeTeam && e.strAwayTeam ? e.strHomeTeam + ' vs ' + e.strAwayTeam : e.strEvent; if (!t) continue;
        events.push({ id: e.idEvent, t, at, st, g1: e.strHomeTeamBadge || '', g2: e.strAwayTeamBadge || '', r: e.strRound ? 'Pekan ' + e.strRound : '' });
      }
    }
    events.sort((a, b) => a.at - b.at);
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    res.status(200).json({ source: 'thesportsdb', events });
  } catch (e) {
    res.status(502).json({ error: 'sumber cadangan gagal (' + (e && e.message || 'gagal') + ')' });
  }
};
