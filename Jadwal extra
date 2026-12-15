/* jadwal-extra.js — jadwal bawaan TANPA API & TANPA loading (dimuat sesudah fixtures.js, sebelum app.js).
   Isi: Super League (Indonesia, pasangan laga PERKIRAAN), J1 League (jadwal resmi J.League), dan piala domestik 5 liga Eropa.
   Menambah entri ke FIXTURE_LEAGUES -> app.js otomatis menganggapnya liga "statis" (tidak ada fetch/loading).
   Format baris: [ISO, 'Tuan rumah', 'Tamu']  atau  [ISO, 'Judul', '', 1] untuk laga yang lawannya belum diundi. */
(function(){
if(typeof FIXTURE_LEAGUES==='undefined') return;
const DAY=864e5, t2d=t=>new Date(t).toISOString().slice(0,10), d2t=s=>Date.parse(s+'T00:00:00Z');

/* ---------- 1) Super League Indonesia: round-robin ganda dibuat sendiri (sisa pekan 16–34) ---------- */
const SL=['Arema FC','Bali United','Bhayangkara','Borneo FC','Dewa United','Garudayaksa','Isenmulang Kalteng','Java United','Madura United','Persebaya','Persib','Persija','Persijap','Persik Kediri','Persita','PSIM Yogyakarta','PSM Makassar','PSS Sleman'];
function rng(s){let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19;}return()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296;};}
function shuf(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function rr2(teams,r){const t=shuf(teams,r),n=t.length,h=n/2,f=[];
  for(let k=0;k<n-1;k++){const p=[];for(let i=0;i<h;i++){let a=t[i],b=t[n-1-i];if(i===0?k%2:(k+i)%2)[a,b]=[b,a];p.push([a,b]);}f.push(p);t.splice(1,0,t.pop());}
  const o=shuf(f.map((_,i)=>i),r),A=o.map(i=>f[i]);return A.concat(A.map(p=>p.map(([a,b])=>[b,a])));}
function genSL(){
  const rounds=rr2(SL,rng('Super League2026/27')), slots=[['2026-12-20',[0,0,1,1,1,1,2,2,2]],['2026-12-26',[0,0,0,0,0,1,1,1,1]]];
  const skip=new Set(['2027-03-12','2027-03-19','2027-03-26']);              // libur Lebaran & jeda FIFA
  for(let t=d2t('2027-01-15');slots.length<18;t+=7*DAY){const d=t2d(t); if(!skip.has(d)) slots.push([d,[0,0,1,1,1,1,2,2,2]]);}
  slots.push(['2027-06-05',[0,0,0,0,0,0,0,0,0]]);                              // pekan 34 serentak
  const tm=['08:30','12:00','08:30','08:30','12:00','12:00','08:30','12:00','12:00'], out=[], start=rounds.length-slots.length;  // jam UTC (15.30 & 19.00 WIB)
  slots.forEach(([d,off],i)=>(rounds[start+i]||[]).forEach(([a,b],m)=>out.push([t2d(d2t(d)+off[m]*DAY)+'T'+tm[m]+'Z',a,b])));
  return out;
}

/* ---------- 2) J1 League: pasangan laga RESMI MW20–MW38 (jam tayang perkiraan, waktu Jepang → UTC) ---------- */
const J1=[
['2026-12-19',`JEF United Chiba v Cerezo Osaka;Mito HollyHock v FC Tokyo;Nagoya Grampus v Sanfrecce Hiroshima;Avispa Fukuoka v Shimizu S-Pulse;V-Varen Nagasaki v Urawa Red Diamonds;Kashima Antlers v Tokyo Verdy;Vissel Kobe v Yokohama F Marinos;Gamba Osaka v Machida Zelvia;Kawasaki Frontale v Kashiwa Reysol;Kyoto Sanga v Fagiano Okayama`],
['2027-02-13/14',`Cerezo Osaka v Gamba Osaka;Kashima Antlers v Mito HollyHock;Kashiwa Reysol v Shimizu S-Pulse;Kyoto Sanga v Yokohama F Marinos;Machida Zelvia v JEF United Chiba;Nagoya Grampus v FC Tokyo;Sanfrecce Hiroshima v Fagiano Okayama;Vissel Kobe v Kawasaki Frontale;V-Varen Nagasaki v Avispa Fukuoka;Tokyo Verdy v Urawa Red Diamonds`],
['2027-02-20',`Avispa Fukuoka v Nagoya Grampus;Cerezo Osaka v Vissel Kobe;JEF United Chiba v Kawasaki Frontale;FC Tokyo v V-Varen Nagasaki;Mito HollyHock v Kashiwa Reysol;Fagiano Okayama v Gamba Osaka;Sanfrecce Hiroshima v Tokyo Verdy;Shimizu S-Pulse v Kyoto Sanga;Urawa Red Diamonds v Kashima Antlers;Yokohama F Marinos v Machida Zelvia`],
['2027-02-27',`JEF United Chiba v FC Tokyo;Gamba Osaka v Avispa Fukuoka;Kawasaki Frontale v Machida Zelvia;Kyoto Sanga v Tokyo Verdy;Mito HollyHock v Vissel Kobe;Nagoya Grampus v Urawa Red Diamonds;Fagiano Okayama v Kashima Antlers;Shimizu S-Pulse v Sanfrecce Hiroshima;V-Varen Nagasaki v Kashiwa Reysol;Yokohama F Marinos v Cerezo Osaka`],
['2027-03-06',`Avispa Fukuoka v Kashiwa Reysol;Cerezo Osaka v Sanfrecce Hiroshima;Gamba Osaka v Nagoya Grampus;Kashima Antlers v JEF United Chiba;Kawasaki Frontale v Urawa Red Diamonds;Kyoto Sanga v FC Tokyo;Machida Zelvia v Shimizu S-Pulse;Tokyo Verdy v Yokohama F Marinos;Vissel Kobe v Fagiano Okayama;V-Varen Nagasaki v Mito HollyHock`],
['2027-03-10',`JEF United Chiba v Tokyo Verdy;Kashiwa Reysol v Kyoto Sanga;Machida Zelvia v Kashima Antlers;Mito HollyHock v Cerezo Osaka;Nagoya Grampus v V-Varen Nagasaki;Fagiano Okayama v Yokohama F Marinos;Sanfrecce Hiroshima v Avispa Fukuoka;Shimizu S-Pulse v Kawasaki Frontale;Urawa Red Diamonds v FC Tokyo;Vissel Kobe v Gamba Osaka`],
['2027-03-13/14',`FC Tokyo v Cerezo Osaka;Gamba Osaka v V-Varen Nagasaki;Kashima Antlers v Sanfrecce Hiroshima;Kashiwa Reysol v Fagiano Okayama;Kyoto Sanga v Kawasaki Frontale;Machida Zelvia v Nagoya Grampus;Tokyo Verdy v Mito HollyHock;Vissel Kobe v Shimizu S-Pulse;Yokohama F Marinos v Avispa Fukuoka;JEF United Chiba v Urawa Red Diamonds`],
['2027-03-20/21',`Avispa Fukuoka v JEF United Chiba;Cerezo Osaka v Kyoto Sanga;Kashiwa Reysol v Tokyo Verdy;Kawasaki Frontale v FC Tokyo;Machida Zelvia v Mito HollyHock;Nagoya Grampus v Vissel Kobe;Sanfrecce Hiroshima v Gamba Osaka;V-Varen Nagasaki v Fagiano Okayama;Yokohama F Marinos v Urawa Red Diamonds;Shimizu S-Pulse v Kashima Antlers`],
['2027-04-03',`FC Tokyo v Avispa Fukuoka;Gamba Osaka v Kawasaki Frontale;Kashima Antlers v Yokohama F Marinos;Kashiwa Reysol v Cerezo Osaka;Kyoto Sanga v V-Varen Nagasaki;Mito HollyHock v JEF United Chiba;Fagiano Okayama v Nagoya Grampus;Urawa Red Diamonds v Shimizu S-Pulse;Tokyo Verdy v Machida Zelvia;Vissel Kobe v Sanfrecce Hiroshima`],
['2027-04-09/10',`Cerezo Osaka v Avispa Fukuoka;JEF United Chiba v Kyoto Sanga;FC Tokyo v Fagiano Okayama;Kawasaki Frontale v V-Varen Nagasaki;Machida Zelvia v Vissel Kobe;Nagoya Grampus v Kashima Antlers;Shimizu S-Pulse v Mito HollyHock;Urawa Red Diamonds v Kashiwa Reysol;Tokyo Verdy v Gamba Osaka;Yokohama F Marinos v Sanfrecce Hiroshima`],
['2027-04-16/17',`Sanfrecce Hiroshima v FC Tokyo;Avispa Fukuoka v Machida Zelvia;Cerezo Osaka v Kashima Antlers;Gamba Osaka v JEF United Chiba;Kawasaki Frontale v Tokyo Verdy;Mito HollyHock v Kyoto Sanga;Fagiano Okayama v Urawa Red Diamonds;Shimizu S-Pulse v Nagoya Grampus;V-Varen Nagasaki v Vissel Kobe;Yokohama F Marinos v Kashiwa Reysol`],
['2027-04-24',`FC Tokyo v Yokohama F Marinos;Kashima Antlers v Kyoto Sanga;Kashiwa Reysol v Gamba Osaka;Nagoya Grampus v Kawasaki Frontale;Fagiano Okayama v Cerezo Osaka;Sanfrecce Hiroshima v Machida Zelvia;Urawa Red Diamonds v Mito HollyHock;Tokyo Verdy v Shimizu S-Pulse;Vissel Kobe v Avispa Fukuoka;V-Varen Nagasaki v JEF United Chiba`],
['2027-04-29',`Avispa Fukuoka v Tokyo Verdy;Cerezo Osaka v V-Varen Nagasaki;JEF United Chiba v Sanfrecce Hiroshima;Kashima Antlers v Vissel Kobe;Kashiwa Reysol v FC Tokyo;Kawasaki Frontale v Mito HollyHock;Kyoto Sanga v Gamba Osaka;Shimizu S-Pulse v Fagiano Okayama;Urawa Red Diamonds v Machida Zelvia;Yokohama F Marinos v Nagoya Grampus`],
['2027-05-03',`FC Tokyo v Shimizu S-Pulse;Gamba Osaka v Kashima Antlers;Machida Zelvia v Kyoto Sanga;Mito HollyHock v Avispa Fukuoka;Nagoya Grampus v JEF United Chiba;Fagiano Okayama v Kawasaki Frontale;Sanfrecce Hiroshima v Urawa Red Diamonds;Tokyo Verdy v Cerezo Osaka;Vissel Kobe v Kashiwa Reysol;V-Varen Nagasaki v Yokohama F Marinos`],
['2027-05-09',`Avispa Fukuoka v Kyoto Sanga;Cerezo Osaka v Nagoya Grampus;JEF United Chiba v Shimizu S-Pulse;FC Tokyo v Tokyo Verdy;Kashima Antlers v Kawasaki Frontale;Kashiwa Reysol v Machida Zelvia;Mito HollyHock v Fagiano Okayama;Sanfrecce Hiroshima v V-Varen Nagasaki;Urawa Red Diamonds v Vissel Kobe;Yokohama F Marinos v Gamba Osaka`],
['2027-05-15',`Gamba Osaka v Mito HollyHock;Kawasaki Frontale v Yokohama F Marinos;Kyoto Sanga v Sanfrecce Hiroshima;Machida Zelvia v FC Tokyo;Nagoya Grampus v Kashiwa Reysol;Fagiano Okayama v JEF United Chiba;Shimizu S-Pulse v Cerezo Osaka;Urawa Red Diamonds v Avispa Fukuoka;Vissel Kobe v Tokyo Verdy;V-Varen Nagasaki v Kashima Antlers`],
['2027-05-22',`Avispa Fukuoka v Kashima Antlers;JEF United Chiba v Vissel Kobe;FC Tokyo v Gamba Osaka;Kawasaki Frontale v Cerezo Osaka;Mito HollyHock v Nagoya Grampus;Fagiano Okayama v Machida Zelvia;Sanfrecce Hiroshima v Kashiwa Reysol;Urawa Red Diamonds v Kyoto Sanga;Tokyo Verdy v V-Varen Nagasaki;Yokohama F Marinos v Shimizu S-Pulse`],
['2027-05-29',`Avispa Fukuoka v Kawasaki Frontale;Cerezo Osaka v Urawa Red Diamonds;FC Tokyo v Vissel Kobe;Gamba Osaka v Shimizu S-Pulse;Kashiwa Reysol v Kashima Antlers;Kyoto Sanga v Nagoya Grampus;Sanfrecce Hiroshima v Mito HollyHock;Tokyo Verdy v Fagiano Okayama;V-Varen Nagasaki v Machida Zelvia;Yokohama F Marinos v JEF United Chiba`],
['2027-06-06',`JEF United Chiba v Kashiwa Reysol;Kashima Antlers v FC Tokyo;Kawasaki Frontale v Sanfrecce Hiroshima;Machida Zelvia v Cerezo Osaka;Mito HollyHock v Yokohama F Marinos;Nagoya Grampus v Tokyo Verdy;Fagiano Okayama v Avispa Fukuoka;Shimizu S-Pulse v V-Varen Nagasaki;Urawa Red Diamonds v Gamba Osaka;Vissel Kobe v Kyoto Sanga`]
];
function genJ1(){
  const T=['05:00','06:00','07:00','10:00','05:00','06:00','07:00','10:00','06:00','10:00'], out=[];
  J1.forEach(([ds,txt],r)=>{
    const [d1,d2]=ds.split('/'), last=r===J1.length-1;
    txt.split(';').forEach((p,i)=>{
      const [a,b]=p.split(' v '); let d=d1;
      if(d2 && i>=6) d=d1.slice(0,8)+d2;                                           // 2 hari: 6 laga hari 1, sisanya hari 2
      const wk=new Date(d+'T00:00:00Z').getUTCDay(), tm=last?'05:00':(wk>0&&wk<6?'10:00':(d===d2?'05:00':T[i]));
      out.push([d+'T'+tm+'Z',a,b]);
    });
  });
  return out;
}

/* ---------- 3) Piala domestik 5 liga Eropa ---------- */
const tba=(d,t)=>[d+'T12:00Z',t,'',1];
const FA=`Brentford v Hull City;Sunderland v Middlesbrough;Ipswich Town v Bournemouth;Nottingham Forest v Liverpool;Wrexham v Watford;Leeds United v Crystal Palace;Grimsby Town v Reading;Sheffield United v Lincoln City;Wolves v Everton;Preston North End v West Ham;Aston Villa v Bristol City;Luton Town v Portsmouth;Southampton v Millwall;Leyton Orient v Chesterfield;Shrewsbury Town v Birmingham City;Leicester City v Wigan Athletic;Blackburn Rovers v Newcastle United;Norwich City v Derby County;Barnet v York City;Coventry City v Barrow;Blackpool v QPR;Mansfield Town v Tottenham;Exeter City v Manchester City;Newport County v Swansea City;Bradford City v Arsenal;Fulham v Brighton;MK Dons v Cardiff City;Charlton Athletic v Rotherham United;Crewe Alexandra v Notts County;Chelsea v Manchester United;West Brom v Stoke City;Bolton Wanderers v Burnley`.split(';');
const faR3=FA.map((p,i)=>{const [a,b]=p.split(' v ');const big=i===29?'2027-01-10T16:30Z':(i===3?'2027-01-10T14:00Z':'2027-01-'+(i<22?'09':'10')+'T'+['12:30','15:00','15:00','17:30'][i%4]+'Z');return [big,a,b];});

Object.assign(FIXTURE_LEAGUES,{
 'Super League':{r:'Indonesia',est:true,estFrom:'2026-12-16',p:'soccer/idn.1',m:genSL()},
 'J1 League':{r:'Jepang',est:false,p:'soccer/jpn.1',m:genJ1()},
 'EFL Cup':{r:'Inggris',est:false,p:'soccer/eng.league_cup',m:[
   tba('2027-01-13','Carabao Cup · Semifinal leg 1 (pekan 11 Jan)'),tba('2027-02-03','Carabao Cup · Semifinal leg 2 (pekan 1 Feb)'),
   ['2027-03-21T16:30Z','Carabao Cup · FINAL · Wembley','',1]]},
 'FA Cup':{r:'Inggris',est:true,estFrom:'2027-01-01',p:'soccer/eng.fa',m:faR3.concat([
   tba('2027-02-14','FA Cup · Putaran 4 (13–14 Feb)'),tba('2027-03-07','FA Cup · Putaran 5 (6–7 Mar)'),tba('2027-04-04','FA Cup · Perempat final (3–4 Apr)'),
   tba('2027-04-25','FA Cup · Semifinal · Wembley (24–25 Apr)'),['2027-05-22T16:30Z','FA Cup · FINAL · Wembley','',1]])},
 'Copa del Rey':{r:'Spanyol',est:false,p:'soccer/esp.copa_del_rey',m:[
   tba('2027-01-06','Copa del Rey · Babak 16 besar (undian 18 Des)'),tba('2027-01-13','Copa del Rey · Perempat final'),
   tba('2027-02-10','Copa del Rey · Semifinal leg 1'),tba('2027-03-03','Copa del Rey · Semifinal leg 2'),['2027-04-24T19:00Z','Copa del Rey · FINAL · La Cartuja, Sevilla','',1]]},
 'DFB-Pokal':{r:'Jerman',est:true,estFrom:'2027-01-01',p:'soccer/ger.dfb_pokal',m:[
   ['2027-02-03T19:45Z','Augsburg','Bayern Munich'],['2027-02-03T17:30Z','Holstein Kiel','Stuttgart'],
   ['2027-02-10T19:45Z','Darmstadt','RB Leipzig'],['2027-02-10T17:30Z','Eintracht Frankfurt','Freiburg'],
   tba('2027-04-21','DFB-Pokal · Semifinal (20–21 Apr)'),['2027-05-29T18:00Z','DFB-Pokal · FINAL · Berlin','',1]]},
 'Coupe de France':{r:'Prancis',est:false,p:'soccer/fra.coupe_de_france',m:[
   tba('2026-12-20','Coupe de France · 32 besar (19–21 Des, klub Ligue 1 masuk)'),tba('2027-01-09','Coupe de France · 16 besar'),tba('2027-02-03','Coupe de France · 8 besar'),
   tba('2027-03-03','Coupe de France · Perempat final'),tba('2027-04-21','Coupe de France · Semifinal'),tba('2027-05-15','Coupe de France · FINAL · Stade de France')]},
 'Coppa Italia':{r:'Italia',est:false,p:'soccer/ita.coppa_italia',m:[
   ['2026-12-16T20:00Z','Napoli','Fiorentina'],tba('2027-01-13','Coppa Italia · Babak 16 besar (laga sisa)'),
   tba('2027-02-03','Coppa Italia · Perempat final (3 Feb)'),tba('2027-02-10','Coppa Italia · Perempat final (10 Feb)'),
   tba('2027-03-03','Coppa Italia · Semifinal leg 1'),tba('2027-04-21','Coppa Italia · Semifinal leg 2'),['2027-05-19T19:00Z','Coppa Italia · FINAL · Roma','',1]]}
});
})();
