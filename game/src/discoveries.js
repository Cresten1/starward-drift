// Starward Drift — surveys and the expedition log.
// Hold station inside a planet's survey ring and the survey completes:
// a finding from that world's own table, data for the archive, and
// sometimes a fuel cell or something stranger.

import { SURVEY_SECONDS } from "./config.js";
import { PLANET_TYPES } from "./world.js";
import { discoveryChime } from "./audio.js";

export function createExpedition() {
  return {
    log: [],            // newest last; the HUD shows the tail
    surveyTarget: null, // planet currently being surveyed
    surveyProgress: 0,  // 0..1
    dataEarned: 0,
    surveysDone: 0,
  };
}

export function logEvent(expedition, text) {
  expedition.log.push(text);
  if (expedition.log.length > 40) expedition.log.shift();
}

export function surveyRangeOf(planet) {
  return planet.radius + 64;
}

// Returns a finished discovery object on the frame a survey completes,
// otherwise null. The caller applies rewards and announces it.
export function updateSurvey(expedition, ship, world, dt, rng) {
  let target = null;
  for (const planet of world.planets) {
    if (planet.surveyed) continue;
    const d = Math.hypot(planet.x - ship.x, planet.y - ship.y);
    if (d <= surveyRangeOf(planet)) { target = planet; break; }
  }

  if (!target) {
    expedition.surveyTarget = null;
    expedition.surveyProgress = 0;
    return null;
  }
  if (expedition.surveyTarget !== target) {
    expedition.surveyTarget = target;
    expedition.surveyProgress = 0;
  }
  expedition.surveyProgress += dt / SURVEY_SECONDS;
  if (expedition.surveyProgress < 1) return null;

  const planet = target;
  planet.surveyed = true;
  planet.charted = true;
  expedition.surveyTarget = null;
  expedition.surveyProgress = 0;
  expedition.surveysDone += 1;

  const type = PLANET_TYPES[planet.type];
  planet.finding = type.findings[Math.floor(rng() * type.findings.length)];
  let data = planet.dataValue;
  let extra = "";
  if (planet.hasArtifact) {
    data += 150;
    extra = " And beneath the spires: the Listening Stone, a black monolith that repeats your own scan back at you, a half-second early.";
  }
  expedition.dataEarned += data;
  discoveryChime();

  return { planet, data, extra, fuelCell: planet.hasFuelCell };
}
