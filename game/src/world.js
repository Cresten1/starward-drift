// Starward Drift — the star system itself.
// Generates Meridian Station, nine planets on widening orbits, a slow
// asteroid belt and the starfield, all from the fixed seed.

import { WORLD_SIZE, WORLD_SEED, PLANET_COUNT, ASTEROID_COUNT } from "./config.js";
import { mulberry32, randRange, pick, planetName } from "./random.js";

// Each planet type carries its own palette and its own findings, so a
// survey always reports something that belongs to the world it scanned.
export const PLANET_TYPES = {
  ice: {
    label: "ice world", base: "#bfe3ff", shade: "#5f96c9", glow: "rgba(140,200,255,0.35)",
    findings: ["frozen methane lakes under a cracked crust", "a river of meltwater running beneath the ice", "snowfields that ring faintly in the scan, full of trapped air"],
  },
  ocean: {
    label: "ocean world", base: "#3f8fd2", shade: "#1d4e79", glow: "rgba(80,160,255,0.35)",
    findings: ["warm currents circling a drowned continent", "bioluminescent blooms lighting the night side", "rain that has not stopped in a century"],
  },
  desert: {
    label: "desert world", base: "#e0aa5e", shade: "#9c6b32", glow: "rgba(255,190,110,0.3)",
    findings: ["glass dunes fused by an ancient impact", "a buried riverbed, dry for ten thousand years", "stone pillars carved by wind into perfect arches"],
  },
  jungle: {
    label: "jungle world", base: "#4fae62", shade: "#256b38", glow: "rgba(110,255,160,0.3)",
    findings: ["canopy trees two hundred metres tall", "spores that drift down like green snow", "a clearing where nothing grows, in a perfect circle"],
  },
  volcanic: {
    label: "volcanic world", base: "#c65a3a", shade: "#6e2a1a", glow: "rgba(255,120,70,0.4)",
    findings: ["lava rivers bright enough to read by", "obsidian plains still warm to the touch", "a caldera lake of liquid sulphur"],
  },
  gasgiant: {
    label: "gas giant", base: "#c9a2e0", shade: "#6d4a96", glow: "rgba(190,140,255,0.35)",
    findings: ["a storm older than every nation on Earth", "rings of braided ice and dust", "lightning that walks slowly across the cloud tops"],
  },
  barren: {
    label: "barren world", base: "#a89e90", shade: "#5d564c", glow: "rgba(200,190,170,0.25)",
    findings: ["craters nested inside craters, three deep", "dust so fine it flows like water", "a single mountain taller than Everest, alone"],
  },
  crystal: {
    label: "crystal world", base: "#9fe8e0", shade: "#3f8f96", glow: "rgba(150,255,240,0.4)",
    findings: ["crystal spires that hum at a constant pitch", "prisms splitting the sunrise into a hundred bands", "a cave of crystals grown around an old impact core"],
  },
  marsh: {
    label: "marsh world", base: "#7a9e4f", shade: "#42591f", glow: "rgba(170,220,120,0.3)",
    findings: ["mist that never lifts above the reed beds", "islands that drift a few metres a year", "pools that glow faintly after dark"],
  },
};

const TYPE_KEYS = Object.keys(PLANET_TYPES);

export function generateWorld() {
  const rng = mulberry32(WORLD_SEED);
  const centre = WORLD_SIZE / 2;
  const station = { x: centre, y: centre, radius: 46, name: "Meridian Station" };

  // Planets sit on widening orbits so the near ones teach the game and
  // the far ones pay for the fuel it takes to reach them.
  const planets = [];
  const usedNames = new Set();
  for (let i = 0; i < PLANET_COUNT; i++) {
    const orbit = 620 + i * 265 + randRange(rng, -60, 60);
    const angle = rng() * Math.PI * 2;
    let name = planetName(rng);
    while (usedNames.has(name)) name = planetName(rng);
    usedNames.add(name);
    const type = TYPE_KEYS[i % TYPE_KEYS.length];
    planets.push({
      id: i,
      name,
      type,
      x: centre + Math.cos(angle) * orbit,
      y: centre + Math.sin(angle) * orbit,
      orbit,
      radius: randRange(rng, 30, 52),
      dataValue: Math.round(18 + orbit / 38),
      hasFuelCell: i === 2 || i === 5 || i === 7,
      hasArtifact: i === PLANET_COUNT - 1,
      charted: false,
      surveyed: false,
      finding: "",
      spin: randRange(rng, -0.05, 0.05),
      phase: rng() * Math.PI * 2,
    });
  }

  // The belt sits across the middle orbits: a shortcut through it is
  // fast, a mistake in it is expensive.
  const asteroids = [];
  for (let i = 0; i < ASTEROID_COUNT; i++) {
    const angle = rng() * Math.PI * 2;
    const orbit = randRange(rng, 1560, 1980);
    asteroids.push({
      x: centre + Math.cos(angle) * orbit,
      y: centre + Math.sin(angle) * orbit,
      vx: randRange(rng, -9, 9),
      vy: randRange(rng, -9, 9),
      radius: randRange(rng, 7, 20),
      rot: rng() * Math.PI * 2,
      rotSpeed: randRange(rng, -0.6, 0.6),
      seed: rng() * 1000,
    });
  }

  const stars = [];
  for (let layer = 0; layer < 3; layer++) {
    const count = [240, 170, 100][layer];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: rng() * WORLD_SIZE,
        y: rng() * WORLD_SIZE,
        layer,
        size: layer === 2 ? randRange(rng, 1.6, 2.6) : randRange(rng, 0.7, 1.6),
        twinkle: rng() * Math.PI * 2,
      });
    }
  }

  const nebulae = [
    { x: centre - 1500, y: centre - 1200, r: 1150, colour: "rgba(88,60,160,0.20)" },
    { x: centre + 1650, y: centre + 900, r: 1000, colour: "rgba(30,110,140,0.18)" },
    { x: centre + 400, y: centre - 2100, r: 850, colour: "rgba(150,60,90,0.14)" },
  ];

  return { station, planets, asteroids, stars, nebulae, centre };
}
