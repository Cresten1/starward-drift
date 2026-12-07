// Starward Drift — the ship: Newtonian flight you can feel.
// Thrust pushes, nothing slows you down but your own retro burn, and
// the exhaust plume shows every burn the moment it happens.

import { SHIP } from "./config.js";

export function createShip(station) {
  return {
    x: station.x,
    y: station.y - station.radius - 60,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,     // nose up
    fuel: SHIP.startFuel,
    thrusting: false,
    braking: false,
    particles: [],
    docked: true,
  };
}

export function updateShip(ship, input, dt) {
  const turning = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  ship.angle += turning * SHIP.turnRate * dt;

  ship.thrusting = false;
  ship.braking = false;
  if (ship.fuel > 0) {
    if (input.thrust) {
      ship.vx += Math.cos(ship.angle) * SHIP.thrustAccel * dt;
      ship.vy += Math.sin(ship.angle) * SHIP.thrustAccel * dt;
      ship.fuel = Math.max(0, ship.fuel - SHIP.thrustFuelRate * dt);
      ship.thrusting = true;
      spawnExhaust(ship);
    }
    if (input.brake) {
      const speed = Math.hypot(ship.vx, ship.vy);
      if (speed > 1) {
        const cut = Math.min(speed, SHIP.brakeAccel * dt);
        ship.vx -= (ship.vx / speed) * cut;
        ship.vy -= (ship.vy / speed) * cut;
        ship.fuel = Math.max(0, ship.fuel - SHIP.brakeFuelRate * dt);
        ship.braking = true;
      }
    }
  }

  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;

  for (const p of ship.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
  }
  ship.particles = ship.particles.filter((p) => p.life > 0);
}

function spawnExhaust(ship) {
  const back = ship.angle + Math.PI;
  for (let i = 0; i < 3; i++) {
    const spread = (Math.random() - 0.5) * 0.5;
    const speed = 130 + Math.random() * 70;
    ship.particles.push({
      x: ship.x + Math.cos(back) * 14,
      y: ship.y + Math.sin(back) * 14,
      vx: ship.vx + Math.cos(back + spread) * speed,
      vy: ship.vy + Math.sin(back + spread) * speed,
      life: 0.4 + Math.random() * 0.3,
    });
  }
}

export function shipSpeed(ship) {
  return Math.hypot(ship.vx, ship.vy);
}

export function drawShip(ctx, ship) {
  // Exhaust first, so the hull sits on top of its own plume.
  for (const p of ship.particles) {
    const t = Math.max(p.life, 0);
    ctx.fillStyle = `rgba(255,${140 + Math.floor(t * 160)},60,${t * 1.4})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2 + t * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);

  if (ship.thrusting) {
    const flicker = 16 + Math.random() * 9;
    const flame = ctx.createLinearGradient(-12, 0, -12 - flicker, 0);
    flame.addColorStop(0, "rgba(255,220,150,0.95)");
    flame.addColorStop(1, "rgba(255,90,20,0)");
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(-11, -5);
    ctx.lineTo(-12 - flicker, 0);
    ctx.lineTo(-11, 5);
    ctx.closePath();
    ctx.fill();
  }

  // Hull: a long arrow silhouette with a swept wing, unmistakable at a glance.
  ctx.fillStyle = "#dfe8f2";
  ctx.strokeStyle = "#5a708c";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(2, -6);
  ctx.lineTo(-12, -13);
  ctx.lineTo(-8, 0);
  ctx.lineTo(-12, 13);
  ctx.lineTo(2, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#7fd4ff";
  ctx.beginPath();
  ctx.arc(7, 0, 3.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
