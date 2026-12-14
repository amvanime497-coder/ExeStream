/* Halaman detail laga yang sedang LIVE: skor langsung + susunan pemain + tombol Tonton.
   Data dari ESPN (endpoint "summary" per laga), diperbarui tiap 30 detik selama halaman terbuka. */
let matchTimer = null, matchToken = 0, matchGo = null;
const MATCH_POLL_MS = 30000;

function stopMatchPoll(){ clearInterval(matchTimer); matchTimer = null; matchToken++; }

function pageMatch(x){
  if(!x){
    return `<a class="mback" href="#bola">← Kembali</a>
      <div class="empty">Memuat data pertandingan… Kalau tidak muncul, laga ini mungkin sudah selesai.</div>`;
  }
  const p = x.t.split(' vs ');
  const hasData = true;   // kalau belum terhubung ke ESPN, dicocokkan lewat nama tim
  return `<div id="mwrap">
    <a class="mback" href="#${esc(x.s)}">← Kembali</a>
    <div id="mhead">${mHead(x,null)}</div>
    <div id="mbody">${hasData ? '<div class="empty">Memuat detail pertandingan…</div>'
      : '<div class="empty">Data skor &amp; susunan pemain untuk laga ini belum tersedia. Kamu tetap bisa menontonnya lewat tombol di bawah.</div>'}</div>
    <button class="watch mwatch" data-id="${x.id}">Tonton ${esc(p[0]||'')}${p[1]?' vs '+esc(p[1]):''}</button>
  </div>`;
}

/* ---------- Kepala: logo, skor, status ---------- */
function mHead(x,d){
  const p = x.t.split(' vs ');
  const side = (i,n) => {
    const cp = d && d.teams[i], logo = (cp && cp.logo) || (i===0?x.g1:x.g2) || logoFor(n);
    const name = (cp && cp.name) || n;
    return `<div class="mteam">${logo ? `<img src="${esc(logo)}" alt="${esc(initials(name))}" referrerpolicy="no-referrer">` : `<span class="ini">${esc(initials(name))}</span>`}<b>${esc(name)}</b></div>`;
  };
  const live = d ? d.state==='in' : isLive(x);
  const sc = d && d.teams[0] && d.teams[0].score!=='' && d.teams[1].score!=='' ? `${esc(d.teams[0].score)} <i>-</i> ${esc(d.teams[1].score)}` : 'vs';
  const st = d ? (d.state==='post' ? 'Selesai' : d.state==='pre' ? 'Belum mulai · '+fmtDay(x.at)+' · '+fmtTime(x.at) : (d.clock || d.detail || 'Berlangsung')) : (isLive(x) ? 'LIVE' : x.tba ? fmtDay(x.at) : fmtDay(x.at)+' · '+fmtTime(x.at));
  return `<div class="mscore">
    <div class="muted small mleague">${esc([x.l,x.r].filter(Boolean).join(' · '))}</div>
    <div class="mrow">${side(0,p[0]||'')}<div class="mnum">${sc}</div>${side(1,p[1]||'')}</div>
    <div class="mstat">${live?'<span class="badge">LIVE</span>':''}<span>${esc(st)}</span></div>
  </div>`;
}


