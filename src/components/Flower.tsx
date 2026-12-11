import { motion } from 'motion/react';
import type { CSSProperties } from 'react';

export function Flower({ size = 170, style, delay = 0 }: { size?: number; style?: CSSProperties; delay?: number }) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      style={{ filter: 'drop-shadow(0 6px 8px rgba(61,12,21,.35))', ...style }}
      initial={{ scale: 0, rotate: -90 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ delay, type: 'spring', stiffness: 80, damping: 10 }}
      whileHover={{ rotate: 25 }}
      aria-hidden
    >
      <defs>
        <radialGradient id="petal" cx="50%" cy="85%" r="90%">
          <stop offset="0" stopColor="#2a050b" />
          <stop offset="0.5" stopColor="#6e1726" />
          <stop offset="1" stopColor="#a33045" />
        </radialGradient>
      </defs>
      {[0, 72, 144, 216, 288].map((a) => (
        <g key={a} transform={`rotate(${a} 100 100)`}>
          <path d="M100 100 C70 70, 62 22, 100 10 C138 22, 130 70, 100 100 Z" fill="#fff" />
          <path d="M100 96 C74 70, 68 28, 100 17 C132 28, 126 70, 100 96 Z" fill="url(#petal)" />
          <path d="M100 90 C96 60, 96 40, 100 24" stroke="#c4556a" strokeWidth="1.2" fill="none" opacity=".5" />
        </g>
      ))}
      <circle cx="100" cy="100" r="14" fill="#1a0306" />
      {Array.from({ length: 10 }).map((_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return <circle key={i} cx={100 + Math.cos(a) * 9} cy={100 + Math.sin(a) * 9} r="2" fill="#d79a4a" />;
      })}
    </motion.svg>
  );
}

export function BabysBreath({ size = 140, style }: { size?: number; style?: CSSProperties }) {
  const pts = Array.from({ length: 34 }, (_, i) => {
    const r = (Math.sin(i * 91.7) + 1) / 2;
    const r2 = (Math.cos(i * 37.3) + 1) / 2;
    return { x: 20 + r * 110, y: 10 + r2 * 70 };
  });
  return (
    <svg width={size} height={size} viewBox="0 0 150 150" style={style} aria-hidden>
      {pts.map((p, i) => (
        <path key={`s${i}`} d={`M75 145 Q${(p.x + 75) / 2} ${(p.y + 145) / 2 + 10} ${p.x} ${p.y}`} stroke="#8a8a70" strokeWidth=".8" fill="none" />
      ))}
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={2.5 + (i % 3)} fill="#fbf6ef" stroke="#d8cfc4" strokeWidth=".6" />
      ))}
    </svg>
  );
}

export function HeartLock({ size = 60, style }: { size?: number; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 70" style={style} aria-hidden>
      <path d="M18 30 V20 a12 12 0 0 1 24 0 V30" stroke="#b7a9a0" strokeWidth="5" fill="none" />
      <path d="M30 66 C10 52, 4 42, 6 33 C8 25, 18 23, 30 32 C42 23, 52 25, 54 33 C56 42, 50 52, 30 66 Z" fill="#c4415a" stroke="#fff" strokeWidth="2" />
      <circle cx="30" cy="42" r="3.5" fill="#5b1420" />
      <rect x="28.5" y="43" width="3" height="8" fill="#5b1420" />
    </svg>
  );
}
