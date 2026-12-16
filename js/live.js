// Live data loop for the page.
// Order of preference: ESPN live feed -> data/results.json (GitHub Actions backup)
// -> js/results-2027.js (manual). The simulator, when active, overrides all of them.
(function () {
  const { LIVE_CONFIG, fetchSnapshot } = window.EspnFeed;
  const params = new URLSearchParams(location.search);
  const season = Number(params.get("season")) || LIVE_CONFIG.season;
  const testSeason = season !== LIVE_CONFIG.season;

  // Make every mapped ESPN team known to the page, even if not in data-clubs.js
  Object.entries(window.ESPN_TEAMS).forEach(([id, t]) => {
    if (!t.club && !window.CLUBS["espn-" + id]) window.CLUBS["espn-" + id] = { name: t.name, country: t.country };
  });

  const status = { mode: "manual", snapshot: null, error: null, backupAt: null };
  let onUpdate = () => {};
  let timer = null;

  function registerUnknown(snap) {
    Object.entries(snap.unknownTeams || {}).forEach(([id, name]) => {
      if (!window.CLUBS["espn-" + id]) window.CLUBS["espn-" + id] = { name, country: "???" };
    });
  }

  async function loadBackup() {
    try {
      // Read the backup straight from GitHub so new backups don't need a site redeploy;
      // fall back to the copy deployed with the site.
      let res = await fetch(`https://raw.githubusercontent.com/Nicoticoni/ranking-conmebol/main/data/results.json?t=${Date.now()}`, { cache: "no-store" }).catch(() => null);
      if (!res || !res.ok) res = await fetch(`data/results.json?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) return;
      const snap = await res.json();
      if (snap.season !== season) return;
      registerUnknown(snap);
      status.backupAt = snap.fetchedAt;
      if (status.mode !== "live") { status.mode = "backup"; status.snapshot = snap; onUpdate(); }
    } catch { /* no backup yet */ }
  }

  async function poll() {
    clearTimeout(timer);
    try {
      const snap = await fetchSnapshot((u) => fetch(u, { cache: "no-store" }), window.ESPN_TEAMS, season);
      registerUnknown(snap);
      status.mode = "live"; status.snapshot = snap; status.error = null;
    } catch (err) {
      status.error = String(err.message || err);
      if (status.mode === "live") status.mode = status.backupAt ? "backup" : "manual";
    }
    onUpdate();
    timer = setTimeout(poll, nextDelay());
  }

  function nextDelay() {
    const s = status.snapshot;
    if (!s) return LIVE_CONFIG.pollIdleMs;
    const soon = s.nextKickoff && new Date(s.nextKickoff).getTime() - Date.now() < 15 * 60e3;
    return s.liveCount || soon ? LIVE_CONFIG.pollLiveMs : LIVE_CONFIG.pollIdleMs;
  }

  // Refresh right away when the tab becomes visible again
  document.addEventListener("visibilitychange", () => { if (!document.hidden) poll(); });

  // ---------- Rendering helpers used by app.js ----------
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const time = (iso) => new Date(iso).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const kickoff = (iso) => new Date(iso).toLocaleString("es-AR", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  function barHtml() {
    const s = status.snapshot;
    const parts = [];
    if (testSeason) parts.push(`<span class="lb-test">Modo de prueba: temporada ${season}</span>`);
    if (status.mode === "live") {
      parts.push(s.liveCount
        ? `<span class="lb-live">● EN VIVO</span> ${s.liveCount} partido${s.liveCount > 1 ? "s" : ""} en juego`
        : `<span class="lb-ok">●</span> Conectado a los datos en vivo`);
      parts.push(`Actualizado ${time(s.fetchedAt)}`);
      if (!s.liveCount && s.nextKickoff) parts.push(`Próximo partido: ${kickoff(s.nextKickoff)}`);
    } else if (status.mode === "backup") {
      parts.push(`<span class="lb-warn">●</span> Datos en vivo no disponibles. Mostrando el respaldo del ${kickoff(status.backupAt)}`);
    } else {
      parts.push(`<span class="lb-warn">●</span> ${status.error ? "Datos en vivo no disponibles." : "Conectando…"} Mostrando resultados cargados a mano`);
    }
    const unknown = s && Object.keys(s.unknownTeams || {}).length;
    if (unknown) parts.push(`<span title="Agregalos en js/data-espn.js">${unknown} equipo${unknown > 1 ? "s" : ""} sin mapear</span>`);
    return parts.join(" · ");
  }

  const COMP = { LIB: "Libertadores", SUD: "Sudamericana" };
  const STG = { G: "Grupos", KPO: "Playoffs", R16: "Octavos", QF: "Cuartos", SF: "Semis", F: "Final" };
  function tickerHtml() {
    const s = status.snapshot;
    if (!s || !s.ticker || !s.ticker.length) return "";
    return s.ticker.map((m) => {
      const st = m.state === "in" ? `<span class="livetag">${esc(m.detail || m.clock)}</span>`
        : m.state === "post" ? "Final" : kickoff(m.date);
      const sc = (v) => (m.state === "pre" || v == null ? "" : v);
      return `<div class="tk ${m.state}">
        <div class="tk-head"><span>${COMP[m.comp]} · ${STG[m.stage] || esc(m.stage)}</span><span>${st}</span></div>
        <div class="tk-team"><span>${window.Media.logo(m.home.club, "sm")}${esc(m.home.name)}</span><b>${sc(m.home.score)}</b></div>
        <div class="tk-team"><span>${window.Media.logo(m.away.club, "sm")}${esc(m.away.name)}</span><b>${sc(m.away.score)}</b></div>
      </div>`;
    }).join("");
  }

  window.Live = {
    season, testSeason, status,
    entries: () => (status.snapshot ? status.snapshot.entries : null),
    barHtml, tickerHtml,
    start(cb) { onUpdate = cb; loadBackup(); poll(); },
    refresh: poll,
  };
})();
