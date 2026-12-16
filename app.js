'use strict';
/* ===== Konfigurasi olahraga ===== */
const SPORTS = {
  home:{n:'Beranda',i:'🏠'},bola:{n:'Bola',i:'⚽'}, basket:{n:'Basket',i:'🏀'},
  f1:{n:'F1',i:'🏎️'}, motogp:{n:'MotoGP',i:'🏍️'}, ufc:{n:'UFC',i:'🥊'}, profil:{n:'Profil',i:'👤'}
};
const SPORT_KEYS = ['bola','basket','f1','motogp','ufc'];

/* ===== Jadwal asli (snapshot 13 Des 2026, waktu dalam UTC) =====
   Sumber: data skor/jadwal liga (EPL, La Liga, Serie A, Bundesliga, Ligue 1, UCL, NBA),
   Antara/I.League (Super League), F1, MotoGP, UFC. Isi `u` pada tiap laga dengan URL siaran resmi Anda. */
const MATCHES = []; let _id = 0;
const add = (s,l,r,dur,rows) => rows.forEach(([t,iso,tba]) => MATCHES.push({
  id:++_id,s,l,r,t,tba:!!tba,u:'',
  at: tba ? Date.parse(iso+'T12:00:00Z') : Date.parse(iso), d:(tba?12:dur)*36e5 }));

/* Premier League 2026/27 penuh sampai 30 Mei 2027 (jadwal resmi premierleague.com, jam UK dikonversi ke UTC). */
add('bola','Premier League','Inggris',2,[
['Arsenal vs Bournemouth','2026-12-13T14:00Z'],['Brighton vs Everton','2026-12-13T14:00Z'],['Sunderland vs Nottingham Forest','2026-12-13T14:00Z'],['Coventry vs Aston Villa','2026-12-13T16:30Z'],['Crystal Palace vs Man United','2026-12-13T19:00Z'],['Hull City vs Tottenham','2026-12-14T20:00Z'],['Brentford vs Newcastle','2026-12-19T12:30Z'],['Bournemouth vs Coventry','2026-12-19T15:00Z'],['Leeds vs Fulham','2026-12-19T15:00Z'],['Man City vs Hull City','2026-12-19T15:00Z'],['Nottingham Forest vs Everton','2026-12-19T15:00Z'],['Liverpool vs Tottenham','2026-12-19T17:30Z'],['Brighton vs Ipswich Town','2026-12-20T14:00Z'],['Sunderland vs Crystal Palace','2026-12-20T14:00Z'],['Arsenal vs Man United','2026-12-20T16:30Z'],['Chelsea vs Aston Villa','2026-12-21T20:00Z'],['Aston Villa vs Leeds','2026-12-26T12:30Z'],['Everton vs Sunderland','2026-12-26T15:00Z'],['Fulham vs Brighton','2026-12-26T15:00Z'],['Ipswich Town vs Brentford','2026-12-26T15:00Z'],['Tottenham vs Bournemouth','2026-12-26T15:00Z'],['Hull City vs Liverpool','2026-12-26T17:30Z'],['Newcastle vs Man City','2026-12-26T20:00Z'],['Coventry vs Chelsea','2026-12-27T14:00Z'],['Man United vs Nottingham Forest','2026-12-27T16:30Z'],['Crystal Palace vs Arsenal','2026-12-27T19:00Z'],['Hull City vs Leeds','2026-12-29T19:30Z'],['Tottenham vs Brighton','2026-12-29T19:30Z'],['Everton vs Man City','2026-12-29T20:15Z'],['Coventry vs Brentford','2026-12-30T19:30Z'],['Crystal Palace vs Bournemouth','2026-12-30T19:30Z'],['Fulham vs Arsenal','2026-12-30T19:30Z'],['Man United vs Sunderland','2026-12-30T19:30Z'],['Newcastle vs Nottingham Forest','2026-12-30T19:30Z'],['Aston Villa vs Liverpool','2026-12-30T20:15Z'],['Ipswich Town vs Chelsea','2026-12-30T20:15Z'],['Leeds vs Everton','2027-01-01T20:00Z'],['Brighton vs Man United','2027-01-02T12:30Z'],['Arsenal vs Ipswich Town','2027-01-02T15:00Z'],['Brentford vs Crystal Palace','2027-01-02T15:00Z'],['Liverpool vs Coventry','2027-01-02T15:00Z'],['Nottingham Forest vs Fulham','2027-01-02T15:00Z'],['Sunderland vs Hull City','2027-01-02T15:00Z'],['Bournemouth vs Aston Villa','2027-01-02T17:30Z'],['Chelsea vs Newcastle','2027-01-03T14:00Z'],['Man City vs Tottenham','2027-01-03T16:30Z'],['Arsenal vs Brentford','2027-01-05T19:30Z'],['Brighton vs Bournemouth','2027-01-05T19:30Z'],['Everton vs Aston Villa','2027-01-05T19:30Z'],['Nottingham Forest vs Hull City','2027-01-05T19:30Z'],['Sunderland vs Liverpool','2027-01-05T20:15Z'],['Crystal Palace vs Chelsea','2027-01-06T19:30Z'],['Fulham vs Tottenham','2027-01-06T19:30Z'],['Ipswich Town vs Coventry','2027-01-06T19:30Z'],['Leeds vs Man City','2027-01-06T20:15Z'],['Man United vs Newcastle','2027-01-07T20:00Z'],['Coventry vs Everton','2027-01-16T12:30Z'],['Chelsea vs Sunderland','2027-01-16T15:00Z'],['Hull City vs Arsenal','2027-01-16T15:00Z'],['Liverpool vs Crystal Palace','2027-01-16T15:00Z'],['Man City vs Nottingham Forest','2027-01-16T15:00Z'],['Newcastle vs Fulham','2027-01-16T15:00Z'],['Aston Villa vs Man United','2027-01-16T17:30Z'],['Bournemouth vs Ipswich Town','2027-01-17T14:00Z'],['Tottenham vs Leeds','2027-01-17T16:30Z'],['Brentford vs Brighton','2027-01-18T20:00Z'],['Fulham vs Aston Villa','2027-01-23T15:00Z'],['Ipswich Town vs Hull City','2027-01-23T15:00Z'],['Arsenal vs Newcastle','2027-01-23T17:30Z'],['Brighton vs Man City','2027-01-23T20:00Z'],['Crystal Palace vs Tottenham','2027-01-24T14:00Z'],['Everton vs Brentford','2027-01-24T14:00Z'],['Nottingham Forest vs Bournemouth','2027-01-24T14:00Z'],['Sunderland vs Coventry','2027-01-24T14:00Z'],['Man United vs Liverpool','2027-01-24T16:30Z'],['Leeds vs Chelsea','2027-01-25T20:00Z'],['Liverpool vs Everton','2027-01-30T12:30Z'],['Aston Villa vs Ipswich Town','2027-01-30T15:00Z'],['Newcastle vs Brighton','2027-01-30T15:00Z'],['Chelsea vs Nottingham Forest','2027-01-30T17:30Z'],['Bournemouth vs Fulham','2027-01-31T14:00Z'],['Coventry vs Leeds','2027-01-31T14:00Z'],['Hull City vs Crystal Palace','2027-01-31T14:00Z'],['Tottenham vs Sunderland','2027-01-31T14:00Z'],['Man City vs Arsenal','2027-01-31T16:30Z'],['Brentford vs Man United','2027-02-01T20:00Z'],['Arsenal vs Liverpool','2027-02-06T15:00Z'],['Brighton vs Hull City','2027-02-06T15:00Z'],['Crystal Palace vs Coventry','2027-02-06T15:00Z'],['Everton vs Newcastle','2027-02-06T15:00Z'],['Fulham vs Man City','2027-02-06T15:00Z'],['Ipswich Town vs Tottenham','2027-02-06T15:00Z'],['Leeds vs Bournemouth','2027-02-06T15:00Z'],['Man United vs Chelsea','2027-02-06T15:00Z'],['Nottingham Forest vs Brentford','2027-02-06T15:00Z'],['Sunderland vs Aston Villa','2027-02-06T15:00Z'],['Aston Villa vs Bournemouth','2027-02-10T20:00Z'],['Coventry vs Liverpool','2027-02-10T20:00Z'],['Crystal Palace vs Brentford','2027-02-10T20:00Z'],['Everton vs Leeds','2027-02-10T20:00Z'],['Fulham vs Nottingham Forest','2027-02-10T20:00Z'],['Hull City vs Sunderland','2027-02-10T20:00Z'],['Ipswich Town vs Arsenal','2027-02-10T20:00Z'],['Man United vs Brighton','2027-02-10T20:00Z'],['Newcastle vs Chelsea','2027-02-10T20:00Z'],['Tottenham vs Man City','2027-02-10T20:00Z'],['Bournemouth vs Crystal Palace','2027-02-20T15:00Z'],['Arsenal vs Fulham','2027-02-20T15:00Z'],['Brentford vs Coventry','2027-02-20T15:00Z'],['Brighton vs Tottenham','2027-02-20T15:00Z'],['Chelsea vs Ipswich Town','2027-02-20T15:00Z'],['Leeds vs Aston Villa','2027-02-20T15:00Z'],['Liverpool vs Hull City','2027-02-20T15:00Z'],['Man City vs Newcastle','2027-02-20T15:00Z'],['Nottingham Forest vs Man United','2027-02-20T15:00Z'],['Sunderland vs Everton','2027-02-20T15:00Z'],['Aston Villa vs Chelsea','2027-02-27T15:00Z'],['Coventry vs Bournemouth','2027-02-27T15:00Z'],['Crystal Palace vs Sunderland','2027-02-27T15:00Z'],['Everton vs Nottingham Forest','2027-02-27T15:00Z'],['Fulham vs Leeds','2027-02-27T15:00Z'],['Hull City vs Man City','2027-02-27T15:00Z'],['Ipswich Town vs Brighton','2027-02-27T15:00Z'],['Man United vs Arsenal','2027-02-27T15:00Z'],['Newcastle vs Brentford','2027-02-27T15:00Z'],['Tottenham vs Liverpool','2027-02-27T15:00Z'],['Bournemouth vs Tottenham','2027-03-03T20:00Z'],['Arsenal vs Crystal Palace','2027-03-03T20:00Z'],['Brentford vs Ipswich Town','2027-03-03T20:00Z'],['Brighton vs Fulham','2027-03-03T20:00Z'],['Chelsea vs Coventry','2027-03-03T20:00Z'],['Leeds vs Hull City','2027-03-03T20:00Z'],['Liverpool vs Aston Villa','2027-03-03T20:00Z'],['Man City vs Everton','2027-03-03T20:00Z'],['Nottingham Forest vs Newcastle','2027-03-03T20:00Z'],['Sunderland vs Man United','2027-03-03T20:00Z'],['Bournemouth vs Newcastle','2027-03-13T15:00Z'],['Aston Villa vs Hull City','2027-03-13T15:00Z'],['Chelsea vs Arsenal','2027-03-13T15:00Z'],['Coventry vs Man City','2027-03-13T15:00Z'],['Crystal Palace vs Fulham','2027-03-13T15:00Z'],['Leeds vs Brighton','2027-03-13T15:00Z'],['Liverpool vs Ipswich Town','2027-03-13T15:00Z'],['Man United vs Everton','2027-03-13T15:00Z'],['Sunderland vs Brentford','2027-03-13T15:00Z'],['Tottenham vs Nottingham Forest','2027-03-13T15:00Z'],['Arsenal vs Sunderland','2027-03-20T15:00Z'],['Brentford vs Bournemouth','2027-03-20T15:00Z'],['Brighton vs Coventry','2027-03-20T15:00Z'],['Everton vs Tottenham','2027-03-20T15:00Z'],['Fulham vs Liverpool','2027-03-20T15:00Z'],['Hull City vs Chelsea','2027-03-20T15:00Z'],['Ipswich Town vs Crystal Palace','2027-03-20T15:00Z'],['Man City vs Man United','2027-03-20T15:00Z'],['Newcastle vs Leeds','2027-03-20T15:00Z'],['Nottingham Forest vs Aston Villa','2027-03-20T15:00Z'],['Bournemouth vs Man City','2027-04-10T14:00Z'],['Aston Villa vs Brighton','2027-04-10T14:00Z'],['Chelsea vs Fulham','2027-04-10T14:00Z'],['Coventry vs Arsenal','2027-04-10T14:00Z'],['Crystal Palace vs Everton','2027-04-10T14:00Z'],['Leeds vs Nottingham Forest','2027-04-10T14:00Z'],['Liverpool vs Newcastle','2027-04-10T14:00Z'],['Man United vs Hull City','2027-04-10T14:00Z'],['Sunderland vs Ipswich Town','2027-04-10T14:00Z'],['Tottenham vs Brentford','2027-04-10T14:00Z'],['Arsenal vs Aston Villa','2027-04-17T14:00Z'],['Brentford vs Leeds','2027-04-17T14:00Z'],['Brighton vs Chelsea','2027-04-17T14:00Z'],['Everton vs Bournemouth','2027-04-17T14:00Z'],['Fulham vs Sunderland','2027-04-17T14:00Z'],['Hull City vs Coventry','2027-04-17T14:00Z'],['Ipswich Town vs Man United','2027-04-17T14:00Z'],['Man City vs Crystal Palace','2027-04-17T14:00Z'],['Newcastle vs Tottenham','2027-04-17T14:00Z'],['Nottingham Forest vs Liverpool','2027-04-17T14:00Z'],['Bournemouth vs Arsenal','2027-04-24T14:00Z'],['Aston Villa vs Coventry','2027-04-24T14:00Z'],['Brentford vs Fulham','2027-04-24T14:00Z'],['Chelsea vs Man City','2027-04-24T14:00Z'],['Everton vs Brighton','2027-04-24T14:00Z'],['Leeds vs Liverpool','2027-04-24T14:00Z'],['Man United vs Crystal Palace','2027-04-24T14:00Z'],['Newcastle vs Ipswich Town','2027-04-24T14:00Z'],['Nottingham Forest vs Sunderland','2027-04-24T14:00Z'],['Tottenham vs Hull City','2027-04-24T14:00Z'],['Arsenal vs Tottenham','2027-05-01T14:00Z'],['Brighton vs Nottingham Forest','2027-05-01T14:00Z'],['Coventry vs Man United','2027-05-01T14:00Z'],['Crystal Palace vs Aston Villa','2027-05-01T14:00Z'],['Fulham vs Everton','2027-05-01T14:00Z'],['Hull City vs Bournemouth','2027-05-01T14:00Z'],['Ipswich Town vs Leeds','2027-05-01T14:00Z'],['Liverpool vs Chelsea','2027-05-01T14:00Z'],['Man City vs Brentford','2027-05-01T14:00Z'],['Sunderland vs Newcastle','2027-05-01T14:00Z'],['Bournemouth vs Man United','2027-05-08T14:00Z'],['Brentford vs Aston Villa','2027-05-08T14:00Z'],['Brighton vs Sunderland','2027-05-08T14:00Z'],['Everton vs Hull City','2027-05-08T14:00Z'],['Fulham vs Ipswich Town','2027-05-08T14:00Z'],['Leeds vs Arsenal','2027-05-08T14:00Z'],['Man City vs Liverpool','2027-05-08T14:00Z'],['Newcastle vs Coventry','2027-05-08T14:00Z'],['Nottingham Forest vs Crystal Palace','2027-05-08T14:00Z'],['Tottenham vs Chelsea','2027-05-08T14:00Z'],['Arsenal vs Nottingham Forest','2027-05-15T14:00Z'],['Aston Villa vs Newcastle','2027-05-15T14:00Z'],['Chelsea vs Everton','2027-05-15T14:00Z'],['Coventry vs Tottenham','2027-05-15T14:00Z'],['Crystal Palace vs Brighton','2027-05-15T14:00Z'],['Hull City vs Fulham','2027-05-15T14:00Z'],['Ipswich Town vs Man City','2027-05-15T14:00Z'],['Liverpool vs Brentford','2027-05-15T14:00Z'],['Man United vs Leeds','2027-05-15T14:00Z'],['Sunderland vs Bournemouth','2027-05-15T14:00Z'],['Bournemouth vs Chelsea','2027-05-23T14:00Z'],['Brentford vs Hull City','2027-05-23T14:00Z'],['Brighton vs Liverpool','2027-05-23T14:00Z'],['Everton vs Arsenal','2027-05-23T14:00Z'],['Fulham vs Coventry','2027-05-23T14:00Z'],['Leeds vs Sunderland','2027-05-23T14:00Z'],['Man City vs Aston Villa','2027-05-23T14:00Z'],['Newcastle vs Crystal Palace','2027-05-23T14:00Z'],['Nottingham Forest vs Ipswich Town','2027-05-23T14:00Z'],['Tottenham vs Man United','2027-05-23T14:00Z'],['Arsenal vs Brighton','2027-05-30T15:00Z'],['Aston Villa vs Tottenham','2027-05-30T15:00Z'],['Chelsea vs Brentford','2027-05-30T15:00Z'],['Coventry vs Nottingham Forest','2027-05-30T15:00Z'],['Crystal Palace vs Leeds','2027-05-30T15:00Z'],['Hull City vs Newcastle','2027-05-30T15:00Z'],['Ipswich Town vs Everton','2027-05-30T15:00Z'],['Liverpool vs Bournemouth','2027-05-30T15:00Z'],['Man United vs Fulham','2027-05-30T15:00Z'],['Sunderland vs Man City','2027-05-30T15:00Z']]);
add('bola','Super League','Indonesia',2,[
 ['Java United vs PSM Makassar','2026-12-13T08:30Z'],['PSIM Yogyakarta vs Arema FC','2026-12-13T08:30Z'],['Borneo FC vs Persebaya','2026-12-13T12:00Z'],
 ['Garudayaksa vs Dewa United','2026-12-13T12:00Z'],['Persita vs Bhayangkara','2026-12-14T08:30Z'],['Persik Kediri vs Persijap','2026-12-14T12:00Z'],['Persib vs PSS Sleman','2026-12-14T12:00Z']]);
