/* Halaman detail laga: skor langsung + menit + susunan pemain + tombol Tonton.
   Data dari /api/match (server sendiri): SofaScore → API-Football (kalau ada kunci) → cadangan terakhir.
   Live: jam berjalan tiap detik (mm:ss), skor & kejadian diperbarui tiap 10 detik, gol memberi kilatan pada skor. */
let matchSrv = null, matchX = null;
let matchTimer = null, matchTick = null, matchToken = 0, matchGo = null, matchLast = null, matchSkew = 0;

/* slug liga untuk sumber cadangan: dari laga itu sendiri, atau dicari lewat nama liga di FEEDS */
function leagueOf(x){ if(x.p) return x.p; try{ const f = FEEDS.find(v=>v[0]===x.s && v[1]===x.l); return f ? f[3] : ''; }catch(e){ return ''; } }

function stopMatchPoll(){ clearInterval(matchSrv); matchSrv = null; clearTimeout(matchTimer); clearInterval(matchTick); matchTimer = matchTick = null; matchLast = null; matchToken++; }

/* Jam pertandingan berjalan di browser (mm:ss), disinkronkan dengan waktu server */
function liveClock(d){
  const c = d.clock || {};
  if(d.state!=='in' || !c.start || (c.code!==6 && c.code!==7)) return d.minute || d.detail || 'Berlangsung';
  const sec = Math.max(0, (Date.now()+matchSkew)/1000 - c.start) + (c.code===7 ? 2700 : 0);
  const m = Math.floor(sec/60), s = Math.floor(sec%60);
  if(c.code===6 && m>=45) return "45+'";
  if(c.code===7 && m>=90) return "90+'";
  return m+':'+String(s).padStart(2,'0');
}
function tickClock(){ const el = $('#mhead .mmin.on'); if(el && matchLast) el.textContent = liveClock(matchLast); }

function pageMatch(x){
  if(!x){
    return `<a class="mback" href="#bola">← Kembali</a>
      <div class="empty">Memuat data pertandingan… Kalau tidak muncul, laga ini mungkin sudah selesai.</div>`;
  }
  const p = x.t.split(' vs ');
  const gratisUrl = typeof linkOf === 'function' ? linkOf(x) : '';
  return `<div id="mwrap">
    <a class="mback" href="#${esc(x.s)}">← Kembali</a>
    <div id="mhead">${mHead(x,null)}</div>
    <div id="mplayer" hidden></div>
    <div id="mbody"><div class="empty">Memuat detail pertandingan…</div></div>
    ${gratisUrl ? `<button class="mwatch" id="mgratis" type="button" data-url="${esc(gratisUrl)}">Link Gratis (Tasriadi Bola)</button>` : ''}
    <div id="msrv"></div>
    <button class="mwatch" id="mwatch" type="button">Tonton ${esc(p[0]||'')}${p[1]?' vs '+esc(p[1]):''}</button>
  </div>`;
}

/* ---------- Kepala: logo, skor, menit (gaya kartu skor Google) ---------- */
function mHead(x,d){
  const p = x.t.split(' vs ');
  const side = (i,n) => {
    const cp = d && d.teams[i], logo = (cp && cp.logo) || (i===0?x.g1:x.g2) || logoFor(n);
    const name = (cp && cp.name) || n;
    return `<div class="mteam">${logo ? `<img src="${esc(logo)}" alt="${esc(initials(name))}" referrerpolicy="no-referrer" onerror="this.outerHTML='<span class=&quot;ini&quot;>${esc(initials(name))}</span>'">` : `<span class="ini">${esc(initials(name))}</span>`}<b>${esc(name)}</b></div>`;
  };
  const live = d ? d.state==='in' : isLive(x);
  const has = d && d.teams[0].score!=='' && d.teams[1].score!=='';
  const sc = has ? `${esc(d.teams[0].score)} <i>–</i> ${esc(d.teams[1].score)}` : 'vs';
  let st = '';
  if(d){ st = d.state==='post' ? 'Selesai' : d.state==='pre' ? fmtDay(x.at)+' · '+fmtTime(x.at) : liveClock(d); }
  else st = isLive(x) ? 'LIVE' : x.tba ? fmtDay(x.at) : fmtDay(x.at)+' · '+fmtTime(x.at);
  return `<div class="mscore">
    <div class="muted small mleague">${esc([x.l,x.r].filter(Boolean).join(' · '))}</div>
    <div class="mrow">${side(0,p[0]||'')}
      <div class="mmid"><div class="mnum">${sc}</div><div class="mmin${live?' on':''}">${esc(st)}</div></div>
      ${side(1,p[1]||'')}</div>
    ${live?'<div class="mstat"><span class="badge">LIVE</span></div>':''}
  </div>`;
}

