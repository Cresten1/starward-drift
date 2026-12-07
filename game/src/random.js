// Starward Drift — seeded randomness and name building.
// A fixed seed means the system, its planets and their findings are the
// same for every player, so routes can be learned and compared.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randRange(rng, min, max) {
  return min + rng() * (max - min);
}

export function randInt(rng, min, max) {
  return Math.floor(randRange(rng, min, max + 1));
}

export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

const NAME_PARTS = [
  "an", "bel", "cor", "dra", "el", "fal", "gor", "hel", "ion", "ka",
  "lor", "mir", "nor", "os", "pel", "qua", "rin", "sol", "tar", "vel",
];
const NUMERALS = ["II", "III", "IV", "V", "VI", "VII", "IX", "Prime", "Minor", "Major"];

export function planetName(rng) {
  const parts = rng() > 0.5 ? 3 : 2;
  let name = "";
  for (let i = 0; i < parts; i++) name += pick(rng, NAME_PARTS);
  name = name.charAt(0).toUpperCase() + name.slice(1);
  return `${name} ${pick(rng, NUMERALS)}`;
}
