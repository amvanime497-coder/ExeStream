/* =====================================================================
   data.js  —  DIISI OLEH DEVELOPER (bukan user)
   Semua link tontonan diatur di sini. User hanya menekan tombol "Tonton".
   ===================================================================== */

// Halaman utama web Anda. Dipakai kalau sebuah laga belum punya link sendiri.
const BLOG_URL = 'https://heylinktasriadibola2.blogspot.com/';

// Sumber jadwal: data yang sama dengan blog Anda. Jadwal baru di blog otomatis muncul di sini,
// dan link "GRATIS" tiap laga otomatis dipakai tombol Tonton. Kosongkan ('') untuk mematikan.
const SHEET_URL = 'https://match.linktasriadi.my.id';

// Dari mana JADWAL diambil:
//  'auto' = jadwal liga otomatis (Premier League dll. berjalan terus sepanjang musim, laga selesai hilang,
//           laga baru muncul sendiri). Link gratis dicari di blog lewat nama tim, kalau tidak ada dipakai
//           LEAGUE_LINKS di bawah, kalau tidak ada juga dipakai BLOG_URL.
//  'blog' = jadwal persis seperti di blog saja (laga baru harus Anda tambahkan di blog).
const SCHEDULE_FROM = 'auto';

// Link per LIGA (dipakai semua laga di liga itu). Boleh dikosongkan.
const LEAGUE_LINKS = {
  // 'Premier League': 'https://heylinktasriadibola2.blogspot.com/p/premier-league.html',
  // 'La Liga':        'https://heylinktasriadibola2.blogspot.com/p/la-liga.html',
  // 'NBA':            'https://heylinktasriadibola2.blogspot.com/p/nba.html',
};

// Link per PERTANDINGAN (paling diutamakan). Tulis judul persis seperti di jadwal.
const MATCH_LINKS = {
  // 'Arsenal vs Bournemouth': 'https://heylinktasriadibola2.blogspot.com/2026/12/arsenal-vs-bournemouth.html',
  // 'Real Madrid vs Osasuna': 'https://heylinktasriadibola2.blogspot.com/2026/12/real-madrid-vs-osasuna.html',
};

// Urutan pencarian link: MATCH_LINKS -> LEAGUE_LINKS -> BLOG_URL

/* ---------------------------------------------------------------------
   JADWAL SENDIRI (opsional). Kalau diisi, jadwal bawaan diganti total
   dan pembaruan otomatis dari internet dimatikan, jadi jadwal PERSIS
   sama dengan web Anda. Jam dalam WIB.
   Format: [olahraga, liga, negara, judul, 'YYYY-MM-DD HH:MM', link (opsional)]
   olahraga: 'bola' | 'basket' | 'f1' | 'motogp' | 'ufc'
   --------------------------------------------------------------------- */
const CUSTOM_SCHEDULE = [
  // ['bola','Premier League','Inggris','Arsenal vs Bournemouth','2026-12-13 21:00','https://heylinktasriadibola2.blogspot.com/2026/12/arsenal-vs-bournemouth.html'],
  // ['bola','La Liga','Spanyol','Real Madrid vs Osasuna','2026-12-14 03:00'],
];
