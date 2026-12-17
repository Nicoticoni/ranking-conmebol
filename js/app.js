(function () {
  const { STAGE_LABEL, computeCwc, computeConmebol } = window.Rules;
  const CLUBS = window.CLUBS;
  const SIM_KEY = "conmebol-live-sim-2027";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n, d = 0) => (n == null ? "—" : n.toLocaleString("es-AR", { minimumFractionDigits: d, maximumFractionDigits: d }));

  // ---------- State ----------
  const state = {
    sim: loadSim(), // null = official results
    cwcSort: { key: "rank", asc: true },
    cmSort: { key: "rank", asc: true },
  };
  function loadSim() {
    try { return JSON.parse(localStorage.getItem(SIM_KEY)); } catch { return null; }
  }
  function saveSim() {
    if (state.sim) localStorage.setItem(SIM_KEY, JSON.stringify(state.sim));
    else localStorage.removeItem(SIM_KEY);
  }
  const results = () => state.sim || window.Live.entries() || window.RESULTS_2027;

  // ---------- Helpers ----------
  const ctry = (c) => window.Media.flag(c);
  const logo = (id, cls) => window.Media.logo(id, cls);
  const clubCell = (id, name) => `<span class="clubname">${logo(id)}<span>${esc(name)}</span></span>`;
  function move(n) {
    if (n == null) return `<span class="mv eq">·</span>`;
    if (n > 0) return `<span class="mv up">▲${n}</span>`;
    if (n < 0) return `<span class="mv down">▼${-n}</span>`;
    return `<span class="mv eq">–</span>`;
  }
  function campaign(e) {
    if (!e) return `<span class="zero">—</span>`;
    const comp = e.comp === "SUD" ? "CS " : "";
    const live = e.live ? ` <span class="livetag">EN VIVO</span> <span class="rec">${esc(e.live)}</span>` : "";
    return `<span class="camp ${e.out ? "out" : ""}"><span class="stg">${comp}${STAGE_LABEL[e.stage] || e.stage}</span>
      <span class="rec">${e.w || 0}-${e.d || 0}-${e.l || 0}</span>${e.out ? "" : (e.stage === "W" ? " 🏆" : "")}${live}</span>`;
  }
  function sortRows(rows, { key, asc }) {
    const dir = asc ? 1 : -1;
    return [...rows].sort((a, b) => {
      let x = a[key], y = b[key];
      if (x == null && y == null) return 0;
      if (x == null) return 1;
      if (y == null) return -1;
      if (typeof x === "string") return x.localeCompare(y) * dir;
      return (x - y) * dir;
    });
  }
  function bindSort(table, sortState, render) {
    $$("th[data-sort]", table).forEach((th) => {
      th.addEventListener("click", () => {
        const k = th.dataset.sort;
        if (sortState.key === k) sortState.asc = !sortState.asc;
        else { sortState.key = k; sortState.asc = ["rank", "name", "country", "gap"].includes(k); }
        render();
      });
    });
  }
  function markSorted(table, s) {
    $$("th[data-sort]", table).forEach((th) => {
      th.classList.toggle("sorted", th.dataset.sort === s.key);
      th.classList.toggle("asc", th.dataset.sort === s.key && s.asc);
    });
  }
  function fillCountries(sel, codes) {
    [...new Set(codes)].sort().forEach((c) => sel.insertAdjacentHTML("beforeend", `<option value="${c}">${esc(window.COUNTRIES[c])}</option>`));
  }

  // ---------- Club World Cup 2029 ----------
  // On phones the 2025/2026 columns go to the far right, after Estado
  const phone = matchMedia("(max-width: 640px)");
  function placeYearHeaders() {
    const tr = $("#cwc-table thead tr");
    const y25 = tr.querySelector('[data-sort="y2025"]'), y26 = tr.querySelector('[data-sort="y2026"]');
    if (phone.matches) tr.append(y25, y26);
    else tr.querySelector('[data-sort="cur"]').before(y25, y26);
  }

  function renderCwc() {
    const cfg = window.CWC_CONFIG;
    const res = computeCwc(cfg, window.CWC_HISTORY, window.CWC_PRESS, results(), CLUBS, window.LIB_2027);

    // Cards
    const champCards = cfg.cycle.map((y) => {
      const c = res.champions[y];
      if (c) return `<div class="card champ"><div class="lbl">Campeón Libertadores ${y}</div>
        <div class="val">${logo(c, "lg")}${esc(CLUBS[c].name)} ${ctry(CLUBS[c].country)}</div><div class="meta">Clasificado</div></div>`;
      const alive = y === cfg.currentYear ? results().filter((e) => e.comp === "LIB" && !e.out).length : 0;
      return `<div class="card champ tbd"><div class="lbl">Campeón Libertadores ${y}</div>
        <div class="val">A definir</div><div class="meta">${alive ? alive + (alive === 1 ? " club sigue" : " clubes siguen") + " en carrera" : y === cfg.currentYear ? "Fase de grupos sin comenzar" : "Edición futura"}</div></div>`;
    });
    const slotCards = [];
    for (let i = 0; i < cfg.rankingSlots; i++) {
      const r = res.slotHolders[i];
      slotCards.push(r
        ? `<div class="card slot"><div class="lbl">Cupo por ranking ${i + 1}</div><div class="val">${logo(r.club, "lg")}${esc(r.name)} ${ctry(r.country)}</div><div class="meta">${r.total} pts${r.maxExtra ? ` · máx. ${r.max}` : ""}</div></div>`
        : `<div class="card slot tbd"><div class="lbl">Cupo por ranking ${i + 1}</div><div class="val">—</div></div>`);
    }
    $("#cwc-cards").innerHTML = champCards.join("") + slotCards.join("");

    // Filters
    const q = $("#cwc-search").value.trim().toLowerCase();
    const cf = $("#cwc-country").value;
    const aliveOnly = $("#cwc-alive").checked;
    let rows = res.rows.filter((r) =>
      (!q || r.name.toLowerCase().includes(q)) && (!cf || r.country === cf) && (!aliveOnly || r.libState === "in" || r.libState === "q"));
    rows = sortRows(rows, state.cwcSort);
    placeYearHeaders();
    markSorted($("#cwc-table"), state.cwcSort);

    const lastSlot = res.slotHolders[res.slotHolders.length - 1];
    const byRank = state.cwcSort.key === "rank" && state.cwcSort.asc;
    $("#cwc-table tbody").innerHTML = rows.map((r) => {
      const yearCell = (y) => {
        const h = r.years[y];
        if (!h) return `<td class="ctr"><span class="zero">—</span></td>`;
        return `<td class="ctr" title="${STAGE_LABEL[h.stage]} · ${h.w}-${h.d}-${h.l}"><span class="pt">${h.pts}${h.stage === "W" ? `<span class="trophy">🏆</span>` : ""}</span></td>`;
      };
      let status;
      if (r.status === "champion") status = `<span class="badge champion">Campeón ${r.champYear}</span>`;
      else if (r.status === "slot") status = `<span class="badge slot">Cupo por ranking</span>`;
      else if (r.status === "blocked") status = `<span class="badge blocked" title="El país ya tiene ${cfg.maxPerCountry} clubes clasificados">Límite por país</span>`;
      else if (r.canCatch) status = `<span class="badge catch" title="Puede alcanzar los cupos con la Libertadores 2027">En carrera</span>`;
      else status = `<span class="badge catch" title="No alcanza con la Libertadores 2027, pero puede llegar si clasifica a la Libertadores 2028">En carrera</span>`;
      const cls = [r.status, byRank && lastSlot && r === lastSlot ? "cutline" : ""].join(" ");
      return `<tr class="${cls}">
        <td class="num">${r.rank}</td>
        <td class="num">${move(r.move)}</td>
        <td class="club">${clubCell(r.club, r.name)}${r.note ? `<span class="note" title="${esc(r.note)}">ⓘ</span>` : ""}</td>
        <td>${ctry(r.country)}</td>
        <td class="ctr pts">${r.total}</td>
        <td class="ctr maxcol">${r.maxExtra ? r.max : `<span class="zero">${r.max}</span>`}</td>
        ${phone.matches ? "" : yearCell(2025) + yearCell(2026)}
        <td class="ctr">${r.cur ? `<span class="plus"${r.libState === "q" ? ` title="3 pts por jugar la fase de grupos de la Libertadores 2027"` : ""}>+${r.cur}</span>` : ["no", "prelimOut"].includes(r.libState) ? `<span class="zero" title="No juega la Libertadores 2027">—</span>` : `<span class="zero">0</span>`}</td>
        <td>${libCell(r)}</td>
        <td>${status}</td>
        ${phone.matches ? yearCell(2025) + yearCell(2026) : ""}
      </tr>`;
    }).join("") || `<tr><td colspan="11" class="muted">Ningún club coincide con los filtros.</td></tr>`;
  }

  // Libertadores 2027 column: green = qualified, red = not qualified, yellow = not decided yet
  const ENTRY = { G: "Fase de grupos", S2: "Fase 2 (previa)", S1: "Fase 1 (previa)", "?": "Clasificado (fase a definir)" };
  function libCell(r) {
    const pill = (color, text, title = "") => `<span class="lq lq-${color}"${title ? ` title="${esc(title)}"` : ""}>${esc(text)}</span>`;
    switch (r.libState) {
      case "in":
      case "elim": return `<span class="lq-dot lq-green" title="Clasificado"></span>${campaign(r.entry)}`;
      case "q": return ["S1", "S2"].includes(r.libEntryStage)
        ? pill("yellow", ENTRY[r.libEntryStage], "Juega la fase previa: suma puntos solo si llega a la fase de grupos")
        : pill("green", ENTRY[r.libEntryStage] || "Clasificado", "Clasificado a la fase de grupos de la Libertadores 2027");
      case "prelimOut": return pill("red", "Eliminado en fase previa");
      case "tbd": return pill("yellow", "A definir", `Puede clasificar a ${ENTRY[r.libEntryStage] || "la Libertadores 2027"} según la final de Colombia`);
      default: return pill("red", "No clasificado");
    }
  }

  // ---------- CONMEBOL ranking ----------
  function renderConmebol() {
    const cfg = window.CONMEBOL_CONFIG;
    const res = computeConmebol(cfg, window.CONMEBOL_RANKING, results(), CLUBS);
    const known = res.rows.filter((r) => r.pts != null);
    const leader = res.rows[0];
    const climber = res.rows.filter((r) => r.move != null).sort((a, b) => b.move - a.move)[0];
    const byCountry = {};
    res.rows.filter((r) => r.rank <= 30).forEach((r) => (byCountry[r.country] = (byCountry[r.country] || 0) + 1));
    const topEst = [...res.rows].sort((a, b) => b.est - a.est)[0];

    $("#conmebol-cards").innerHTML = `
      <div class="card champ"><div class="lbl">N.º 1 · ${esc(cfg.officialLabel)}</div><div class="val">${logo(leader.club, "lg")}${esc(leader.name)} ${ctry(leader.country)}</div><div class="meta">${fmt(leader.pts, 1)} pts</div></div>
      <div class="card slot"><div class="lbl">Mayor ascenso (conocido)</div><div class="val">${logo(climber.club, "lg")}${esc(climber.name)} ${ctry(climber.country)}</div><div class="meta">${move(climber.move)} respecto de la ${esc(cfg.previousLabel)}</div></div>
      <div class="card next"><div class="lbl">Pelea por el 3.er puesto</div><div class="val">${esc(res.rows[2].name)} vs ${esc(res.rows[3].name)}</div><div class="meta">${fmt(res.rows[2].pts - res.rows[3].pts, 1)} pts de diferencia</div></div>
      <div class="card next"><div class="lbl">Mejor 2027 hasta ahora</div><div class="val">${topEst && topEst.est ? `${logo(topEst.club, "lg")}${esc(topEst.name)} ${ctry(topEst.country)}` : "—"}</div><div class="meta">${topEst && topEst.est ? "+" + fmt(topEst.est) + " pts est." : "Temporada sin comenzar"}</div></div>
      <div class="card tbd"><div class="lbl">Cobertura de datos</div><div class="val">${known.length} / ${res.rows.length}</div><div class="meta">clubes con total oficial público</div></div>`;

    const q = $("#cm-search").value.trim().toLowerCase();
    const cf = $("#cm-country").value;
    let rows = res.rows.filter((r) => (!q || r.name.toLowerCase().includes(q)) && (!cf || r.country === cf));
    rows = sortRows(rows, state.cmSort);
    markSorted($("#cm-table"), state.cmSort);

    let prevRank = null;
    const byRank = state.cmSort.key === "rank" && state.cmSort.asc && !q && !cf;
    $("#cm-table tbody").innerHTML = rows.map((r) => {
      const gapRow = byRank && prevRank != null && r.rank - prevRank > 1
        ? `<tr><td colspan="9" class="muted" style="text-align:center;font-size:11px">… puestos ${prevRank + 1}–${r.rank - 1} sin datos en fuentes de texto públicas …</td></tr>` : "";
      prevRank = r.rank;
      const cls = r.rank <= 8 ? "slot" : "";
      const camp = r.entries.length ? r.entries.map(campaign).join(" · ") : `<span class="zero">—</span>`;
      return gapRow + `<tr class="${cls}">
        <td class="num">${r.rank}</td>
        <td class="num">${move(r.move)}</td>
        <td class="club">${clubCell(r.club, r.name)}</td>
        <td>${ctry(r.country)}</td>
        <td class="num pts">${fmt(r.pts, 1)}</td>
        <td class="num">${r.est ? `<span class="plus">+${fmt(r.est)}</span>` : `<span class="zero">0</span>`}</td>
        <td class="num">${fmt(r.projected, 1)}</td>
        <td class="num">${r.projMove != null ? move(r.projMove) : ""}</td>
        <td>${camp}</td>
      </tr>`;
    }).join("") || `<tr><td colspan="9" class="muted">Ningún club coincide con los filtros.</td></tr>`;
  }

  // ---------- Simulator ----------
  function renderSim() {
    const list = results();
    const banner = state.sim
      ? `Modo simulación: ${state.sim.length} registro${state.sim.length === 1 ? "" : "s"} editado${state.sim.length === 1 ? "" : "s"}. <a href="#" data-reset>Volver a los resultados oficiales</a>`
      : "";
    ["#sim-banner-cwc", "#sim-banner-cm"].forEach((s) => { const el = $(s); el.hidden = !state.sim; el.innerHTML = banner; });
    $("#sim-list").innerHTML = list.length
      ? list.map((e, i) => `<li><span>${logo(e.club)} ${ctry((CLUBS[e.club] || {}).country || "???")} ${esc((CLUBS[e.club] || { name: e.club }).name)} · ${e.comp} ${e.stage} ${e.w}-${e.d}-${e.l}${e.out ? " (eliminado)" : ""}</span>
          <span><button data-edit="${i}">editar</button><button data-del="${i}">quitar</button></span></li>`).join("")
      : `<li class="muted">Todavía no hay resultados de 2027.</li>`;
  }
  function setSim(list) { state.sim = list; saveSim(); renderAll(); }
  function editableCopy() { return results().map((e) => ({ ...e })); }

  function initSim() {
    const form = $("#sim-form");
    const clubSel = form.elements.club;
    Object.entries(CLUBS).sort((a, b) => a[1].name.localeCompare(b[1].name, "es"))
      .forEach(([id, c]) => clubSel.insertAdjacentHTML("beforeend", `<option value="${id}">${esc(c.name)} (${c.country})</option>`));

    $$("[data-open-sim]").forEach((b) => b.addEventListener("click", () => ($("#sim").hidden = false)));
    $("#sim-close").addEventListener("click", () => ($("#sim").hidden = true));
    document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") $("#sim").hidden = true; });

    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const f = form.elements;
      const entry = {
        club: f.club.value, comp: f.comp.value, stage: f.stage.value,
        w: +f.w.value || 0, d: +f.d.value || 0, l: +f.l.value || 0,
        out: f.out.checked, live: f.live.value.trim() || undefined,
      };
      const list = editableCopy();
      if (entry.stage === "W") list.forEach((e) => { if (e.comp === entry.comp && e.stage === "W") e.stage = "F"; });
      const i = list.findIndex((e) => e.club === entry.club && e.comp === entry.comp);
      if (i >= 0) list[i] = entry; else list.push(entry);
      setSim(list);
    });

    $("#sim-list").addEventListener("click", (ev) => {
      const del = ev.target.dataset.del, edit = ev.target.dataset.edit;
      if (del != null) { const l = editableCopy(); l.splice(+del, 1); setSim(l); }
      if (edit != null) {
        const e = results()[+edit], f = form.elements;
        f.club.value = e.club; f.comp.value = e.comp; f.stage.value = e.stage;
        f.w.value = e.w; f.d.value = e.d; f.l.value = e.l; f.out.checked = !!e.out; f.live.value = e.live || "";
      }
    });

    document.addEventListener("click", (ev) => {
      if (ev.target.matches("[data-reset]")) { ev.preventDefault(); setSim(null); }
    });
    $("#sim-reset").addEventListener("click", () => setSim(null));

    // Random group stage for the clubs with ranking points (demo / what-if)
    $("#sim-random").addEventListener("click", () => {
      const skip = new Set(["estudiantes", "racing"]);
      const pool = [...new Set(Object.values(window.CWC_HISTORY).flatMap((y) => Object.keys(y)))].filter((c) => !skip.has(c) && CLUBS[c]).slice(0, 32);
      const list = pool.map((club) => {
        let w = 0, d = 0, l = 0;
        for (let k = 0; k < 6; k++) { const x = Math.random(); if (x < 0.42) w++; else if (x < 0.68) d++; else l++; }
        const adv = w * 3 + d >= 10;
        return { club, comp: "LIB", stage: adv ? "R16" : "G", w, d, l, out: !adv };
      });
      setSim(list);
    });
  }

  // ---------- Sources ----------
  function renderSources() {
    const li = (s) => `<li><a href="${s.url}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`;
    $("#sources").innerHTML = `
      <p class="disclaimer"><b>Sitio no oficial.</b> Ranking Sudamericano es un proyecto independiente de aficionados y no está afiliado, respaldado ni patrocinado por la CONMEBOL, la FIFA ni ningún club. Los nombres de competiciones, clubes y sus escudos pertenecen a sus respectivos dueños y se usan solo para identificarlos. Los datos pueden contener errores: verificá las publicaciones oficiales antes de tomarlos como definitivos.</p>
      <b>Fuentes.</b>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px;margin-top:6px">
        <div>Mundial de Clubes 2029: puntos por año calculados con los resultados de ESPN. Totales de 2025 y 2026 verificados con la prensa:<ul>${Object.values(window.CWC_SOURCES).map(li).join("")}</ul></div>
        <div>Ranking de Clubes CONMEBOL:<ul>${Object.values(window.CONMEBOL_SOURCES).map(li).join("")}</ul></div>
      </div>
      Clasificados a la Libertadores 2027: <a href="${window.LIB_2027.source.url}" target="_blank" rel="noopener">${esc(window.LIB_2027.source.label)}</a>.
      Resultados en vivo: marcador público de ESPN (no oficial). Copia de respaldo guardada por GitHub Actions en <code>data/results.json</code>.`;
  }

  function renderLive() {
    $("#livebar").innerHTML = window.Live.barHtml() + (state.sim ? " · <b>Simulación activa</b>" : "");
    const t = window.Live.tickerHtml();
    $("#ticker-cwc").innerHTML = t;
    $("#ticker-cm").innerHTML = t;
  }

  function renderAll() { renderLive(); renderCwc(); renderConmebol(); renderSim(); }

  // ---------- Init ----------
  function init() {
    $$(".tab").forEach((t) => t.addEventListener("click", () => {
      $$(".tab").forEach((x) => x.classList.toggle("active", x === t));
      $$(".panel").forEach((p) => p.classList.toggle("active", p.id === t.dataset.tab));
      history.replaceState(null, "", "#" + t.dataset.tab);
    }));
    const tabFromHash = () => { const t = $(`.tab[data-tab="${location.hash.slice(1)}"]`); if (t) t.click(); };
    tabFromHash();
    window.addEventListener("hashchange", tabFromHash);
    $$("[data-goto]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); $(`.tab[data-tab="${a.dataset.goto}"]`).click(); scrollTo(0, 0); }));
    // Contact address assembled in the browser so simple scrapers don't pick it up.
    const mail = ["contacto", "rankingsudamericano.com"].join("@");
    const cl = $("#contact-link");
    if (cl) { cl.href = "mailto:" + mail; cl.textContent = mail; }

    fillCountries($("#cwc-country"), Object.values(window.CWC_HISTORY).flatMap((y) => Object.keys(y)).filter((c) => CLUBS[c]).map((c) => CLUBS[c].country));
    fillCountries($("#cm-country"), window.CONMEBOL_RANKING.map((r) => CLUBS[r.club].country));
    ["#cwc-search", "#cwc-country", "#cwc-alive"].forEach((s) => $(s).addEventListener("input", renderCwc));
    ["#cm-search", "#cm-country"].forEach((s) => $(s).addEventListener("input", renderConmebol));
    bindSort($("#cwc-table"), state.cwcSort, renderCwc);
    phone.addEventListener("change", renderCwc);
    bindSort($("#cm-table"), state.cmSort, renderConmebol);

    initSim();
    renderSources();
    renderAll();
    window.Live.start(renderAll);
  }
  init();
})();
