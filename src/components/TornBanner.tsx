import { motion } from 'motion/react';
import type { CSSProperties, ReactNode } from 'react';

type Props = { color?: 'wine' | 'pink' | 'cream'; rotate?: number; style?: CSSProperties; delay?: number; children: ReactNode };

export function TornBanner({ color = 'wine', rotate = 0, style, delay = 0, children }: Props) {
  return (
    <motion.div
      className={`torn-banner ${color}`}
      style={style}
      initial={{ opacity: 0, scaleX: 0, rotate }}
      animate={{ opacity: 1, scaleX: 1, rotate }}
      transition={{ delay, duration: 0.5, ease: 'backOut' }}
    >
      {children}
    </motion.div>
  );
}