/* Cocokkan laga (tanpa id ESPN) dengan scoreboard ESPN lewat nama tim */
const normName = s => (s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
async function resolveEvent(x){
  const f = FEEDS.find(v=>v[0]===x.s && v[1]===x.l); if(!f) return false;
  const [t1,t2] = x.t.split(' vs ').map(normName); if(!t1 || !t2) return false;
  const r = await getJson(f[3], `https://site.api.espn.com/apis/site/v2/sports/${f[3]}/scoreboard?dates=${ymd(x.at-864e5)}-${ymd(x.at+864e5)}`);
  if(!r.j) return false;
  const hit = (c,t) => { const tm=c.team||{}, a=normName(tm.displayName), b=normName(tm.shortDisplayName||tm.name||''); return !!t && (a.includes(t)||t.includes(a)||(b.length>2&&(b.includes(t)||t.includes(b)))); };
  const ev = (r.j.events||[]).find(e=>{ const cs=((e.competitions||[])[0]||{}).competitors||[];
    const i=cs.findIndex(c=>hit(c,t1)); const j=cs.findIndex(c=>hit(c,t2)); return i>=0 && j>=0 && i!==j; });
  if(!ev) return false;
  x.eid = String(ev.id); x.p = f[3]; return true;
}
function failBox(x,why){
  const preview = /claude|anthropic/i.test(location.hostname);
  const msg = preview
    ? 'Halaman ini sedang dibuka di tampilan preview yang memblokir sambungan ke ESPN, jadi skor langsung tidak bisa dimuat di sini. Buka aplikasi dari hosting-mu sendiri.'
    : why || 'Data pertandingan belum bisa dimuat. Akan dicoba lagi otomatis.';
  return `<div class="empty">${esc(msg)}<br><button class="btn2" id="mretry" style="margin-top:10px">Coba lagi</button></div>`;
}

/* ---------- Ambil & baca data ESPN ---------- */
function startMatchPoll(x){
  stopMatchPoll();
  const tok = matchToken;
  const show = html => { if(tok===matchToken && $('#mbody') && !$('#mbody').dataset.ok) $('#mbody').innerHTML = html; };
  const go = async () => {
    if(!x.eid || !x.p){
      const ok = await resolveEvent(x);
      if(tok!==matchToken || !$('#mwrap')) return;
      if(!ok){ const f = FEEDS.find(v=>v[0]===x.s && v[1]===x.l); show(failBox(x, FEED_ERR[f&&f[3]] ? 'Data belum bisa dimuat: '+FEED_ERR[f[3]]+'. Akan dicoba lagi otomatis.' : 'Laga ini belum ditemukan di data ESPN. Kamu tetap bisa menontonnya lewat tombol di bawah.')); return; }
    }
    const r = await getJson(x.p, `https://site.api.espn.com/apis/site/v2/sports/${x.p}/summary?event=${encodeURIComponent(x.eid)}`);
    if(tok!==matchToken || !$('#mwrap')) return;                 // sudah pindah halaman
    if(!r.j){ show(failBox(x, FEED_ERR[x.p] ? 'Data belum bisa dimuat: '+FEED_ERR[x.p]+'. Akan dicoba lagi otomatis.' : '')); return; }
    let d; try{ d = parseSummary(r.j, x); }catch(e){ d = null; }
    if(!d){ show('<div class="empty">Data pertandingan belum tersedia dari ESPN.</div>'); return; }
    $('#mhead').innerHTML = mHead(x,d);
    $('#mbody').dataset.ok = '1';
    $('#mbody').innerHTML = mBody(d);
    if(d.state==='post') stopMatchPoll();
  };
  matchGo = go;
  setTimeout(go,50);                    // tunda: app.js belum selesai dimuat saat halaman dibuka langsung
  matchTimer = setInterval(go, MATCH_POLL_MS);
}

function parseSummary(j,x){
  const comp = ((j.header||{}).competitions||[])[0];
  if(!comp) return null;
  const cs = comp.competitors || [];
  const h = cs.find(c=>c.homeAway==='home') || cs[0], a = cs.find(c=>c.homeAway==='away') || cs[1];
  if(!h || !a) return null;
  const tm = c => ({ id:String((c.team||{}).id||''), name:(c.team||{}).displayName||'', score: c.score==null?'':String(c.score),
    logo: (c.team||{}).logo || (((c.team||{}).logos||[])[0]||{}).href || '' });
  const teams = [tm(h),tm(a)];
  const stt = comp.status || {}, ty = stt.type || {};
  const d = { teams, state: ty.state||'', clock: stt.displayClock && ty.state==='in' ? stt.displayClock : '', detail: ty.shortDetail||ty.detail||'',
    lineups:[null,null], events:[] };

  // Susunan pemain sepak bola
  (j.rosters||[]).forEach(r=>{
    const idx = r.homeAway==='away' ? 1 : r.homeAway==='home' ? 0 : teams.findIndex(t=>t.id && t.id===String((r.team||{}).id||''));
    if(idx<0) return;
    const pl = (r.roster||[]).map(o=>({ starter:!!o.starter, no:o.jersey||'', name:(o.athlete||{}).displayName||(o.athlete||{}).shortName||'',
      pos:(o.position||{}).abbreviation||'', place:+o.formationPlace||0, off:!!o.subbedOut, on:!!o.subbedIn })).filter(o=>o.name);
    if(!pl.length) return;
    const f = r.formation; d.lineups[idx] = { formation: typeof f==='string' ? f : (f && (f.name||f.displayName)) || '', players: pl };
  });
  // Basket: pemain inti dari boxscore
  if(!d.lineups[0] && !d.lineups[1] && ((j.boxscore||{}).players||[]).length){
    j.boxscore.players.forEach(bp=>{
      const idx = teams.findIndex(t=>t.id && t.id===String((bp.team||{}).id||'')); if(idx<0) return;
      const pl = [];
      (bp.statistics||[]).forEach(s=>(s.athletes||[]).forEach(o=>{
        const n=(o.athlete||{}).displayName; if(n && !pl.some(q=>q.name===n)) pl.push({starter:!!o.starter,no:o.jersey||(o.athlete||{}).jersey||'',name:n,pos:((o.athlete||{}).position||{}).abbreviation||'',place:0});
      }));
      if(pl.length) d.lineups[idx] = { formation:'', players:pl };
    });
  }
  // Kejadian penting: gol & kartu
  (j.keyEvents||[]).forEach(e=>{
    const t = ((e.type||{}).text||'');
    const goal = e.scoringPlay || /goal/i.test(t), card = /card/i.test(t);
    if(!goal && !card) return;
    const who = ((e.participants||[])[0]||{}).athlete;
    const side = String((e.team||{}).id||'')===teams[1].id ? 1 : 0;
    d.events.push({ min:(e.clock||{}).displayValue||'', kind: goal?'goal':/red/i.test(t)?'red':'yellow', side, txt: (who&&who.displayName) || e.shortText || e.text || t });
  });
  return d;
}

/* ---------- Isi: kejadian + susunan pemain ---------- */
const POS_ORDER = {G:0,GK:0,D:1,CB:1,LB:1,RB:1,WB:1,DM:2,CDM:2,M:2,CM:2,LM:2,RM:2,AM:3,CAM:3,F:4,FW:4,ST:4,CF:4,LW:4,RW:4,SS:4};
function mBody(d){
  const ev = d.events.length ? `<h2>Kejadian</h2><div class="mev">${d.events.map(e=>
    `<div class="ev ${e.side?'r':'l'}"><span class="min">${esc(e.min)}</span><span class="ic ${e.kind}">${e.kind==='goal'?'GOL':''}</span><span>${esc(e.txt)}</span></div>`).join('')}</div>` : '';
  const col = (i) => {
    const L = d.lineups[i], name = d.teams[i].name;
    if(!L) return `<div class="mlu"><h3>${esc(name)}</h3><p class="muted small">Susunan pemain belum diumumkan.</p></div>`;
    const st = L.players.filter(o=>o.starter), sub = L.players.filter(o=>!o.starter);
    st.sort((p,q)=> (p.place&&q.place) ? p.place-q.place : (POS_ORDER[p.pos]??9)-(POS_ORDER[q.pos]??9));
    const li = o => `<li><span class="no">${esc(o.no)}</span><span class="nm">${esc(o.name)}</span><span class="ps">${esc(o.pos)}${o.off?' ↓':''}${o.on?' ↑':''}</span></li>`;
    return `<div class="mlu"><h3>${esc(name)}</h3>${L.formation?`<p class="muted small">Formasi ${esc(L.formation)}</p>`:''}
      <ol>${st.map(li).join('')}</ol>
      ${sub.length?`<details><summary>Cadangan (${sub.length})</summary><ol>${sub.map(li).join('')}</ol></details>`:''}</div>`;
  };
  return `${ev}<h2>Susunan pemain</h2><div class="mlus">${col(0)}${col(1)}</div>`;
}

document.addEventListener('click',e=>{ if(e.target.id==='mretry' && matchGo){ e.target.disabled=true; e.target.textContent='Memuat…'; matchGo(); setTimeout(()=>{ if(e.target.isConnected){ e.target.disabled=false; e.target.textContent='Coba lagi'; } },4000); } });
