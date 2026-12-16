// Resolve halaman perantara menjadi URL embed/video tanpa membuka tab baru.
// Endpoint hanya mengambil URL HTTP(S) publik dan membatasi redirect serta kedalaman penelusuran.
const dns = require('node:dns').promises;
const net = require('node:net');

function isPrivateAddress(ip) {
  if (net.isIP(ip) === 4) {
    const p = ip.split('.').map(Number);
    return p[0] === 10 || p[0] === 127 || p[0] === 0 ||
      (p[0] === 169 && p[1] === 254) || (p[0] === 172 && p[1] >= 16 && p[1] <= 31) ||
      (p[0] === 192 && p[1] === 168) || p[0] >= 224;
  }
  if (net.isIP(ip) === 6) {
    const v = ip.toLowerCase();
    return v === '::1' || v === '::' || v.startsWith('fc') || v.startsWith('fd') || v.startsWith('fe80:') || v.startsWith('::ffff:127.');
  }
  return true;
}
async function validatePublicUrl(value) {
  let u;
  try { u = new URL(value); } catch (_) { throw new Error('URL server tidak valid.'); }
  if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password) throw new Error('Hanya URL HTTP/HTTPS publik yang didukung.');
  const host = u.hostname.toLowerCase();
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) throw new Error('Alamat server tidak diizinkan.');
  const ips = await dns.lookup(host, { all: true }).catch(() => []);
  if (!ips.length || ips.some(x => isPrivateAddress(x.address))) throw new Error('Host server tidak dapat diverifikasi sebagai alamat publik.');
  return u;
}
async function fetchPublic(url) {
  let current = url;
  for (let i = 0; i < 6; i++) {
    const u = await validatePublicUrl(current);
    const response = await fetch(u, {
      redirect: 'manual',
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ExeStream/1.0)', 'Accept': 'text/html,application/xhtml+xml,video/*,*/*' },
      signal: AbortSignal.timeout(12000)
    });
    if ([301,302,303,307,308].includes(response.status)) {
      const location = response.headers.get('location');
      if (!location) throw new Error('Redirect server tidak memiliki tujuan.');
      current = new URL(location, u).toString();
      continue;
    }
    if (!response.ok) throw new Error('Server sumber merespons HTTP ' + response.status + '.');
    const type = response.headers.get('content-type') || '';
    if (/^(video\/|application\/(vnd\.apple\.mpegurl|x-mpegurl))/.test(type)) return { finalUrl: u.toString(), type, body: '' };
    return { finalUrl: u.toString(), type, body: (await response.text()).slice(0, 2_000_000) };
  }
  throw new Error('Terlalu banyak pengalihan server.');
}
function decodeHtml(s) { return String(s || '').replace(/&amp;/g,'&').replace(/&#x2F;/gi,'/').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>'); }
function attrs(tag) {
  const out = {};
  for (const m of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) out[m[1].toLowerCase()] = decodeHtml(m[2] || m[3] || m[4] || '');
  return out;
}
function absolute(raw, base) {
  try { const u = new URL(raw, base); return ['http:','https:'].includes(u.protocol) ? u.toString() : ''; } catch (_) { return ''; }
}
function extract(html, base) {
  const media = [];
  const tags = html.match(/<(?:iframe|video|source|embed)\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const a = attrs(tag);
    const raw = a.src || a['data-src'] || a['data-lazy-src'] || a.href;
    const u = absolute(raw, base);
    if (!u) continue;
    if (/doubleclick|googlesyndication|analytics|facebook\.com\/plugins/i.test(u)) continue;
    if (/^<(?:video|source|embed)\b/i.test(tag) || /\.(m3u8|mp4|webm|mpd)(?:$|[?#])/i.test(u)) media.push({ kind: 'media', url: u });
    else media.push({ kind: 'embed', url: u });
  }
  if (media.length) return { kind: 'media', items: media };

  const choices = [];
  for (const m of html.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/gi)) {
    const a = attrs(m[0].match(/^<a\b[^>]*>/i)?.[0] || '');
    const href = absolute(a.href, base);
    const label = decodeHtml(m[0].replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim());
    if (!href || /link\s*resmi|berbayar|kelebihan|kekurangan/i.test(label)) continue;
    if (/whatsapp|telegram|facebook|instagram|tiktok|youtube\.com\/channel|doubleclick|google\.com\/search/i.test(href)) continue;
    if (/server|stream|live|player|nonton|siaran|gratis|link terbaru/i.test(label+' '+href)) choices.push({ n: label.slice(0,90) || 'Server alternatif', u: href });
  }
  // Beberapa halaman lama hanya menampilkan tautan pengganti di kotak INFO TERBARU.
  if (/info\s*terbaru|website\s*lama\s*sudah\s*tidak\s*aktif/i.test(html)) {
    const replacement = choices.find(x => /linktasriadi\.com/i.test(x.u));
    if (replacement) return { kind: 'follow', url: replacement.u };
  }
  const unique = [...new Map(choices.map(x=>[x.u,x])).values()];
  return unique.length ? { kind: 'choices', items: unique.slice(0,20) } : null;
}
async function resolve(url, depth=0, seen=new Set()) {
  if (depth > 3 || seen.has(url)) throw new Error('Tidak ditemukan alamat player untuk server ini.');
  seen.add(url);
  const page = await fetchPublic(url);
  if (/^(video\/|application\/(vnd\.apple\.mpegurl|x-mpegurl))/.test(page.type) || /\.(m3u8|mp4|webm|mpd)(?:$|[?#])/i.test(page.finalUrl)) return { kind: 'media', url: page.finalUrl };
  // Halaman pertandingan Tasriadi yang masih menampilkan tombol "Link Gratis"
  // harus dibuka sebagai halaman di dalam proxy, bukan mengambil iframe iklan/player
  // yang mungkin ada di bagian lain halaman. Tautan lanjutannya akan ditulis ulang.
  if (/<a\b/i.test(page.body) && /(?:link|server)\s*(?:gratis|free)/i.test(page.body))
    return { kind: 'page', url: page.finalUrl };
  const found = extract(page.body, page.finalUrl);
  // Halaman perantara biasa tetap ditampilkan di area player melalui proxy internal.
  // Dengan begitu tautan di dalam halaman dapat diarahkan kembali ke area player,
  // bukan menavigasi tab utama ExeStream.
  if (!found) return { kind: 'page', url: page.finalUrl };
  if (found.kind === 'follow') return resolve(found.url, depth+1, seen);
  if (found.kind === 'media') return found.items[0];
  return { kind: 'choices', servers: found.items };
}
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control','no-store');
  if (req.method !== 'GET') return res.status(405).json({ ok:false, error:'Method not allowed' });
  try {
    const target = String(req.query.url || '');
    if (!target) return res.status(400).json({ ok:false, error:'URL server wajib diisi.' });
    const result = await resolve(target);
    return res.status(200).json({ ok:true, ...result });
  } catch (e) {
    return res.status(422).json({ ok:false, error:e && e.message || 'Gagal membaca sumber server.' });
  }
};
