// Clubs qualified for the 2027 Copa Libertadores (source: Wikipedia, checked 16-dic-2026).
// Stage of entry: "G" = fase de grupos, "S2" = fase 2, "S1" = fase 1, "?" = qualified, stage not decided.
// `pending` = clubs that can still get a berth (shown in yellow, "a definir"), with the stage they would enter.
// Once the 2027 group stage starts, the live feed decides: clubs in the group stage are green,
// preliminary-round clubs that did not get there turn red.
window.LIB_2027 = {
  source: { label: "Wikipedia: Copa Libertadores 2027", url: "https://en.wikipedia.org/wiki/2027_Copa_Libertadores" },
  // Colombia 2 = Finalización 2026 champion (final Santa Fe vs Bucaramanga, 2nd leg 16-dic-2026).
  //   Bucaramanga champion -> Colombia 2 Bucaramanga (G), Colombia 4 Santa Fe (S2)
  //   Santa Fe champion    -> Colombia 2 Santa Fe (G),    Colombia 4 América de Cali (S2)
  // After the final: move the winners into `qualified` (set Santa Fe's stage) and empty `pending`.
  pending: { bucaramanga: "G", "espn-8109": "S2" },
  qualified: {
    // Argentina
    belgrano: "G", river: "G", platense: "G", central: "G", argentinos: "G", indriv: "S2", boca: "G",
    // Bolivia
    alwaysready: "G", bolivar: "G", "espn-2687": "S2", "espn-6051": "S1",
    // Brasil
    flamengo: "G", cruzeiro: "G", fluminense: "G", bahia: "G", gremio: "G", "espn-3458": "S2", "espn-2674": "S2", palmeiras: "G",
    // Chile
    colocolo: "G", udechile: "G", coquimbo: "S2", "espn-4129": "S2",
    // Colombia
    junior: "G", santafe: "?", atlnacional: "S2",
    // Ecuador
    idv: "G", "espn-18439": "G", "espn-6017": "S2", "espn-9283": "S1",
    // Paraguay
    olimpia: "G", "espn-5584": "G", libertad: "S2", "espn-22517": "S1",
    // Perú
    alianza: "G", universitario: "G", "espn-10318": "S2", melgar: "S1",
    // Uruguay
    penarol: "G", "espn-5492": "G", "espn-19002": "S2", nacional: "S1",
    // Venezuela
    carabobo: "G", "espn-13481": "G", tachira: "S2", laguaira: "S1",
  },
};
