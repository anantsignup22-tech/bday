export type Vec = { x: number; y: number };

export type Arrow = {
  pos: Vec; // tip position
  vel: Vec;
  angle: number;
  flying: boolean;
  stuck: boolean;
  stuckOffset?: Vec; // tip offset from heart centre once stuck
  trail: Vec[];
};

export type World = {
  w: number;
  h: number;
  gravity: number;
  maxSpeed: number;
  bow: Vec;
  bowSize: number;
  heart: Vec;
  heartBase: Vec;
  heartR: number;
};

export const MAX_PULL_FRACTION = 0.22; // of min(w,h)

export function makeWorld(w: number, h: number): World {
  const portrait = h > w * 1.1;
  const m = Math.min(w, h);
  const short = !portrait && h < 520; // phone held sideways
  const bow = portrait ? { x: w * 0.5, y: h * 0.8 } : short ? { x: w * 0.15, y: h * 0.72 } : { x: w * 0.15, y: h * 0.62 };
  const heartBase = portrait
    ? { x: w * 0.5, y: Math.max(h * 0.3, 190) } // stay below the title on short phones
    : short
      ? { x: w * 0.78, y: h * 0.6 }
      : { x: w * 0.78, y: h * 0.45 };
  return {
    w,
    h,
    gravity: Math.max(h, w) * 0.55,
    maxSpeed: Math.hypot(w, h) * 1.15,
    bow,
    bowSize: m * 0.13,
    heart: { ...heartBase },
    heartBase,
    heartR: Math.max(28, m * 0.07),
  };
}

/** heart target drifts more after every miss */
export function updateHeart(world: World, t: number, misses: number) {
  const amp = Math.min(world.h * 0.2, world.h * 0.05 + misses * world.h * 0.015);
  const ampX = Math.min(world.w * 0.06, misses * world.w * 0.008);
  world.heart.x = world.heartBase.x + Math.sin(t * 0.9) * ampX;
  world.heart.y = world.heartBase.y + Math.sin(t * 1.3) * amp;
}

export function launchVelocity(world: World, angle: number, power: number): Vec {
  const s = world.maxSpeed * (0.25 + 0.75 * power);
  return { x: Math.cos(angle) * s, y: Math.sin(angle) * s };
}

export function stepArrow(a: Arrow, world: World, dt: number) {
  a.vel.y += world.gravity * dt;
  a.pos.x += a.vel.x * dt;
  a.pos.y += a.vel.y * dt;
  a.angle = Math.atan2(a.vel.y, a.vel.x);
  a.trail.push({ ...a.pos });
  if (a.trail.length > 14) a.trail.shift();
}

/** implicit heart curve (x²+y²−1)³ − x²y³ ≤ 0, slightly padded to be forgiving */
export function hitsHeart(p: Vec, world: World): boolean {
  const s = world.heartR * 1.05;
  const x = (p.x - world.heart.x) / s;
  const y = -(p.y - world.heart.y) / s + 0.15;
  const k = x * x + y * y - 1;
  return k * k * k - x * x * y * y * y <= 0;
}

export function outOfBounds(p: Vec, world: World) {
  return p.x < -80 || p.x > world.w + 80 || p.y > world.h + 80 || p.y < -world.h;
}

/** sample points along the predicted path for the aiming guide */
export function predictPath(world: World, origin: Vec, vel: Vec, seconds: number, steps: number): Vec[] {
  const pts: Vec[] = [];
  for (let i = 1; i <= steps; i++) {
    const t = (seconds * i) / steps;
    pts.push({ x: origin.x + vel.x * t, y: origin.y + vel.y * t + 0.5 * world.gravity * t * t });
  }
  return pts;
}
