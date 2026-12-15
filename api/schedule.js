// Jadwal per liga lewat SERVER (tanpa CORS/blokir browser). Dipanggil app.js: /api/schedule?p=soccer/idn.1&days=21&fwd=60
// Sumber (digabung, duplikat dibuang): (0) situs resmi I.League untuk Super League Indonesia, (0b) API-Football (jika APIFOOTBALL_KEY diisi), (1) ESPN per HARI + rentang musim, (2) SofaScore per HARI (paling lengkap untuk liga Indonesia dll.),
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
const GEN = new Set(['united', 'city', 'real', 'sporting', 'atletico', 'athletic', 'club', 'football', 'town', 'rovers']);
const toks = n => (n || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length >= 5 && !GEN.has(w));
const looseSame = (a, b) => { const ta = toks(a); return toks(b).some(w => ta.includes(w)); };
const dupOf = (list, t, at) => { const p = t.split(' vs '); return list.some(x => { if (Math.abs(x.at - at) > 30 * 36e5) return false; const q = x.t.split(' vs ');
  if (p.length !== 2 || q.length !== 2) return norm(x.t) === norm(t);
  const ts = (a, b) => same(norm(a), norm(b)) || looseSame(a, b);
  return (ts(p[0], q[0]) && ts(p[1], q[1])) || (ts(p[0], q[1]) && ts(p[1], q[0])); }); };

/* ---- ESPN, satu permintaan per hari ---- */
function espnMap(p, evs, seen, out) {
  for (const e of (evs || [])) {
    if (!e || seen.has(e.id)) continue; seen.add(e.id);
    const at = Date.parse(e.date); if (!at) continue;
    const st = ((e.status || {}).type || {}).state || ''; if (st === 'post') continue;
    const cs = ((e.competitions || [])[0] || {}).competitors || [], h = cs.find(c => c.homeAway === 'home'), a = cs.find(c => c.homeAway === 'away');
    const lg = t => t ? (t.logo || ((t.logos || [])[0] || {}).href || (/^soccer/.test(p) && t.id ? `https://a.espncdn.com/i/teamlogos/soccer/500/${t.id}.png` : '')) : '';
    out.push({ id: 'e' + e.id, t: h && a && h.team && a.team ? h.team.displayName + ' vs ' + a.team.displayName : e.name, at, st, g1: lg(h && h.team), g2: lg(a && a.team), r: '' });
  }
}
/* per HARI (dekat) + RENTANG 60 hari (jauh, sampai akhir musim) */
async function espnDays(p, days, fwd) {
  const now = Date.now(), ds = [], full = fwd > 100, nd = full ? Math.min(days, 14) : days;
  for (let d = -1; d <= nd; d++) ds.push(ymd(now + d * 864e5));
  const jobs = ds.map(d => getJ(`${ESPN}${p}/scoreboard?dates=${d}`));
  if (full) for (let a = -1; a <= fwd; a += 61) jobs.push(getJ(`${ESPN}${p}/scoreboard?limit=1000&dates=${ymd(now + a * 864e5)}-${ymd(now + Math.min(a + 60, fwd) * 864e5)}`, 12000));
  const rs = await Promise.allSettled(jobs);
  const errs = rs.filter(r => r.status === 'rejected').map(r => r.reason.message);
  const out = [], seen = new Set();
  for (const r of rs) if (r.status === 'fulfilled') espnMap(p, r.value.events, seen, out);
  return { out, errs, ok: rs.some(r => r.status === 'fulfilled') };
}

