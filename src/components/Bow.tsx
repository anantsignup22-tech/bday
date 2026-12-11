import type { CSSProperties } from 'react';

export function Bow({ size = 90, style, color = '#6e1726', className }: { size?: number; style?: CSSProperties; color?: string; className?: string }) {
  return (
    <svg className={className} width={size} height={size * 0.85} viewBox="0 0 120 100" style={style} aria-hidden>
      <defs>
        <linearGradient id="satin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a8364a" />
          <stop offset="0.45" stopColor={color} />
          <stop offset="1" stopColor="#3d0c15" />
        </linearGradient>
      </defs>
      {/* tails */}
      <path d="M56 46 L34 96 L44 92 L50 99 L60 52 Z" fill="url(#satin)" />
      <path d="M64 46 L86 96 L76 92 L70 99 L60 52 Z" fill="url(#satin)" />
      {/* loops */}
      <path d="M58 42 C40 18, 8 10, 8 34 C8 56, 40 58, 58 48 Z" fill="url(#satin)" />
      <path d="M62 42 C80 18, 112 10, 112 34 C112 56, 80 58, 62 48 Z" fill="url(#satin)" />
      <path d="M50 40 C38 28, 20 26, 18 36" stroke="#c4556a" strokeWidth="2" fill="none" opacity=".6" />
      <path d="M70 40 C82 28, 100 26, 102 36" stroke="#c4556a" strokeWidth="2" fill="none" opacity=".6" />
      {/* knot */}
      <ellipse cx="60" cy="45" rx="9" ry="10" fill="#5b1420" />
      <ellipse cx="58" cy="42" rx="3" ry="4" fill="#a8364a" opacity=".7" />
    </svg>
  );
}
