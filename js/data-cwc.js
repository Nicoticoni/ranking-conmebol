// CONMEBOL ranking pathway to the FIFA Club World Cup 2029.
// Cycle: Copa Libertadores 2025, 2026, 2027, 2028 (group stage onwards).
//
// Points per year come from js/data-cwc-history.js (calculated from ESPN results).
// CWC_PRESS keeps the 2025+2026 totals published by the press, shown for comparison
// where they differ, plus per-club notes. Checked 16-dic-2026: every figure agrees with ours.
// Not used, with the reason:
//  - Rosario3 adds the +3 for the 2027 group stage into its 2025-26 totals (Fluminense 31, Peñarol 29,
//    Platense 27, Rosario Central 23, Boca 13, Belgrano 3, Argentinos 3). We show those 3 points too,
//    but in the 2027 column (rules.js pre-awards them to direct group-stage entrants).
//  - 365Scores: Palmeiras 82 (pre-final figure), Flamengo 83 (counts the title as an extra round),
//    Independiente del Valle 37 (ESPN results give 11 + 29 = 40), Olimpia 11 (did not play 2026).
window.CWC_SOURCES = {
  r3:  { label: "Rosario3, 28-nov-2026 (tras la final)", url: "https://www.rosario3.com/deportes/como-quedo-la-carrera-por-la-clasificacion-al-mundial-de-clubes-2029-tras-la-final-de-la-libertadores-20261128-0034.html" },
  eu:  { label: "El Universo, 28-nov-2026 (previo a la final)", url: "https://www.eluniverso.com/deportes/futbol/asi-esta-la-clasificacion-de-la-conmebol-para-el-proximo-mundial-de-clubes-despues-de-la-final-de-la-copa-libertadores-2026-ganada-por-palmeiras-nota/" },
  s365: { label: "365Scores, tabla completa (actualizada tras la final 2026)", url: "https://www.365scores.com/es/news/mundial-de-clubes-ranking-conmebol/" },
  sel: { label: "Stop en Línea, 21-ago-2026", url: "https://www.stopenlinea.com.ar/noticias/2026/08/21/96631-ranking-conmebol-para-el-mundial-de-clubes-2029-asi-esta-la-clasificacion" },
};

window.CWC_CONFIG = {
  edition: "Mundial de Clubes FIFA 2029",
  cycle: [2025, 2026, 2027, 2028],
  currentYear: 2027,
  rankingSlots: 2,
  maxPerCountry: 2, // champions are exempt; ranking slots cannot push a country above 2
  points: { participation: 3, win: 3, draw: 1, advance: 3 },
  // Libertadores champions of the cycle (qualify directly, outside the ranking)
  champions: { 2025: "flamengo", 2026: "palmeiras" },
};

window.CWC_PRESS = [
  { club: "palmeiras",   pts: 85, src: "eu" },
  { club: "flamengo",    pts: 80, src: "r3" },
  { club: "estudiantes", pts: 62, src: "r3", note: "Juega la Sudamericana 2027: no suma puntos ese año" },
  { club: "ldu",         pts: 61, src: "r3" },
  { club: "idv",         pts: 40, src: "r3" },
  { club: "racing",      pts: 35, src: "r3", note: "No juega la Libertadores 2027" },
  { club: "cerro",       pts: 34, src: "r3" },
  { club: "fluminense",  pts: 28, src: "s365" },
  { club: "penarol",     pts: 26, src: "s365" },
  { club: "platense",    pts: 24, src: "s365" },
  { club: "saopaulo",    pts: 25, src: "eu" },
  { club: "corinthians", pts: 25, src: "eu" },
  { club: "indriv",      pts: 24, src: "r3" },
  { club: "velez",       pts: 24, src: "r3" },
  { club: "universitario", pts: 24, src: "sel" },
  { club: "river",       pts: 23, src: "r3" },
  { club: "central",     pts: 20, src: "s365" },
  { club: "nacional",    pts: 21, src: "sel" },
  { club: "botafogo",    pts: 21, src: "sel" },
  { club: "libertad",    pts: 20, src: "sel" },
  { club: "ucatolica",   pts: 20, src: "sel" },
  { club: "mirassol",    pts: 20, src: "sel" },
  { club: "cruzeiro",    pts: 18, src: "sel" },
  { club: "coquimbo",    pts: 18, src: "sel" },
  { club: "atlnacional", pts: 17, src: "sel" },
  { club: "internacional", pts: 17, src: "sel" },
  { club: "bolivar",     pts: 17, src: "sel" },
  { club: "cristal",     pts: 16, src: "sel" },
  { club: "fortaleza",   pts: 15, src: "sel" },
  { club: "ccordoba",    pts: 14, src: "r3" },
  { club: "barcelona",   pts: 13, src: "eu" },
  { club: "boca",        pts: 10, src: "s365" },
  { club: "udechile",    pts: 13, src: "sel" },
  { club: "lanus",       pts: 12, src: "r3" },
  { club: "ucv",         pts: 12, src: "sel" },
  { club: "santafe",     pts: 11, src: "sel" },
  { club: "medellin",    pts: 10, src: "sel" },
  { club: "espn-5489",   pts: 14, src: "s365" },
  { club: "bahia",       pts: 10, src: "sel" },
  { club: "bucaramanga", pts: 9,  src: "sel" },
  { club: "bulobulo",    pts: 9,  src: "sel" },
  { club: "colocolo",    pts: 8,  src: "sel" },
  { club: "olimpia",     pts: 8,  src: "sel" },
  { club: "alianza",     pts: 8,  src: "sel" },
  { club: "talleres",    pts: 7,  src: "r3" },
  { club: "laguaira",    pts: 6,  src: "sel" },
  { club: "alwaysready", pts: 6,  src: "sel" },
  { club: "carabobo",    pts: 4,  src: "sel" },
  { club: "junior",      pts: 7,  src: "s365" },
  { club: "cusco",       pts: 4,  src: "s365" },
  { club: "tachira",     pts: 3,  src: "sel" },
];
