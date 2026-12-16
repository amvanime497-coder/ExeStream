// Proxy halaman perantara server agar navigasi tetap berada di area player ExeStream.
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
    return v === '::1' || v === '::' || v.startsWith('fc') || v.startsWith('fd') ||
      v.startsWith('fe80:') || v.startsWith('::ffff:127.');
  }
  return true;
}
async function publicUrl(value) {
  let u;
  try { u = new URL(value); } catch (_) { throw new Error('URL halaman tidak valid.'); }
  if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password)
    throw new Error('Hanya URL HTTP/HTTPS publik yang didukung.');
  const host = u.hostname.toLowerCase();
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local'))
    throw new Error('Alamat server tidak diizinkan.');
  const ips = await dns.lookup(host, { all: true }).catch(() => []);
  if (!ips.length || ips.some(x => isPrivateAddress(x.address)))
    throw new Error('Host server tidak dapat diverifikasi sebagai alamat publik.');
  return u;
}
function proxyUrl(raw, base) {
  try {
    const u = new URL(raw, base);
    if (!['http:', 'https:'].includes(u.protocol)) return raw;
    return '/api/frame?url=' + encodeURIComponent(u.toString());
  } catch (_) { return raw; }
}
function rewriteHtml(html, base) {
  let out = String(html || '');
  // Hapus base lama agar base baru konsisten dengan URL sumber.
  out = out.replace(/<base\b[^>]*>/gi, '');
  // Semua tautan halaman dan submit form kembali melalui proxy yang sama.
  out = out.replace(/<a\b([^>]*?)\bhref\s*=\s*(["'])(.*?)\2([^>]*)>/gi, (all, before, quote, href, after) => {
    if (/^(?:#|javascript:|mailto:|tel:|data:)/i.test(href.trim())) return all.replace(/\btarget\s*=\s*(["']).*?\1/i, 'target="_self"');
    const next = proxyUrl(href, base);
    let tag = `<a${before}href=${quote}${next}${quote}${after}>`;
    tag = tag.replace(/\btarget\s*=\s*(["']).*?\1/i, 'target="_self"');
    if (!/\btarget\s*=/i.test(tag)) tag = tag.replace(/^<a\b/i, '<a target="_self"');
    return tag;
  });
  out = out.replace(/<form\b([^>]*?)\baction\s*=\s*(["'])(.*?)\2([^>]*)>/gi, (all, before, quote, action, after) => {
    const next = proxyUrl(action, base);
    let tag = `<form${before}action=${quote}${next}${quote}${after}>`;
    return tag.replace(/\btarget\s*=\s*(["']).*?\1/i, 'target="_self"');
  });
  const baseTag = `<base href="${String(base).replace(/&/g,'&amp;').replace(/"/g,'&quot;')}">`;
  if (/<head\b[^>]*>/i.test(out)) out = out.replace(/<head\b[^>]*>/i, m => m + baseTag);
  else out = baseTag + out;
  return out;
}
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).send('Method not allowed');
  try {
    const target = String(req.query.url || '');
    if (!target) return res.status(400).send('URL halaman wajib diisi.');
    let current = target, response, u;
    for (let i = 0; i < 6; i++) {
      u = await publicUrl(current);
      response = await fetch(u, {
        redirect: 'manual',
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ExeStream/1.0)', 'Accept': 'text/html,application/xhtml+xml,*/*' },
        signal: AbortSignal.timeout(12000)
      });
      if ([301,302,303,307,308].includes(response.status)) {
        const location = response.headers.get('location');
        if (!location) throw new Error('Redirect tidak memiliki tujuan.');
        current = new URL(location, u).toString();
        continue;
      }
      break;
    }
    if (!response) throw new Error('Terlalu banyak pengalihan halaman.');
    if (!response.ok) throw new Error('Halaman sumber merespons HTTP ' + response.status + '.');
    const type = response.headers.get('content-type') || '';
    if (!/text\/html|application\/xhtml\+xml/i.test(type))
      return res.status(415).send('Sumber ini bukan halaman HTML.');
    const html = (await response.text()).slice(0, 2_000_000);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.status(200).send(rewriteHtml(html, u.toString()));
  } catch (e) {
    return res.status(422).send(e && e.message || 'Gagal membuka halaman server.');
  }
};