function failBox(msg){
  return `<div class="empty">${esc(msg)}<br><button class="btn2" id="mretry" style="margin-top:10px">Coba lagi</button></div>`;
}

/* ---------- Ambil data dari /api/match ---------- */
/* Daftar server dari blog, tampil langsung di halaman (diperbarui sampai data blog selesai dimuat) */
/* Keterangan diagnosa: apa yang terbaca dari data blog */
function srvDebug(){
  const b = (typeof SHEET_MATCHES!=='undefined' && SHEET_MATCHES) || [];
  const rows = b.filter(r=>/persija|madura|vs/i.test(r.t)).slice(0,6);
  return `<p class="muted small">Data blog terbaca: ${b.length} laga, ${b.filter(r=>r.v&&r.v.length).length} punya server.${b.length?'':' Alasan: '+esc(typeof sheetWhy!=='undefined'&&sheetWhy||'masih memuat…')}</p>`
    + (rows.length?`<ul class="muted small">${rows.map(r=>`<li>${esc(r.t)} — ${r.v?r.v.length:0} server</li>`).join('')}</ul>`:'');
}
function renderSrv(){
  const el = $('#msrv'), pl = $('#mplayer'), x = matchX; if(!el || !x) return;
  const list = serversOf(x);
  const count = (typeof SHEET_MATCHES!=='undefined' && SHEET_MATCHES) ? SHEET_MATCHES.length : 0;
  const key = JSON.stringify(list.map(v=>v.u))+':'+count;
  if(el.dataset.k===key) return; el.dataset.k = key;
  // Layar tetap tersedia; daftar server ditampilkan tepat di bawah layar.
  if(pl){
    pl.hidden = false;
    if(!pl.dataset.on){
      pl.dataset.on = '1';
      pl.innerHTML = '<div class="mph">Pilih server di bawah untuk memuat tayangan di layar ini.</div>';
    }
  }
  el.innerHTML = list.length
    ? `<h2>Pilih server</h2><div class="srv-list">${list.map((v,i)=>`<button class="srv-i msrv-i${pl&&pl.dataset.cur==i?' on':''}" data-i="${i}" type="button"><span class="srv-n">${i+1}</span>${esc(v.n)}</button>`).join('')}</div>`
    : `<h2>Pilih server</h2><p class="muted small">Server untuk pertandingan ini belum berhasil dimuat dari blog. ${esc(typeof sheetWhy!=='undefined'&&sheetWhy ? 'Status: '+sheetWhy : 'Menunggu data server dari blog…')}</p>${srvDebug()}`;
}
/* Klik server selalu memuat URL server di iframe halaman ini; tidak membuka tab/blog baru.
   Catatan: jika URL sumber adalah halaman pemberitahuan atau menolak iframe, aplikasi tidak
   dapat mengubahnya menjadi video atau melewati pembatasan dari penyedia sumber. */
