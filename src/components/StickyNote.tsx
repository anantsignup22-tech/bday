import { motion } from 'motion/react';
import type { CSSProperties, ReactNode } from 'react';

type Props = {
  color?: 'pink' | 'blush' | 'kraft' | 'wine' | 'cream';
  rotate?: number;
  style?: CSSProperties;
  className?: string;
  delay?: number;
  children: ReactNode;
  onClick?: () => void;
};

export function StickyNote({ color = 'pink', rotate = 0, style, className = '', delay = 0, children, onClick }: Props) {
  return (
    <motion.div
      className={`sticky ${color} ${className}`}
      style={{ ...style, cursor: onClick ? 'pointer' : undefined }}
      initial={{ opacity: 0, y: -60, rotate: rotate + 25 }}
      animate={{ opacity: 1, y: 0, rotate }}
      transition={{ delay, type: 'spring', stiffness: 150, damping: 12 }}
      whileHover={{ rotate: [rotate, rotate - 4, rotate + 4, rotate], scale: 1.06, transition: { duration: 0.5 } }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
    >
      {children}
    </motion.div>
  );
}
