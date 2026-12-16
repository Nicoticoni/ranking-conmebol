// ESPN scoreboard -> ranking results. Shared by the browser (live) and the
// GitHub Actions backup script (scripts/update-results.cjs). No DOM access here.
//
// Source: ESPN's public, undocumented scoreboard endpoint. It can change without notice;
// the page falls back to data/results.json (written by the Action) when it fails.
(function (root) {
  const LIVE_CONFIG = {
    season: 2027,
    comps: { LIB: "conmebol.libertadores", SUD: "conmebol.sudamericana" },
    url: (league, season) =>
      `https://site.api.espn.com/apis/site/v2/sports/soccer/${league}/scoreboard?dates=${season}&limit=1000`,
    pollLiveMs: 30000,  // a match is in progress or about to start
    pollIdleMs: 300000, // nothing on
  };

  // ESPN round slug -> internal stage. null = preliminary round (not counted).
  const SLUG_STAGE = {
    "group-stage": "G",
    "knockout-round-playoffs": "KPO",
    "round-of-16": "R16",
    "quarterfinals": "QF",
    "semifinals": "SF",
    "final": "F",
  };
  const ORDER = { G: 0, KPO: 0.5, R16: 1, QF: 2, SF: 3, F: 4, W: 5 };

  const num = (s) => (s == null || s === "" ? null : Number(s));

  function teamKey(espnTeam, teams) {
    const t = teams[espnTeam.id];
    return t && t.club ? t.club : "espn-" + espnTeam.id;
  }

  // Normalise one ESPN event into a compact match record.
  function toMatch(ev, comp, teams) {
    const c = ev.competitions && ev.competitions[0];
    if (!c || !c.competitors || c.competitors.length !== 2) return null;
    const st = ev.status && ev.status.type ? ev.status.type : {};
    const slug = ev.season && ev.season.slug;
    const h = c.competitors.find((x) => x.homeAway === "home") || c.competitors[0];
    const a = c.competitors.find((x) => x !== h);
    if ([h, a].some((x) => !x.team || !x.team.id || /\b(tbd|winner|loser|ganador)\b/i.test(x.team.displayName || ""))) return null;
    // Who won the tie. ESPN's own series.winner flag is unreliable (it can follow the
    // second-leg result), so decide on aggregate score; level aggregate -> this leg's
    // winner flag (penalty shootout). No away-goals rule in CONMEBOL since 2022.
    const agg = (t) => {
      const s = c.series && (c.series.competitors || []).find((x) => x.id === t.team.id);
      return s && s.aggregateScore != null ? Number(s.aggregateScore) : null;
    };
    const seriesWinner = (t, o) => {
      if (!(c.series && c.series.completed)) return null;
      const at = agg(t), ao = agg(o);
      if (at != null && ao != null && at !== ao) return at > ao;
      return t.winner === true;
    };
    const side = (t, o) => ({
      club: teamKey(t.team, teams),
      espnId: t.team.id,
      known: !!teams[t.team.id],
      name: t.team.displayName,
      score: num(t.score),
      winner: t.winner === true,
      seriesWinner: seriesWinner(t, o),
    });
    return {
      id: ev.id,
      comp,
      date: ev.date,
      slug,
      stage: slug in SLUG_STAGE ? SLUG_STAGE[slug] : null,
      state: st.state, // pre | in | post
      statusName: st.name,
      clock: ev.status.displayClock,
      detail: st.shortDetail,
      seriesCompleted: !!(c.series && c.series.completed),
      home: side(h, a),
      away: side(a, h),
    };
  }

  // Groups = connected components of group-stage fixtures.
  function groupTables(matches) {
    const gm = matches.filter((m) => m.stage === "G");
    const parent = {};
    const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
    gm.forEach((m) => [m.home.club, m.away.club].forEach((k) => (parent[k] = parent[k] || k)));
    gm.forEach((m) => (parent[find(m.home.club)] = find(m.away.club)));
    const groups = {};
    gm.forEach((m) => {
      const g = find(m.home.club);
      (groups[g] = groups[g] || { matches: [], teams: new Set() }).matches.push(m);
      groups[g].teams.add(m.home.club); groups[g].teams.add(m.away.club);
    });
    return Object.values(groups).map((g) => {
      const tbl = {};
      g.teams.forEach((k) => (tbl[k] = { club: k, pts: 0, gd: 0, gf: 0 }));
      g.matches.filter((m) => m.state === "post").forEach((m) => {
        const H = tbl[m.home.club], A = tbl[m.away.club];
        H.gf += m.home.score; A.gf += m.away.score;
        H.gd += m.home.score - m.away.score; A.gd += m.away.score - m.home.score;
        if (m.home.score > m.away.score) H.pts += 3;
        else if (m.home.score < m.away.score) A.pts += 3;
        else { H.pts++; A.pts++; }
      });
      const complete = g.matches.length >= 12 && g.matches.every((m) => m.state === "post");
      const order = Object.values(tbl).sort((x, y) => y.pts - x.pts || y.gd - x.gd || y.gf - x.gf);
      return { complete, order, teams: g.teams };
    });
  }

  // Build ranking entries for one competition from its matches.
  function buildEntries(matches, comp) {
    const counted = matches.filter((m) => m.stage);
    const byClub = {};
    const get = (k) => (byClub[k] = byClub[k] || { club: k, comp, stage: "G", w: 0, d: 0, l: 0, out: false });

    counted.forEach((m) => {
      [[m.home, m.away], [m.away, m.home]].forEach(([me, op]) => {
        const e = get(me.club);
        if (ORDER[m.stage] > ORDER[e.stage]) e.stage = m.stage;
        if (m.state === "post" || m.state === "in") {
          if (me.score == null || op.score == null) return;
          if (me.score > op.score) e.w++;
          else if (me.score < op.score) e.l++;
          else e.d++;
        }
        if (m.state === "in") {
          e.provisional = true;
          e.live = `vs ${op.name} ${me.score}-${op.score} (${m.statusName === "STATUS_HALFTIME" ? "ET" : m.clock})`;
        }
      });
    });

    // Elimination and title from knockout results
    counted.filter((m) => m.stage !== "G" && m.state === "post").forEach((m) => {
      [[m.home, m.away], [m.away, m.home]].forEach(([me, op]) => {
        const e = byClub[me.club];
        if (m.stage === "F") {
          const won = me.score !== op.score ? me.score > op.score : me.winner; // level -> shootout
          if (won) e.stage = "W"; else e.out = true;
        } else if (m.seriesCompleted && me.seriesWinner === false && e.stage === m.stage) {
          e.out = true;
        }
      });
    });

    // Group-stage elimination once a group is finished. If the knockout fixtures already
    // show both qualifiers of the group, trust them; otherwise use the table (top 2 go through).
    const inKnockout = new Set();
    counted.filter((m) => m.stage !== "G").forEach((m) => { inKnockout.add(m.home.club); inKnockout.add(m.away.club); });
    groupTables(matches).forEach((g) => {
      if (!g.complete) return;
      const known = [...g.teams].filter((k) => inKnockout.has(k));
      g.order.forEach((row, i) => {
        const e = byClub[row.club];
        if (!e || e.stage !== "G") return;
        e.out = known.length >= 2 ? !inKnockout.has(row.club) : i >= 2;
      });
    });
    return Object.values(byClub);
  }

  // Parse raw ESPN payloads { LIB: json, SUD: json } into a snapshot.
  function buildSnapshot(payloads, teams, season) {
    const matches = [];
    Object.entries(payloads).forEach(([comp, json]) => {
      ((json && json.events) || []).forEach((ev) => {
        const m = toMatch(ev, comp, teams);
        if (m) matches.push(m);
      });
    });
    const entries = [];
    Object.keys(payloads).forEach((comp) => entries.push(...buildEntries(matches.filter((m) => m.comp === comp), comp)));

    // Clubs not in the mapping: report so they can be added to data-espn.js
    const unknownTeams = {};
    matches.forEach((m) => [m.home, m.away].forEach((s) => {
      if (!s.known) unknownTeams[s.espnId] = s.name;
    }));

    const now = Date.now();
    const live = matches.filter((m) => m.state === "in");
    const upcoming = matches.filter((m) => m.state === "pre" && new Date(m.date).getTime() > now - 3 * 3600e3)
      .sort((a, b) => new Date(a.date) - new Date(b.date));
    const recent = matches.filter((m) => m.state === "post")
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    return {
      season,
      source: "espn",
      fetchedAt: new Date(now).toISOString(),
      entries: entries.sort((a, b) => (a.comp + a.club).localeCompare(b.comp + b.club)),
      ticker: [...live, ...upcoming.slice(0, 8), ...recent.slice(0, 8)].map(slim),
      nextKickoff: upcoming.length ? upcoming[0].date : null,
      liveCount: live.length,
      unknownTeams,
    };
  }

  function slim(m) {
    return {
      id: m.id, comp: m.comp, date: m.date, stage: m.stage || m.slug, state: m.state, clock: m.clock, detail: m.detail,
      home: { club: m.home.club, name: m.home.name, score: m.home.score },
      away: { club: m.away.club, name: m.away.name, score: m.away.score },
    };
  }

  async function fetchSnapshot(fetchFn, teams, season) {
    const payloads = {};
    await Promise.all(Object.entries(LIVE_CONFIG.comps).map(async ([comp, league]) => {
      const res = await fetchFn(LIVE_CONFIG.url(league, season));
      if (!res.ok) throw new Error(`ESPN ${league}: HTTP ${res.status}`);
      payloads[comp] = await res.json();
    }));
    return buildSnapshot(payloads, teams, season);
  }

  const api = { LIVE_CONFIG, SLUG_STAGE, buildSnapshot, fetchSnapshot, buildEntries, toMatch };
  root.EspnFeed = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
