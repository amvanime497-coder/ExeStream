/* Layar panduan sebelum beranda: pilih Android / iOS, tidak wajib diikuti. */
(function(){
  const $ = s => document.querySelector(s);
  const onb = $('#onb'); if(!onb) return;
  const KEY = 'exs_skipGuide';
  const lsGet = () => { try{ return localStorage.getItem(KEY)==='1'; }catch(e){ return false; } };
  const lsSet = v => { try{ v ? localStorage.setItem(KEY,'1') : localStorage.removeItem(KEY); }catch(e){} };
  const seen = () => { try{ return sessionStorage.getItem('exs_guideSeen')==='1'; }catch(e){ return false; } };
  const mark = () => { try{ sessionStorage.setItem('exs_guideSeen','1'); }catch(e){} };
  const secs = { pick:$('#onbPick'), android:$('#onbAndroid'), ios:$('#onbIos') };

  function show(name){
    Object.keys(secs).forEach(k => secs[k].hidden = (k!==name));
    onb.scrollTop = 0; $('.onb-box').scrollTop = 0;
  }
  function open(){
    show('pick'); onb.hidden = false; document.body.classList.add('onb-open');
  }
  function close(){
    onb.hidden = true; document.body.classList.remove('onb-open'); mark();
    if($('#onbNever').checked) lsSet(true);
    if(location.hash !== '#home') location.hash = '#home'; else scrollTo(0,0);
  }

  onb.addEventListener('click', e => {
    const t = e.target.closest('button'); if(!t) return;
    if(t.dataset.dev) show(t.dataset.dev);
    else if(t.dataset.back !== undefined) show('pick');
    else if(t.dataset.go !== undefined) close();
  });

  $('#copyDns').addEventListener('click', async e => {
    const btn = e.currentTarget, txt = $('#dnsAddr').textContent.trim();
    let ok = false;
    try{ await navigator.clipboard.writeText(txt); ok = true; }catch(err){
      const r = document.createRange(); r.selectNodeContents($('#dnsAddr'));
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      try{ ok = document.execCommand('copy'); }catch(_){}
    }
    btn.textContent = ok ? 'Tersalin ✓' : 'Tekan lama untuk salin';
    setTimeout(()=>btn.textContent='Salin', 2200);
  });

  /* tombol 🛡️ di header: buka ulang panduan kapan saja */
  const gb = $('#guideBtn');
  if(gb) gb.addEventListener('click', () => { $('#onbNever').checked = lsGet(); open(); });

  addEventListener('keydown', e => { if(e.key==='Escape' && !onb.hidden) close(); });

  $('#onbNever').checked = lsGet();
  if(lsGet() || seen()){ onb.hidden = true; } else { open(); }
})();
