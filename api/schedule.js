// Jadwal per liga lewat SERVER (tanpa CORS/blokir browser). Dipanggil app.js: /api/schedule?p=soccer/idn.1&days=21&fwd=60
// Sumber (digabung, duplikat dibuang): (1) ESPN per HARI, (2) SofaScore per HARI (paling lengkap untuk liga Indonesia dll.),
// (3) TheSportsDB (jadwal jauh ke depan + cadangan).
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


/* ---- SofaScore: semua laga sehari penuh, disaring per liga. Satu permintaan per hari dipakai bersama semua liga (cache 5 menit) ---- */
const SS_BASES = ['https://api.sofascore.com/api/v1', 'https://api.sofascore.app/api/v1'];
// id = uniqueTournament SofaScore; cat/name = cadangan pencocokan lewat nama negara + nama kompetisi
const SSRULE = {
  'soccer/idn.1': { cat: /^indonesia$/i, name: /^(bri\s+)?(super\s*league|liga\s*1)(\b|$)/i },
  'soccer/eng.1': { ids: [17] }, 'soccer/esp.1': { ids: [8] }, 'soccer/ita.1': { ids: [23] }, 'soccer/ger.1': { ids: [35] }, 'soccer/fra.1': { ids: [34] },
  'soccer/uefa.champions': { ids: [7] }, 'soccer/uefa.europa': { ids: [679] }, 'soccer/uefa.europa.conf': { ids: [17015] },
  'soccer/usa.1': { ids: [242] }, 'soccer/ned.1': { ids: [37] }, 'soccer/por.1': { ids: [238] }, 'soccer/tur.1': { ids: [52] }, 'soccer/eng.2': { ids: [18] },
  'soccer/sau.1': { ids: [955] }, 'soccer/bra.1': { ids: [325] }, 'soccer/arg.1': { ids: [155] }, 'soccer/jpn.1': { ids: [196] }, 'soccer/aus.1': { ids: [136] },
  'soccer/mex.1': { cat: /^mexico$/i, name: /liga\s*mx/i },
  'basketball/nba': { ids: [132] }, 'basketball/wnba': { ids: [486] }
};
const ssDayCache = new Map();   // 'sport|YYYY-MM-DD' -> { at, p: Promise }
async function ssGet(path) {
  let err;
  for (const base of SS_BASES) {
    try {
      const r = await fetch(base + path, { headers: { 'user-agent': H['user-agent'], accept: 'application/json', 'accept-language': 'en-US,en;q=0.9', origin: 'https://www.sofascore.com', referer: 'https://www.sofascore.com/' }, signal: AbortSignal.timeout(8000) });
      if (r.ok) return r.json();
      err = new Error('HTTP ' + r.status);
    } catch (e) { err = e; }
  }
  throw err;
}
function ssDay(sport, iso) {
  const k = sport + '|' + iso, hit = ssDayCache.get(k), now = Date.now();
  if (hit && now - hit.at < 300000) return hit.p;
  const p = ssGet(`/sport/${sport}/scheduled-events/${iso}`);
  ssDayCache.set(k, { at: now, p });
  p.catch(() => ssDayCache.delete(k));
  if (ssDayCache.size > 80) for (const [kk, v] of ssDayCache) if (now - v.at > 300000) ssDayCache.delete(kk);
  return p;
}
const ssState = e => { const t = String(((e.status || {}).type) || '').toLowerCase();
  if (/finish|cancel|postpon|abandon|interrupt|walkover|retire/.test(t)) return 'post';
  return t === 'inprogress' ? 'in' : 'pre'; };
