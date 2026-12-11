import { motion } from 'motion/react';
import type { ReactNode } from 'react';

export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.main
      className="page"
      initial={{ opacity: 0, x: 120, rotate: 2, transformOrigin: '0% 0%' }}
      animate={{ opacity: 1, x: 0, rotate: 0 }}
      exit={{ opacity: 0, x: -120, rotate: -3 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="torn-corner tl" />
      <div className="torn-corner br" />
      <div className="page-inner">{children}</div>
    </motion.main>
  );
}