add('basket','NBA','Amerika Serikat',2.5,[
 ['Nets vs Celtics','2026-12-13T20:00Z'],['Thunder vs Raptors','2026-12-13T20:30Z'],['Pacers vs Pistons','2026-12-13T22:00Z'],['Bulls vs Rockets','2026-12-13T23:00Z'],
 ['Spurs vs Clippers','2026-12-14T00:00Z'],['Kings vs Pelicans','2026-12-14T02:00Z'],['Magic vs 76ers','2026-12-15T00:00Z'],['Pistons vs Nets','2026-12-15T00:00Z'],
 ['Hornets vs Raptors','2026-12-15T00:00Z'],['Celtics vs Wizards','2026-12-15T00:30Z'],['Mavericks vs Bucks','2026-12-15T01:00Z'],['Grizzlies vs Warriors','2026-12-15T01:00Z'],
 ['Bulls vs Heat','2026-12-15T01:00Z'],['Rockets vs Knicks','2026-12-15T01:30Z'],['Jazz vs Timberwolves','2026-12-15T02:00Z'],['Hawks vs Suns','2026-12-15T02:00Z'],
 ['Pelicans vs Lakers','2026-12-15T03:00Z']]);
add('f1','Formula 1 2027','Dunia',2,[
 ['Tes pramusim Bahrain (24–27 Feb)','2027-02-24',1],['GP Bahrain · Sakhir (12–14 Mar, Sprint)','2027-03-14',1],['GP Arab Saudi · Jeddah (19–21 Mar)','2027-03-21',1],
 ['GP Australia · Melbourne (2–4 Apr, Sprint)','2027-04-04',1],['GP Jepang · Suzuka (9–11 Apr, Sprint)','2027-04-11',1],['GP China · Shanghai (16–18 Apr)','2027-04-18',1]]);
