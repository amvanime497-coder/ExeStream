// Jadwal per liga lewat SERVER (tanpa CORS/blokir browser). Dipanggil app.js: /api/schedule?p=soccer/idn.1&days=21&fwd=60
// Sumber berurutan: (1) ESPN per HARI (dates=YYYYMMDD, bukan rentang), (2) TheSportsDB sebagai pelengkap / cadangan.
const ESPN = 'https://site.api.espn.com/apis/site/v2/sports/';
const TSDB = 'https://www.thesportsdb.com/api/v1/json/3';
const IDS = { 'soccer/idn.1': 4790, 'soccer/eng.1': 4328, 'soccer/esp.1': 4335, 'soccer/ita.1': 4332, 'soccer/ger.1': 4331, 'soccer/fra.1': 4334,
  'soccer/uefa.champions': 4480, 'soccer/uefa.europa': 4481, 'soccer/usa.1': 4346, 'soccer/ned.1': 4337, 'soccer/por.1': 4344, 'soccer/tur.1': 4339,
  'soccer/eng.2': 4329, 'basketball/nba': 4387, 'basketball/wnba': 4516 };
const H = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36', accept: 'application/json' };
const getJ = async (u, ms = 9000) => { const r = await fetch(u, { headers: H, signal: AbortSignal.timeout(ms) }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); };
const ymd = t => new Date(t).toISOString().slice(0, 10).replace(/-/g, '');

/* nama tim untuk membuang duplikat antar sumber */
const STOP = /\b(fc|cf|afc|sc|ac|as|ss|ssc|us|rc|cd|ud|sv|fk|the|club|de|calcio)\b/g;
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(STOP, ' ').replace(/[^a-z0-9]/g, '');
const same = (a, b) => !!a && !!b && (a === b || (Math.min(a.length, b.length) >= 4 && (a.includes(b) || b.includes(a))));
const dupOf = (list, t, at) => { const p = t.split(' vs '); return list.some(x => { if (Math.abs(x.at - at) > 30 * 36e5) return false; const q = x.t.split(' vs ');
  if (p.length !== 2 || q.length !== 2) return norm(x.t) === norm(t);
  return (same(norm(p[0]), norm(q[0])) && same(norm(p[1]), norm(q[1]))) || (same(norm(p[0]), norm(q[1])) && same(norm(p[1]), norm(q[0]))); }); };

/* ---- ESPN, satu permintaan per hari ---- */
async function espnDays(p, days) {
  const now = Date.now(), ds = []; for (let d = -1; d <= days; d++) ds.push(ymd(now + d * 864e5));
  const rs = await Promise.allSettled(ds.map(d => getJ(`${ESPN}${p}/scoreboard?dates=${d}`)));
  const errs = rs.filter(r => r.status === 'rejected').map(r => r.reason.message);
  const out = [], seen = new Set();
  for (const r of rs) {
    if (r.status !== 'fulfilled') continue;
    for (const e of (r.value.events || [])) {
      if (!e || seen.has(e.id)) continue; seen.add(e.id);
      const at = Date.parse(e.date); if (!at) continue;
      const st = ((e.status || {}).type || {}).state || ''; if (st === 'post') continue;
      const cs = ((e.competitions || [])[0] || {}).competitors || [], h = cs.find(c => c.homeAway === 'home'), a = cs.find(c => c.homeAway === 'away');
      const lg = t => t ? (t.logo || ((t.logos || [])[0] || {}).href || (/^soccer/.test(p) && t.id ? `https://a.espncdn.com/i/teamlogos/soccer/500/${t.id}.png` : '')) : '';
      out.push({ id: 'e' + e.id, t: h && a && h.team && a.team ? h.team.displayName + ' vs ' + a.team.displayName : e.name, at, st, g1: lg(h && h.team), g2: lg(a && a.team), r: '' });
    }
  }
  return { out, errs, ok: rs.some(r => r.status === 'fulfilled') };
}

/* ---- TheSportsDB ---- */
const whenOf = e => {
  if (e.strTimestamp) { let t = String(e.strTimestamp).replace(' ', 'T'); if (!/z$|[+-]\d\d:?\d\d$/i.test(t)) t += 'Z'; const v = Date.parse(t); if (v) return v; }
  return e.dateEvent ? Date.parse(e.dateEvent + 'T' + String(e.strTime || '12:00:00').slice(0, 8) + 'Z') || 0 : 0;
};
const tsState = (e, at, now) => { const s = String(e.strStatus || '');
  if (/postpon|cancel|abandon|suspend|finish|^ft$|aet|pen|after/i.test(s)) return 'post';
  if (/^(1h|2h|ht|et|live)$|progress|half|extra/i.test(s) && !/not started/i.test(s)) return 'in';
  return at < now - 4 * 36e5 ? 'post' : 'pre'; };
async function tsdb(p, fwd) {
  const id = IDS[p]; if (!id) return { out: [], errs: [], ok: false };
  const now = Date.now(), d = new Date(now), y = d.getUTCFullYear(), a = d.getUTCMonth() >= 6 ? y : y - 1;
  const paths = [`/eventsnextleague.php?id=${id}`, `/eventsseason.php?id=${id}&s=${a}-${a + 1}`, `/eventsseason.php?id=${id}&s=${y}`];
  const rs = await Promise.allSettled(paths.map(u => getJ(TSDB + u)));
  const out = [], seen = new Set();
  for (const r of rs) { if (r.status !== 'fulfilled') continue;
    for (const e of (r.value.events || [])) { if (!e || seen.has(e.idEvent)) continue; seen.add(e.idEvent);
      const at = whenOf(e); if (!at || at > now + fwd * 864e5) continue; const st = tsState(e, at, now); if (st === 'post') continue;
      const t = e.strHomeTeam && e.strAwayTeam ? e.strHomeTeam + ' vs ' + e.strAwayTeam : e.strEvent; if (!t) continue;
      out.push({ id: 't' + e.idEvent, t, at, st, g1: e.strHomeTeamBadge || '', g2: e.strAwayTeamBadge || '', r: '' }); } }
  return { out, errs: rs.filter(r => r.status === 'rejected').map(r => r.reason.message), ok: rs.some(r => r.status === 'fulfilled') };
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const q = req.query || Object.fromEntries(new URL(req.url, 'http://x').searchParams);
    const p = String(q.p || ''); if (!/^(soccer|basketball)\/[a-z0-9.\-]+$/.test(p)) { res.status(400).json({ error: 'liga tidak valid' }); return; }
    const days = Math.min(Math.max(+q.days || 21, 3), 45), fwd = Math.min(Math.max(+q.fwd || 60, days), 400);
    const [es, ts] = await Promise.all([espnDays(p, days), tsdb(p, fwd)]);
    const events = es.out.slice();
    ts.out.forEach(e => { if (!dupOf(events, e.t, e.at)) events.push(e); });
    if (!events.length && !es.ok && !ts.ok) { res.status(502).json({ error: 'semua sumber gagal (ESPN: ' + (es.errs[0] || '-') + '; TheSportsDB: ' + (ts.errs[0] || 'liga belum didukung') + ')' }); return; }
    events.sort((a, b) => a.at - b.at);
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    res.status(200).json({ source: (es.out.length ? 'espn' : '') + (es.out.length && ts.out.length ? '+' : '') + (ts.out.length ? 'thesportsdb' : ''), espn: es.out.length, tsdb: ts.out.length, espnErr: es.errs[0] || '', events });
  } catch (e) {
    res.status(502).json({ error: 'gagal (' + (e && e.message || '-') + ')' });
  }
};
