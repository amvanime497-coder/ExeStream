// Data detail laga (skor, menit, susunan pemain, kejadian) TANPA ESPN.
// Sumber: SofaScore (data yang sama dengan kartu skor "Google"). Dipanggil browser: /api/match?s=bola&home=..&away=..&at=<ms>[&id=..]
// Berjalan di sisi server (Vercel) supaya tidak kena CORS / pemblokiran browser.
const SS = 'https://api.sofascore.com/api/v1';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const SPORT = { bola: 'football', basket: 'basketball' };

async function ss(path) {
  let err;
  for (const base of [SS, 'https://api.sofascore.app/api/v1']) {
    try {
      const r = await fetch(base + path, {
        headers: { 'user-agent': UA, accept: 'application/json', 'accept-language': 'en-US,en;q=0.9', origin: 'https://www.sofascore.com', referer: 'https://www.sofascore.com/' },
        signal: AbortSignal.timeout(8000)
      });
      if (r.ok) return r.json();
      err = new Error('HTTP ' + r.status);
    } catch (e) { err = e; }
  }
  throw err;
}

/* ---------- Cocokkan nama tim ---------- */
const STOP = /\b(fc|cf|afc|sc|ac|as|ss|ssc|us|rc|cd|ud|sv|fk|the|club|de|calcio)\b/g;
const ALIAS = { manutd: 'manchesterunited', manunited: 'manchesterunited', mancity: 'manchestercity', spurs: 'tottenham', tottenhamhotspur: 'tottenham',
  wolves: 'wolverhampton', wolverhamptonwanderers: 'wolverhampton', psg: 'parissaintgermain', intermilan: 'inter', internazionale: 'inter',
  atletico: 'atleticomadrid', atleticodemadrid: 'atleticomadrid', newcastleunited: 'newcastle', westhamunited: 'westham', brightonandhovealbion: 'brighton',
  leedsunited: 'leeds', persibbandung: 'persib', persijajakarta: 'persija', borneosamarinda: 'borneo', borneo: 'borneo', maduraunited: 'madura',
  persebayasurabaya: 'persebaya', aremamalang: 'arema', baliunited: 'baliunited', dewaunitedbanten: 'dewaunited', persikkediri: 'persik', persitatangerang: 'persita', psssleman: 'psssleman', psimyogyakarta: 'psim', malutunited: 'malutunited', bayernmunich: 'bayernmunchen', bayernmunchen: 'bayernmunchen', borussiadortmund: 'dortmund', bvb: 'dortmund' };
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


/* ---------- Sumber 1: SofaScore ---------- */
async function fromSofa(q) {
  const sport = SPORT[q.s], home = norm(q.home), away = norm(q.away), at = +q.at || Date.now();
  let id = /^ss:/.test(q.id || '') ? q.id.slice(3) : '', ev = null;
  if (id) ev = (await ss('/event/' + id)).event;
  else {
    const day = d => new Date(at + d * 864e5).toISOString().slice(0, 10);
    const rs = await Promise.allSettled([0, -1, 1].map(d => ss(`/sport/${sport}/scheduled-events/${day(d)}`)));
    if (rs.every(r => r.status === 'rejected')) throw rs[0].reason;
    ev = pick(rs.flatMap(r => r.status === 'fulfilled' ? (r.value.events || []) : []), home, away, at);
    if (!ev) throw new Error('laga tidak ditemukan');
    id = String(ev.id);
  }
  const [lu, inc] = sport === 'football' ? await Promise.allSettled([ss(`/event/${id}/lineups`), ss(`/event/${id}/incidents`)]) : [{ status: 'rejected' }, { status: 'rejected' }];
  const L = lu.status === 'fulfilled' ? lu.value : null;
  return { id: 'ss:' + id, source: 'sofascore', now: Date.now(), clock: { code: (ev.status || {}).code || 0, start: (ev.time || {}).currentPeriodStartTimestamp || 0 },
    state: stateOf(ev), minute: minuteOf(ev), detail: (ev.status || {}).description || '',
    teams: [{ name: ev.homeTeam.name, score: scoreOf(ev.homeScore), logo: logo(ev.homeTeam) }, { name: ev.awayTeam.name, score: scoreOf(ev.awayScore), logo: logo(ev.awayTeam) }],
    lineups: [L ? lineup(L.home) : null, L ? lineup(L.away) : null], confirmed: !!(L && L.confirmed), events: inc.status === 'fulfilled' ? events(inc.value.incidents) : [] };
}