/* ---- Situs RESMI I.League (Super League Indonesia): jadwal 34 pekan, satu halaman per pekan ---- */
const IL = 'https://www.ileague.id';
const ilSeason = () => { const d = new Date(), y = d.getUTCFullYear(), a = d.getUTCMonth() >= 6 ? y : y - 1; return a + '-' + String((a + 1) % 100).padStart(2, '0'); };
const ilTitle = t => t.replace(/_/g, ' ').trim().split(/\s+/).map(w => /^(fc|psm|pss|psim|psis|afc)$/i.test(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
async function getT(u, ms = 9000) { const r = await fetch(u, { headers: { 'user-agent': H['user-agent'], accept: 'text/html,*/*', 'accept-language': 'id,en;q=0.8' }, signal: AbortSignal.timeout(ms) }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }
function ilParse(html, logos) {
  const out = [];
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {                  // logo klub: alt/title "logo-NAMA KLUB"
    const tag = m[0], src = (tag.match(/src=["']([^"']+)["']/i) || [])[1], nm = (tag.match(/(?:alt|title)=["']logo-([^"']+)["']/i) || [])[1];
    if (src && nm && /\/logo\//.test(src)) logos[nm.trim().toUpperCase()] = src;
  }
  const re = /<a\b[^>]*href=["'][^"']*\/result\/detail\/[^\/"']+\/(\d{4}-\d{2}-\d{2})\/([^\/"']+)\/([^\/"'?#]+)[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(html))) {
    const txt = m[4].replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
    if (/\bFT\b|selesai|ditunda|postpone|cancel/i.test(txt)) continue;          // sudah selesai / ditunda
    const tm = txt.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/); if (!tm || (tm[1] === '0' && tm[2] === '00') || tm[0] === '00:00') continue;   // jam belum ada -> lewati
    let hs, as; try { hs = decodeURIComponent(m[2]); as = decodeURIComponent(m[3]); } catch (e) { hs = m[2]; as = m[3]; }
    const at = Date.parse(`${m[1]}T${tm[1].padStart(2, '0')}:${tm[2]}:00+07:00`); if (!at) continue;   // jam WIB
    out.push({ id: 'i' + m[1].replace(/-/g, '') + '_' + hs.trim() + '_' + as.trim(), t: ilTitle(hs) + ' vs ' + ilTitle(as), at, st: '', hk: hs.replace(/_/g, ' ').trim().toUpperCase(), ak: as.replace(/_/g, ' ').trim().toUpperCase(), r: '' });
  }
  return out;
}
async function ileague(p, fwd) {
  if (p !== 'soccer/idn.1') return { out: [], errs: [], ok: false };
  const season = ilSeason(), now = Date.now(), errs = [];
  let comp = '', first = '';
  for (const c of ['BRI_SUPER_LEAGUE_' + season, 'SUPER_LEAGUE_' + season]) {
    try { const h = await getT(`${IL}/fixtures/index/${c}/1`); if (/\/result\/detail\//.test(h)) { comp = c; first = h; break; } } catch (e) { errs.push(e.message); }
  }
  if (!comp) return { out: [], errs, ok: false };
  const pages = { 1: first }, rounds = []; for (let r = 2; r <= 36; r++) rounds.push(r);
  for (let i = 0; i < rounds.length; i += 12) {
    const rs = await Promise.allSettled(rounds.slice(i, i + 12).map(r => getT(`${IL}/fixtures/index/${comp}/${r}`)));
    rs.forEach((x, k) => { if (x.status === 'fulfilled') pages[rounds[i + k]] = x.value; else errs.push(x.reason.message); });
  }
  const logos = {}, all = [], seen = new Set();
  for (const r of Object.keys(pages)) for (const e of ilParse(pages[r], logos)) { if (seen.has(e.id)) continue; seen.add(e.id); all.push(e); }
  const out = all.filter(e => e.at >= now - 3 * 36e5 && e.at <= now + fwd * 864e5).map(e => { const { hk, ak, ...v } = e; return Object.assign(v, { g1: logos[hk] || '', g2: logos[ak] || '' }); });
  return { out, errs, ok: true };
}

/* ---- API-Football (api-sports.io): jadwal SELURUH musim dalam satu permintaan per liga. Aktif hanya kalau env APIFOOTBALL_KEY diisi ---- */
const AF = 'https://v3.football.api-sports.io';
const AFID = { 'soccer/idn.1': 274, 'soccer/eng.1': 39, 'soccer/esp.1': 140, 'soccer/ita.1': 135, 'soccer/ger.1': 78, 'soccer/fra.1': 61,
  'soccer/uefa.champions': 2, 'soccer/uefa.europa': 3, 'soccer/uefa.europa.conf': 848, 'soccer/usa.1': 253, 'soccer/sau.1': 307, 'soccer/ned.1': 88,
  'soccer/por.1': 94, 'soccer/tur.1': 203, 'soccer/eng.2': 40, 'soccer/bra.1': 71, 'soccer/arg.1': 128, 'soccer/mex.1': 262, 'soccer/jpn.1': 98, 'soccer/aus.1': 188 };
const AFCAL = new Set([253, 71, 128, 98, 262]);        // liga dengan musim per tahun kalender
const AFLIVE = new Set(['1H', 'HT', '2H', 'ET', 'BT', 'P', 'LIVE', 'INT']), AFPRE = new Set(['NS']);
const afMemo = new Map();                                // 'liga|musim' -> { at, p } (cache 15 menit supaya kuota hemat)
function afGet(key, id, season) {
  const k = id + '|' + season, hit = afMemo.get(k), now = Date.now();
  if (hit && now - hit.at < 15 * 60000) return hit.p;
  const p = fetch(`${AF}/fixtures?league=${id}&season=${season}`, { headers: { 'x-apisports-key': key }, signal: AbortSignal.timeout(12000) })
    .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  afMemo.set(k, { at: now, p }); p.catch(() => afMemo.delete(k));
  return p;
}
async function apiFootball(p, fwd) {
  const id = AFID[p]; if (!id) return { out: [], errs: [], ok: false, off: true };
  const key = process.env.APIFOOTBALL_KEY; if (!key) return { out: [], errs: ['APIFOOTBALL_KEY belum diisi'], ok: false, off: true };
  const now = Date.now(), d = new Date(now), y = d.getUTCFullYear(), m = d.getUTCMonth();
  const seasons = AFCAL.has(id) ? [...new Set([y, m >= 9 ? y + 1 : y])] : [m >= 6 ? y : y - 1];
  const rs = await Promise.allSettled(seasons.map(sn => afGet(key, id, sn)));
  const errs = [], out = [], seen = new Set(); let ok = false;
  for (const r of rs) {
    if (r.status !== 'fulfilled') { errs.push(r.reason.message); continue; }
    const e = r.value.errors, msg = Array.isArray(e) ? e.join('; ') : e && typeof e === 'object' ? Object.values(e).join('; ') : '';
    if (msg) { errs.push(msg); continue; }
    ok = true;
    for (const f of (r.value.response || [])) {
      const fx = f.fixture || {}, sh = (fx.status || {}).short || ''; if (!fx.id || seen.has(fx.id)) continue;
      if (!AFPRE.has(sh) && !AFLIVE.has(sh)) continue;                       // selesai / ditunda / batal / jam belum pasti: lewati
      const at = (fx.timestamp || 0) * 1000; if (!at || at > now + fwd * 864e5 || at < now - 4 * 36e5) continue;
      const tm = f.teams || {}; if (!tm.home || !tm.away) continue; seen.add(fx.id);
      out.push({ id: 'a' + fx.id, t: tm.home.name + ' vs ' + tm.away.name, at, st: AFLIVE.has(sh) ? 'in' : 'pre', g1: tm.home.logo || '', g2: tm.away.logo || '', r: '' });
    }
  }
  return { out, errs, ok };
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
/* Batas waktu lunak: liga besar tidak boleh membuat seluruh respons mati (Vercel 30 dtk). Premier League & Super League memakai DL=Infinity = perilaku lama. */
const raceDL = (pr, dl) => dl === Infinity ? pr : Promise.race([pr, new Promise(r => setTimeout(r, Math.max(1000, dl - Date.now())))]);
/* Halaman 'laga mendatang' SofaScore diambil bertahap sampai habis (liga 380 laga butuh lebih dari 16 halaman) */
async function ssPages(tid, sid, max) {
  const res = [], batch = max === 16 ? 16 : 8;
  for (let i = 0; i < max; i += batch) {
    const rs = await Promise.allSettled(Array.from({ length: Math.min(batch, max - i) }, (_, k) => ssGet(`/unique-tournament/${tid}/season/${sid}/events/next/${i + k}`)));
    res.push(...rs);
    if (max === 16) break;
    if (rs.some(r => r.status === 'fulfilled' && (r.value.hasNextPage === false || !(r.value.events || []).length))) break;
  }
  return res;
}
const ssState = e => { const t = String(((e.status || {}).type) || '').toLowerCase();
  if (/finish|cancel|postpon|abandon|interrupt|walkover|retire/.test(t)) return 'post';
  return t === 'inprogress' ? 'in' : 'pre'; };
async function sofa(p, days, full, DL = Infinity) {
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
    await raceDL(Promise.all([...tids].map(async tid => {
      try {
        const se = await ssGet(`/unique-tournament/${tid}/seasons`);
        const sid = ((se.seasons || [])[0] || {}).id; if (!sid) return;
        const pages = await ssPages(tid, sid, DL === Infinity ? 16 : 60);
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
    })), DL);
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
async function tsdb(p, fwd, DL = Infinity) {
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
      if (Date.now() > DL) break;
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
    const legacy = p === 'soccer/eng.1' || p === 'soccer/idn.1';          // Premier League & Super League: alur lama, TIDAK diubah
    const DL = legacy ? Infinity : Date.now() + 17000, E = { out: [], errs: [], ok: false };
    const soft = pr => legacy ? pr : Promise.race([pr.catch(e => ({ ...E, errs: [(e && e.message) || 'gagal'] })), new Promise(r => setTimeout(() => r({ ...E, errs: ['melebihi batas waktu server'] }), 25000))]);
    const [il, af, es, ss, ts] = await Promise.all([ileague(p, fwd), apiFootball(p, fwd), soft(espnDays(p, days, fwd)), soft(sofa(p, days, fwd > 100, DL)), soft(tsdb(p, fwd, DL))]);
    const events = il.out.slice();
    af.out.forEach(e => { if (!dupOf(events, e.t, e.at)) events.push(e); });
    es.out.forEach(e => { if (!dupOf(events, e.t, e.at)) events.push(e); });
    ss.out.forEach(e => { if (!dupOf(events, e.t, e.at)) events.push(e); });
    ts.out.forEach(e => { if (!dupOf(events, e.t, e.at)) events.push(e); });
    if (!events.length && !il.ok && !af.ok && !es.ok && !ss.ok && !ts.ok) { res.status(502).json({ error: 'semua sumber gagal (ILeague: ' + (il.errs[0] || '-') + '; API-Football: ' + (af.errs[0] || '-') + '; ESPN: ' + (es.errs[0] || '-') + '; SofaScore: ' + (ss.errs[0] || '-') + '; TheSportsDB: ' + (ts.errs[0] || 'liga belum didukung') + ')' }); return; }
    events.sort((a, b) => a.at - b.at);
    res.setHeader('Cache-Control', fwd > 100 ? 's-maxage=900, stale-while-revalidate=1800' : 's-maxage=120, stale-while-revalidate=300');
    res.status(200).json({ source: [il.out.length && 'ileague', af.out.length && 'api-football', es.out.length && 'espn', ss.out.length && 'sofascore', ts.out.length && 'thesportsdb'].filter(Boolean).join('+'), ileague: il.out.length, ileagueErr: il.errs[0] || '', apifootball: af.out.length, apifootballErr: af.off && !af.errs[0] ? '' : (af.errs[0] || ''), espn: es.out.length, sofascore: ss.out.length, tsdb: ts.out.length, espnErr: es.errs[0] || '', events });
  } catch (e) {
    res.status(502).json({ error: 'gagal (' + (e && e.message || '-') + ')' });
  }
};