add('motogp','MotoGP 2027','Dunia',2,[
 ['Tes Sepang (31 Jan–1 Feb)','2027-01-31',1],['Tes Buriram (6–7 Feb)','2027-02-06',1],['Peluncuran musim · Rio de Janeiro','2027-02-21',1],
 ['GP Thailand · Buriram (5–7 Mar)','2027-03-07',1],['GP Qatar · Lusail (12–14 Mar)','2027-03-14',1],['GP Brasil (2–4 Apr)','2027-04-04',1]]);
add('ufc','UFC','Amerika Serikat',3,[['UFC Fight Night: Dallas (kartu utama)','2027-01-17T01:00Z']]);
add('ufc','UFC','Amerika Serikat',3,[['UFC Fight Night: Las Vegas','2027-01-23',1],['UFC 336: Van vs Kape','2027-01-30',1]]);
/* Jadwal bawaan semua liga sepak bola selain Premier League & Super League: dari fixtures.js (tanpa API) */
const STATIC_LEAGUES = new Set(typeof FIXTURE_LEAGUES!=='undefined' ? Object.keys(FIXTURE_LEAGUES) : []);
if(typeof FIXTURE_LEAGUES!=='undefined') Object.entries(FIXTURE_LEAGUES).forEach(([lg,v])=>v.m.forEach(([iso,a,b,tba])=>{
  MATCHES.push({id:++_id,s:'bola',l:lg,r:v.r,t:b?a+' vs '+b:a,tba:!!tba,u:'',gen:!!v.est && iso.slice(0,10)>=(v.estFrom||'9'),at:Date.parse(iso),d:(tba?12:2)*36e5});
}));
function staticNote(l){ const v = typeof FIXTURE_LEAGUES!=='undefined' && FIXTURE_LEAGUES[l];
  return 'jadwal bawaan musim 2026/27'+(v && v.est ? ' (pasangan laga setelah '+new Date(v.estFrom+'T00:00:00Z').toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})+' adalah perkiraan)' : ''); }
/* Piala domestik: dari cups.js (manual, tanpa API) */
const CUP_LIST = typeof CUPS!=='undefined' ? CUPS : [];
const CUP_SLUG = {'Carabao Cup':'soccer/eng.league_cup','FA Cup':'soccer/eng.fa','Copa del Rey':'soccer/esp.copa_del_rey','Supercopa de España':'soccer/esp.super_cup','Coppa Italia':'soccer/ita.coppa_italia','Supercoppa Italiana':'soccer/ita.super_cup','DFB Pokal':'soccer/ger.dfb_pokal','Franz Beckenbauer Supercup':'soccer/ger.super_cup','Coupe de France':'soccer/fra.coupe_de_france','Trophée des Champions':'soccer/fra.super_cup'};
CUP_LIST.forEach(c=>c.m.forEach(row=>{
  const [w,a,b] = row.split('|'), tba = w.length===10;
  MATCHES.push({id:++_id,p:CUP_SLUG[c.l],s:'bola',l:c.l,r:c.r,t:b?a+' vs '+b:a,tba,u:'',at:Date.parse(tba ? w+'T12:00:00Z' : w.replace(' ','T')+':00'+c.z),d:(tba?12:2.5)*36e5});
}));
const LEAGUES = {
 bola:['Premier League','La Liga','Serie A','Bundesliga','Ligue 1','Liga Champions','Liga Europa','Liga Konferensi','Super League','MLS','Saudi Pro League','Eredivisie','Liga Portugal','Super Lig Turki','Brasileirao','Liga Argentina','Liga MX','J1 League','A-League','Championship',...CUP_LIST.map(c=>c.l)],
 basket:['NBA','WNBA','NCAA Pria'], f1:['Formula 1 2027'], motogp:['MotoGP 2027'], ufc:['UFC']};
/* ===== Jadwal kustom dari data.js (kalau diisi, menggantikan jadwal bawaan) ===== */
const CUSTOM_MODE = typeof CUSTOM_SCHEDULE!=='undefined' && CUSTOM_SCHEDULE.length>0;
if(CUSTOM_MODE){
  MATCHES.length = 0;
  Object.keys(LEAGUES).forEach(k=>LEAGUES[k]=[]);
  CUSTOM_SCHEDULE.forEach(([sport,liga,negara,judul,waktu,url])=>{
    const tba = !/\d{2}:\d{2}/.test(waktu);
    const at = Date.parse(tba ? waktu+'T12:00:00+07:00' : waktu.trim().replace(' ','T')+':00+07:00');
    MATCHES.push({id:++_id,s:sport,l:liga,r:negara,t:judul,tba,u:url||'',at,d:(tba?12:(sport==='basket'?2.5:sport==='ufc'?3:2))*36e5});
  });
}
const LNOTE = {
 'MLS':'MLS musim 2027 berformat Sprint Season: tiap tim 14 laga lawan satu konferensi, 19 Februari – 8 Mei 2027, lalu playoff dan final MLS Cup.',
 'Saudi Pro League':'Musim 2026/27 berakhir 29 Mei 2027. Piala Asia 2027 diundur ke Desember 2027, jadi liga tetap bergulir di Januari.',
 'Liga Champions':'Fase liga selesai 27 Januari 2027, lalu fase gugur sampai final 5 Juni 2027 di Madrid.',
 'Premier League':'Jadwal Premier League 2026/27 sampai 30 Mei 2027.'};
const NOTE = {
 bola:'Musim liga sedang berjalan; Liga Champions lanjut 20 Januari 2027 WIB.',
 basket:'NBA musim reguler berjalan; jadwal sampai 15 Desember 2026 (UTC).',
 f1:'Musim 2026 sudah selesai. Ini jadwal awal musim 2027; jam sesi belum ditampilkan.',
 motogp:'Musim 2026 sudah selesai. Ini jadwal tes dan awal musim 2027.',
 ufc:'UFC 335 (12 Des) sudah selesai dan UFC libur hingga 16 Januari 2027.'};
const SNAPSHOT = '13 Desember 2026';
const DESC = {
 bola:'Jadwal dan siaran pertandingan sepak bola dari liga-liga terbaik dunia: Premier League, La Liga, Serie A, Bundesliga, Ligue 1, Liga Champions, MLS, Liga Arab Saudi, dan banyak lagi.',
 basket:'Pertandingan NBA dan basket dunia. Lihat siapa bermain hari ini, lalu tonton langsung.',
 f1:'Seri Grand Prix Formula 1: dari tes pramusim, kualifikasi, sprint, sampai balapan utama.',
 motogp:'Balapan MotoGP dari sirkuit di seluruh dunia, mulai dari tes pramusim sampai seri terakhir.',
 ufc:'Kartu pertarungan UFC dari seluruh dunia, dari Fight Night sampai perebutan sabuk juara.'};

/* ===== Penyimpanan lokal (tanpa login) ===== */
const store = {
  get(k,def){ try{ const v=localStorage.getItem('exs_'+k); return v?JSON.parse(v):def; }catch(e){ return def; } },
  set(k,v){ try{ localStorage.setItem('exs_'+k,JSON.stringify(v)); }catch(e){} }
};
let history = store.get('history',[]);
let profile = store.get('profile',{name:'Penonton'});
let filter = {};
let lastLive = 0, feedFail = false, feedWhy = '';
const FEED_STATE = {}, FEED_STORE = {}, loadInfo = {busy:false, done:0, total:0};   // status muat jadwal per liga
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = s => document.querySelector(s);

/* ===== Tema ===== */
function setTheme(t){
  document.documentElement.dataset.theme = t;
  $('#themeBtn').textContent = t==='dark' ? '☀️' : '🌙';
  store.set('theme',t);
}
$('#themeBtn').onclick = () => setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
setTheme(store.get('theme', matchMedia('(prefers-color-scheme: light)').matches ? 'light':'dark'));

/* ===== Navigasi bawah ===== */
$('#nav').innerHTML = Object.entries(SPORTS).filter(([k,v])=>!v.hide).map(([k,v]) =>
  `<a href="#${k}" data-k="${k}"><span>${v.i}</span>${v.n}</a>`).join('');

/* ===== Komponen ===== */
const alive = x => x.st ? (x.st!=='post' && !(x.st==='pre' && Date.now() > x.at + 8*36e5)) : Date.now() < x.at + x.d;
const isLive = x => !x.tba && (x.st ? x.st==='in' : Date.now() >= x.at && Date.now() < x.at + x.d);
const dkey = t => new Date(t).toLocaleDateString('en-CA');
const fmtTime = t => new Date(t).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}).replace('.',':');
const fmtDay = t => new Date(t).toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const mid = t => { const d=new Date(t); d.setHours(0,0,0,0); return d.getTime(); };
const weekStart = () => { const d=new Date(mid(Date.now())); d.setDate(d.getDate()-((d.getDay()+6)%7)); return d.getTime(); };   // Senin minggu ini
const RANGES = {
  today:()=>[mid(Date.now()), mid(Date.now())+864e5],
  tom:()=>[mid(Date.now())+864e5, mid(Date.now())+2*864e5],
  week:()=>[mid(Date.now()), (()=>{const d=new Date(weekStart()); d.setDate(d.getDate()+7); return d.getTime();})()],
  next:()=>{ const a=new Date(weekStart()); a.setDate(a.getDate()+7); const b=new Date(a); b.setDate(b.getDate()+7); return [a.getTime(), b.getTime()]; }
};
const FNAME = {today:'hari ini',tom:'besok',week:'minggu ini',next:'minggu depan'};
const dayLabel = t => dkey(t)===dkey(Date.now()) ? 'Hari ini · '+fmtDay(t) : dkey(t)===dkey(Date.now()+864e5) ? 'Besok · '+fmtDay(t) : fmtDay(t);

