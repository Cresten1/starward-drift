// Starward Drift — the game itself: state, the frame loop, docking,
// collisions, and how every other module meets.

import { WORLD_SIZE, SHIP, STATION_REFUEL_RATE, EMERGENCY_FUEL } from "./config.js";
import { generateWorld, PLANET_TYPES } from "./world.js";
import { createShip, updateShip, shipSpeed, drawShip } from "./ship.js";
import { createScanner, fireScan, updateScan, drawScan } from "./scan.js";
import { createExpedition, logEvent, updateSurvey } from "./discoveries.js";
import { makeCamera, centreCameraOn, drawWorld } from "./render.js";
import { grabHud, updateHud, drawMinimap, showBanner, showOverlay, hideOverlay, formatClock } from "./hud.js";
import { bindInput, held, justPressed, mouseState, endFrame } from "./input.js";
import { mulberry32 } from "./random.js";
import { dockClunk, asteroidThud } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const hud = grabHud();
bindInput(canvas);

let viewW = 0;
let viewH = 0;
function resize() {
  viewW = canvas.width = window.innerWidth;
  viewH = canvas.height = window.innerHeight;
}
window.addEventListener("resize", resize);
resize();

function newGame() {
  const world = generateWorld();
  return {
    world,
    ship: createShip(world.station),
    scanner: createScanner(),
    expedition: createExpedition(),
    camera: makeCamera(),
    data: 0,
    clock: 0,
    state: "title",       // title -> playing -> adrift
    paused: false,
    emergencyUsed: false,
    marker: null,
    adriftTimer: 0,
    lastHitLog: -10,
    findingsRng: mulberry32(977),
  };
}

let game = newGame();
logEvent(game.expedition, "Docked at Meridian Station. Nine worlds wait in the dark.");
showTitle();

function showTitle() {
  showOverlay(hud, `
    <h1>STARWARD DRIFT</h1>
    <p class="sub">Nine uncharted worlds. One small ship. Fuel is the only promise you make.</p>
    <p class="keys">W / ↑ thrust &nbsp;·&nbsp; A D steer &nbsp;·&nbsp; S retro burn<br>
    SPACE / E scan pulse &nbsp;·&nbsp; CLICK set nav marker &nbsp;·&nbsp; F refuel at Meridian</p>
    <p class="sub">Survey worlds to earn data. Trade data for fuel at the station.<br>Drift home on fumes if you must — but drift home.</p>
    <p class="go">PRESS ENTER TO LAUNCH</p>`);
}

function startRun() {
  game.state = "playing";
  hideOverlay(hud);
  logEvent(game.expedition, "Undocked. The Inner Reach is calm; the Far Dark pays better.");
}

function endRun() {
  game.state = "adrift";
  const e = game.expedition;
  showOverlay(hud, `
    <h1>ADRIFT</h1>
    <p class="sub">The tanks are dry and the drift is final. Meridian logs the expedition:</p>
    <p class="keys">DATA EARNED ${e.dataEarned} &nbsp;·&nbsp; WORLDS SURVEYED ${e.surveysDone} / ${game.world.planets.length}<br>
    EXPEDITION TIME ${formatClock(game.clock)}</p>
    <p class="go">PRESS R TO FLY AGAIN</p>`);
}

function dockPoint() {
  const s = game.world.station;
  return { x: s.x, y: s.y - s.radius - 60 };
}

function tryDock() {
  const ship = game.ship;
  const s = game.world.station;
  const d = Math.hypot(ship.x - s.x, ship.y - s.y);
  if (d < s.radius + 42 && shipSpeed(ship) < 34 && !ship.docked) {
    ship.docked = true;
    const p = dockPoint();
    ship.x = p.x; ship.y = p.y;
    ship.vx = 0; ship.vy = 0;
    dockClunk();
    logEvent(game.expedition, "Docked at Meridian Station.");
  }
}

