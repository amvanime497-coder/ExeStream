// Proxy navigasi Tasriadi: menjaga navigasi halaman pengganti di iframe ExeStream.
// Hanya domain Tasriadi yang dikenal yang boleh diproksikan.
const ALLOWED = new Set([
  'heylinktasriadibola2.blogspot.com',
  'linktasriadi.com',
  'www.linktasriadi.com'
]);
function allowedHost(host) { return ALLOWED.has(String(host || '').toLowerCase()); }
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).send('Method not allowed');
  let target;
  try { target = new URL(String(req.query.url || '')); }
  catch (_) { return res.status(400).send('URL tidak valid'); }
  if (target.protocol !== 'https:' || !allowedHost(target.hostname) || target.username || target.password)
    return res.status(403).send('Host tidak diizinkan');
  try {
    const upstream = await fetch(target.href, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36', 'Accept': 'text/html,application/xhtml+xml,*/*' },
      redirect: 'follow', signal: AbortSignal.timeout(20000)
    });
    if (!upstream.ok) return res.status(upstream.status).send('Tasriadi merespons HTTP ' + upstream.status);
    const type = upstream.headers.get('content-type') || '';
    if (!type.toLowerCase().includes('text/html')) {
      // File media/aset tidak dipalsukan sebagai HTML; tampilkan alasan yang jelas.
      return res.status(415).send('Tujuan ini bukan halaman HTML. Buka tautan server melalui halaman Tasriadi.');
    }
    let html = (await upstream.text()).slice(0, 2_000_000);
    const proxyPrefix = '/api/tasriadi?url=';
    const inject = `<base href="${target.origin}/"><script>
(function(){
  var allowed = ${JSON.stringify(Array.from(ALLOWED))};
  function isAllowed(host){return allowed.indexOf(String(host||'').toLowerCase())!==-1;}
  function proxify(u){return ${JSON.stringify(proxyPrefix)} + encodeURIComponent(u.href);}
  document.addEventListener('click', function(e){
    var a=e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if(!a) return;
    var u; try { u=new URL(a.getAttribute('href'), document.baseURI); } catch(_){ return; }
    if(u.protocol==='https:' && isAllowed(u.hostname)) {
      e.preventDefault(); e.stopImmediatePropagation(); location.href=proxify(u);
    } else if(a.target==='_top' || a.target==='_blank') { a.target='_self'; }
  }, true);
  document.addEventListener('submit', function(e){
    var f=e.target; if(!f || !f.action) return;
    try { var u=new URL(f.action,document.baseURI); if(u.protocol==='https:' && isAllowed(u.hostname)){e.preventDefault(); location.href=proxify(u);} else if(f.target==='_top'||f.target==='_blank') f.target='_self'; } catch(_){}
  }, true);
  try { window.open=function(u){ if(u){var x=new URL(u,document.baseURI); if(x.protocol==='https:'&&isAllowed(x.hostname)) location.href=proxify(x); else location.href=x.href;} return window; }; } catch(_){}
})();
</script>`;
    if (/<head\b[^>]*>/i.test(html)) html = html.replace(/<head\b([^>]*)>/i, '<head$1>' + inject);
    else html = '<!doctype html><html><head>' + inject + '</head><body>' + html + '</body></html>';
    html = html.replace(/\btarget\s*=\s*(["'])_top\1/gi, 'target="_self"').replace(/\btarget\s*=\s*(["'])_blank\1/gi, 'target="_self"');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.status(200).send(html);
  } catch (e) {
    return res.status(502).send('Halaman Tasriadi gagal dimuat: ' + (e && e.message || 'kesalahan jaringan'));
  }
};
