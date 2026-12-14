// Data detail laga (skor, menit, susunan pemain, kejadian) TANPA ESPN.
// Sumber: SofaScore (data yang sama dengan kartu skor "Google"). Dipanggil browser: /api/match?s=bola&home=..&away=..&at=<ms>[&id=..]
// Berjalan di sisi server (Vercel) supaya tidak kena CORS / pemblokiran browser.
const SS = 'https://api.sofascore.com/api/v1';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const SPORT = { bola: 'football', basket: 'basketball' };

async function ss(path) {
  const r = await fetch(SS + path, {
    headers: { 'user-agent': UA, accept: 'application/json', 'accept-language': 'en-US,en;q=0.9', origin: 'https://www.sofascore.com', referer: 'https://www.sofascore.com/' },
    signal: AbortSignal.timeout(8000)
  });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}

/* ---------- Cocokkan nama tim ---------- */
const STOP = /\b(fc|cf|afc|sc|ac|as|ss|ssc|us|rc|cd|ud|sv|fk|the|club|de|calcio)\b/g;
const ALIAS = { manutd: 'manchesterunited', manunited: 'manchesterunited', mancity: 'manchestercity', spurs: 'tottenham', tottenhamhotspur: 'tottenham',
  wolves: 'wolverhampton', wolverhamptonwanderers: 'wolverhampton', psg: 'parissaintgermain', intermilan: 'inter', internazionale: 'inter',
  atletico: 'atleticomadrid', atleticodemadrid: 'atleticomadrid', newcastleunited: 'newcastle', westhamunited: 'westham', brightonandhovealbion: 'brighton',
  leedsunited: 'leeds', bayernmunich: 'bayernmunchen', bayernmunchen: 'bayernmunchen', borussiadortmund: 'dortmund', bvb: 'dortmund' };