/* ---------- Sumber 2: API-Football (opsional, butuh kunci gratis: env APIFOOTBALL_KEY) ---------- */
async function fromApiFootball(q) {
  const key = process.env.APIFOOTBALL_KEY; if (!key) throw new Error('APIFOOTBALL_KEY belum diisi');
  if (q.s !== 'bola') throw new Error('hanya sepak bola');
  const af = async p => { const r = await fetch('https://v3.football.api-sports.io' + p, { headers: { 'x-apisports-key': key }, signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); };
  const home = norm(q.home), away = norm(q.away), at = +q.at || Date.now();
  let id = /^af:/.test(q.id || '') ? q.id.slice(3) : '';
  if (!id) {
    const rs = await Promise.allSettled([0, -1, 1].map(d => af('/fixtures?date=' + new Date(at + d * 864e5).toISOString().slice(0, 10))));
    const list = rs.flatMap(r => r.status === 'fulfilled' ? (r.value.response || []) : []);
    const hit = pick(list.map(f => ({ id: f.fixture.id, startTimestamp: f.fixture.timestamp, homeTeam: { name: f.teams.home.name }, awayTeam: { name: f.teams.away.name } })), home, away, at);
    if (!hit) throw new Error('laga tidak ditemukan');
    id = String(hit.id);
  }
  const f = ((await af('/fixtures?id=' + id)).response || [])[0]; if (!f) throw new Error('data kosong');
  const sh = f.fixture.status.short, state = ['1H', '2H', 'HT', 'ET', 'BT', 'P', 'LIVE'].includes(sh) ? 'in' : ['FT', 'AET', 'PEN'].includes(sh) ? 'post' : 'pre';
  const lu = t => { const L = (f.lineups || []).find(x => x.team.id === t.id); if (!L) return null;
    const pl = o => ({ no: String(o.player.number || ''), name: o.player.name, pos: o.player.pos || '', cap: false });
    const players = L.startXI.map(o => ({ ...pl(o), starter: true })).concat(L.substitutes.map(o => ({ ...pl(o), starter: false })));
    return players.length ? { formation: L.formation || '', players } : null; };
  const evs = (f.events || []).map(e => { const side = e.team.id === f.teams.home.id ? 0 : 1, min = e.time.elapsed + (e.time.extra ? '+' + e.time.extra : '') + "'", t = e.time.elapsed || 0;
    if (e.type === 'Goal') return { min, kind: 'goal', side, txt: (e.player.name || '') + (e.detail === 'Own Goal' ? ' (bunuh diri)' : e.detail === 'Penalty' ? ' (penalti)' : ''), t };
    if (e.type === 'Card') return { min, kind: /red/i.test(e.detail) ? 'red' : 'yellow', side, txt: e.player.name || '', t };
    if (e.type === 'subst') return { min, kind: 'sub', side, txt: `${e.assist.name || ''} ↔ ${e.player.name || ''}`, t };
    return null; }).filter(Boolean);
  const el = f.fixture.status.elapsed;
  return { id: 'af:' + id, source: 'api-football', now: Date.now(), clock: { code: 0, start: 0 }, state, minute: sh === 'HT' ? 'Turun minum' : el ? el + "'" : '', detail: f.fixture.status.long,
    teams: [{ name: f.teams.home.name, score: f.goals.home == null ? '' : String(f.goals.home), logo: f.teams.home.logo }, { name: f.teams.away.name, score: f.goals.away == null ? '' : String(f.goals.away), logo: f.teams.away.logo }],
    lineups: [lu(f.teams.home), lu(f.teams.away)], confirmed: true, events: evs };
}

/* ---------- Sumber 3: cadangan terakhir lewat server (ESPN). Matikan dengan env NO_ESPN=1 ---------- */
async function fromEspn(q) {
  if (process.env.NO_ESPN) throw new Error('dimatikan'); if (!q.p) throw new Error('liga tidak diketahui');
  const es = async p => { const r = await fetch('https://site.api.espn.com/apis/site/v2/sports/' + p, { headers: { 'user-agent': 'Mozilla/5.0', accept: 'application/json' }, signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); };
  const home = norm(q.home), away = norm(q.away), at = +q.at || Date.now(), ymd = t => new Date(t).toISOString().slice(0, 10).replace(/-/g, '');
  let id = /^es:/.test(q.id || '') ? q.id.slice(3) : '';
  if (!id) {
    const day = d => ymd(at + d * 864e5), errs = [];
    const rs = await Promise.allSettled([`${q.p}/scoreboard`].concat([0, -1, 1].map(d => `${q.p}/scoreboard?dates=${day(d)}`)).map(es));
    rs.forEach(r => { if (r.status === 'rejected') errs.push(r.reason.message); });
    const evs = rs.flatMap(r => r.status === 'fulfilled' ? (r.value.events || []) : []);
    if (!evs.length && errs.length) throw new Error('scoreboard ' + errs[0] + ' [' + q.p + ']');
    const t = c => (c.team || {}), ev = evs.find(e => { const cs = ((e.competitions || [])[0] || {}).competitors || [];
      return cs.some(c => same(norm(t(c).displayName), home) || same(norm(t(c).shortDisplayName), home)) && cs.some(c => same(norm(t(c).displayName), away) || same(norm(t(c).shortDisplayName), away)); });
    if (!ev) throw new Error('laga tidak ditemukan di scoreboard [' + q.p + ']');
    id = String(ev.id);
  }
  let j; try { j = await es(`${q.p}/summary?event=${encodeURIComponent(id)}`); } catch (e) { throw new Error('summary ' + e.message + ' [' + q.p + ' #' + id + ']'); }
  const comp = ((j.header || {}).competitions || [])[0]; if (!comp) throw new Error('data kosong');
  const cs = comp.competitors || [], h = cs.find(c => c.homeAway === 'home') || cs[0], a = cs.find(c => c.homeAway === 'away') || cs[1];
  const tm = c => ({ id: String((c.team || {}).id || ''), name: (c.team || {}).displayName || '', score: c.score == null ? '' : String(c.score), logo: (c.team || {}).logo || (((c.team || {}).logos || [])[0] || {}).href || '' });
  const teams = [tm(h), tm(a)], ty = (comp.status || {}).type || {}, lineups = [null, null];
  (j.rosters || []).forEach(r => { const i = r.homeAway === 'away' ? 1 : 0;
    const players = (r.roster || []).map(o => ({ starter: o.starter != null ? !!o.starter : (o.formationPlace != null && +o.formationPlace > 0), no: String(o.jersey != null ? o.jersey : (o.athlete || {}).jersey != null ? (o.athlete || {}).jersey : ''), name: (o.athlete || {}).displayName || (o.athlete || {}).fullName || (o.athlete || {}).shortName || '', pos: (o.position || {}).abbreviation || (((o.athlete || {}).position || {}).abbreviation) || '', cap: !!o.captain })).filter(o => o.name);
    if (players.length) lineups[i] = { formation: typeof r.formation === 'string' ? r.formation : ((r.formation || {}).name || ''), players }; });
  const evs = [];
  (j.keyEvents || []).forEach(e => { const t = (e.type || {}).text || '', goal = e.scoringPlay || /goal/i.test(t), card = /card/i.test(t); if (!goal && !card) return;
    const who = ((e.participants || [])[0] || {}).athlete;
    evs.push({ min: (e.clock || {}).displayValue || '', kind: goal ? 'goal' : /red/i.test(t) ? 'red' : 'yellow', side: String((e.team || {}).id || '') === teams[1].id ? 1 : 0, txt: (who && who.displayName) || e.shortText || t, t: 0 }); });
  return { id: 'es:' + id, source: 'espn', now: Date.now(), clock: { code: 0, start: 0 }, state: ty.state || '', minute: ty.state === 'in' ? ((comp.status || {}).displayClock || '') : '', detail: ty.shortDetail || '',
    teams, lineups, confirmed: true, events: evs };
}

const hasLU = d => !!(d && d.lineups && (d.lineups[0] || d.lineups[1]));
/* Super League Indonesia: susunan pemain resmi dari I.League (PDF E-START LIST). Sumber lain (SofaScore dll) sering kosong untuk liga ini. */
const { ileagueLineup } = require('./_ileague');
const isIdn = q => /idn\.1/.test(String(q.p || ''));
const ilArgs = q => ({ home: q.home, away: q.away, at: q.at });
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const q = req.query || Object.fromEntries(new URL(req.url, 'http://x').searchParams);
  if (!SPORT[q.s]) { res.status(400).json({ error: 'olahraga tidak didukung' }); return; }
  const tried = [], pref = String(q.id || '').slice(0, 3);
  const order = [['ss:', 'SofaScore', fromSofa], ['af:', 'API-Football', fromApiFootball], ['es:', 'ESPN', fromEspn]].sort((x, y) => (y[0] === pref) - (x[0] === pref));
  for (let i = 0; i < order.length; i++) {
    const [, name, fn] = order[i];
    try {
      const d = await fn(q);
      if (q.s === 'bola' && isIdn(q) && !hasLU(d) && Date.now() > (+q.at || 0) - 4 * 36e5) {
        try { const il = await ileagueLineup(ilArgs(q), norm, same); d.lineups = il.lineups; d.confirmed = true; d.lineupSource = 'ileague'; }
        catch (e) { d.lineupNote = 'I.League: ' + (e && e.message || 'gagal'); }
      }
      /* Susunan pemain belum ada di sumber ini (sering terjadi di Super League Indonesia)? Cari ke sumber lain tanpa mengganti skor/kejadian. */
      if (q.s === 'bola' && !hasLU(d) && Date.now() > (+q.at || 0) - 4 * 36e5) {
        const rest = order.slice(i + 1);
        const rs = await Promise.allSettled(rest.map(([, , f]) => f({ ...q, id: '' })));
        for (const r of rs) if (r.status === 'fulfilled' && hasLU(r.value)) { d.lineups = r.value.lineups; d.confirmed = r.value.confirmed; d.lineupSource = r.value.source; break; }
        if (!hasLU(d) && i > 0) { /* urutan dimulai dari sumber lain: coba juga sumber sebelumnya */
          const prev = await Promise.allSettled(order.slice(0, i).map(([, , f]) => f({ ...q, id: '' })));
          for (const r of prev) if (r.status === 'fulfilled' && hasLU(r.value)) { d.lineups = r.value.lineups; d.confirmed = r.value.confirmed; d.lineupSource = r.value.source; break; }
        }
      }
      res.setHeader('Cache-Control', 's-maxage=5, stale-while-revalidate=10'); res.status(200).json(d); return;
    }
    catch (e) { const m = e && e.message || 'gagal'; if (!/belum diisi|dimatikan|hanya sepak/.test(m)) tried.push(name + ': ' + m); }
  }
  if (q.s === 'bola' && isIdn(q)) {
    try {
      const il = await ileagueLineup(ilArgs(q), norm, same), now = Date.now(), at = +q.at || now;
      const state = now < at ? 'pre' : now < at + 2.3 * 36e5 ? 'in' : 'post';
      res.status(200).json({ id: 'il:' + norm(q.home) + '-' + norm(q.away), source: 'ileague', now, clock: { code: 0, start: 0 }, state, minute: '', detail: state === 'in' ? 'Berlangsung' : '',
        teams: [{ name: q.home, score: '', logo: '' }, { name: q.away, score: '', logo: '' }], lineups: il.lineups, confirmed: true, events: [], lineupSource: 'ileague', scoreNote: 'skor belum tersedia dari sumber data' });
      return;
    } catch (e) { tried.push('I.League: ' + (e && e.message || 'gagal')); }
  }
  res.status(502).json({ error: 'semua sumber gagal (' + tried.join('; ') + ')' });
};
