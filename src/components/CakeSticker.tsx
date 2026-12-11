import { motion } from 'motion/react';
import type { CSSProperties } from 'react';

type Props = { size?: number; style?: CSSProperties; lit?: boolean; candles?: number };

export function CakeSticker({ size = 120, style, lit = true, candles = 3 }: Props) {
  const xs = Array.from({ length: candles }, (_, i) => 60 + (i - (candles - 1) / 2) * (60 / Math.max(candles, 1)));
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" style={{ filter: 'drop-shadow(0 4px 6px rgba(61,12,21,.25))', overflow: 'visible', ...style }} aria-hidden>
      {/* white sticker border */}
      <ellipse cx="60" cy="102" rx="54" ry="13" fill="#fff" />
      <ellipse cx="60" cy="100" rx="48" ry="10" fill="#e9e1dc" />
      {/* cake body */}
      <path d="M22 60 h76 v36 a38 8 0 0 1 -76 0 z" fill="#f7d7cf" stroke="#fff" strokeWidth="3" />
      <path d="M22 76 h76" stroke="#e7a1a8" strokeWidth="5" />
      <ellipse cx="60" cy="60" rx="38" ry="9" fill="#fbe5e1" stroke="#fff" strokeWidth="3" />
      {/* drips */}
      <path d="M22 62 q4 10 8 0 q4 8 8 0 q4 12 8 0 q4 8 8 0 q4 10 8 0 q4 8 8 0 q4 12 8 0 q4 8 8 0 q4 10 8 0" fill="#f3b6bd" />
      {/* hearts */}
      {[34, 52, 70, 88].map((x) => (
        <path key={x} d={`M${x} 88 c-3 -3 -6 -1 -4 2 l4 4 l4 -4 c2 -3 -1 -5 -4 -2z`} fill="#b03049" />
      ))}
      {xs.map((x, i) => (
        <g key={i}>
          <rect x={x - 2.5} y="34" width="5" height="24" rx="1.5" fill={i % 2 ? '#f6c9cf' : '#fff'} stroke="#e7a1a8" strokeWidth="1" />
          {lit && (
            <motion.path
              d={`M${x} 18 C${x + 5} 25, ${x + 4} 32, ${x} 33 C${x - 4} 32, ${x - 5} 25, ${x} 18 Z`}
              fill="#ffb238"
              style={{ originX: `${x}px`, originY: '33px' }}
              animate={{ scaleY: [1, 1.15, 0.92, 1.08, 1], rotate: [0, 3, -3, 2, 0] }}
              transition={{ repeat: Infinity, duration: 0.9 + i * 0.1 }}
            />
          )}
          {lit && <ellipse cx={x} cy="29" rx="1.6" ry="3" fill="#fff4c2" />}
        </g>
      ))}
    </svg>
  );
}