/* ===== Logo tim ===== */
function nn(str){
  let s = String(str||'').toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  s = s.replace(/ß/g,'ss').replace(/ø/g,'o').replace(/đ/g,'d').replace(/æ/g,'ae').replace(/œ/g,'oe').replace(/ & /g,' and ').replace(/\./g,' ');
  const V = {'munchen':'munich','muenchen':'munich','man utd':'manchester united','man united':'manchester united','man city':'manchester city','spurs':'tottenham hotspur','wolves':'wolverhampton wanderers','nottm forest':'nottingham forest','la galaxy':'la galaxy','los angeles galaxy':'la galaxy','inter milan':'inter','paris saint germain':'psg','atletico madrid':'atletico madrid'};
  for(const v in V) if(s.includes(v)) s = s.split(v).join(V[v]);
  s = s.replace(/ (fc|cf|sc|afc)$/,'').replace(/^(afc|fc) /,'');
  return s.replace(/\s+/g,' ').trim();
}
const LOGO_IDX = (()=>{ const m=new Map(), keys=[]; if(typeof TEAM_LOGOS!=='undefined') for(const k in TEAM_LOGOS){ const n=nn(k); if(n && !m.has(n)){ m.set(n,TEAM_LOGOS[k]); keys.push(n); } } return {m,keys}; })();
const logoMemo = new Map();
function logoFor(name){
  if(logoMemo.has(name)) return logoMemo.get(name);
  const n = nn(name); let u = LOGO_IDX.m.get(n) || '';
  if(!u && n.length>=5){ const k = LOGO_IDX.keys.find(k=>k.length>=5 && (n.includes(k)||k.includes(n))); if(k) u = LOGO_IDX.m.get(k); }
  logoMemo.set(name,u); return u;
}
const initials = n => String(n).split(/\s+/).filter(Boolean).map(w=>w[0]).join('').slice(0,3).toUpperCase();
function logosOf(x){
  const p = x.t.split(' vs '); if(p.length!==2) return '';
  const one = (n,u) => { const own = logoFor(n); u = u || own; const alt = own && own!==u ? ` data-alt="${esc(own)}"` : '';
    return u ? `<img src="${esc(u)}"${alt} alt="${esc(initials(n))}" loading="lazy" referrerpolicy="no-referrer">` : `<span class="ini">${esc(initials(n))}</span>`; };
  return `<div class="logos">${one(p[0],x.g1)}${one(p[1],x.g2)}</div>`;
}
addEventListener('error',e=>{ const i=e.target; if(i && i.tagName==='IMG' && i.closest && i.closest('.logos,.mteam')){
    if(i.dataset.alt && !i.dataset.tried){ i.dataset.tried='1'; i.src=i.dataset.alt; return; }   // coba logo cadangan dulu
    const s=document.createElement('span'); s.className='ini'; s.textContent=i.alt; i.replaceWith(s); } },true);

function row(x){
  const live = isLive(x), tap = (x.s==='bola'||x.s==='basket') && !x.tba && x.t.includes(' vs ');   // semua laga bola & basket punya halaman detail
  return `<div class="match ${live?'live':''}${tap?' tap':''}"${tap?` data-mid="${esc(x.eid||x.id)}" tabindex="0" role="link"`:''}>
    <div class="time">${live?'LIVE':x.tba?'TBA':fmtTime(x.at)}</div>
    ${logosOf(x)}
    <div class="info"><strong>${live?'<span class="badge">LIVE</span>':''}${esc(x.t)}</strong>
    <span class="muted">${esc([x.l,x.r].filter(Boolean).join(' · '))}${x.gen?' · perkiraan':''}</span>${tap?`<span class="hint">${live?'Lihat skor &amp; susunan pemain ›':'Lihat detail &amp; susunan pemain ›'}</span>`:''}</div>
    <button class="watch" data-id="${x.id}">Tonton</button></div>`;
}
function grouped(list,msg){
  if(!list.length) return '<div class="empty">'+esc(msg||'Tidak ada pertandingan pada pilihan ini.')+'</div>';
  let out='', last='';
  list.sort((a,b)=>a.at-b.at).forEach(x=>{
    const d = dayLabel(x.at);
    if(d!==last){ out+=`<div class="day">${d}</div>`; last=d; }
    out+=row(x);
  });
  return out;
}

/* ===== Halaman ===== */
const ABOUT = {
 bola:[['Premier League','Kasta tertinggi sepak bola Inggris dengan 20 klub, seperti Arsenal, Liverpool, Manchester City, dan Manchester United. Liga yang paling banyak ditonton di dunia karena tempo permainannya cepat dan persaingannya ketat.'],
  ['La Liga','Liga utama Spanyol, rumah bagi Real Madrid dan Barcelona. Dikenal dengan permainan operan pendek dan pemain-pemain berteknik tinggi.'],
  ['Serie A','Kasta tertinggi sepak bola Italia, tempat Inter, AC Milan, Juventus, Napoli, dan Roma bersaing. Terkenal dengan taktik yang rapi dan pertahanan yang kuat.'],
  ['Bundesliga','Liga utama Jerman dengan Bayern Munich, Borussia Dortmund, dan Bayer Leverkusen. Dikenal dengan permainan menyerang, gol yang banyak, dan stadion yang selalu penuh.'],
  ['Ligue 1','Liga utama Prancis dengan Paris Saint-Germain, Marseille, Lyon, dan Monaco. Tempat lahirnya banyak bintang muda Eropa.'],
  ['Liga Champions','Kompetisi antarklub terbaik Eropa. Klub juara dari tiap liga bertemu di fase grup hingga final, dan inilah turnamen klub paling bergengsi di dunia.'],
  ['Liga Europa','Kompetisi antarklub Eropa tingkat kedua setelah Liga Champions, diikuti klub-klub kuat dari berbagai liga Eropa.'],
  ['Liga Konferensi','Kompetisi antarklub Eropa tingkat ketiga yang memberi kesempatan tampil di Eropa bagi klub dari liga-liga yang lebih kecil.'],
  ['MLS','Liga sepak bola profesional Amerika Serikat dan Kanada, tempat bermain Inter Miami, LA Galaxy, dan LAFC. Musim ditutup dengan babak playoff dan final MLS Cup.'],
  ['Saudi Pro League','Kasta tertinggi sepak bola Arab Saudi dengan Al Hilal, Al Nassr, Al Ahli, dan Al Ittihad. Banyak bintang dunia bermain di sini, termasuk Cristiano Ronaldo.'],
  ['Eredivisie','Liga utama Belanda dengan Ajax, PSV Eindhoven, dan Feyenoord. Terkenal sebagai tempat lahirnya pemain muda berbakat.'],
  ['Liga Portugal','Liga utama Portugal yang dikuasai Benfica, Porto, dan Sporting CP. Sering jadi batu loncatan pemain menuju liga besar Eropa.'],
  ['Super Lig Turki','Liga utama Turki dengan Galatasaray, Fenerbahce, dan Besiktas. Terkenal dengan suporter yang sangat fanatik.'],
  ['Brasileirao','Liga utama Brasil dengan Flamengo, Palmeiras, dan Corinthians. Rumah sepak bola yang melahirkan banyak bintang dunia.'],
  ['Liga Argentina','Liga utama Argentina dengan Boca Juniors dan River Plate, pemilik rivalitas terbesar di sepak bola Amerika Selatan.'],
  ['Liga MX','Liga utama Meksiko dengan Club America, Guadalajara, dan Monterrey. Liga paling kuat di kawasan Amerika Utara.'],
  ['J1 League','Kasta tertinggi sepak bola Jepang dengan Vissel Kobe, Yokohama F. Marinos, dan Kawasaki Frontale.'],
  ['A-League','Liga sepak bola profesional Australia dan Selandia Baru.'],
  ['Championship','Kasta kedua sepak bola Inggris. Tim juara dan runner-up promosi langsung ke Premier League.'],
  ['Super League Indonesia','Kompetisi sepak bola kasta tertinggi di Indonesia (BRI Super League), diikuti klub seperti Persija, Persib, Persebaya, dan Bali United.']],
 basket:[['WNBA','Liga basket profesional wanita Amerika Serikat, dengan musim reguler pada musim panas.'],['NCAA Pria','Liga basket antar perguruan tinggi di Amerika Serikat. Puncaknya turnamen March Madness setiap Maret.'],['NBA','Liga basket profesional Amerika Serikat dan Kanada dengan 30 tim, seperti Lakers, Warriors, dan Celtics. Liga basket terbaik di dunia, penuh aksi smash dan tembakan tiga angka.']],
 f1:[['Formula 1','Balap mobil tercepat di dunia. Tim dan pembalap bersaing di rangkaian Grand Prix di berbagai negara untuk merebut gelar juara dunia pembalap dan konstruktor.']],
 motogp:[['MotoGP','Kelas tertinggi balap motor dunia. Pembalap memacu motor prototipe berkecepatan lebih dari 350 km/jam di sirkuit-sirkuit seluruh dunia.']],
 ufc:[['UFC','Organisasi seni bela diri campuran (MMA) terbesar di dunia. Petarung dari berbagai gaya bertarung bertemu di ring segi delapan yang disebut octagon.']]};
const PERKS = [
 ['🌍','Semua olahraga, satu tempat','Sepak bola, basket, F1, MotoGP, dan UFC tersedia dalam satu aplikasi, jadi Anda tidak perlu berpindah-pindah situs.'],
 ['🔓','Tanpa login','Tidak perlu daftar akun. Buka aplikasinya dan langsung pilih pertandingan.'],
 ['🗓️','Jadwal lengkap dan terbaru','Jadwal dari liga di seluruh dunia dikelompokkan per hari. Pertandingan yang selesai hilang dan yang baru muncul sendiri.'],
 ['🕒','Jam sesuai zona waktu Anda','Semua jadwal otomatis ditampilkan dalam jam di perangkat Anda, jadi tidak perlu menghitung selisih waktu.'],
 ['📜','Riwayat tontonan','Pertandingan yang Anda tonton tersimpan di profil, lengkap dengan statistik per olahraga.'],
 ['🌗','Tema gelap dan terang','Pilih tampilan yang nyaman untuk mata, baik untuk nonton malam hari maupun siang hari.']];
