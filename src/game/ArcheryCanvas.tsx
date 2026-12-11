import { useEffect, useRef } from 'react';
import {
  type Arrow,
  type Vec,
  type World,
  MAX_PULL_FRACTION,
  hitsHeart,
  launchVelocity,
  makeWorld,
  outOfBounds,
  predictPath,
  stepArrow,
  updateHeart,
} from './physics';
import { drawBow, drawFlyingArrow, drawGuide, drawHeart, drawStuckArrow } from './draw';

type Props = {
  onHit: (at: { x: number; y: number }) => void; // normalised 0..1 page coords
  onMiss: (misses: number) => void;
  onAimStart?: () => void;
};

export function ArcheryCanvas({ onHit, onMiss, onAimStart }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cb = useRef({ onHit, onMiss, onAimStart });
  cb.current = { onHit, onMiss, onAimStart };

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    let world: World = makeWorld(window.innerWidth, window.innerHeight);
    let raf = 0;
    let last = performance.now();
    let t = 0;

    let misses = 0;
    let shots = 0;
    let won = false;
    let pulse = 0;

    let aiming = false;
    let dragStart: Vec = { x: 0, y: 0 };
    let angle = 0;
    let pull = 0;
    let arrow: Arrow | null = null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      world = makeWorld(w, h);
      angle = Math.atan2(world.heartBase.y - world.bow.y, world.heartBase.x - world.bow.x);
    };
    resize();

    const arrowLen = () => world.bowSize * 1.25;
    const launchOrigin = (): Vec => ({
      x: world.bow.x + Math.cos(angle) * world.bowSize * 0.55,
      y: world.bow.y + Math.sin(angle) * world.bowSize * 0.55,
    });

    const pointer = (e: PointerEvent): Vec => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const onDown = (e: PointerEvent) => {
      if (won || arrow?.flying) return;
      canvas.setPointerCapture(e.pointerId);
      aiming = true;
      dragStart = pointer(e);
      pull = 0;
      cb.current.onAimStart?.();
    };
    const onMove = (e: PointerEvent) => {
      if (!aiming) return;
      const p = pointer(e);
      const dx = dragStart.x - p.x;
      const dy = dragStart.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d > 4) angle = Math.atan2(dy, dx);
      pull = Math.min(1, d / (Math.min(world.w, world.h) * MAX_PULL_FRACTION));
    };
    const onUp = () => {
      if (!aiming) return;
      aiming = false;
      if (pull < 0.08) {
        pull = 0;
        return;
      }
      const v = launchVelocity(world, angle, pull);
      arrow = { pos: launchOrigin(), vel: v, angle, flying: true, stuck: false, trail: [] };
      shots++;
      pull = 0;
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    window.addEventListener('resize', resize);

    const frame = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      t += dt;
      if (!won) updateHeart(world, t, misses);
      pulse *= 0.9;

      // physics, sub-stepped so fast arrows don't tunnel through the heart
      if (arrow?.flying) {
        const sub = 4;
        for (let i = 0; i < sub && arrow.flying; i++) {
          stepArrow(arrow, world, dt / sub);
          if (hitsHeart(arrow.pos, world)) {
            arrow.flying = false;
            arrow.stuck = true;
            arrow.stuckOffset = { x: arrow.pos.x - world.heart.x, y: arrow.pos.y - world.heart.y };
            won = true;
            pulse = 0.35;
            cb.current.onHit({ x: world.heart.x / world.w, y: world.heart.y / world.h });
          } else if (outOfBounds(arrow.pos, world)) {
            arrow = null;
            misses++;
            cb.current.onMiss(misses);
            break;
          }
        }
      }

      ctx.clearRect(0, 0, world.w, world.h);
      drawHeart(ctx, world, t, pulse);
      if (arrow?.stuck) drawStuckArrow(ctx, world, arrow, arrowLen());

      if (aiming && pull > 0.05) {
        const v = launchVelocity(world, angle, pull);
        drawGuide(ctx, predictPath(world, launchOrigin(), v, shots < 2 ? 0.8 : 0.3, shots < 2 ? 22 : 9));
      }

      // idle bob of the bow while waiting
      const idle = !aiming && !arrow ? Math.sin(t * 2) * 0.03 : 0;
      drawBow(ctx, world, angle + idle, pull, !arrow && !won);
      if (arrow?.flying) drawFlyingArrow(ctx, arrow, arrowLen());

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'fixed', inset: 0, zIndex: 2, touchAction: 'none', cursor: 'crosshair' }}
      aria-label="Archery game: drag back and release to shoot the heart"
    />
  );
}
