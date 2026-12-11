import type { Arrow, Vec, World } from './physics';

const BURGUNDY = '#7a1f2b';
const WINE = '#5b1420';
const ROSE = '#c9707d';

export function heartPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i <= 64; i++) {
    const t = (i / 64) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    const px = cx + (x / 16) * r;
    const py = cy - (y / 16) * r - r * 0.1;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function drawHeart(ctx: CanvasRenderingContext2D, world: World, t: number, pulse: number) {
  const { x, y } = world.heart;
  const beat = 1 + Math.max(0, Math.sin(t * 6)) ** 8 * 0.08 + pulse;
  const r = world.heartR * beat;

  // glow
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.2);
  g.addColorStop(0, 'rgba(201,112,125,0.35)');
  g.addColorStop(1, 'rgba(201,112,125,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.2, 0, Math.PI * 2);
  ctx.fill();

  // white sticker outline
  ctx.save();
  ctx.shadowColor = 'rgba(61,12,21,0.35)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  heartPath(ctx, x, y, r * 1.12);
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.restore();

  const fill = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  fill.addColorStop(0, '#c4415a');
  fill.addColorStop(1, WINE);
  heartPath(ctx, x, y, r);
  ctx.fillStyle = fill;
  ctx.fill();

  // target rings
  ctx.save();
  heartPath(ctx, x, y, r);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,230,235,0.45)';
  ctx.lineWidth = 2;
  [0.65, 0.35].forEach((k) => {
    heartPath(ctx, x, y + r * 0.05, r * k);
    ctx.stroke();
  });
  ctx.restore();

  // shine
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.42, y - r * 0.42, r * 0.16, r * 0.09, -0.7, 0, Math.PI * 2);
  ctx.fill();
}

function drawArrowShape(ctx: CanvasRenderingContext2D, len: number) {
  // local space: tip at (0,0), shaft goes to (-len, 0)
  ctx.strokeStyle = '#6b4a35';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-len, 0);
  ctx.lineTo(-6, 0);
  ctx.stroke();
  // heart-shaped arrowhead
  ctx.fillStyle = BURGUNDY;
  ctx.beginPath();
  ctx.moveTo(4, 0);
  ctx.bezierCurveTo(-2, -4, -8, -10, -12, -5);
  ctx.bezierCurveTo(-15, -1, -12, 0, -10, 0);
  ctx.bezierCurveTo(-12, 0, -15, 1, -12, 5);
  ctx.bezierCurveTo(-8, 10, -2, 4, 4, 0);
  ctx.fill();
  // fletching
  ctx.fillStyle = ROSE;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-len + 4, 0);
    ctx.lineTo(-len + 18, 0);
    ctx.lineTo(-len + 8, s * 9);
    ctx.lineTo(-len - 4, s * 9);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawFlyingArrow(ctx: CanvasRenderingContext2D, a: Arrow, len: number) {
  // sparkle trail
  a.trail.forEach((p, i) => {
    const k = i / a.trail.length;
    ctx.fillStyle = `rgba(201,112,125,${k * 0.5})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1 + k * 3, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.save();
  ctx.translate(a.pos.x, a.pos.y);
  ctx.rotate(a.angle);
  drawArrowShape(ctx, len);
  ctx.restore();
}

/**
 * Bow drawn in local space where the arrow points along +x.
 * pull: 0..1 how far the string is drawn back.
 */
export function drawBow(ctx: CanvasRenderingContext2D, world: World, angle: number, pull: number, nocked: boolean) {
  const L = world.bowSize;
  const { x, y } = world.bow;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  const tipX = -L * 0.2 - pull * L * 0.08;
  const tipY = L * (1 - pull * 0.06);
  const nockX = -L * 0.2 - pull * L * 0.75;

  // string
  ctx.strokeStyle = '#efe2d6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tipX, -tipY);
  ctx.lineTo(nockX, 0);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();

  // limbs
  const limb = ctx.createLinearGradient(0, -L, 0, L);
  limb.addColorStop(0, '#a8364a');
  limb.addColorStop(0.5, BURGUNDY);
  limb.addColorStop(1, '#3d0c15');
  ctx.strokeStyle = limb;
  ctx.lineWidth = Math.max(6, L * 0.09);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(tipX, -tipY);
  ctx.quadraticCurveTo(L * (0.55 + pull * 0.1), 0, tipX, tipY);
  ctx.stroke();
  // grip wrap
  ctx.strokeStyle = '#f2c4c9';
  ctx.lineWidth = Math.max(8, L * 0.12);
  ctx.beginPath();
  ctx.moveTo(L * 0.17, -L * 0.12);
  ctx.lineTo(L * 0.17, L * 0.12);
  ctx.stroke();

  // little ribbon bows on the tips
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(tipX, s * tipY);
    ctx.fillStyle = ROSE;
    ctx.beginPath();
    ctx.ellipse(-6, 0, 7, 4, 0.4, 0, Math.PI * 2);
    ctx.ellipse(6, 0, 7, 4, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = WINE;
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (nocked) {
    const len = L * 1.25;
    ctx.save();
    ctx.translate(nockX + len, 0);
    drawArrowShape(ctx, len);
    ctx.restore();
  }
  ctx.restore();
}

export function drawGuide(ctx: CanvasRenderingContext2D, pts: Vec[]) {
  pts.forEach((p, i) => {
    ctx.fillStyle = `rgba(122,31,43,${0.55 * (1 - i / pts.length)})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
  });
}

export function drawStuckArrow(ctx: CanvasRenderingContext2D, world: World, a: Arrow, len: number) {
  if (!a.stuckOffset) return;
  ctx.save();
  ctx.translate(world.heart.x + a.stuckOffset.x, world.heart.y + a.stuckOffset.y);
  ctx.rotate(a.angle);
  drawArrowShape(ctx, len);
  ctx.restore();
}
