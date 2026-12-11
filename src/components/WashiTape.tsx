import type { CSSProperties } from 'react';

type Props = { variant?: 'hearts' | 'gingham' | 'plain' | 'wine'; width?: number; rotate?: number; style?: CSSProperties };

export function WashiTape({ variant = 'plain', width = 90, rotate = 0, style }: Props) {
  return <div className={`washi ${variant}`} style={{ width, transform: `rotate(${rotate}deg)`, ...style }} />;
}