async function loadServerTarget(url, label, depth=0){
  const pl = $('#mplayer');
  if(!pl || !url) return;
  pl.hidden = false;
  pl.dataset.cur = 'loading';
  pl.innerHTML = `<div class="mph">Memuat ${esc(label||'server')}…</div>`;
  try{
    const r = await fetch('/api/resolve?url='+encodeURIComponent(url), {headers:{'Accept':'application/json'}});
    const data = await r.json().catch(()=>null);
    if(!r.ok || !data || !data.ok) throw new Error(data && data.error || 'Sumber server tidak dapat dibaca.');
    if(data.kind==='choices' && Array.isArray(data.servers) && data.servers.length){
      pl.dataset.cur = 'choices';
      pl.innerHTML = `<div class="mph"><div><b>${esc(label||'Pilih server')}</b><p class="muted small">Pilih salah satu server yang tersedia untuk pertandingan ini.</p><div class="srv-list">${data.servers.map((v,i)=>`<button type="button" class="srv-i resolve-choice" data-url="${esc(v.u)}" data-label="${esc(v.n||('Server '+(i+1)))}"><span class="srv-n">${i+1}</span>${esc(v.n||('Server '+(i+1)))}</button>`).join('')}</div></div></div>`;
      return;
    }
    if(data.kind==='media'){
      const mediaUrl = esc(data.url);
      pl.dataset.cur = 'media';
      pl.innerHTML = `<video controls autoplay playsinline preload="metadata" style="display:block;width:100%;aspect-ratio:16/9;background:#000" src="${mediaUrl}"></video><div class="mpbar"><span>${esc(label||'Server')}</span><span>Siaran diputar di ExeStream.</span></div>`;
      const video=pl.querySelector('video'); video && video.play().catch(()=>{});
      return;
    }
    if(data.kind==='embed' && data.url){
      pl.dataset.cur = 'embed';
      pl.innerHTML = `<iframe title="${esc(label||'Live streaming')}" src="${esc(data.url)}" sandbox="allow-scripts allow-same-origin allow-forms allow-presentation" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen loading="eager" referrerpolicy="no-referrer"></iframe><div class="mpbar"><span>${esc(label||'Server')}</span><span>Siaran diputar di ExeStream.</span></div>`;
      return;
    }
    throw new Error('Halaman sumber tidak menyediakan alamat pemutar video.');
  }catch(err){
    pl.dataset.cur = 'error';
    pl.innerHTML = `<div class="mph"><div><b>Player tidak tersedia</b><p class="muted small">${esc(err && err.message || 'Server gagal dimuat.')}</p><p class="muted small">Sumber yang dipilih tidak memberikan URL video atau embed yang bisa diputar. Halaman informasi tidak akan ditampilkan sebagai pengganti player.</p></div></div>`;
  }
}
/* Muat halaman sumber Tasriadi secara utuh di iframe, tanpa mengubah URL halaman induk.
   Tidak memakai proxy: browser tetap menerapkan X-Frame-Options dan CSP milik sumber. */