async function sofa(p, days, full) {
  const rule = SSRULE[p]; if (!rule) return { out: [], errs: [], ok: false };
  const sport = /^basketball/.test(p) ? 'basketball' : 'football';
  const now = Date.now(), n = Math.min(days, 21), ds = [];
  for (let d = -1; d <= n; d++) ds.push(new Date(now + d * 864e5).toISOString().slice(0, 10));
  const rs = await Promise.allSettled(ds.map(d => ssDay(sport, d)));
  const out = [], seen = new Set();
  for (const r of rs) {
    if (r.status !== 'fulfilled') continue;
    for (const e of ((r.value || {}).events || [])) {
      if (!e || seen.has(e.id) || !e.homeTeam || !e.awayTeam) continue;
      const tn = e.tournament || {}, ut = tn.uniqueTournament || {}, cat = (tn.category || {}).name || '';
      const hit = (rule.ids && rule.ids.includes(ut.id)) || (rule.name && rule.name.test(ut.name || tn.name || '') && (!rule.cat || rule.cat.test(cat)));
      if (!hit) continue;
      if (/women|wanita|u-?\d\d|youth|reserve|\bii\b|\bb\b/i.test(ut.name || tn.name || '') && !/wnba/.test(p)) continue;
      seen.add(e.id);
      const at = (e.startTimestamp || 0) * 1000; if (!at) continue;
      const st = ssState(e); if (st === 'post') continue;
      const img = t => t && t.id ? `https://api.sofascore.app/api/v1/team/${t.id}/image` : '';
      out.push({ id: 's' + e.id, t: e.homeTeam.name + ' vs ' + e.awayTeam.name, at, st, g1: img(e.homeTeam), g2: img(e.awayTeam), r: '' });
    }
  }
  const errs = rs.filter(r => r.status === 'rejected').map(r => r.reason.message);
  let ok = rs.some(r => r.status === 'fulfilled');
  /* Musim penuh: ambil semua laga mendatang kompetisi itu sampai akhir musim (id kompetisi dari hasil pindai harian + daftar bawaan) */
  if (full) {
    const tids = new Set(rule.ids || []);
    for (const r of rs) if (r.status === 'fulfilled') for (const e of ((r.value || {}).events || [])) {
      const tn = e.tournament || {}, ut = tn.uniqueTournament || {};
      if (ut.id && ((rule.name && rule.name.test(ut.name || tn.name || '') && (!rule.cat || rule.cat.test((tn.category || {}).name || ''))) || (rule.ids || []).includes(ut.id))) tids.add(ut.id);
    }
    await Promise.all([...tids].map(async tid => {
      try {
        const se = await ssGet(`/unique-tournament/${tid}/seasons`);
        const sid = ((se.seasons || [])[0] || {}).id; if (!sid) return;
        const pages = await Promise.allSettled(Array.from({ length: 16 }, (_, i) => ssGet(`/unique-tournament/${tid}/season/${sid}/events/next/${i}`)));
        ok = true;
        for (const pg of pages) {
          if (pg.status !== 'fulfilled') { errs.push(pg.reason.message); continue; }
          for (const e of (pg.value.events || [])) {
            if (!e || seen.has(e.id) || !e.homeTeam || !e.awayTeam) continue;
            const tn = e.tournament || {}, ut = tn.uniqueTournament || {};
            if (ut.id !== tid) continue;
            const at = (e.startTimestamp || 0) * 1000; if (!at) continue;
            const st = ssState(e); if (st === 'post') continue;
            seen.add(e.id);
            const img = t => t && t.id ? `https://api.sofascore.app/api/v1/team/${t.id}/image` : '';
            out.push({ id: 's' + e.id, t: e.homeTeam.name + ' vs ' + e.awayTeam.name, at, st, g1: img(e.homeTeam), g2: img(e.awayTeam), r: '' });
          }
        }
      } catch (e) { errs.push(e.message); }
    }));
  }
  return { out, errs, ok };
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
  const season = `${a}-${a + 1}`;
  const paths = [`/eventsnextleague.php?id=${id}`, `/eventsseason.php?id=${id}&s=${season}`, `/eventsseason.php?id=${id}&s=${y}`];
  const rs = await Promise.allSettled(paths.map(u => getJ(TSDB + u)));
  const errs = rs.filter(r => r.status === 'rejected').map(r => r.reason.message);
  const all = []; rs.forEach(r => { if (r.status === 'fulfilled') (r.value.events || []).forEach(e => e && all.push(e)); });
  // ronde berikutnya (laga terdekat yang belum main) + 2 ronde sesudahnya, diambil langsung
  const rounds = all.filter(e => whenOf(e) >= now - 4 * 36e5 && +e.intRound > 0).map(e => +e.intRound);
  if (rounds.length) {
    const r0 = Math.min(...rounds), seasonName = (all.find(e => e.strSeason) || {}).strSeason || season;
    const full = fwd > 100, last = full ? r0 + 44 : r0 + 2;     // musim penuh: sampai ronde terakhir (berhenti saat ronde kosong)
    for (let r = r0; r <= last; r += 6) {
      const batch = []; for (let k = r; k < r + 6 && k <= last; k++) batch.push(k);
      const more = await Promise.allSettled(batch.map(k => getJ(`${TSDB}/eventsround.php?id=${id}&r=${k}&s=${encodeURIComponent(seasonName)}`)));
      let got = 0;
      more.forEach(x => { if (x.status === 'fulfilled') (x.value.events || []).forEach(e => { if (e) { all.push(e); got++; } }); });
      if (!got) break;
    }
  }
  const out = [], seen = new Set();
  for (const e of all) {
    if (seen.has(e.idEvent)) continue; seen.add(e.idEvent);
    const at = whenOf(e); if (!at || at > now + fwd * 864e5) continue; const st = tsState(e, at, now); if (st === 'post') continue;
    const t = e.strHomeTeam && e.strAwayTeam ? e.strHomeTeam + ' vs ' + e.strAwayTeam : e.strEvent; if (!t) continue;
    out.push({ id: 't' + e.idEvent, t, at, st, g1: e.strHomeTeamBadge || '', g2: e.strAwayTeamBadge || '', r: '' });
  }
  return { out, errs, ok: rs.some(r => r.status === 'fulfilled') };
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const q = req.query || Object.fromEntries(new URL(req.url, 'http://x').searchParams);
    const p = String(q.p || ''); if (!/^(soccer|basketball)\/[a-z0-9.\-]+$/.test(p)) { res.status(400).json({ error: 'liga tidak valid' }); return; }
    const days = Math.min(Math.max(+q.days || 21, 3), 45), fwd = Math.min(Math.max(+q.fwd || 60, days), 400);
    const [es, ss, ts] = await Promise.all([espnDays(p, days), sofa(p, days, fwd > 100), tsdb(p, fwd)]);
    const events = es.out.slice();
    ss.out.forEach(e => { if (!dupOf(events, e.t, e.at)) events.push(e); });
    ts.out.forEach(e => { if (!dupOf(events, e.t, e.at)) events.push(e); });
    if (!events.length && !es.ok && !ss.ok && !ts.ok) { res.status(502).json({ error: 'semua sumber gagal (ESPN: ' + (es.errs[0] || '-') + '; SofaScore: ' + (ss.errs[0] || '-') + '; TheSportsDB: ' + (ts.errs[0] || 'liga belum didukung') + ')' }); return; }
    events.sort((a, b) => a.at - b.at);
    res.setHeader('Cache-Control', fwd > 100 ? 's-maxage=900, stale-while-revalidate=1800' : 's-maxage=120, stale-while-revalidate=300');
    res.status(200).json({ source: [es.out.length && 'espn', ss.out.length && 'sofascore', ts.out.length && 'thesportsdb'].filter(Boolean).join('+'), espn: es.out.length, sofascore: ss.out.length, tsdb: ts.out.length, espnErr: es.errs[0] || '', events });
  } catch (e) {
    res.status(502).json({ error: 'gagal (' + (e && e.message || '-') + ')' });
  }
};
