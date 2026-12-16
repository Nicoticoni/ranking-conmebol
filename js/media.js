// Club logos (ESPN image CDN) and country flags (flagcdn.com, public-domain flags).
// If an image fails to load, it is swapped for a text fallback (initials / country code).
(function () {
  const ISO2 = { ARG: "ar", BRA: "br", URU: "uy", PAR: "py", CHI: "cl", COL: "co", ECU: "ec", PER: "pe", BOL: "bo", VEN: "ve" };

  // club id -> ESPN team id
  const espnId = {};
  Object.entries(window.ESPN_TEAMS || {}).forEach(([id, t]) => { if (t.club) espnId[t.club] = id; });

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const initials = (name) => name.replace(/\(.*?\)/g, "").split(/\s+/).filter((w) => w.length > 2 || /^[A-Z]/.test(w))
    .slice(0, 2).map((w) => w[0]).join("").toUpperCase();

  function logo(clubId, cls = "") {
    const club = window.CLUBS[clubId] || { name: clubId };
    const id = espnId[clubId] || (clubId.startsWith("espn-") ? clubId.slice(5) : null);
    if (!id) return `<span class="logo logo-fb ${cls}" title="${esc(club.name)}">${esc(initials(club.name))}</span>`;
    const src = `https://a.espncdn.com/combiner/i?img=/i/teamlogos/soccer/500/${id}.png&w=64&h=64`;
    return `<img class="logo ${cls}" src="${src}" alt="" loading="lazy" data-fb="${esc(initials(club.name))}">`;
  }

  function flag(code) {
    const name = (window.COUNTRIES && window.COUNTRIES[code]) || code;
    const iso = ISO2[code];
    if (!iso) return `<span class="flag flag-fb" title="${esc(name)}">${esc(code)}</span>`;
    return `<img class="flag" src="https://flagcdn.com/${iso}.svg" alt="${esc(name)}" title="${esc(name)}" data-fb="${esc(code)}">`;
  }

  // Text fallback for images that fail to load (error events don't bubble: use capture)
  document.addEventListener("error", (ev) => {
    const img = ev.target;
    if (!(img instanceof HTMLImageElement) || !img.dataset.fb) return;
    const span = document.createElement("span");
    span.className = img.classList.contains("flag") ? "flag flag-fb" : `${img.className} logo-fb`;
    span.title = img.title || img.alt || "";
    span.textContent = img.dataset.fb;
    img.replaceWith(span);
  }, true);

  window.Media = { logo, flag };
})();
