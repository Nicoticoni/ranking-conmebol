// Ranking engine: pure functions, no DOM.
(function () {
  const STAGES = ["G", "R16", "QF", "SF", "F", "W"];
  const STAGE_LABEL = { G: "Fase de grupos", KPO: "Playoffs", R16: "Octavos", QF: "Cuartos", SF: "Semifinales", F: "Final", W: "Campeón" };
  const TOTAL_GAMES = 13; // 6 group + 2 (R16) + 2 (QF) + 2 (SF) + 1 (final)

  const played = (e) => (e.w || 0) + (e.d || 0) + (e.l || 0);
  const stageIdx = (e) => Math.max(0, STAGES.indexOf(e.stage || "G"));
  // Rounds advanced that earn points: G->R16->QF->SF->F. Winning the final adds the match points
  // only, not another +3: that reproduces FIFA's official 2021-2024 CONMEBOL table for the 2025 CWC
  // (Flamengo and Palmeiras 45 competition points each, with a title apiece).
  const MAX_ADV = STAGES.indexOf("F");
  const advIdx = (e) => Math.min(stageIdx(e), MAX_ADV);

  // ---- Club World Cup 2029 pathway -------------------------------------------------
  function cwcEntryPoints(e, P) {
    if (e.comp !== "LIB") return 0;
    return P.participation + (e.w || 0) * P.win + (e.d || 0) * P.draw + advIdx(e) * P.advance;
  }

  function cwcEntryMaxExtra(e, P) {
    if (e.comp !== "LIB" || e.out || e.stage === "W") return 0;
    const gamesLeft = Math.max(0, TOTAL_GAMES - played(e));
    const advancesLeft = MAX_ADV - advIdx(e);
    return gamesLeft * P.win + advancesLeft * P.advance;
  }

  // Standard competition ranking (1,2,2,4) on a numeric key, descending.
  function assignRanks(rows, key, rankKey) {
    let prevVal = null, prevRank = 0;
    rows.forEach((r, i) => {
      const v = r[key];
      r[rankKey] = v === prevVal ? prevRank : i + 1;
      prevVal = v; prevRank = r[rankKey];
    });
  }

  function computeCwc(cfg, history, press, results, clubs, lib) {
    const P = cfg.points;
    const byClub = new Map();
    const ensure = (id) => {
      if (!byClub.has(id)) byClub.set(id, { club: id, base: 0, years: {}, press: null, src: null, note: null, cur: 0, maxExtra: 0, entry: null });
      return byClub.get(id);
    };
    Object.entries(history).forEach(([y, rows]) => Object.entries(rows).forEach(([club, h]) => {
      const r = ensure(club);
      r.years[y] = h; r["y" + y] = h.pts; r.base += h.pts;
    }));
    // Clubs qualified for the current Libertadores appear even with no points yet
    Object.keys((lib && lib.qualified) || {}).forEach((c) => ensure(c));
    Object.keys((lib && lib.pending) || {}).forEach((c) => ensure(c));
    press.forEach((p) => {
      const r = byClub.get(p.club);
      if (!r) return;
      r.press = p.pts; r.src = p.src; r.note = p.note || null;
    });
    results.filter((e) => e.comp === "LIB").forEach((e) => {
      const r = ensure(e.club);
      r.entry = e;
      r.cur = cwcEntryPoints(e, P);
      r.maxExtra = cwcEntryMaxExtra(e, P);
    });

    // Champions: fixed ones + current-year champion from live results
    const champions = { ...cfg.champions };
    const curChamp = results.find((e) => e.comp === "LIB" && e.stage === "W");
    if (curChamp) champions[cfg.currentYear] = curChamp.club;
    const champYear = {};
    Object.entries(champions).forEach(([y, c]) => (champYear[c] = y));

    const rows = [...byClub.values()].filter((r) => clubs[r.club]);
    rows.forEach((r) => {
      r.country = clubs[r.club].country;
      r.name = clubs[r.club].name;
      r.total = r.base + r.cur;
      r.max = r.total + r.maxExtra;
      r.champYear = champYear[r.club] || null;
      // Current Libertadores: in | elim | q (qualified, not started) | prelimOut | tbd | no
      const q = lib && lib.qualified[r.club];
      const libStarted = results.some((e) => e.comp === "LIB");
      r.libEntryStage = q || null;
      if (r.entry) r.libState = r.entry.out ? "elim" : "in";
      else if (q) r.libState = libStarted && q !== "G" ? "prelimOut" : "q";
      else r.libState = lib && lib.pending && lib.pending[r.club] ? "tbd" : "no";
      if (r.libState === "tbd") r.libEntryStage = lib.pending[r.club];
      // Direct group-stage entrants already have the participation points before a ball is kicked
      r.preG = (r.libState === "q" && q === "G") || (r.libState === "in" && q === "G");
      if (r.libState === "q" && q === "G") {
        r.cur = P.participation;
        r.total = r.base + r.cur;
      }
      if (r.libState === "q" || r.libState === "tbd") {
        // Not started yet: best case is the title from the group stage on
        r.maxExtra = (r.cur ? 0 : P.participation) + 13 * P.win + MAX_ADV * P.advance;
        r.max = r.total + r.maxExtra;
      }
    });

    const sortFn = (k) => (a, b) => b[k] - a[k] || a.name.localeCompare(b.name);
    // Rank before the current season (for movement arrows), counting the pre-awarded group-stage points
    const pre = rows.map((r) => ({ club: r.club, v: r.base + (r.preG ? P.participation : 0), name: r.name })).sort((a, b) => b.v - a.v || a.name.localeCompare(b.name));
    assignRanks(pre, "v", "rank");
    const preRank = Object.fromEntries(pre.map((p) => [p.club, p.rank]));

    rows.sort(sortFn("total"));
    assignRanks(rows, "total", "rank");
    rows.forEach((r) => (r.move = preRank[r.club] - r.rank));

    // Slot allocation: champions first, then ranking slots respecting country cap.
    const countryCount = {};
    Object.values(champions).forEach((c) => {
      const ctry = clubs[c] && clubs[c].country;
      if (ctry) countryCount[ctry] = (countryCount[ctry] || 0) + 1;
    });
    let slotsLeft = cfg.rankingSlots;
    const slotHolders = [];
    rows.forEach((r) => {
      if (r.champYear) { r.status = "champion"; return; }
      if ((countryCount[r.country] || 0) >= cfg.maxPerCountry) { r.status = "blocked"; return; }
      if (slotsLeft > 0) {
        r.status = "slot"; slotsLeft--; slotHolders.push(r);
        countryCount[r.country] = (countryCount[r.country] || 0) + 1;
        return;
      }
      r.status = "out";
    });
    // A club out only because a compatriot took the last slot is still "contender", not blocked.
    const cutoff = slotHolders.length ? slotHolders[slotHolders.length - 1].total : 0;
    rows.forEach((r) => {
      r.gap = r.status === "out" || r.status === "blocked" ? cutoff - r.total : null;
      r.canCatch = r.status === "out" && r.max >= cutoff && ["in", "q", "tbd"].includes(r.libState);
    });

    const nextInLine = rows.find((r) => r.status === "out");
    return { rows, champions, slotHolders, cutoff, nextInLine };
  }

  // ---- CONMEBOL club ranking (live projection) ------------------------------------
  function conmebolEntryPoints(e, SP) {
    const t = SP[e.comp];
    if (!t) return 0;
    let pts = (e.w || 0) * t.perWin;
    const s = e.stage || "G";
    if (s !== "G" && t[s] != null) pts += t[s];
    return pts;
  }

  function computeConmebol(cfg, ranking, results, clubs) {
    const est = {};
    const entries = {};
    results.forEach((e) => {
      est[e.club] = (est[e.club] || 0) + conmebolEntryPoints(e, cfg.stagePoints);
      (entries[e.club] = entries[e.club] || []).push(e);
    });
    const rows = ranking.filter((r) => clubs[r.club]).map((r) => ({
      ...r,
      name: clubs[r.club].name,
      country: clubs[r.club].country,
      move: r.prev != null ? r.prev - r.rank : null,
      est: est[r.club] || 0,
      projected: r.pts != null ? r.pts + (est[r.club] || 0) : null,
      entries: entries[r.club] || [],
    }));
    // Projected position among clubs with a known official total
    const known = rows.filter((r) => r.projected != null).sort((a, b) => b.projected - a.projected);
    const officialKnown = rows.filter((r) => r.pts != null).sort((a, b) => b.pts - a.pts);
    const offIdx = Object.fromEntries(officialKnown.map((r, i) => [r.club, i]));
    known.forEach((r, i) => (r.projMove = offIdx[r.club] - i));
    return { rows };
  }

  window.Rules = { STAGES, STAGE_LABEL, computeCwc, computeConmebol, cwcEntryPoints, conmebolEntryPoints };
})();
