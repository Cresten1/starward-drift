// Starward Drift — the instrument panels: status readouts, the
// expedition log, the minimap, banners and full-screen overlays.
// Everything here is DOM over the canvas, styled like ship's glass.

import { WORLD_SIZE, SHIP } from "./config.js";

export function grabHud() {
  return {
    fuelBar: document.getElementById("fuel-bar"),
    fuelText: document.getElementById("fuel-text"),
    dataText: document.getElementById("data-text"),
    earnedText: document.getElementById("earned-text"),
    clockText: document.getElementById("clock-text"),
    surveyedText: document.getElementById("surveyed-text"),
    sectorText: document.getElementById("sector-text"),
    logList: document.getElementById("log-list"),
    hint: document.getElementById("hint"),
    banner: document.getElementById("banner"),
    overlay: document.getElementById("overlay"),
    minimap: document.getElementById("minimap"),
  };
}

export function formatClock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function sectorName(distanceFromStation) {
  if (distanceFromStation < 900) return "the Inner Reach";
  if (distanceFromStation < 1450) return "the Middle Dark";
  if (distanceFromStation < 2100) return "the Belt";
  return "the Far Dark";
}

let lastLogLength = -1;

export function updateHud(hud, game) {
  const { ship, expedition, world, clock } = game;
  const pct = Math.max(0, (ship.fuel / SHIP.maxFuel) * 100);
  hud.fuelBar.style.width = `${pct}%`;
  hud.fuelBar.style.background = pct < 25 ? "#ff7a5c" : pct < 55 ? "#ffc46e" : "#6ee7a0";
  hud.fuelText.textContent = `FUEL ${ship.fuel.toFixed(0)} / ${SHIP.maxFuel}`;
  hud.dataText.textContent = `DATA ${game.data}`;
  hud.earnedText.textContent = `EARNED ${expedition.dataEarned}`;
  hud.clockText.textContent = formatClock(clock);
  hud.surveyedText.textContent = `SURVEYED ${expedition.surveysDone} / ${world.planets.length}`;
  const d = Math.hypot(ship.x - world.station.x, ship.y - world.station.y);
  hud.sectorText.textContent = sectorName(d);

  if (expedition.log.length !== lastLogLength) {
    lastLogLength = expedition.log.length;
    hud.logList.innerHTML = "";
    for (const entry of expedition.log.slice(-6)) {
      const li = document.createElement("li");
      li.textContent = entry;
      hud.logList.appendChild(li);
    }
  }
}

let bannerTimer = null;
export function showBanner(hud, title, body) {
  hud.banner.innerHTML = `<strong>${title}</strong><span>${body}</span>`;
  hud.banner.classList.add("show");
  if (bannerTimer) clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => hud.banner.classList.remove("show"), 4200);
}

export function showOverlay(hud, html) {
  hud.overlay.innerHTML = html;
  hud.overlay.classList.add("show");
}

export function hideOverlay(hud) {
  hud.overlay.classList.remove("show");
}

export function drawMinimap(hud, game) {
  const ctx = hud.minimap.getContext("2d");
  const size = hud.minimap.width;
  const scale = size / WORLD_SIZE;
  ctx.fillStyle = "rgba(6,12,22,0.9)";
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = "rgba(120,160,200,0.25)";
  ctx.beginPath();
  ctx.arc(game.world.station.x * scale, game.world.station.y * scale, 1750 * scale, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#6ee7ff";
  ctx.fillRect(game.world.station.x * scale - 2, game.world.station.y * scale - 2, 4, 4);

  for (const planet of game.world.planets) {
    if (!planet.charted) continue;
    ctx.fillStyle = planet.surveyed ? "#9fe8b1" : "#e8f2ff";
    ctx.beginPath();
    ctx.arc(planet.x * scale, planet.y * scale, planet.surveyed ? 3 : 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  const ship = game.ship;
  ctx.fillStyle = "#ffc46e";
  ctx.beginPath();
  ctx.arc(ship.x * scale, ship.y * scale, 3.2, 0, Math.PI * 2);
  ctx.fill();
}
