// Starward Drift — drawing the world: parallax stars, nebulae,
// planets that read as places, the belt, and Meridian Station.

import { WORLD_SIZE } from "./config.js";
import { PLANET_TYPES } from "./world.js";
import { surveyRangeOf } from "./discoveries.js";

export function makeCamera() {
  return { x: 0, y: 0 };
}

export function centreCameraOn(camera, ship, viewW, viewH) {
  camera.x = Math.min(Math.max(ship.x - viewW / 2, 0), WORLD_SIZE - viewW);
  camera.y = Math.min(Math.max(ship.y - viewH / 2, 0), WORLD_SIZE - viewH);
}

export function drawWorld(ctx, world, camera, viewW, viewH, time, expedition) {
  ctx.fillStyle = "#05070f";
  ctx.fillRect(0, 0, viewW, viewH);

  // Nebulae drift slowest of all, behind everything.
  for (const neb of world.nebulae) {
    const x = neb.x - camera.x * 0.92;
    const y = neb.y - camera.y * 0.92;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, neb.r);
    grad.addColorStop(0, neb.colour);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(x - neb.r, y - neb.r, neb.r * 2, neb.r * 2);
  }

  // Three star layers at different parallax depths.
  for (const star of world.stars) {
    const depth = [0.82, 0.9, 0.97][star.layer];
    const x = star.x - camera.x * depth;
    const y = star.y - camera.y * depth;
    if (x < -4 || y < -4 || x > viewW + 4 || y > viewH + 4) continue;
    const tw = 0.55 + 0.45 * Math.sin(time * 1.7 + star.twinkle);
    ctx.fillStyle = `rgba(220,232,255,${(0.35 + star.layer * 0.3) * tw})`;
    ctx.fillRect(x, y, star.size, star.size);
  }

  ctx.save();
  ctx.translate(-camera.x, -camera.y);

  drawStation(ctx, world.station, time);
  for (const asteroid of world.asteroids) drawAsteroid(ctx, asteroid);
  for (const planet of world.planets) drawPlanet(ctx, planet, time, expedition);

  ctx.restore();
}

function drawPlanet(ctx, planet, time, expedition) {
  const type = PLANET_TYPES[planet.type];
  const r = planet.radius;

  const glow = ctx.createRadialGradient(planet.x, planet.y, r * 0.6, planet.x, planet.y, r * 2.1);
  glow.addColorStop(0, type.glow);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(planet.x - r * 2.1, planet.y - r * 2.1, r * 4.2, r * 4.2);

  const body = ctx.createRadialGradient(
    planet.x - r * 0.4, planet.y - r * 0.4, r * 0.2,
    planet.x, planet.y, r,
  );
  body.addColorStop(0, type.base);
  body.addColorStop(1, type.shade);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, r, 0, Math.PI * 2);
  ctx.fill();

  // Surface character: bands for the gas giant, speckles elsewhere.
  ctx.save();
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "rgba(0,0,0,0.13)";
  if (planet.type === "gasgiant") {
    for (let i = -2; i <= 2; i++) ctx.fillRect(planet.x - r, planet.y + i * r * 0.34 - 3, r * 2, 6);
  } else {
    for (let i = 0; i < 7; i++) {
      const a = planet.phase + i * 2.4;
      const d = ((i * 37) % 60) / 100 * r;
      ctx.beginPath();
      ctx.arc(planet.x + Math.cos(a) * d, planet.y + Math.sin(a) * d * 0.8, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  if (planet.type === "gasgiant") {
    ctx.strokeStyle = "rgba(230,210,255,0.5)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(planet.x, planet.y, r * 1.7, r * 0.42, -0.35, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Survey ring: dashed while there is something to learn, solid tick when done.
  if (!planet.surveyed) {
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.setLineDash([6, 7]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(planet.x, planet.y, surveyRangeOf(planet), 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    if (expedition.surveyTarget === planet) {
      ctx.strokeStyle = "#6ee7ff";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(planet.x, planet.y, surveyRangeOf(planet), -Math.PI / 2,
        -Math.PI / 2 + expedition.surveyProgress * Math.PI * 2);
      ctx.stroke();
    }
  }

  ctx.textAlign = "center";
  if (planet.charted) {
    ctx.fillStyle = planet.surveyed ? "#9fe8b1" : "#e8f2ff";
    ctx.font = "600 14px system-ui, sans-serif";
    ctx.fillText(planet.surveyed ? `${planet.name} ✓` : planet.name, planet.x, planet.y - r - 14);
    ctx.fillStyle = "rgba(200,215,235,0.75)";
    ctx.font = "11px system-ui, sans-serif";
    ctx.fillText(PLANET_TYPES[planet.type].label, planet.x, planet.y + r + 20);
  } else {
    ctx.fillStyle = "rgba(200,215,235,0.55)";
    ctx.font = "600 13px system-ui, sans-serif";
    ctx.fillText("UNCHARTED BODY", planet.x, planet.y - r - 14);
  }
}

function drawStation(ctx, station, time) {
  ctx.save();
  ctx.translate(station.x, station.y);
  ctx.strokeStyle = "rgba(140,220,255,0.25)";
  ctx.setLineDash([4, 8]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, station.radius + 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.rotate(time * 0.12);
  ctx.strokeStyle = "#9fb6cc";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, station.radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#cfe0f0";
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    ctx.fillRect(Math.cos(a) * station.radius - 7, Math.sin(a) * station.radius - 7, 14, 14);
  }
  ctx.rotate(-time * 0.12);
  ctx.fillStyle = "#22364c";
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = Math.sin(time * 3) > 0 ? "#6ee7ff" : "#1c4b5e";
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "#e8f2ff";
  ctx.font = "600 14px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("MERIDIAN STATION", station.x, station.y - station.radius - 36);
  ctx.fillStyle = "rgba(200,215,235,0.7)";
  ctx.font = "11px system-ui, sans-serif";
  ctx.fillText("dock to refuel: 1 data = 4 fuel", station.x, station.y + station.radius + 44);
}

function drawAsteroid(ctx, rock) {
  ctx.save();
  ctx.translate(rock.x, rock.y);
  ctx.rotate(rock.rot);
  ctx.fillStyle = "#6d6257";
  ctx.strokeStyle = "#453d34";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  const points = 7;
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    const rr = rock.radius * (0.75 + ((rock.seed * (i + 3)) % 40) / 100);
    if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
