/* =====================================================================
   jadwal-liga.js  —  JADWAL LIGA BUATAN SENDIRI (tanpa API)
   Dipakai untuk liga sepak bola selain Premier League & Super League.
   Isi: daftar klub musim 2026/27 + kalender liga -> dibuat jadwal kandang-tandang
   (round-robin ganda) sampai pekan terakhir musim.
   CATATAN: pasangan laga & jam tayang adalah PERKIRAAN (bukan jadwal resmi liga).
   Cara tambah liga: salin satu blok di LIGA_GEN, isi klub + tanggal.
   ===================================================================== */
(function(){
const DAY = 864e5;
const d2t = s => Date.parse(s + 'T00:00:00Z');
const t2d = t => new Date(t).toISOString().slice(0, 10);

/* Pola jam tayang: [selisih hari dari hari Sabtu, 'JJ:MM' waktu setempat]. Satu pola = satu pekan penuh. */
const PAT = {
  laliga: [[-1,'21:00'],[0,'14:00'],[0,'16:15'],[0,'18:30'],[0,'21:00'],[1,'14:00'],[1,'16:15'],[1,'18:30'],[1,'21:00'],[1,'21:00']],
  seriea: [[-1,'20:45'],[0,'15:00'],[0,'18:00'],[0,'20:45'],[1,'12:30'],[1,'15:00'],[1,'18:00'],[1,'20:45'],[1,'15:00'],[1,'20:45']],
  buli:   [[-1,'20:30'],[0,'15:30'],[0,'15:30'],[0,'15:30'],[0,'15:30'],[0,'18:30'],[1,'15:30'],[1,'17:30'],[1,'19:30']],
  ligue1: [[-1,'20:45'],[0,'17:00'],[0,'19:00'],[0,'21:05'],[1,'13:00'],[1,'15:00'],[1,'17:15'],[1,'20:45'],[1,'15:00']],
  ere:    [[-1,'20:00'],[0,'18:15'],[0,'20:00'],[1,'12:15'],[1,'14:30'],[1,'16:45'],[1,'14:30'],[1,'20:00'],[1,'16:45']],
  por:    [[-1,'20:30'],[0,'18:00'],[0,'20:30'],[1,'15:30'],[1,'18:00'],[1,'20:30'],[1,'18:00'],[1,'20:30'],[-1,'20:30']],
  mid:    [[0,'20:30'],[0,'21:00'],[0,'18:30'],[0,'20:45'],[1,'19:00']]
};
/* Selisih zona waktu setempat terhadap UTC (musim dingin / musim panas; waktu musim panas mulai 28 Mar 2027) */
const TZ = { cet: [1, 2], wet: [0, 1] };
const tzOf = (z, day) => TZ[z][day >= '2027-03-28' ? 1 : 0];

/* ---------------- DATA LIGA ----------------
   n      : jumlah pekan yang dibuat (sisa musim setelah jadwal resmi bawaan di app.js)
   from/to: tanggal Sabtu pertama & terakhir yang boleh dipakai
   skip   : rentang tanggal libur (jeda internasional, libur Natal, dll)
   last   : [selisih hari, jam] untuk pekan terakhir (semua laga serentak), atau null  */
const LIGA_GEN = [
  { l:'La Liga', r:'Spanyol', z:'cet', pat:'laliga', n:21, from:'2027-01-02', to:'2027-05-29', skip:[['2027-03-25','2027-03-31']], last:[1,'21:00'],
    teams:['Alaves','Athletic Bilbao','Atletico Madrid','Barcelona','Celta Vigo','Deportivo La Coruna','Elche','Espanyol','Getafe','Levante','Malaga','Osasuna','Racing Santander','Rayo Vallecano','Real Betis','Real Madrid','Real Sociedad','Sevilla','Valencia','Villarreal'] },
  { l:'Serie A', r:'Italia', z:'cet', pat:'seriea', n:22, from:'2027-01-02', to:'2027-05-29', skip:[['2027-03-25','2027-03-31']], last:[1,'20:45'],
    teams:['AC Milan','Atalanta','Bologna','Cagliari','Como','Fiorentina','Frosinone','Genoa','Inter','Juventus','Lazio','Lecce','Monza','Napoli','Parma','Roma','Sassuolo','Torino','Udinese','Venezia'] },
  { l:'Bundesliga', r:'Jerman', z:'cet', pat:'buli', n:18, from:'2027-01-09', to:'2027-05-22', skip:[['2027-03-25','2027-03-31']], last:[0,'15:30'],
    teams:['Augsburg','Bayern Munich','Dortmund','Eintracht Frankfurt','Elversberg','Freiburg','Gladbach','Hamburg','Hoffenheim','Koln','Leverkusen','Mainz','Paderborn','RB Leipzig','Schalke','Stuttgart','Union Berlin','Werder Bremen'] },
  { l:'Ligue 1', r:'Prancis', z:'cet', pat:'ligue1', n:16, from:'2027-01-09', to:'2027-05-22', skip:[['2027-03-25','2027-03-31']], last:[0,'21:00'],
    teams:['Angers','Auxerre','Brest','Le Havre','Le Mans','Lens','Lille','Lorient','Lyon','Marseille','Monaco','Nice','Paris FC','PSG','Rennes','Strasbourg','Toulouse','Troyes'] },
  { l:'Eredivisie', r:'Belanda', z:'cet', pat:'ere', n:18, from:'2026-12-19', to:'2027-05-22', skip:[['2026-12-23','2027-01-07'],['2027-03-25','2027-03-31']], last:[1,'14:30'],
    teams:['ADO Den Haag','Ajax','AZ Alkmaar','Cambuur','Excelsior','Feyenoord','Fortuna Sittard','Go Ahead Eagles','Groningen','Heerenveen','NEC Nijmegen','PEC Zwolle','PSV','Sparta Rotterdam','Telstar','Twente','Utrecht','Willem II'] },
  { l:'Liga Portugal', r:'Portugal', z:'wet', pat:'por', n:19, from:'2026-12-19', to:'2027-05-15', skip:[['2026-12-26','2027-01-01'],['2027-03-25','2027-03-31']], last:[1,'20:30'],
    teams:['Academico de Viseu','Alverca','Arouca','Benfica','Braga','Casa Pia','Estoril','Estrela da Amadora','Famalicao','Gil Vicente','Maritimo','Moreirense','Nacional','Porto','Rio Ave','Santa Clara','Sporting CP','Vitoria Guimaraes'] }
];

/* Acak yang selalu sama untuk liga yang sama (hasil jadwal tidak berubah tiap dibuka) */
function rng(seed){ let h = 1779033703 ^ seed.length; for (let i = 0; i < seed.length; i++){ h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
  return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
function shuffle(a, r){ a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* Round-robin ganda (metode lingkaran): setiap klub bertemu semua klub lain, kandang & tandang */
function doubleRoundRobin(teams, r){
  const t = shuffle(teams, r); if (t.length % 2) t.push(null);
  const n = t.length, half = n / 2, first = [];
  for (let k = 0; k < n - 1; k++){
    const pairs = [];
    for (let i = 0; i < half; i++){
      let a = t[i], b = t[n - 1 - i]; if (!a || !b) continue;
      if (i === 0 ? k % 2 === 1 : (k + i) % 2 === 1) [a, b] = [b, a];
      pairs.push([a, b]);
    }
    first.push(pairs); t.splice(1, 0, t.pop());
  }
  const order = shuffle(first.map((_, i) => i), r);               // urutan pekan diacak, putaran kedua mengikuti
  const A = order.map(i => first[i]), B = A.map(p => p.map(([a, b]) => [b, a]));
  return A.concat(B);
}

/* Pilih tanggal pekan: Sabtu mingguan dalam rentang, buang yang libur; kelebihan dibuang merata, kekurangan diisi tengah pekan */
function pickSlots(c){
  const inSkip = s => c.skip.some(([a, b]) => s >= a && s <= b);
  let all = []; for (let t = d2t(c.from); t <= d2t(c.to); t += 7 * DAY){ const s = t2d(t); if (!inSkip(s)) all.push({ d: s, mid: false }); }
  if (all.length > c.n){
    const rm = all.length - c.n, drop = new Set();
    for (let j = 0; j < rm; j++) drop.add(Math.min(all.length - 2, Math.max(1, Math.round((j + 1) * all.length / (rm + 1)))));
    all = all.filter((_, i) => !drop.has(i));
  }
  let need = c.n - all.length, k = 0;
  while (need > 0 && k < 200){ k++;
    const base = all[Math.min(all.length - 2, Math.max(0, Math.round(k * all.length / (need + k)) % all.length))];
    const d = t2d(d2t(base.d) + 4 * DAY);                          // hari Rabu sesudah Sabtu itu
    if (!all.some(x => x.d === d) && !inSkip(d) && d < c.to){ all.push({ d, mid: true }); need--; }
  }
  return all.sort((a, b) => a.d < b.d ? -1 : 1).slice(0, c.n);
}

function build(c){
  const r = rng(c.l + '2026/27'), rounds = doubleRoundRobin(c.teams, r), per = c.teams.length / 2;
  const slots = pickSlots(c), out = [], total = rounds.length, start = total - slots.length;   // ambil pekan paling akhir dari musim
  slots.forEach((s, i) => {
    const pairs = rounds[start + i] || [], isLast = i === slots.length - 1, pat = s.mid ? PAT.mid : PAT[c.pat];
    pairs.forEach((p, m) => {
      const [off, hm] = isLast && c.last ? c.last : pat[m % pat.length];
      const day = t2d(d2t(s.d) + off * DAY), z = tzOf(c.z, day);
      const at = Date.parse(day + 'T' + hm + ':00Z') - z * 36e5;
      out.push({ s:'bola', l:c.l, r:c.r, t:p[0] + ' vs ' + p[1], at, gen:true });
    });
  });
  return out;
}

const FIX = []; LIGA_GEN.forEach(c => { try { build(c).forEach(x => FIX.push(x)); } catch (e) {} });
self.GEN_FIXTURES = FIX;                                            // dibaca app.js
self.GEN_LEAGUES = new Set(LIGA_GEN.map(c => c.l));
})();
