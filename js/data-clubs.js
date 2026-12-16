// Master list of clubs. id -> { name, country (FIFA code) }
window.COUNTRIES = {
  ARG: "Argentina", BRA: "Brasil", URU: "Uruguay", PAR: "Paraguay", CHI: "Chile",
  COL: "Colombia", ECU: "Ecuador", PER: "Perú", BOL: "Bolivia", VEN: "Venezuela",
};

window.CLUBS = {
  palmeiras:     { name: "Palmeiras", country: "BRA" },
  flamengo:      { name: "Flamengo", country: "BRA" },
  fluminense:    { name: "Fluminense", country: "BRA" },
  saopaulo:      { name: "São Paulo", country: "BRA" },
  corinthians:   { name: "Corinthians", country: "BRA" },
  botafogo:      { name: "Botafogo", country: "BRA" },
  mirassol:      { name: "Mirassol", country: "BRA" },
  cruzeiro:      { name: "Cruzeiro", country: "BRA" },
  internacional: { name: "Internacional", country: "BRA" },
  fortaleza:     { name: "Fortaleza", country: "BRA" },
  bahia:         { name: "Bahia", country: "BRA" },
  atleticomg:    { name: "Atlético Mineiro", country: "BRA" },
  gremio:        { name: "Grêmio", country: "BRA" },

  estudiantes:   { name: "Estudiantes (LP)", country: "ARG" },
  racing:        { name: "Racing Club", country: "ARG" },
  platense:      { name: "Platense", country: "ARG" },
  indriv:        { name: "Independiente Rivadavia", country: "ARG" },
  velez:         { name: "Vélez Sarsfield", country: "ARG" },
  river:         { name: "River Plate", country: "ARG" },
  central:       { name: "Rosario Central", country: "ARG" },
  ccordoba:      { name: "Central Córdoba (SdE)", country: "ARG" },
  boca:          { name: "Boca Juniors", country: "ARG" },
  lanus:         { name: "Lanús", country: "ARG" },
  talleres:      { name: "Talleres", country: "ARG" },
  belgrano:      { name: "Belgrano", country: "ARG" },
  argentinos:    { name: "Argentinos Juniors", country: "ARG" },
  independiente: { name: "Independiente", country: "ARG" },

  ldu:           { name: "Liga de Quito", country: "ECU" },
  idv:           { name: "Independiente del Valle", country: "ECU" },
  barcelona:     { name: "Barcelona SC", country: "ECU" },

  cerro:         { name: "Cerro Porteño", country: "PAR" },
  libertad:      { name: "Libertad", country: "PAR" },
  olimpia:       { name: "Olimpia", country: "PAR" },

  penarol:       { name: "Peñarol", country: "URU" },
  nacional:      { name: "Nacional", country: "URU" },

  ucatolica:     { name: "Universidad Católica", country: "CHI" },
  coquimbo:      { name: "Coquimbo Unido", country: "CHI" },
  udechile:      { name: "Universidad de Chile", country: "CHI" },
  colocolo:      { name: "Colo-Colo", country: "CHI" },

  atlnacional:   { name: "Atlético Nacional", country: "COL" },
  santafe:       { name: "Independiente Santa Fe", country: "COL" },
  medellin:      { name: "Independiente Medellín", country: "COL" },
  bucaramanga:   { name: "Atlético Bucaramanga", country: "COL" },
  junior:        { name: "Junior", country: "COL" },

  universitario: { name: "Universitario", country: "PER" },
  cristal:       { name: "Sporting Cristal", country: "PER" },
  alianza:       { name: "Alianza Lima", country: "PER" },
  cusco:         { name: "Cusco FC", country: "PER" },
  melgar:        { name: "FBC Melgar", country: "PER" },
  cienciano:     { name: "Cienciano", country: "PER" },

  bolivar:       { name: "Bolívar", country: "BOL" },
  bulobulo:      { name: "San Antonio Bulo Bulo", country: "BOL" },
  alwaysready:   { name: "Always Ready", country: "BOL" },

  ucv:           { name: "Universidad Central", country: "VEN" },
  laguaira:      { name: "Deportivo La Guaira", country: "VEN" },
  carabobo:      { name: "Carabobo", country: "VEN" },
  tachira:       { name: "Deportivo Táchira", country: "VEN" },
};
