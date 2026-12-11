import type { CSSProperties } from 'react';

type P = { size?: number; style?: CSSProperties; color?: string; className?: string };

export function DoodleHeart({ size = 34, style, color = '#7a1f2b', className }: P) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 40 40" style={style} aria-hidden>
      <path d="M20 34 C8 25, 3 18, 5 11 C7 5, 15 4, 20 11 C25 4, 33 5, 35 11 C37 18, 32 25, 20 34 Z" fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <path d="M21 33 C10 25, 6 18, 7 12" fill="none" stroke={color} strokeWidth="1" opacity=".5" />
    </svg>
  );
}

export function FilledHeart({ size = 34, style, color = '#7a1f2b', className }: P) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 40 40" style={style} aria-hidden>
      <path d="M20 35 C7 26, 2 18, 4 11 C6 4, 15 3, 20 10 C25 3, 34 4, 36 11 C38 18, 33 26, 20 35 Z" fill={color} />
    </svg>
  );
}

export function DoodleStar({ size = 26, style, color = '#1e1a1a', className }: P) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 30 30" style={style} aria-hidden>
      <path d="M15 3 L18 12 L27 12 L20 18 L23 27 L15 21 L7 27 L10 18 L3 12 L12 12 Z" fill="none" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function Twinkle({ size = 20, style, color = '#1e1a1a', className }: P) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 20 20" style={style} aria-hidden>
      <path d="M10 1 Q11 9 19 10 Q11 11 10 19 Q9 11 1 10 Q9 9 10 1 Z" fill={color} />
    </svg>
  );
}

export function DoodleArrow({ size = 60, style, color = '#1e1a1a', className }: P) {
  return (
    <svg className={className} width={size} height={size * 0.6} viewBox="0 0 60 36" style={style} aria-hidden>
      <path d="M4 30 C18 8, 36 4, 52 14" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M44 8 L53 14 L45 21" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Burst({ size = 30, style, color = '#1e1a1a', className }: P) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 30 30" style={style} aria-hidden>
      {[0, 1, 2].map((i) => (
        <line key={i} x1={6 + i * 9} y1={20 - (i === 1 ? 8 : 0)} x2={4 + i * 10} y2={4 + (i === 1 ? -2 : 4)} stroke={color} strokeWidth="2" strokeLinecap="round" />
      ))}
    </svg>
  );
}