function pageHome(){
  const tk = dkey(Date.now());
  const cards = SPORT_KEYS.map(k=>{
    const n = MATCHES.filter(x=>x.s===k && alive(x) && dkey(x.at)===tk).length;
    return `<a class="feat" href="#${k}"><span>${SPORTS[k].i}</span><b>${SPORTS[k].n}</b><small>${n?n+' laga hari ini':'Lihat jadwal'}</small></a>`;
  }).join('');
  const name = esc(profile.name || 'Penonton');
  const perks = PERKS.map(p=>`<div class="stat"><span class="pi">${p[0]}</span><strong>${p[1]}</strong><p class="muted">${p[2]}</p></div>`).join('');
  const learn = SPORT_KEYS.map(k=>`<details><summary>${SPORTS[k].i} ${SPORTS[k].n}</summary>${ABOUT[k].map(a=>`<div class="lg"><strong>${esc(a[0])}</strong><p class="muted">${esc(a[1])}</p></div>`).join('')}</details>`).join('');
  return `<div class="hero"><p>Halo, ${name}</p><h1>Semua olahraga,<br>satu tempat.</h1>
    <p>ExcreationsStream adalah aplikasi yang menyediakan layanan streaming dan jadwal pertandingan sepak bola, basket, Formula 1, MotoGP, dan UFC dari seluruh dunia. Pilih olahraganya, lihat siapa bertanding hari ini, lalu tonton langsung dari satu aplikasi.</p></div>
    <h2>Mau nonton apa hari ini?</h2><div class="feats">${cards}</div>
    <h2>Kenapa ExcreationsStream</h2><div class="perks">${perks}</div>
    <h2>Kenali liga dan kejuaraannya</h2><div class="learn">${learn}</div>
    <h2>Cara pakai</h2>
    <div class="steps"><div class="stat"><b>1</b>Pilih olahraga lewat menu di bagian bawah layar.</div>
    <div class="stat"><b>2</b>Lihat jadwal per hari, lalu saring berdasarkan liga.</div>
    <div class="stat"><b>3</b>Tekan Tonton. Riwayat Anda tersimpan di Profil.</div></div>
    <p class="foot">Developed by Ahmad Padilah</p>`;
}
const pool0 = p => p.length>0;
function emptyMsg(k,f,all){
  const pool = f.l==='Semua' ? all : all.filter(x=>x.l===f.l);
  const nxt = pool.filter(x=>x.at>=Date.now()).sort((a,b)=>a.at-b.at)[0];
  const what = FNAME[f.d] || '';
  const st = f.l!=='Semua' ? FEED_STATE[f.l] : '';
  if(!pool0(pool) && st==='loading') return 'Sedang memuat jadwal lengkap '+f.l+'…';
  if(!pool0(pool) && st==='fail') return 'Jadwal '+f.l+' belum bisa dimuat dari sumber (cek koneksi internet lalu buka ulang).';
  if(!pool0(pool) && st==='empty') return 'Jadwal '+f.l+' belum dirilis oleh penyelenggara. Akan muncul otomatis begitu tersedia.';
  let m = 'Tidak ada pertandingan'+(what?' '+what:'')+(f.l!=='Semua'?' di '+f.l:'')+'.';
  if(nxt) m += ' Pertandingan berikutnya: '+nxt.t+', '+fmtDay(nxt.at)+'.';
  else if(f.l!=='Semua' && LNOTE[f.l]) m += ' '+LNOTE[f.l];
  return m;
}
function pageSport(k){
  const all = MATCHES.filter(x=>x.s===k && alive(x));
  const leagues = [...new Set([...(LEAGUES[k]||[]), ...all.map(x=>x.l)])];
  const f = filter[k] || {l:'Semua',d:'all'};
  let list = f.l==='Semua' ? all : all.filter(x=>x.l===f.l);
  if(RANGES[f.d]){ const [a,b]=RANGES[f.d](); list = list.filter(x=>x.at>=a && x.at<b); }
  list.sort((a,b)=>a.at-b.at);
  const total = list.length, shown = list;
  const chip = (txt,attr,on) => `<button class="chip ${on?'on':''}" ${attr}>${esc(txt)}</button>`;
  return `<h1>${SPORTS[k].i} ${SPORTS[k].n}</h1>
    <p class="muted">${esc(DESC[k])}</p>
    <div class="chips">${[['all','Semua tanggal'],['today','Hari ini'],['tom','Besok'],['week','Minggu ini'],['next','Minggu depan']].map(([v,t])=>chip(t,`data-d="${v}"`,f.d===v)).join('')}</div>
    <select id="lg" class="sel" aria-label="Pilih liga">${['Semua',...leagues].map(l=>`<option value="${esc(l)}" ${l===f.l?'selected':''}>${l==='Semua'?'Semua liga':esc(l)}</option>`).join('')}</select>
    <p class="muted small">${total} pertandingan${f.l==='Semua'?' dari semua liga':''}</p>
    ${f.l!=='Semua' && list.length ? `<p class="muted small">Jadwal ${esc(f.l)}: ${all.filter(x=>x.l===f.l).length} laga, ${new Date(Math.min(...all.filter(x=>x.l===f.l).map(x=>x.at))).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})} – ${new Date(Math.max(...all.filter(x=>x.l===f.l).map(x=>x.at))).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})} · ${STATIC_LEAGUES.has(f.l)?staticNote(f.l):FEED_STORE[f.l]&&FEED_STORE[f.l].size?'langsung dari sumber':'jadwal cadangan'+(FEED_ERR[f.l]?' (sumber langsung gagal: '+FEED_ERR[f.l]+')':loadInfo.busy?' (sedang memuat jadwal lengkap…)':FEED_STATE[f.l]==='loading-full'?' (sedang memuat semua tanggal sampai akhir musim…)':' (sumber langsung tidak mengembalikan jadwal)')}</p>`:''}
    ${grouped(shown, emptyMsg(k,f,all))}
    <p class="foot small">${loadInfo.busy?'Memuat jadwal lengkap sampai akhir musim… ('+loadInfo.done+'/'+loadInfo.total+' liga)<br>':''}${lastLive?'Jadwal lengkap diperbarui otomatis pukul '+fmtTime(lastLive):(feedFail?'Sumber jadwal blog gagal dimuat ('+feedWhy+'). Menampilkan jadwal cadangan per '+SNAPSHOT+', link Tonton belum per laga.':'Jadwal per '+SNAPSHOT)}</p>`;
}
function leaguesOf(k){ return [...new Set([...(LEAGUES[k]||[]), ...MATCHES.filter(x=>x.s===k).map(x=>x.l)])]; }
function pageProfile(){
  const name = profile.name || 'Penonton';
  const stat = SPORT_KEYS.map(k=>`<div class="stat"><b>${history.filter(h=>h.s===k).length}</b>${SPORTS[k].n}</div>`).join('');
  return `<div class="prof"><div class="avatar">${esc(name[0].toUpperCase())}</div>
      <div style="flex:1"><label class="muted" for="nm">Nama tampilan</label>
      <input type="text" id="nm" maxlength="24" value="${esc(name)}"></div></div>
    <h2>Statistik tontonan</h2><div class="stats"><div class="stat"><b>${history.length}</b>Total</div>${stat}</div>
    <h2>Riwayat pertandingan</h2>
    ${history.length ? history.map(h=>`<div class="match"><div class="time">${SPORTS[h.s].i}</div>
      <div class="info"><strong>${esc(h.t)}</strong><span class="muted">${esc(h.l)} · ditonton ${fmtDay(h.ts)}, ${fmtTime(h.ts)}</span></div></div>`).join('')
      + '<button class="btn2" id="clr">Hapus riwayat</button>'
      : '<div class="empty">Belum ada riwayat. Tekan Tonton pada pertandingan untuk mulai.</div>'}
    <p class="foot">Developed by Ahmad Padilah</p>`;
}

/* ===== Router ===== */
function render(keep){
  const mm = location.hash.match(/^#match\/(.+)$/);
  if(mm){ try{ mm[1] = decodeURIComponent(mm[1]); }catch(e){} }
  if(!mm) stopMatchPoll();
  if(mm){
    if(keep && $('#mwrap')) return;              // halaman detail memperbarui dirinya sendiri
    const x = MATCHES.find(v=>String(v.eid||v.id)===mm[1]);
    document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',!!x && a.dataset.k===x.s));
    $('#app').innerHTML = pageMatch(x);
    if(!keep) scrollTo(0,0);
    if(x) startMatchPoll(x);
    return;
  }
  const k = (location.hash.slice(1) in SPORTS) ? location.hash.slice(1) : 'home';
  document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.dataset.k===k));
  $('#app').innerHTML = k==='home'?pageHome():k==='profil'?pageProfile():pageSport(k);
  if(!keep) scrollTo(0,0);
  if(k==='profil'){
    $('#nm').onchange = e => { profile.name = e.target.value.trim()||'Penonton'; store.set('profile',profile); render(); };
    const c=$('#clr'); if(c) c.onclick=()=>{ history=[]; store.set('history',history); render(); };
  }
}
addEventListener('hashchange',()=>render());

/* ===== Interaksi (delegasi) ===== */
const FULL_LOADS = new Map();
/* Muat semua tanggal untuk liga mana pun di FEEDS, bukan hanya Premier League/La Liga.
   Pemanggilan yang bersamaan untuk liga yang sama memakai satu proses yang sama. */
