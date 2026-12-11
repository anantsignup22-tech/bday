import type { CSSProperties } from 'react';

export function PaperClip({ size = 50, style, color = '#c9a14a' }: { size?: number; style?: CSSProperties; color?: string }) {
  return (
    <svg width={size * 0.45} height={size} viewBox="0 0 22 50" style={style} aria-hidden>
      <path
        d="M15 14 V38 a5 5 0 0 1 -10 0 V8 a4 4 0 0 1 8 0 V36 a1.5 1.5 0 0 1 -3 0 V14"
        fill="none"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