function openTasriadiFrame(url){
  const pl = $('#mplayer');
  if(!pl || !url) return;
  let parsed;
  try { parsed = new URL(url, location.href); }
  catch (_) { pl.hidden = false; pl.innerHTML = '<div class="mph">URL Link Gratis tidak valid.</div>'; return; }
  if(!['http:','https:'].includes(parsed.protocol)){
    pl.hidden = false; pl.innerHTML = '<div class="mph">Hanya URL HTTP/HTTPS yang diizinkan.</div>'; return;
  }
  const x = matchX;
  if(x && !pl.dataset.logged){
    pl.dataset.logged = '1';
    openLink(x, parsed.href);
  }
  pl.hidden = false;
  pl.classList.add('tasriadi-frame');
  pl.dataset.cur = 'tasriadi';
  pl.innerHTML = `<div class="mpbar"><span>Halaman asli Tasriadi Bola</span><button type="button" class="btn2" id="mclose-tasriadi">Tutup</button></div>
    <iframe title="Halaman Tasriadi Bola" src="${esc(parsed.href)}"
      sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation allow-downloads"
      allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
      allowfullscreen loading="eager" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  pl.scrollIntoView({behavior:'smooth',block:'start'});
}
function playServer(i){
  const x = matchX, v = x && serversOf(x)[i], pl = $('#mplayer');
  if(!v || !pl) return;
  if(!pl.dataset.logged){ pl.dataset.logged = '1'; openLink(x,''); }
  document.querySelectorAll('.msrv-i').forEach(b=>b.classList.toggle('on',+b.dataset.i===i));
  loadServerTarget(v.u,v.n||('Server '+(i+1)));
  pl.scrollIntoView({behavior:'smooth',block:'start'});
}

function startMatchPoll(x){
  stopMatchPoll();
  matchX = x; renderSrv(); matchSrv = setInterval(renderSrv,2000);
  const tok = matchToken;
  /* Laga masih lama: belum ada skor/susunan pemain di sumber mana pun, jadi tidak perlu memanggil API */
  if(x.at - Date.now() > 2*864e5){
    setTimeout(()=>{ if(tok===matchToken && $('#mbody')) $('#mbody').innerHTML = `<div class="empty">Pertandingan belum dimulai (${esc(fmtDay(x.at))}). Susunan pemain biasanya muncul sekitar 1 jam sebelum kickoff, lalu skor live dan statistik muncul saat laga berjalan.</div>`; },50);
    return;
  }
  const show = html => { if(tok===matchToken && $('#mbody') && !$('#mbody').dataset.ok) $('#mbody').innerHTML = html; };
  let id = x.sid || '';
  const go = async () => {
    clearTimeout(matchTimer);
    const p = x.t.split(' vs ');
    const url = `/api/match?s=${encodeURIComponent(x.s)}&home=${encodeURIComponent(p[0]||'')}&away=${encodeURIComponent(p[1]||'')}&at=${x.at}&p=${encodeURIComponent(leagueOf(x))}${id?'&id='+encodeURIComponent(id):''}`;
    let d = null, err = '';
    const c = new AbortController(), to = setTimeout(()=>c.abort(),15000);
    try{
      const r = await fetch(url,{signal:c.signal});
      const j = await r.json().catch(()=>null);
      if(r.ok && j && j.teams) d = j; else err = (j && j.error) || ('HTTP '+r.status);
    }catch(e){ err = e && e.name==='AbortError' ? 'timeout (server lambat)' : 'tidak bisa terhubung ke server'; }
    clearTimeout(to);
    if(tok!==matchToken || !$('#mwrap')) return;
    if(!d){
      show(failBox('Data belum bisa dimuat: '+err+'. Akan dicoba lagi otomatis.'));
      matchTimer = setTimeout(go, 15000); return;
    }
    id = x.sid = d.id;
    if(d.now) matchSkew = d.now - Date.now();
    const prev = matchLast; matchLast = d;
    $('#mhead').innerHTML = mHead(x,d);
    if(prev && (prev.teams[0].score!==d.teams[0].score || prev.teams[1].score!==d.teams[1].score)){ const n=$('#mhead .mnum'); if(n){ n.classList.add('flash'); } }
    if(d.state==='in'){ clearInterval(matchTick); matchTick = setInterval(tickClock,1000); } else clearInterval(matchTick);
    $('#mbody').dataset.ok = '1';
    $('#mbody').innerHTML = mBody(d);
    const noLU = !(d.lineups && (d.lineups[0]||d.lineups[1]));
    if(d.state!=='post' || noLU) matchTimer = setTimeout(go, d.state==='in' ? 10000 : d.state==='post' ? 120000 : 60000);
  };
  matchGo = go;
  matchTimer = setTimeout(go,50);       // tunda: app.js belum selesai dimuat saat halaman dibuka langsung
}

/* ---------- Isi: kejadian + susunan pemain ---------- */
const STAT_ID = {'ball possession':'Penguasaan bola','possession':'Penguasaan bola','total shots':'Total tembakan','shots':'Total tembakan','shots on target':'Tembakan tepat sasaran','on goal':'Tembakan tepat sasaran','shots on goal':'Tembakan tepat sasaran','corner kicks':'Tendangan sudut','won corners':'Tendangan sudut','fouls':'Pelanggaran','yellow cards':'Kartu kuning','red cards':'Kartu merah','offsides':'Offside','passes':'Operan','total passes':'Operan','saves':'Penyelamatan','goalkeeper saves':'Penyelamatan','expected goals':'xG','expected_goals':'xG'};
function statBox(d){
  if(!d.stats || !d.stats.length) return d.state==='pre' ? '' : '<h2>Statistik pertandingan</h2><p class="muted small">Statistik belum tersedia dari sumber data.</p>';
  const seen = new Set();
  return '<h2>Statistik pertandingan</h2>' + d.stats.map(s=>{
    const n = STAT_ID[String(s.n).toLowerCase()] || s.n; if(seen.has(n)) return ''; seen.add(n);
    const h = parseFloat(s.h)||0, a = parseFloat(s.a)||0, w = h+a ? Math.round(h/(h+a)*100) : 50;
    return `<div style="margin:10px 0"><div style="display:flex;justify-content:space-between"><b>${esc(s.h)}</b><span class="muted small">${esc(n)}</span><b>${esc(s.a)}</b></div>
      <div style="height:5px;border-radius:3px;background:#777"><div style="height:5px;border-radius:3px;width:${w}%;background:#e50914"></div></div></div>`;
  }).join('');
}
const lastName = n => { const t=(n||'').trim().split(/\s+/); return t.length>1 && t[t.length-1].length>2 ? t[t.length-1] : (n||''); };

function pitch(L){
  const st = L.players.filter(o=>o.starter), rows = (L.formation||'').split('-').map(Number).filter(Boolean);
  if(st.length!==11 || rows.reduce((a,b)=>a+b,0)!==10) return '';
  const lines = [[st[0]]]; let k = 1;
  rows.forEach(n=>{ lines.push(st.slice(k,k+n)); k+=n; });
  return `<div class="pitch">${lines.reverse().map(r=>`<div class="pl">${r.map(o=>
    `<div class="pp"><span class="dot">${esc(o.no)}</span><span class="pn">${esc(lastName(o.name))}</span></div>`).join('')}</div>`).join('')}</div>`;
}

function mBody(d){
  const ico = e => e.kind==='goal' ? '<span class="ic goal">GOL</span>' : e.kind==='sub' ? '<span class="ic sub">⇄</span>' : `<span class="ic ${e.kind}"></span>`;
  const ev = d.events.length ? `<h2>Kejadian</h2><div class="mev">${d.events.slice().reverse().map(e=>
    `<div class="ev ${e.side?'r':'l'}"><span class="min">${esc(e.min)}</span>${ico(e)}<span>${esc(e.txt)}</span></div>`).join('')}</div>` : '';
  const col = i => {
    const L = d.lineups[i], name = d.teams[i].name;
    if(!L) return `<div class="mlu"><h3>${esc(name)}</h3><p class="muted small">${d.state==='pre'?'Susunan pemain belum diumumkan (biasanya muncul sekitar 1 jam sebelum kickoff).':'Susunan pemain laga ini belum tersedia dari sumber data. Akan dicoba lagi otomatis.'}</p></div>`;
    const st = L.players.filter(o=>o.starter), sub = L.players.filter(o=>!o.starter);
    const li = o => `<li><span class="no">${esc(o.no)}</span><span class="nm">${esc(o.name)}${o.cap?' (C)':''}</span><span class="ps">${esc(o.pos)}</span></li>`;
    return `<div class="mlu"><h3>${esc(name)}</h3>${L.formation?`<p class="muted small">Formasi ${esc(L.formation)}</p>`:''}
      ${pitch(L)}
      <ol>${st.map(li).join('')}</ol>
      ${sub.length?`<details><summary>Cadangan (${sub.length})</summary><ol>${sub.map(li).join('')}</ol></details>`:''}</div>`;
  };
  const note = d.confirmed===false && (d.lineups[0]||d.lineups[1]) ? '<p class="muted small">Susunan pemain masih prediksi, belum resmi.</p>' : '';
  const src = d.source==='ileague' ? '<p class="muted small">Sumber data: situs resmi I.League.</p>' : '';
  return `${ev}${statBox(d)}<h2>Susunan pemain</h2>${note}<div class="mlus">${col(0)}${col(1)}</div>${src}`;
}

document.addEventListener('click',e=>{ if(e.target.id==='mretry' && matchGo){ e.target.disabled=true; e.target.textContent='Memuat…'; matchGo(); setTimeout(()=>{ if(e.target.isConnected){ e.target.disabled=false; e.target.textContent='Coba lagi'; } },4000); } });
document.addEventListener('click',e=>{
  const gratis = e.target.closest('#mgratis');
  if(gratis){
    e.preventDefault();
    e.stopPropagation();
    openTasriadiFrame(gratis.dataset.url || '');
    return;
  }
  if(e.target.closest('#mclose-tasriadi')){
    e.preventDefault();
    const pl = $('#mplayer');
    if(pl){ pl.classList.remove('tasriadi-frame'); pl.dataset.cur=''; pl.innerHTML=''; pl.hidden=true; }
    return;
  }
  const b = e.target.closest('.msrv-i');
  if(b && matchX){ e.preventDefault(); playServer(+b.dataset.i); return; }
  const choice = e.target.closest('.resolve-choice');
  if(choice){ e.preventDefault(); loadServerTarget(choice.dataset.url,choice.dataset.label||'Server'); }
});

// Tombol Tonton pada halaman detail mengarahkan ke daftar server di halaman yang sama.
document.addEventListener('click',e=>{ if(e.target.closest('#mwatch')){ e.preventDefault(); const el=$('#msrv'); if(el) el.scrollIntoView({behavior:'smooth',block:'center'}); } });