async function loadFullLeague(name){
  const feed=FEEDS.find(x=>x[1]===name);
  if(!feed || STATIC_LEAGUES.has(name)) return;
  if(FULL_LOADS.has(name)) return FULL_LOADS.get(name);
  FEED_STATE[name]='loading-full'; render(true);
  const task=(async()=>{
    try {
      await loadFeed(feed,true);
    } catch(err) {
      FEED_ERR[name]=String(err && err.message || err || 'gagal memuat jadwal');
    } finally {
      const count=(FEED_STORE[name]&&FEED_STORE[name].size)||0;
      FEED_STATE[name]=count?'ok':(MATCHES.some(x=>x.l===name)?'fallback':'fail');
      FULL_LOADS.delete(name);
      render(true);
    }
  })();
  FULL_LOADS.set(name,task);
  return task;
}
$('#app').addEventListener('change',e=>{
  if(e.target.id==='lg'){
    const k=location.hash.slice(1), f=filter[k]||(filter[k]={l:'Semua',d:'all'});
    f.l=e.target.value; f.n=0; render(true);
    if(f.l!=='Semua' && f.d==='all') loadFullLeague(f.l);
  }
});
$('#app').addEventListener('keydown',e=>{ if(e.key==='Enter'){ const mt=e.target.closest && e.target.closest('.match[data-mid]'); if(mt && e.target===mt) location.hash='#match/'+encodeURIComponent(mt.dataset.mid); } });
$('#app').addEventListener('click',e=>{
  const w = e.target.closest('.watch');
  if(w){
    e.preventDefault();
    e.stopPropagation();
    const x = MATCHES.find(v=>String(v.id)===String(w.dataset.id));
    if(x) location.hash = '#match/'+encodeURIComponent(x.eid||x.id);
    return;
  }
  const mt = e.target.closest('.match[data-mid]'); if(mt){ location.hash = '#match/'+encodeURIComponent(mt.dataset.mid); return; }   // semua laga bola/basket: buka detail dulu
  const c = e.target.closest('.chip');
  if(c){
    const k=location.hash.slice(1), f=filter[k]||(filter[k]={l:'Semua',d:'all'});
    if(c.dataset.league!==undefined) f.l=c.dataset.league; else { f.d=c.dataset.d; }
    f.n=0; render(true);
    if(f.d==='all' && f.l!=='Semua') loadFullLeague(f.l);
  }
});

/* ===== Tombol Tonton: langsung masuk ke halaman siaran (link diatur di data.js) ===== */
const norm = t => String(t).toLowerCase().replace(/\s+/g,' ').trim();
function tasriadiSlugTeam(name){
  return String(name||'')
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .toLowerCase()
    .replace(/\b(fc|afc|cf|sc|club)\b/g,' ')
    .replace(/[^a-z0-9]+/g,'-')
    .replace(/^-+|-+$/g,'');
}
function tasriadiLiveToken(x){
  // live pada URL Tasriadi bukan nilai yang boleh diganti sembarang jika sumber
  // sudah memberi token untuk pertandingan ini. Pertahankan token tersebut.
  const candidates = [];
  if(x && x.u) candidates.push(x.u);
  const map = (typeof MATCH_LINKS!=='undefined' && MATCH_LINKS) || {};
  if(x && x.t){
    const key = Object.keys(map).find(k => norm(k)===norm(x.t));
    if(key && map[key]) candidates.push(map[key]);
  }
  if(x && Array.isArray(x.v)) x.v.forEach(v=>{ if(v && v.u) candidates.push(v.u); });
  try {
    const h = blogHit(x);
    if(h && h.u) candidates.push(h.u);
  } catch (_) {}
  for(const value of candidates){
    try {
      const u = new URL(value, location.href);
      const token = u.searchParams.get('live');
      if(token) return token;
    } catch (_) {}
  }
  return String(Date.now());
}
function tasriadiMatchUrl(x){
  const sides = String(x && x.t || '').split(/\s+vs\s+/i);
  if(sides.length!==2) return '';
  const slug = sides.map(tasriadiSlugTeam).filter(Boolean).join('-vs-');
  if(!slug) return '';
  const url = new URL('https://heylinktasriadibola2.blogspot.com/p/match3.html');
  url.searchParams.set('slug', slug);
  url.searchParams.set('live', tasriadiLiveToken(x));
  return url.href;
}
function linkOf(x){
  // Gunakan URL resmi per pertandingan dari data jadwal/Tasriadi.
  // Jangan membuat token live sendiri: token tersebut ditetapkan oleh sumber.
  if(!x) return '';
  const direct = String(x.u||'').trim();
  if(direct) return direct;
  const m = (typeof MATCH_LINKS!=='undefined' && MATCH_LINKS) || {};
  const hit = Object.keys(m).find(k => norm(k)===norm(x.t));
  if(hit && m[hit]) return m[hit];
  const sheet = blogHit(x);
  return sheet && sheet.u ? sheet.u : '';
}
/* Cocokkan laga otomatis (dari jadwal liga) dengan laga di blog lewat nama tim, supaya link GRATIS-nya ikut */
let SHEET_MATCHES = [];
const STOP = new Set(['fc','afc','cf','sc','club','the','de','city','united','real']);
const tok = n => String(n).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(Boolean).map(w=>w==='man'?'manchester':w==='utd'?'united':w);
const sameTeam = (a,b) => { const ta=tok(a), tb=tok(b); if(ta.join(' ')===tb.join(' ')) return true;
  const ka=ta.filter(w=>w.length>=4&&!STOP.has(w)), kb=tb.filter(w=>w.length>=4&&!STOP.has(w)); return ka.some(w=>kb.includes(w)); };
function blogHit(x){
  const p = String(x && x.t || '').split(/\s+vs\s+/i); if(p.length!==2) return null;
  const candidates = SHEET_MATCHES.filter(b=>{
    const q=String(b.t||'').split(/\s+vs\s+/i);
    return b.v && b.v.length && q.length===2 &&
      ((sameTeam(p[0],q[0]) && sameTeam(p[1],q[1])) ||
       (sameTeam(p[0],q[1]) && sameTeam(p[1],q[0])));
  });
  if(!candidates.length) return null;
  // Jika ada nama tim yang berulang di beberapa tanggal, ambil jadwal terdekat.
  return candidates.sort((a,b)=>Math.abs((a.at||0)-(x.at||0))-Math.abs((b.at||0)-(x.at||0)))[0];
}
function blogLink(x){ const h = blogHit(x); return h ? h.u : ''; }
/* Daftar server untuk satu laga dari sumber. */
function serversOf(x){
  if(!x) return [];
  // Ambil semua URL server asli dari baris pertandingan Tasriadi.
  // Prioritas: daftar server langsung pada pertandingan, lalu baris sheet yang cocok.
  const direct = Array.isArray(x.v) ? x.v.filter(v=>v && v.u) : [];
  const sheet = blogHit(x);
  const fromSheet = sheet && Array.isArray(sheet.v) ? sheet.v.filter(v=>v && v.u) : [];
  const merged = [...direct, ...fromSheet];
  const seen = new Set();
  const servers = merged.filter(v=>{
    const u=String(v.u||'').trim();
    if(!u || seen.has(u)) return false;
    seen.add(u); return true;
  });
  if(servers.length) return servers;
  const url = linkOf(x);
  // Jangan membuat URL match3 dengan live=Date.now() karena bukan ID sumber.
  return url ? [{n:'Link Gratis (tautan sumber)',u:url}] : [];
}
function openLink(x,u){
  // Fungsi ini hanya mencatat riwayat. URL server tidak pernah dibuka di tab/jendela baru.
  history.unshift({t:x.t,l:x.l,s:x.s,ts:Date.now()});
  history = history.slice(0,100); store.set('history',history);
}
function closeServers(){ const d = document.getElementById('srv'); if(d) d.remove(); }
function pickServer(x,list){
  // Semua pilihan server ditampilkan pada halaman detail pertandingan di website ini.
  location.hash = '#match/'+encodeURIComponent(x.eid||x.id);
}
function openPlayer(id){
  const x = MATCHES.find(v=>String(v.id)===String(id)); if(!x) return;
  location.hash = '#match/'+encodeURIComponent(x.eid||x.id);
}

/* Super League: tampilkan dulu jadwal yang tersimpan dari kunjungan sebelumnya, lalu diperbarui di belakang layar */
const SL_CACHE = 'superleague-v1';
if(!(typeof CUSTOM_SCHEDULE!=='undefined' && CUSTOM_SCHEDULE.length)){
  try{
    const rows = JSON.parse(localStorage.getItem(SL_CACHE)||'[]').filter(x=>x.at+x.d>Date.now());
    if(rows.length){
      const map = FEED_STORE['Super League'] = new Map();
      for(let i=MATCHES.length-1;i>=0;i--) if(MATCHES[i].l==='Super League') MATCHES.splice(i,1);
      rows.forEach(x=>{ x.id=++_id; map.set(x.eid,x); MATCHES.push(x); });
      FEED_STATE['Super League']='ok';
    }
  }catch(e){}
}

render();

/* ===== Pembaruan otomatis: JADWAL LENGKAP SAMPAI AKHIR MUSIM =====
   Tiap liga diambil per potongan tanggal (bukan sekali besar) supaya tidak ditolak server dan tidak terpotong.
   Pertama dibuka: ambil sampai ~14 bulan ke depan (sampai liga berakhir / selama jadwalnya sudah dirilis).
   Setelah itu: 3 minggu ke depan diperbarui tiap 15 menit, dan semuanya disegarkan penuh tiap 2 jam.
   Jadwal tampil bertahap per liga, tidak perlu menunggu semua selesai. */
const FEEDS = [
 ['bola','Premier League','Inggris','soccer/eng.1',2],['bola','La Liga','Spanyol','soccer/esp.1',2],['bola','Serie A','Italia','soccer/ita.1',2],
 ['bola','Bundesliga','Jerman','soccer/ger.1',2],['bola','Ligue 1','Prancis','soccer/fra.1',2],['bola','Liga Champions','Eropa','soccer/uefa.champions',2],
 ['bola','Super League','Indonesia','soccer/idn.1',2],['bola','MLS','Amerika Serikat','soccer/usa.1',2],
 ['bola','Saudi Pro League','Arab Saudi','soccer/sau.1',2],['bola','Eredivisie','Belanda','soccer/ned.1',2],['bola','Liga Portugal','Portugal','soccer/por.1',2],
 ['bola','Super Lig Turki','Turki','soccer/tur.1',2],['bola','Brasileirao','Brasil','soccer/bra.1',2],['bola','Liga Argentina','Argentina','soccer/arg.1',2],
 ['bola','Liga MX','Meksiko','soccer/mex.1',2],['bola','J1 League','Jepang','soccer/jpn.1',2],['bola','A-League','Australia','soccer/aus.1',2],
 ['bola','Championship','Inggris','soccer/eng.2',2],['bola','Liga Europa','Eropa','soccer/uefa.europa',2],['bola','Liga Konferensi','Eropa','soccer/uefa.europa.conf',2],
 ['basket','WNBA','Amerika Serikat','basketball/wnba',2],['basket','NCAA Pria','Amerika Serikat','basketball/mens-college-basketball',2],
 ['basket','NBA','Amerika Serikat','basketball/nba',2.5],['f1','Formula 1 2027','Dunia','racing/f1',2],['ufc','UFC','Amerika Serikat','mma/ufc',3]];