const norm = s => { const n = (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(STOP, ' ').replace(/[^a-z0-9]/g, ''); return ALIAS[n] || n; };
const same = (a, b) => !!a && !!b && (a === b || (Math.min(a.length, b.length) >= 4 && (a.includes(b) || b.includes(a))));
const teamHit = (tm, n) => !!tm && [tm.name, tm.shortName, tm.nameCode && tm.nameCode.length > 3 ? tm.nameCode : '', (tm.slug || '').replace(/-/g, '')].some(v => same(norm(v), n));

function pick(events, h, a, at) {
  let best = null, bs = 0, bd = 1e18;
  for (const e of events) {
    const dt = Math.abs((e.startTimestamp || 0) * 1000 - at);
    const hh = teamHit(e.homeTeam, h) || teamHit(e.awayTeam, h), aa = teamHit(e.homeTeam, a) || teamHit(e.awayTeam, a);
    const score = (hh && aa) ? 3 : ((hh || aa) && dt < 36e5) ? 2 : 0;
    if (score > bs || (score === bs && score > 0 && dt < bd)) { best = e; bs = score; bd = dt; }
  }
  return bs >= 2 ? best : null;
}

/* ---------- Ubah ke bentuk sederhana ---------- */
function minuteOf(e) {
  const st = e.status || {}, t = e.time || {};
  if (st.type !== 'inprogress') return '';
  if (st.code === 31) return 'Turun minum';
  if (st.code === 6 || st.code === 7) {
    const start = t.currentPeriodStartTimestamp;
    if (!start) return st.description || '';
    const m = Math.floor((Date.now() / 1000 - start) / 60) + 1 + (st.code === 7 ? 45 : 0);
    if (st.code === 6 && m > 45) return "45+'";
    if (st.code === 7 && m > 90) return "90+'";
    return m + "'";
  }
  return st.description || 'Berlangsung';
}
const stateOf = e => { const t = (e.status || {}).type; return t === 'inprogress' ? 'in' : t === 'finished' ? 'post' : t === 'notstarted' ? 'pre' : t || ''; };
const logo = tm => tm && tm.id ? `https://api.sofascore.app/api/v1/team/${tm.id}/image` : '';
const scoreOf = s => (s && s.current != null) ? String(s.current) : '';

function lineup(L) {
  if (!L || !Array.isArray(L.players) || !L.players.length) return null;
  const players = L.players.map(o => ({ starter: !o.substitute, no: String(o.jerseyNumber != null ? o.jerseyNumber : (o.player || {}).jerseyNumber != null ? (o.player || {}).jerseyNumber : ''),
    name: (o.player || {}).name || (o.player || {}).shortName || '', pos: o.position || (o.player || {}).position || '', cap: !!o.captain })).filter(o => o.name);
  return players.length ? { formation: L.formation || '', players } : null;
}
function events(list) {
  const out = [];
  for (const i of list || []) {
    const min = i.time != null ? (i.time + (i.addedTime ? '+' + i.addedTime : '')) + "'" : '';
    const side = i.isHome ? 0 : 1;
    if (i.incidentType === 'goal') out.push({ min, kind: 'goal', side, txt: ((i.player || {}).name || '') + (i.incidentClass === 'ownGoal' ? ' (bunuh diri)' : i.incidentClass === 'penalty' ? ' (penalti)' : ''), t: i.time || 0 });
    else if (i.incidentType === 'card') out.push({ min, kind: /red|yellowRed/i.test(i.incidentClass || '') ? 'red' : 'yellow', side, txt: (i.player || {}).name || '', t: i.time || 0 });
    else if (i.incidentType === 'substitution') out.push({ min, kind: 'sub', side, txt: `${(i.playerIn || {}).name || ''} ↔ ${(i.playerOut || {}).name || ''}`, t: i.time || 0 });
  }
  return out.sort((x, y) => x.t - y.t);
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const q = req.query || Object.fromEntries(new URL(req.url, 'http://x').searchParams);
    const sport = SPORT[q.s]; if (!sport) { res.status(400).json({ error: 'olahraga tidak didukung' }); return; }
    const home = norm(q.home), away = norm(q.away), at = +q.at || Date.now();
    let id = String(q.id || '').replace(/\D/g, ''), ev = null;

    if (id) { ev = (await ss('/event/' + id)).event; }
    else {
      const day = d => new Date(at + d * 864e5).toISOString().slice(0, 10);
      const rs = await Promise.allSettled([0, -1, 1].map(d => ss(`/sport/${sport}/scheduled-events/${day(d)}`)));
      if (rs.every(r => r.status === 'rejected')) throw rs[0].reason;
      ev = pick(rs.flatMap(r => r.status === 'fulfilled' ? (r.value.events || []) : []), home, away, at);
      if (!ev) { res.status(404).json({ error: 'laga belum ditemukan di sumber data' }); return; }
      id = String(ev.id);
    }

    const [lu, inc] = sport === 'football'
      ? await Promise.allSettled([ss(`/event/${id}/lineups`), ss(`/event/${id}/incidents`)])
      : [{ status: 'rejected' }, { status: 'rejected' }];
    const L = lu.status === 'fulfilled' ? lu.value : null;
    res.setHeader('Cache-Control', 's-maxage=5, stale-while-revalidate=10');
    res.status(200).json({
      id, source: 'sofascore', now: Date.now(), clock: { code: (ev.status || {}).code || 0, start: (ev.time || {}).currentPeriodStartTimestamp || 0 }, state: stateOf(ev), minute: minuteOf(ev), detail: (ev.status || {}).description || '',
      teams: [{ name: ev.homeTeam.name, score: scoreOf(ev.homeScore), logo: logo(ev.homeTeam) }, { name: ev.awayTeam.name, score: scoreOf(ev.awayScore), logo: logo(ev.awayTeam) }],
      lineups: [L ? lineup(L.home) : null, L ? lineup(L.away) : null], confirmed: !!(L && L.confirmed),
      events: inc.status === 'fulfilled' ? events(inc.value.incidents) : []
    });
  } catch (e) {
    res.status(502).json({ error: 'sumber data tidak bisa dihubungi (' + (e && e.message || 'gagal') + ')' });
  }
};
