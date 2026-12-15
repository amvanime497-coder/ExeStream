// Susunan pemain RESMI Super League Indonesia dari situs I.League (dokumen "E-START LIST" PDF per laga).
// Alur: halaman jadwal ileague.id -> cari halaman detail laga -> ambil link PDF di halaman itu -> baca PDF -> 11 pemain utama + cadangan.
// File berawalan "_" tidak menjadi endpoint Vercel; dipakai oleh api/match.js.
const IL = 'https://www.ileague.id';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

async function getT(u, ms = 9000) {
  const r = await fetch(u, { headers: { 'user-agent': UA, accept: 'text/html,*/*', 'accept-language': 'id,en;q=0.8' }, signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + u.replace(IL, ''));
  return r.text();
}
async function getB(u, ms = 15000) {
  const r = await fetch(u, { headers: { 'user-agent': UA, accept: 'application/pdf,*/*' }, signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw new Error('PDF HTTP ' + r.status);
  return Buffer.from(await r.arrayBuffer());
}

/* ---------- 1. Cari halaman detail laga ---------- */
const season = () => { const d = new Date(), y = d.getUTCFullYear(), a = d.getUTCMonth() >= 6 ? y : y - 1; return a + '-' + String((a + 1) % 100).padStart(2, '0'); };
let idx = { at: 0, p: null };
async function buildIndex() {
  const se = season(); let comp = '', first = '';
  for (const c of ['BRI_SUPER_LEAGUE_' + se, 'SUPER_LEAGUE_' + se]) {
    try { const h = await getT(`${IL}/fixtures/index/${c}/1`); if (/\/result\/detail\//.test(h)) { comp = c; first = h; break; } } catch (e) { /* coba nama berikutnya */ }
  }
  if (!comp) throw new Error('jadwal ileague.id tidak bisa dibuka');
  const pages = [first], rounds = []; for (let r = 2; r <= 34; r++) rounds.push(r);
  for (let i = 0; i < rounds.length; i += 12) {
    const rs = await Promise.allSettled(rounds.slice(i, i + 12).map(r => getT(`${IL}/fixtures/index/${comp}/${r}`)));
    rs.forEach(x => { if (x.status === 'fulfilled') pages.push(x.value); });
  }
  const out = [], seen = new Set();
  const re = /<a\b[^>]*href=["']([^"']*\/result\/detail\/[^\/"']+\/(\d{4}-\d{2}-\d{2})\/([^\/"']+)\/([^\/"'?#]+)[^"']*)["']/gi;
  for (const h of pages) { let m; while ((m = re.exec(h))) {
    let hs = m[3], as = m[4]; try { hs = decodeURIComponent(hs); as = decodeURIComponent(as); } catch (e) { /* biarkan */ }
    const url = new URL(m[1], IL).toString(); if (seen.has(url)) continue; seen.add(url);
    out.push({ url, date: m[2], h: hs.replace(/_/g, ' ').trim(), a: as.replace(/_/g, ' ').trim() });
  } }
  if (!out.length) throw new Error('tidak ada laga terbaca dari ileague.id');
  return out;
}
async function index() {
  if (idx.p && Date.now() - idx.at < 20 * 60000) return idx.p;
  const p = buildIndex(); idx = { at: Date.now(), p }; p.catch(() => { idx = { at: 0, p: null }; });
  return p;
}

/* ---------- 2. Baca PDF E-START LIST ---------- */
const POS = 'GK|CB|LB|RB|DM|CM|AM|LM|RM|LWF|RWF|LWB|RWB|LW|RW|WB|CF|SS|ST|DF|MF|FW';
const titleCase = s => s.toLowerCase().replace(/(^|[\s.\-'])([a-zà-ÿ])/g, (m, a, b) => a + b.toUpperCase());
function cleanName(raw) {
  const cap = /\(C\)/.test(raw), s = raw.replace(/\[[A-Z]{2,3}\]/g, ' ').replace(/\s+/g, ' ').trim();
  const nick = [...s.matchAll(/\(([^)]+)\)/g)].map(m => m[1].trim()).filter(x => x !== 'C');
  const nm = (nick.length ? nick[nick.length - 1] : s.replace(/\([^)]*\)/g, '')).replace(/\s+/g, ' ').trim();
  return { name: titleCase(nm), cap };
}
const GROUP = { GK: 0, LB: 1, LWB: 1, CB: 1, RB: 1, RWB: 1, WB: 1, DF: 1, LM: 2, DM: 2, CM: 2, AM: 2, RM: 2, MF: 2, LWF: 3, LW: 3, SS: 3, CF: 3, ST: 3, RWF: 3, RW: 3, FW: 3 };
const RANK = { LB: 0, LWB: 0, CB: 1, WB: 1, DF: 1, RB: 2, RWB: 2, LM: 0, DM: 1, CM: 2, AM: 3, MF: 2, RM: 4, LWF: 0, LW: 0, SS: 1, CF: 2, ST: 2, FW: 2, RWF: 3, RW: 3, GK: 0 };

function parseStartList(text) {
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  const blocks = t.split(/HEAD COACH\s*:/i);
  if (blocks.length < 3) throw new Error('format E-START LIST tidak dikenali');
  const title = t.match(/LEAGUE\s+\d{4}-\d{2,4}\s+(.+?)\s+VS\s+(.+?)\s+#\d+/i);
  const re = new RegExp('(?:^|\\s)(\\d{1,3})\\s+([^\\d]+?)\\s+(' + POS + ')\\s+(\\d{4}-\\d{2}-\\d{2})', 'g');
  const side = b => {
    const parts = b.split(/PEMAIN CADANGAN/i), grab = seg => { const out = []; let m; re.lastIndex = 0;
      while ((m = re.exec(seg))) { const c = cleanName(m[2]); out.push({ no: m[1], name: c.name, pos: m[3], cap: c.cap }); } return out; };
    const st = grab(parts[0]), sub = parts.length > 1 ? grab(parts.slice(1).join(' ')) : [];
    if (st.length !== 11) throw new Error('pemain utama terbaca ' + st.length + ' (seharusnya 11)');
    const ord = st.slice().sort((x, y) => (GROUP[x.pos] - GROUP[y.pos]) || ((RANK[x.pos] || 0) - (RANK[y.pos] || 0)) || (+x.no - +y.no));
    const n = g => ord.filter(o => GROUP[o.pos] === g).length;
    const formation = n(0) === 1 && n(1) + n(2) + n(3) === 10 ? [n(1), n(2), n(3)].join('-') : '';
    return { formation, derived: !!formation, players: ord.map(o => ({ ...o, starter: true })).concat(sub.map(o => ({ ...o, starter: false }))) };
  };
  return { home: title ? title[1].trim() : '', away: title ? title[2].trim() : '', lineups: [side(blocks[0]), side(blocks[1])] };
}

let pdfLib;
async function pdfText(buf) {
  pdfLib = pdfLib || require('pdf-parse/lib/pdf-parse.js');       // jalur langsung: menghindari kode uji bawaan pdf-parse
  const render = page => page.getTextContent({ normalizeWhitespace: true }).then(tc => {
    let last = null, txt = '';
    for (const it of tc.items) { const y = it.transform[5]; txt += last === null ? it.str : Math.abs(y - last) < 2 ? ' ' + it.str : '\n' + it.str; last = y; }
    return txt;
  });
  return (await pdfLib(buf, { pagerender: render })).text;
}

/* ---------- 3. Gabungkan ---------- */
const cache = new Map();   // url PDF -> { at, v }
/* q: {home, away, at}; norm/same dari match.js untuk mencocokkan nama klub. Mengembalikan { lineups:[home,away], source:'ileague', pdf } atau melempar Error. */
async function ileagueLineup(q, norm, same) {
  const at = +q.at || Date.now(), wib = new Date(at + 7 * 36e5).toISOString().slice(0, 10), day = s => Date.parse(s + 'T00:00:00Z');
  const hn = norm(q.home), an = norm(q.away), hit = (a, b) => same(norm(a), b);
  const ent = (await index()).find(e => Math.abs(day(e.date) - day(wib)) <= 864e5 &&
    ((hit(e.h, hn) && hit(e.a, an)) || (hit(e.h, an) && hit(e.a, hn))));
  if (!ent) throw new Error('laga tidak ada di jadwal ileague.id');
  const html = await getT(ent.url);
  const m = html.match(/(?:https?:)?\/\/assets\.ileague\.id\/uploads\/document\/dsp\/[^"'<>]+?\.pdf/i) || html.match(/["'(]((?:\/)?uploads\/document\/dsp\/[^"'<>]+?\.pdf)/i);
  if (!m) throw new Error('E-START LIST belum diunggah I.League (biasanya sekitar 1 jam sebelum kickoff)');
  let pdf = m[1] || m[0]; if (!/^https?:/i.test(pdf)) pdf = pdf.startsWith('//') ? 'https:' + pdf : 'https://assets.ileague.id/' + pdf.replace(/^\//, '');
  pdf = encodeURI(decodeURI(pdf));
  const c = cache.get(pdf); let v = c && Date.now() - c.at < 3600000 ? c.v : null;
  if (!v) { v = parseStartList(await pdfText(await getB(pdf))); cache.set(pdf, { at: Date.now(), v }); }
  const swap = !(hit(v.home, hn) || hit(v.away, an)) && (hit(v.home, an) || hit(v.away, hn));   // urutan PDF = kandang dulu; balik kalau data lain terbalik
  return { lineups: swap ? [v.lineups[1], v.lineups[0]] : v.lineups, source: 'ileague', pdf };
}

module.exports = { ileagueLineup, parseStartList };
