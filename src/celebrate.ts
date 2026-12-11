import confetti from 'canvas-confetti';

const COLORS = ['#7a1f2b', '#c9707d', '#f2c4c9', '#ffffff', '#e8a3ad'];
let heartShape: confetti.Shape | null = null;

function hearts() {
  if (!heartShape) {
    try {
      heartShape = confetti.shapeFromText({ text: '💗', scalar: 2 });
    } catch {
      heartShape = null;
    }
  }
  return heartShape;
}

export function heartBurst(x = 0.5, y = 0.5) {
  const shape = hearts();
  confetti({ particleCount: 90, spread: 100, startVelocity: 45, origin: { x, y }, colors: COLORS, zIndex: 100 });
  if (shape) confetti({ particleCount: 30, spread: 120, startVelocity: 35, origin: { x, y }, shapes: [shape], scalar: 2, zIndex: 100 });
}

export function bigCelebration(durationMs = 3000) {
  const end = Date.now() + durationMs;
  const shape = hearts();
  (function frame() {
    confetti({ particleCount: 4, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors: COLORS, zIndex: 100 });
    confetti({ particleCount: 4, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors: COLORS, zIndex: 100 });
    if (shape && Math.random() < 0.3) confetti({ particleCount: 2, spread: 160, origin: { x: Math.random(), y: -0.1 }, shapes: [shape], scalar: 2, gravity: 0.6, zIndex: 100 });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}