const HORIZON = 500;                 // jangkauan penuh untuk semua liga/kompetisi di FEEDS
loadInfo.total = FEEDS.filter(f=>!STATIC_LEAGUES.has(f[1])).length;
const ymd = t => new Date(t).toISOString().slice(0,10).replace(/-/g,'');
const winOf = p => /mens-college/.test(p) ? 10 : /basketball/.test(p) ? 30 : 60;   // lebar potongan (hari)
function chunksOf(p,from,to){ const w=winOf(p), out=[]; for(let a=from;a<=to;a+=w+1) out.push([a,Math.min(a+w,to)]); return out; }
async function pool(tasks,n){
  const res=new Array(tasks.length); let i=0;
  await Promise.all(Array.from({length:Math.min(n,tasks.length)},async()=>{ while(i<tasks.length){ const k=i++; try{ res[k]=await tasks[k](); }catch(e){ res[k]=null; } } }));
  return res;
}
const FEED_ERR = {};          // slug -> alasan gagal terakhir (ditampilkan di bawah pilihan liga)
let viaMode = 'direct';       // jalur yang terakhir berhasil: direct -> own (/api/espn) -> public (perantara publik)
const PROXY = u => 'https://api.allorigins.win/raw?url='+encodeURIComponent(u);
const OWN = u => '/api/espn?url='+encodeURIComponent(u);
async function getJson(p,url){
  const order = [viaMode].concat(['direct','own','public'].filter(m=>m!==viaMode));
  let httpFail = false;
  for(const m of order){
    const c = new AbortController(), to = setTimeout(()=>c.abort(),12000);
    try{
      const r = await fetch(m==='direct'?url : m==='own'?OWN(url) : PROXY(url),{signal:c.signal});
      if(r.ok){ const j = await r.json(); viaMode = m; return {j}; }
      httpFail = true; FEED_ERR[p] = 'HTTP '+r.status;
    }catch(e){ FEED_ERR[p] = e && e.name==='AbortError' ? 'timeout (server lambat atau diblokir)' : 'tidak bisa terhubung (diblokir, CORS, atau offline)'; }
    finally{ clearTimeout(to); }
  }
  return {httpFail};
}
async function fetchRange(p,a,b){
  const mk = lim => `https://site.api.espn.com/apis/site/v2/sports/${p}/scoreboard?${lim?'limit=1000&':''}dates=${ymd(Date.now()+a*864e5)}-${ymd(Date.now()+b*864e5)}`;
  let httpFail = false;
  for(const lim of [true,false]){
    const r = await getJson(p,mk(lim));
    if(r.j){
      const ev = r.j.events || [];
      if(ev.length>=900 && b-a>=7){ const m=Math.floor((a+b)/2); const [x,y]=await Promise.all([fetchRange(p,a,m),fetchRange(p,m+1,b)]); return (x||[]).concat(y||[]); }
      return ev;
    }
    if(r.httpFail) httpFail = true; else break;   // gagal jaringan: tidak perlu coba varian lain
  }
  if(httpFail && b-a>=14){
    const m = Math.floor((a+b)/2);
    const [x,y] = await Promise.all([fetchRange(p,a,m),fetchRange(p,m+1,b)]);
    return (x===null && y===null) ? null : (x||[]).concat(y||[]);
  }
  return null;
}
function teamLogo(t,s){
  if(!t) return '';
  return t.logo || (t.logos && t.logos[0] && t.logos[0].href) || (s==='bola' && t.id ? `https://a.espncdn.com/i/teamlogos/soccer/500/${t.id}.png` : '');
}
function toRow(e,[s,l,r,p,dur]){
  const cs = ((e.competitions||[])[0]||{}).competitors || [];
  const h = cs.find(x=>x.homeAway==='home'), a = cs.find(x=>x.homeAway==='away');
  const team = (s==='bola'||s==='basket') && h && a && h.team && a.team;
  return {g1: team ? teamLogo(h.team,s) : '', g2: team ? teamLogo(a.team,s) : '', s,l,r,
    t: team ? h.team.displayName+' vs '+a.team.displayName : e.name, at:Date.parse(e.date), d:dur*36e5, tba:false, u:'', p,
    st:(e.status&&e.status.type&&e.status.type.state)||''};
}
/* Jadwal lewat server (/api/schedule): ESPN per hari + TheSportsDB. Mengisi store liga; mengembalikan jumlah laga. */
async function loadExtra(feed,store,full){
  const [s,l,r,p,dur] = feed;
  if(s!=='bola' && s!=='basket') return 0;
  const c = new AbortController(), to = setTimeout(()=>c.abort(),(p==='soccer/eng.1'||p==='soccer/idn.1')?25000:29000);
  try{
    const res = await fetch('/api/schedule?p='+encodeURIComponent(p)+'&days='+(full?45:21)+'&fwd='+(full?400:60),{signal:c.signal});
    if(!res.ok){ let m='HTTP '+res.status; try{ const j=await res.json(); if(j&&j.error) m=j.error; }catch(e){} FEED_ERR[l+'#x']=m; return 0; }
    const j = await res.json(), keep = new Set();
    (j.events||[]).forEach(e=>{
      if(!e.at || e.st==='post') return;
      const key = 'x_'+e.id, old = store.get(key); keep.add(key);
      const row = {g1:e.g1||'',g2:e.g2||'',s,l,r,t:e.t,at:e.at,d:dur*36e5,tba:false,u:'',p,st:e.st||''};
      row.id = old ? old.id : ++_id; row.eid = key; store.set(key,row);
    });
    const lim = full ? Infinity : Date.now()+21*864e5;
    [...store.keys()].forEach(k=>{ if(String(k).startsWith('x_') && !keep.has(k) && store.get(k).at<=lim) store.delete(k); });
    return store.size;
  }catch(e){ FEED_ERR[l+'#x'] = e && e.name==='AbortError' ? 'timeout' : 'tidak terhubung'; return 0; }
  finally{ clearTimeout(to); }
}
/* Semua kompetisi di FEEDS menggunakan loader yang sama; full=true meminta seluruh rentang HORIZON. */
async function loadFeed(feed,full){
  const [s,l,r,p] = feed;
  if(!FEED_STATE[l]) FEED_STATE[l]='loading';
  const store = FEED_STORE[l] || (FEED_STORE[l]=new Map());
  // 1) Server /api/schedule (ESPN per hari + SofaScore + TheSportsDB): paling lengkap untuk beberapa minggu ke depan
  const srv = await loadExtra(feed,store,full);
  let espnOk = srv>0;
  // 2) Jadwal musim penuh langsung dari ESPN (rentang tanggal, seperti Premier League): SELALU dijalankan saat muat penuh
  //    supaya semua liga (Super League, J1, MLS, Saudi, dll) lengkap sampai akhir musim; saat muat ringan hanya jika server kosong.
  if(!srv || (full && p!=='soccer/idn.1')){
    const lists = await pool(chunksOf(p,-1,full?HORIZON:21).map(([a,b])=>()=>fetchRange(p,a,b)),4);
    if(lists.some(x=>x!==null)) espnOk = true;
    lists.forEach(ev=>(ev||[]).forEach(e=>{
      const key = e.id || (e.date+'|'+e.name), row = toRow(e,feed);
      if(!row.at || row.st==='post'){ store.delete(key); return; }
      const old = store.get(key); row.id = old ? old.id : ++_id; row.eid = key; store.set(key,row);
    }));
  }
  if(!espnOk && !store.size){ FEED_ERR[l]=FEED_ERR[p]||FEED_ERR[l+'#x']; if(FEED_STATE[l]==='loading') FEED_STATE[l]='fail'; return false; }
  if(store.size) delete FEED_ERR[l];
  // Jangan buang jadwal cadangan hanya karena feed mengembalikan sebagian laga.
  const fallback = MATCHES.filter(x=>x.s===s && x.l===l && !x.eid);
  const liveRows = [...store.values()];
  { const keepRows=[]; liveRows.forEach(x=>{ const dup = keepRows.some(y=>{ if(Math.abs(y.at-x.at)>36e5*30) return false; const pa=y.t.split(' vs '), pb=x.t.split(' vs ');
        return pa.length===2 && pb.length===2 && ((sameTeam(pa[0],pb[0])&&sameTeam(pa[1],pb[1])) || (sameTeam(pa[0],pb[1])&&sameTeam(pa[1],pb[0]))); });
      if(dup) store.delete(x.eid); else keepRows.push(x); });
    liveRows.length = 0; keepRows.forEach(x=>liveRows.push(x)); }
  const sameFixture = (a,b) => {
    if(!a || !b || !a.t || !b.t || Math.abs(a.at-b.at)>36e5*30) return false;
    const pa=a.t.split(' vs '), pb=b.t.split(' vs ');
    if(pa.length!==2 || pb.length!==2) return norm(a.t)===norm(b.t);
    return (sameTeam(pa[0],pb[0])&&sameTeam(pa[1],pb[1])) || (sameTeam(pa[0],pb[1])&&sameTeam(pa[1],pb[0]));
  };
  // Hanya ganti fallback kalau sumber langsung mengembalikan setidaknya sebanyak data cadangan.
  if(liveRows.length && liveRows.length>=fallback.length){
    for(let i=MATCHES.length-1;i>=0;i--) if(MATCHES[i].s===s && MATCHES[i].l===l && !MATCHES[i].eid) MATCHES.splice(i,1);
  }
  if(p==='soccer/idn.1' && liveRows.length){
    for(let i=MATCHES.length-1;i>=0;i--) if(MATCHES[i].l===l && MATCHES[i].eid) MATCHES.splice(i,1);
    try{ localStorage.setItem(SL_CACHE,JSON.stringify(liveRows)); }catch(e){}
  }
  liveRows.forEach(x=>{
    const duplicate=MATCHES.some(y=>y.s===s && y.l===l && sameFixture(y,x));
    if(!duplicate) MATCHES.push(x);
  });
  FEED_STATE[l] = store.size ? 'ok' : (fallback.length ? 'fallback' : 'empty');
  syncBlog();
  return true;
}
let renderTimer = 0;
function renderSoon(){ clearTimeout(renderTimer); renderTimer = setTimeout(softRender,800); }
function softRender(){
  const typing = document.activeElement && document.activeElement.tagName==='INPUT';
  if(location.hash!=='#profil' && !typing) render(true);
}
let refreshN = 0;
async function refresh(){
  if(loadInfo.busy) return;
  const full = refreshN++ % 8 === 0;
  loadInfo.busy = full; loadInfo.done = 0;
  let any = false;
  await pool(FEEDS.filter(f=>!STATIC_LEAGUES.has(f[1])).sort((a,b)=>(b[3]==='soccer/idn.1')-(a[3]==='soccer/idn.1')).map(f=>async()=>{ const ok = await loadFeed(f,full); if(ok) any = true; loadInfo.done++; renderSoon(); }),3);
  loadInfo.busy = false;
  if(any) lastLive = Date.now();
  softRender();
}
const SHEET = typeof SHEET_URL!=='undefined' ? SHEET_URL : '';
const FROM_BLOG = SHEET && typeof SCHEDULE_FROM!=='undefined' && SCHEDULE_FROM==='blog';
const LIVE_FEED = !CUSTOM_MODE && !FROM_BLOG && !(typeof USE_LIVE_FEED!=='undefined' && USE_LIVE_FEED===false);
if(LIVE_FEED){ refresh(); setInterval(refresh,900000); }   // tiap 15 menit
setInterval(softRender,60000); // sembunyikan laga selesai tiap 1 menit