function refuel() {
  const ship = game.ship;
  const missing = SHIP.maxFuel - ship.fuel;
  if (missing <= 0) return;
  const affordable = Math.floor(game.data * STATION_REFUEL_RATE);
  if (affordable > 0) {
    const bought = Math.min(missing, affordable);
    const cost = Math.ceil(bought / STATION_REFUEL_RATE);
    ship.fuel += bought;
    game.data -= cost;
    logEvent(game.expedition, `Refuelled +${bought.toFixed(0)} for ${cost} data.`);
    dockClunk();
  } else if (!game.emergencyUsed && ship.fuel < EMERGENCY_FUEL) {
    ship.fuel = EMERGENCY_FUEL;
    game.emergencyUsed = true;
    logEvent(game.expedition, "Meridian extends credit: one emergency ration, +20 fuel. Once only.");
    dockClunk();
  } else {
    logEvent(game.expedition, "No data to trade. Survey a world first.");
  }
}

function collide() {
  const ship = game.ship;
  const world = game.world;

  for (const planet of world.planets) {
    const dx = ship.x - planet.x;
    const dy = ship.y - planet.y;
    const d = Math.hypot(dx, dy);
    const min = planet.radius + SHIP.radius - 2;
    if (d > 0 && d < min) {
      ship.x = planet.x + (dx / d) * min;
      ship.y = planet.y + (dy / d) * min;
      const nx = dx / d, ny = dy / d;
      const dot = ship.vx * nx + ship.vy * ny;
      if (dot < 0) { ship.vx -= 1.4 * dot * nx; ship.vy -= 1.4 * dot * ny; }
    }
  }

  for (const rock of world.asteroids) {
    rock.x += rock.vx * 0.016;
    rock.y += rock.vy * 0.016;
    rock.rot += rock.rotSpeed * 0.016;
    const dx = ship.x - rock.x;
    const dy = ship.y - rock.y;
    const d = Math.hypot(dx, dy);
    const min = rock.radius + SHIP.radius;
    if (d > 0 && d < min) {
      ship.x = rock.x + (dx / d) * min;
      ship.y = rock.y + (dy / d) * min;
      const nx = dx / d, ny = dy / d;
      const dot = ship.vx * nx + ship.vy * ny;
      if (dot < 0) { ship.vx -= 1.6 * dot * nx; ship.vy -= 1.6 * dot * ny; }
      ship.fuel = Math.max(0, ship.fuel - 3);
      asteroidThud();
      if (game.clock - game.lastHitLog > 4) {
        game.lastHitLog = game.clock;
        logEvent(game.expedition, "Asteroid strike! Emergency burn cost 3 fuel.");
      }
    }
  }

  ship.x = Math.min(Math.max(ship.x, SHIP.radius), WORLD_SIZE - SHIP.radius);
  ship.y = Math.min(Math.max(ship.y, SHIP.radius), WORLD_SIZE - SHIP.radius);
}

function step(dt) {
  const ship = game.ship;
  const input = {
    thrust: held("KeyW", "ArrowUp"),
    brake: held("KeyS", "ArrowDown"),
    left: held("KeyA", "ArrowLeft"),
    right: held("KeyD", "ArrowRight"),
  };

  if (ship.docked) {
    if (input.thrust) {
      ship.docked = false;
      logEvent(game.expedition, "Burning clear of Meridian.");
    } else {
      if (justPressed("KeyF")) refuel();
      return;
    }
  }

  updateShip(ship, input, dt);
  collide();
  tryDock();
  if (ship.docked) return;

  if (justPressed("Space", "KeyE")) {
    if (fireScan(game.scanner, ship)) {
      logEvent(game.expedition, "Scan pulse away…");
    }
  }
  for (const planet of updateScan(game.scanner, game.world, dt)) {
    const d = Math.round(Math.hypot(planet.x - ship.x, planet.y - ship.y));
    logEvent(game.expedition, `CHARTED: ${planet.name} — ${PLANET_TYPES[planet.type].label}, ${d} out.`);
  }

  const found = updateSurvey(game.expedition, ship, game.world, dt, game.findingsRng);
  if (found) {
    game.data += found.data;
    const type = PLANET_TYPES[found.planet.type];
    logEvent(game.expedition, `SURVEYED ${found.planet.name}: ${found.planet.finding} (+${found.data} data)${found.extra}`);
    showBanner(hud, `DISCOVERY — ${found.planet.name.toUpperCase()}`,
      `${type.label}: ${found.planet.finding} · +${found.data} data`);
    if (found.fuelCell) {
      ship.fuel = Math.min(SHIP.maxFuel, ship.fuel + 35);
      logEvent(game.expedition, "A fuel cell, cached by an earlier expedition. +35 fuel.");
    }
  }

  const mouse = mouseState();
  if (mouse.clicked) {
    game.marker = { x: game.camera.x + mouse.x, y: game.camera.y + mouse.y };
  }
  if (game.marker) {
    const d = Math.hypot(game.marker.x - ship.x, game.marker.y - ship.y);
    if (d < 42) game.marker = null;
  }

  game.clock += dt;
  if (ship.fuel <= 0 && shipSpeed(ship) < 3) {
    game.adriftTimer += dt;
    if (game.adriftTimer > 3) endRun();
  } else {
    game.adriftTimer = 0;
  }
}

