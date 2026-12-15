/* Jadwal piala musim 2026/27, ditulis manual (tanpa API). Disusun 16 Des 2026.
   Format tiap laga: 'YYYY-MM-DD HH:MM|Tuan rumah|Tamu'  (jam LOKAL negara itu; selisih UTC ada di kolom z)
   Tanpa jam ('YYYY-MM-DD|Keterangan') = jam/lawan belum ditentukan. Edit di sini kalau ada jadwal baru. */
const CUPS = [
{l:'Carabao Cup',r:'Inggris',z:'+00:00',m:[
'2026-12-16 19:30|Crystal Palace|Sunderland','2026-12-16 20:00|Liverpool|Bournemouth','2026-12-17 20:00|Fleetwood Town|Everton',
'2027-01-11|Semifinal leg 1 (pekan 11 Jan)','2027-02-01|Semifinal leg 2 (pekan 1 Feb)','2027-03-21|Final Carabao Cup · Wembley']},
{l:'FA Cup',r:'Inggris',z:'+00:00',m:[
'2027-01-08 19:30|Leicester City|Wigan Athletic','2027-01-08 19:30|Southampton|Millwall','2027-01-08 19:30|Wolves|Everton','2027-01-08 19:45|Bradford City|Arsenal',
'2027-01-09 12:15|Bolton Wanderers|Burnley','2027-01-09 12:15|Shrewsbury Town|Birmingham City','2027-01-09 12:15|Sunderland|Middlesbrough',
'2027-01-09 15:00|Ipswich Town|Bournemouth','2027-01-09 15:00|Grimsby Town|Reading','2027-01-09 15:00|Sheffield United|Lincoln City','2027-01-09 15:00|Preston|West Ham','2027-01-09 15:00|Luton Town|Portsmouth','2027-01-09 15:00|Leyton Orient|Chesterfield','2027-01-09 15:00|Norwich City|Derby County','2027-01-09 15:00|Barnet|York City','2027-01-09 15:00|Blackpool|QPR','2027-01-09 15:00|Newport County|Swansea City','2027-01-09 15:00|Fulham|Brighton','2027-01-09 15:00|MK Dons|Cardiff City','2027-01-09 15:00|Charlton|Rotherham','2027-01-09 15:00|Crewe Alexandra|Notts County','2027-01-09 15:00|West Brom|Stoke City',
'2027-01-09 17:15|Wrexham|Watford','2027-01-09 17:15|Nottingham Forest|Liverpool','2027-01-09 17:45|Aston Villa|Bristol City','2027-01-09 17:45|Leeds|Crystal Palace','2027-01-09 20:00|Exeter City|Man City',
'2027-01-10 12:00|Coventry|Barrow','2027-01-10 13:30|Mansfield Town|Tottenham','2027-01-10 14:30|Brentford|Hull City','2027-01-10 16:30|Chelsea|Man United','2027-01-11 19:30|Blackburn|Newcastle',
'2027-02-13|FA Cup putaran ke-4','2027-05-22|Final FA Cup · Wembley']},
{l:'Copa del Rey',r:'Spanyol',z:'+01:00',m:[
'2026-12-16 19:00|Girona|Alavés','2026-12-16 19:00|Castellón|Albacete','2026-12-16 19:00|Reus|Real Sociedad','2026-12-16 21:00|Mirandés|Deportivo','2026-12-16 21:00|Arosa|Atlético Madrid','2026-12-16 21:00|Rayo Majadahonda|Osasuna','2026-12-16 21:00|Sant Andreu|Valencia',
'2026-12-17 19:00|Cádiz|Sporting Gijón','2026-12-17 19:00|Andorra|Tenerife','2026-12-17 21:00|Granada|Athletic Club','2026-12-17 21:00|Real Ávila|Real Madrid',
'2027-01-06|16 besar (5–7 Jan, undian 18 Des)','2027-01-13|Perempat final','2027-02-10|Semifinal leg 1','2027-03-03|Semifinal leg 2','2027-04-24|Final Copa del Rey · Sevilla']},
{l:'Supercopa de España',r:'Spanyol',z:'+03:00',m:[
'2027-02-02 22:00|Barcelona|Atlético Madrid','2027-02-03 22:00|Real Sociedad|Real Madrid','2027-02-06|Final Supercopa · Istanbul']},
{l:'Coppa Italia',r:'Italia',z:'+01:00',m:[
'2026-12-16 21:00|Napoli|Fiorentina','2027-01-12 21:00|Roma|Hellas Verona','2027-01-13 21:00|AC Milan|Monza','2027-01-26 21:00|Atalanta|Udinese',
'2027-02-03|Perempat final (3 & 10 Feb)','2027-03-03|Semifinal leg 1','2027-04-21|Semifinal leg 2','2027-05-19|Final Coppa Italia']},
{l:'Supercoppa Italiana',r:'Italia',z:'+01:00',m:['2026-12-22 21:00|Inter|Lazio']},
{l:'DFB Pokal',r:'Jerman',z:'+01:00',m:[
'2027-02-02|Augsburg vs Bayern München','2027-02-02|Eintracht Frankfurt vs Freiburg','2027-02-02|Darmstadt vs RB Leipzig','2027-02-02|Holstein Kiel vs Stuttgart',
'2027-04-20|Semifinal (20/21 Apr)','2027-05-29|Final DFB Pokal · Berlin']},
{l:'Franz Beckenbauer Supercup',r:'Jerman',z:'+02:00',m:[]},
{l:'Coupe de France',r:'Prancis',z:'+01:00',m:[
'2026-12-18 18:00|Nice|Toulouse','2026-12-18 18:00|Nîmes|Cannes','2026-12-18 20:45|Strasbourg|Oberlauterbach','2026-12-18 20:45|Versailles|Nantes','2026-12-18 20:45|Bayonne|Angers','2026-12-18 20:45|Stade Bordelais|Lorient','2026-12-18 20:45|Clermont|Red Star','2026-12-18 21:00|Pontarlier|Saint-Étienne',
'2026-12-19 13:00|Les Ulis|Saint-Ouen-l’Aumône','2026-12-19 13:00|Thaon|Quevilly Rouen','2026-12-19 15:30|Montpellier|La Tamponnaise','2026-12-19 15:30|Chambly|Épinal','2026-12-19 15:30|Reims|Rouen','2026-12-19 15:30|Limonest|Annecy','2026-12-19 15:30|Saint-Pryvé|Orléans','2026-12-19 18:00|Lannion|Le Mans','2026-12-19 18:00|Cosne|Auxerre','2026-12-19 18:00|Saint-Paul-en-Jarez|Troyes','2026-12-19 18:00|Racing Club de France|Le Havre','2026-12-19 18:00|Châteaubriant|Brest','2026-12-19 21:00|Saint-Pierre de Milizac|PSG',
'2026-12-20 14:45|Castanet|Marseille','2026-12-20 14:45|Lyon|Nancy','2026-12-20 14:45|Valenciennes|Lille','2026-12-20 14:45|Paris FC|Sochaux','2026-12-20 14:45|Sablé|Rennes','2026-12-20 17:30|Riviera FC|Monaco','2026-12-20 17:30|Fleury|Concarneau','2026-12-20 17:30|Marseille Endoume|Bourg-en-Bresse','2026-12-20 17:30|Bressuire|Anglet','2026-12-20 17:30|Saint-Omer|Racing Besançon','2026-12-20 21:00|Lens|Reipertswiller',
'2027-05-15|Final Coupe de France']},
{l:'Trophée des Champions',r:'Prancis',z:'+01:00',m:[]}
];