/* Laga yang ada di blog Anda tapi tidak ada di jadwal liga otomatis ikut ditampilkan (lengkap dengan link-nya) */
function syncBlog(){
  if(!LIVE_FEED || !SHEET_MATCHES.length) return;
  for(let i=MATCHES.length-1;i>=0;i--) if(MATCHES[i].blog) MATCHES.splice(i,1);
  const byDay = new Map();
  MATCHES.forEach(x=>{ const k=Math.floor(x.at/864e5); (byDay.get(k)||byDay.set(k,[]).get(k)).push(x); });
  const near = b => { const k=Math.floor(b.at/864e5); return [k-1,k,k+1].flatMap(d=>byDay.get(d)||[]).filter(x=>x.s===b.s && Math.abs(x.at-b.at)<36e5*30); };
  SHEET_MATCHES.forEach(b=>{
    if(!alive(b)) return;
    const p = b.t.split(' vs ');
    const c = near(b);
    const dup = p.length===2 ? c.some(x=>{ const q=x.t.split(' vs '); return q.length===2 && ((sameTeam(p[0],q[0])&&sameTeam(p[1],q[1])) || (sameTeam(p[0],q[1])&&sameTeam(p[1],q[0]))); })
                             : (b.s!=='motogp' || c.length>0);
    if(dup) return;
    MATCHES.push(Object.assign({},b,{id:++_id,blog:true}));
  });
}

/* ===== Sumber jadwal: web blog Anda (SHEET_URL di data.js) =====
   Membaca data yang sama dengan blog: type, category, team1, team2, datetime, timezone, links.
   Link "GRATIS" tiap laga otomatis jadi tujuan tombol Tonton. Jadwal baru di blog ikut muncul sendiri. */
const TZH = {WIB:7,WITA:8,WIT:9};
function sportOf(r){
  const t = [r.category,r.title,r.team1,r.team2].join(' ').toLowerCase();
  if(/motogp|moto2|moto3/.test(t)) return 'motogp';
  if(/formula|\bf1\b|grand prix|\bgp\b/.test(t)) return 'f1';
  if(/\bufc\b|\bmma\b/.test(t)) return 'ufc';
  if(/nba|wnba|basket|ncaa/.test(t)) return 'basket';
  if(/voli|volley|badminton|tenis|tennis|futsal|rugby|cricket|baseball/.test(t)) return null;
  return 'bola';
}
function parseBlogLinks(raw){
  try{ return typeof raw==='string' ? JSON.parse(raw||'[]') : (raw||[]); }
  catch(e){ return []; }
}
// Jangan tampilkan tautan berbayar maupun bagian artikel kelebihan/kekurangan sebagai server.
function isExcludedBlogLink(link){
  const label = String(link && (link.text||link.title)||'').toLowerCase();
  return /link\s*resmi|berbayar|kelebihan|kekurangan/.test(label);
}
function allLinks(raw){
  const ls = parseBlogLinks(raw).filter(l=>l && l.url && !isExcludedBlogLink(l));
  // Bagian gratis menjadi sumber utama. Tautan lain yang tersisa diperlakukan sebagai server alternatif.
  return ls.map((l,i)=>({n:String(l.text||'').trim()||('Server '+(i+1)),u:l.url}));
}
function freeLink(raw){
  const ls = parseBlogLinks(raw).filter(l=>l && l.url && !isExcludedBlogLink(l));
  const f = ls.find(l=>/gratis|free/i.test(l.text||'')) || ls[0];
  return f ? f.url : '';
}
const LEAGUE_ALIAS = [[/saudi/i,'Saudi Pro League'],[/s[uü]per\s*lig\b|turki|turkey/i,'Super Lig Turki'],
  [/super\s*league|liga\s*1\b|bri\s*liga|liga\s*indonesia/i,'Super League'],[/premier\s*league|\bepl\b|liga\s*inggris/i,'Premier League'],
  [/la\s*liga|laliga|liga\s*spanyol/i,'La Liga'],[/serie\s*a\b|liga\s*italia/i,'Serie A'],[/bundesliga|liga\s*jerman/i,'Bundesliga'],
  [/ligue\s*1|liga\s*prancis/i,'Ligue 1'],[/europa\s*league|liga\s*europa/i,'Liga Europa'],[/conference|konferensi/i,'Liga Konferensi'],
  [/champions\s*league|liga\s*champions|\bucl\b/i,'Liga Champions'],[/\bmls\b/i,'MLS'],[/eredivisie/i,'Eredivisie'],[/championship/i,'Championship']];
function canonLeague(name,k){ if(k!=='bola') return name; const h = LEAGUE_ALIAS.find(a=>a[0].test(name)); return h ? h[1] : name; }
function rowToMatch(r){
  const type = String(r.type||'').trim().toLowerCase();
  if(type && type!=='match' && type!=='event') return null;
  const m = String(r.datetime||'').trim().match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}):(\d{2})/); if(!m) return null;
  const off = TZH[String(r.timezone||'WIB').trim().toUpperCase()] || 7;
  const at = Date.parse(`${m[1]}T${m[2]}:${m[3]}:00+${String(off).padStart(2,'0')}:00`); if(!at) return null;
  const k = sportOf(r); if(!k) return null;
  const cat = String(r.category||'').trim(), pm = cat.match(/\(([^)]+)\)\s*$/);
  const t1 = String(r.team1||'').trim(), t2 = String(r.team2||'').trim();
  const title = (t1&&t2) ? t1+' vs '+t2 : String(r.title||t1||t2).trim(); if(!title) return null;
  return {s:k,l:canonLeague((pm?cat.replace(pm[0],''):cat).trim()||'Lainnya',k),r:pm?pm[1]:'',t:title,tba:false,u:freeLink(r.links),v:allLinks(r.links),at,d:(k==='basket'?2.5:k==='ufc'?3:2)*36e5};
}
let sheetWhy = '';
async function fetchFeed(signal){
  /* Utamakan proxy same-origin agar browser tidak terkena CORS dari blog. */
  try{ const r = await fetch('/api/feed',{signal,headers:{'Accept':'application/json'}}); if(r.ok) return r; sheetWhy = 'proxy server: HTTP '+r.status; }
  catch(e){ sheetWhy = 'proxy server: tidak bisa terhubung'; }
  /* Cadangan langsung: tetap mendukung endpoint yang sudah mengizinkan CORS. */
  try{ const r = await fetch(SHEET,{signal,headers:{'Accept':'application/json'}}); if(r.ok) return r; sheetWhy += ' | langsung: HTTP '+r.status; }
  catch(e){ sheetWhy += ' | langsung: diblokir browser/CORS atau tidak ada internet'; }
  throw sheetWhy;
}
async function loadSheet(){
  const c = new AbortController(), to = setTimeout(()=>c.abort(),12000);
  try{
    const res = await fetchFeed(c.signal);
    let j; try{ j = await res.json(); }catch(e){ throw 'data bukan JSON yang valid'; }
    const rows = Array.isArray(j) ? j : (j.data||j.rows||[]);
    const ms = rows.map(rowToMatch).filter(Boolean);
    if(!ms.length) throw 'data terbaca ('+rows.length+' baris) tetapi tidak ada laga yang cocok. Kolom pertama: '+Object.keys(rows[0]||{}).join(', ');
    SHEET_MATCHES = ms; syncBlog(); sheetWhy = '';
    if(FROM_BLOG){ MATCHES.length = 0; Object.keys(LEAGUES).forEach(k=>LEAGUES[k]=[]); ms.forEach(x=>{ x.id=++_id; MATCHES.push(x); }); lastLive = Date.now(); }
    feedFail = false;
  }catch(e){ sheetWhy = typeof e==='string' ? e : 'data bukan JSON yang valid'; if(FROM_BLOG && !lastLive){ feedFail = true; feedWhy = sheetWhy; } }
  finally{ clearTimeout(to); }
  softRender();
}
if(SHEET){ loadSheet(); setInterval(loadSheet,120000); }
