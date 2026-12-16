// Ranking de Clubes CONMEBOL.
// Official edition published 14-dic-2026 (used for 2027 draws), plus the previous edition
// (published dic-2025) for movement arrows. Points are null where no public text source
// was found: the official top-30 is only published as an image/PDF.
// Fill gaps from https://www.conmebol.com (Ranking de Clubes) when available.
window.CONMEBOL_SOURCES = {
  inf26: { label: "Infobae, 14-dic-2026", url: "https://www.infobae.com/deportes/2026/12/14/la-conmebol-actualizo-el-ranking-con-los-mejores-30-equipos-de-la-libertadores-como-quedaron-boca-y-river-tras-sus-titulos/" },
  infpe: { label: "Infobae Perú, 15-dic-2026", url: "https://www.infobae.com/peru/deportes/2026/12/16/asi-quedaron-los-clubes-peruanos-en-el-ranking-conmebol-2026-tres-equipos-estan-en-el-top-50/" },
  m60:   { label: "Minuto60", url: "https://www.minuto60.com/deportes/ranking-conmebol-nacional-america-junior-mejores-colombianos/20975" },
  espn25:{ label: "ESPN, 15-dic-2025", url: "https://www.espn.cl/futbol/copa-libertadores/nota/_/id/16088042/asi-quedo-el-ranking-de-clubes-de-conmebol-2026" },
};

window.CONMEBOL_CONFIG = {
  edition: "Ranking de Clubes CONMEBOL",
  officialLabel: "edición dic-2026",
  previousLabel: "edición dic-2025",
  // Estimated points awarded for the CURRENT season (100% weight), used for the live projection.
  // Libertadores values as reported from the CONMEBOL club manual; Sudamericana values are
  // PLACEHOLDERS (half of Libertadores) until confirmed against the official regulation.
  stagePoints: {
    LIB: { perWin: 80, R16: 100, QF: 200, SF: 300, F: 500, W: 1000 },
    SUD: { perWin: 40, R16: 50,  QF: 100, SF: 150, F: 250, W: 500 },
  },
  localChampionBonus: 50,
};

// rank = official position in the Dec-2026 edition; prev = position in Dec-2025 edition (null = unknown)
window.CONMEBOL_RANKING = [
  { rank: 1,  club: "palmeiras",     pts: 10804.6, prev: 1,  src: "infpe" },
  { rank: 2,  club: "flamengo",      pts: 9436.7,  prev: 2,  src: "infpe" },
  { rank: 3,  club: "boca",          pts: 8074.3,  prev: 4,  src: "inf26" },
  { rank: 4,  club: "river",         pts: 8025.8,  prev: 3,  src: "inf26" },
  { rank: 5,  club: "atleticomg",    pts: 6202.7,  prev: 6,  src: "infpe" },
  { rank: 6,  club: "penarol",       pts: null,    prev: 5,  src: "inf26" },
  { rank: 7,  club: "saopaulo",      pts: null,    prev: 7,  src: "inf26" },
  { rank: 8,  club: "fluminense",    pts: null,    prev: null, src: "inf26" },
  { rank: 9,  club: "ldu",           pts: null,    prev: 10, src: "inf26" },
  { rank: 10, club: "nacional",      pts: null,    prev: 8,  src: "inf26" },
  { rank: 11, club: "estudiantes",   pts: null,    prev: null, src: "inf26" },
  { rank: 12, club: "racing",        pts: null,    prev: 9,  src: "inf26" },
  { rank: 13, club: "idv",           pts: null,    prev: null, src: "inf26" },
  { rank: 14, club: "olimpia",       pts: null,    prev: null, src: "inf26" },
  { rank: 22, club: "lanus",         pts: null,    prev: null, src: "inf26" },
  { rank: 27, club: "independiente", pts: null,    prev: null, src: "inf26" },
  { rank: 29, club: "velez",         pts: null,    prev: null, src: "inf26" },
  { rank: 30, club: "atlnacional",   pts: 2574.4,  prev: null, src: "m60" },
  { rank: 32, club: "universitario", pts: 2394.2,  prev: null, src: "infpe" },
  { rank: 34, club: "cristal",       pts: 2209.2,  prev: null, src: "infpe" },
  { rank: 41, club: "alianza",       pts: 1768.6,  prev: null, src: "infpe" },
  { rank: 42, club: "udechile",      pts: 1765.0,  prev: null, src: "infpe" },
  { rank: 57, club: "melgar",        pts: 1114.2,  prev: null, src: "infpe" },
  { rank: 58, club: "cienciano",     pts: 1061.2,  prev: null, src: "infpe" },
  { rank: 124, club: "cusco",        pts: 271.0,   prev: null, src: "infpe" },
];
