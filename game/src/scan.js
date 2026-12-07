// Starward Drift — the scan pulse.
// One press sends a ring out to the scan radius; every planet and the
// station it washes over becomes charted: named on the map, marked on
// the minimap, and answered in the log with its distance and kind.

import { SCAN } from "./config.js";
import { scanPing } from "./audio.js";

export function createScanner() {
  return { pulse: null, cooldownLeft: 0 };
}

export function fireScan(scanner, ship) {
  if (scanner.pulse || scanner.cooldownLeft > 0 || ship.fuel < SCAN.fuelCost) return false;
  ship.fuel -= SCAN.fuelCost;
  scanner.pulse = { x: ship.x, y: ship.y, age: 0 };
  scanner.cooldownLeft = SCAN.cooldown;
  scanPing();
  return true;
}

// Advances the pulse and returns the worlds it charted on this frame.
export function updateScan(scanner, world, dt) {
  const newlyCharted = [];
  if (scanner.cooldownLeft > 0) scanner.cooldownLeft -= dt;
  if (!scanner.pulse) return newlyCharted;

  const pulse = scanner.pulse;
  pulse.age += dt;
  const reach = (pulse.age / SCAN.duration) * SCAN.radius;
  for (const planet of world.planets) {
    if (planet.charted) continue;
    const d = Math.hypot(planet.x - pulse.x, planet.y - pulse.y);
    if (d <= reach) {
      planet.charted = true;
      newlyCharted.push(planet);
    }
  }
  if (pulse.age >= SCAN.duration) scanner.pulse = null;
  return newlyCharted;
}

export function drawScan(ctx, scanner) {
  if (!scanner.pulse) return;
  const pulse = scanner.pulse;
  const t = pulse.age / SCAN.duration;
  const radius = t * SCAN.radius;
  ctx.save();
  ctx.strokeStyle = `rgba(110,230,255,${0.75 * (1 - t)})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(pulse.x, pulse.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = `rgba(110,230,255,${0.22 * (1 - t)})`;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(pulse.x, pulse.y, radius - 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