function draw(time) {
  centreCameraOn(game.camera, game.ship, viewW, viewH);
  drawWorld(ctx, game.world, game.camera, viewW, viewH, time, game.expedition);

  ctx.save();
  ctx.translate(-game.camera.x, -game.camera.y);
  drawScan(ctx, game.scanner);

  if (game.marker) {
    const ship = game.ship;
    ctx.strokeStyle = "rgba(255,196,110,0.5)";
    ctx.setLineDash([5, 8]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ship.x, ship.y);
    ctx.lineTo(game.marker.x, game.marker.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "#ffc46e";
    ctx.lineWidth = 2;
    const m = game.marker;
    ctx.beginPath();
    ctx.moveTo(m.x, m.y - 10); ctx.lineTo(m.x + 10, m.y);
    ctx.lineTo(m.x, m.y + 10); ctx.lineTo(m.x - 10, m.y);
    ctx.closePath();
    ctx.stroke();
    const d = Math.round(Math.hypot(m.x - ship.x, m.y - ship.y));
    ctx.fillStyle = "#ffc46e";
    ctx.font = "12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${d}`, m.x, m.y - 18);
  }

  drawShip(ctx, game.ship);
  ctx.restore();

  updateHud(hud, game);
  drawMinimap(hud, game);
  updateHint();
}

function updateHint() {
  const ship = game.ship;
  let text = "W thrust · A/D steer · S retro · SPACE scan · CLICK nav marker";
  if (game.state === "title") text = "An original exploration game — every world in it was placed by hand-tuned chance.";
  else if (ship.docked) text = "DOCKED — F: refuel (1 data = 4 fuel) · W: launch";
  else if (game.expedition.surveyTarget) text = `SURVEYING ${game.expedition.surveyTarget.name} — hold position…`;
  else if (ship.fuel < 22) text = "FUEL LOW — chart a course back to Meridian Station.";
  hud.hint.textContent = text;
}

let lastStamp = performance.now();
function frame(now) {
  const dt = Math.min((now - lastStamp) / 1000, 0.033);
  lastStamp = now;

  if (game.state === "title") {
    if (justPressed("Enter")) startRun();
  } else if (game.state === "adrift") {
    if (justPressed("KeyR")) {
      game = newGame();
      game.state = "playing";
      hideOverlay(hud);
      logEvent(game.expedition, "A fresh ship, a full tank, the same nine worlds.");
    }
  } else if (justPressed("KeyP")) {
    game.paused = !game.paused;
  }

  if (game.state !== "title" && !game.paused) step(dt);
  draw(now / 1000);
  endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Hooks for the maker's own screenshot session: lets a scripted browser
// place the ship and stage honest renders of real gameplay states.
window.__starward = {
  game: () => game,
  start: () => { if (game.state === "title") startRun(); },
  warp: (x, y) => {
    game.ship.x = x; game.ship.y = y;
    game.ship.vx = 0; game.ship.vy = 0; game.ship.docked = false;
  },
  nearPlanet: (i, gap = 30) => {
    const p = game.world.planets[i];
    game.ship.x = p.x - p.radius - gap - 40;
    game.ship.y = p.y;
    game.ship.vx = 0; game.ship.vy = 0;
    game.ship.angle = 0;
    game.ship.docked = false;
    return p;
  },
};
