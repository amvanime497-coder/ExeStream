// Proxy terbatas untuk halaman Tasriadi agar navigasi pilihan server tetap di iframe ExeStream.
// Hanya host Blogspot Tasriadi yang boleh diambil; bukan proxy URL umum.
const HOST = 'heylinktasriadibola2.blogspot.com';
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).send('Method not allowed');
  let target;
  try { target = new URL(String(req.query.url || '')); } catch (_) { return res.status(400).send('URL tidak valid'); }
  if (target.protocol !== 'https:' || target.hostname !== HOST || target.username || target.password)
    return res.status(403).send('Host tidak diizinkan');
  try {
    const upstream = await fetch(target.href, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ExeStream/1.0)', 'Accept': 'text/html,application/xhtml+xml' }, signal: AbortSignal.timeout(15000) });
    if (!upstream.ok) return res.status(upstream.status).send('Tasriadi merespons HTTP ' + upstream.status);
    const type = upstream.headers.get('content-type') || '';
    if (!type.includes('text/html')) return res.status(415).send('Sumber bukan halaman HTML');
    let html = (await upstream.text()).slice(0, 2_000_000);
    const base = target.origin;
    // Aset tetap dimuat dari domain sumber; tautan internal diproksikan kembali agar tidak keluar dari iframe.
    if (/<head\b[^>]*>/i.test(html)) {
      html = html.replace(/<head\b([^>]*)>/i, `<head$1><base href="${base}/"><script>
(function(){
  try { window.open=function(u){ if(u) location.href=new URL(u,document.baseURI).href; return window; }; } catch(e){}
  document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;if(!a)return;var u;try{u=new URL(a.href,document.baseURI)}catch(_){return;}if(u.hostname==='${HOST}'&&u.protocol==='https:'){a.href=new URL('/api/tasriadi?url='+encodeURIComponent(u.href),document.referrer||location.href).href;}a.target='_self';},true);
  document.addEventListener('submit',function(e){if(e.target&&e.target.target==='_top')e.target.target='_self';},true);
})();
</script>`);
    } else {
      html = `<head><base href="${base}/"></head>` + html;
    }
    // Normalize explicit top/new-window targets. The click handler also catches dynamically added anchors.
    html = html.replace(/\btarget\s*=\s*(["'])_top\1/gi, 'target="_self"').replace(/\btarget\s*=\s*(["'])_blank\1/gi, 'target="_self"');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.status(200).send(html);
  } catch (e) {
    return res.status(502).send('Halaman Tasriadi gagal dimuat: ' + (e && e.message || 'kesalahan jaringan'));
  }
};
