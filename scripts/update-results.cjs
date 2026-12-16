#!/usr/bin/env node
// Fetch the ESPN feed and write data/results.json (the page's fallback when the live feed fails).
// Uses the same parser as the page (js/espn-feed.js). Requires Node 18+ (global fetch).
//
//   node scripts/update-results.cjs            # season from js/espn-feed.js
//   SEASON=2026 node scripts/update-results.cjs
//
// Only rewrites the file when results actually changed, so the workflow commits nothing
// on quiet days.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
// Load the browser data files into a sandbox that has a `window` object.
const sandbox = { window: {}, console };
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
for (const f of ["js/data-espn.js", "js/espn-feed.js"]) {
  vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f });
}
const { EspnFeed, ESPN_TEAMS } = sandbox.window;

async function main() {
  const season = Number(process.env.SEASON) || EspnFeed.LIVE_CONFIG.season;
  const snap = await EspnFeed.fetchSnapshot((u) => fetch(u, { headers: { "User-Agent": "conmebol-live-rankings" } }), ESPN_TEAMS, season);

  const out = path.join(root, "data", "results.json");
  fs.mkdirSync(path.dirname(out), { recursive: true });

  // Compare everything except the timestamp
  const strip = (s) => JSON.stringify({ ...s, fetchedAt: null });
  if (fs.existsSync(out)) {
    try {
      const prev = JSON.parse(fs.readFileSync(out, "utf8"));
      if (strip(prev) === strip(snap)) {
        console.log(`Sin cambios (temporada ${season}, ${snap.entries.length} registros).`);
        return;
      }
    } catch { /* rewrite corrupt file */ }
  }
  fs.writeFileSync(out, JSON.stringify(snap, null, 1) + "\n");
  console.log(`Escrito ${out}: temporada ${season}, ${snap.entries.length} registros, ${snap.liveCount} en vivo.`);
  const unknown = Object.entries(snap.unknownTeams);
  if (unknown.length) console.log("Equipos de ESPN sin mapear (agregalos en js/data-espn.js):", unknown.map(([id, n]) => `${id}=${n}`).join(", "));
}

main().catch((err) => {
  // Keep the previous backup in place; fail the run so it shows up in the Actions tab.
  console.error(err);
  process.exit(1);
});
