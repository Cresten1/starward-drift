// Starward Drift — tuning constants. Every number the game balances on
// lives here so the feel can be adjusted in one place.

export const WORLD_SIZE = 6400;          // the star system is a square this many units across
export const WORLD_SEED = 20261207;      // fixed seed: every captain flies the same system

export const SHIP = {
  thrustAccel: 150,        // units per second^2 while the drive burns
  brakeAccel: 110,         // retro burn strength
  turnRate: 3.1,           // radians per second
  maxFuel: 100,
  startFuel: 100,
  thrustFuelRate: 2.6,     // fuel per second while thrusting
  brakeFuelRate: 1.6,      // fuel per second while braking
  radius: 13,              // collision size
};

export const SCAN = {
  radius: 560,             // how far a pulse reaches
  duration: 1.25,          // seconds for the ring to expand
  fuelCost: 2,             // fuel per pulse
  cooldown: 1.6,           // seconds between pulses
};

export const SURVEY_SECONDS = 2.5;       // hover time inside a survey ring to finish a survey
export const STATION_REFUEL_RATE = 4;    // fuel bought per 1 data at Meridian Station
export const EMERGENCY_FUEL = 20;        // one free ration if you dock with empty tanks and no data

export const PLANET_COUNT = 9;
export const ASTEROID_COUNT = 90;
