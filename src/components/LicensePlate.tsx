import { motion } from 'motion/react';
import type { CSSProperties } from 'react';

/** sized in em — set fontSize on `style` to scale the whole plate */
export function LicensePlate({ style, rotate = -6, delay = 0 }: { style?: CSSProperties; rotate?: number; delay?: number }) {
  return (
    <motion.div
      style={{
        fontSize: 16,
        width: '14.4em',
        padding: '0.6em 0.9em',
        background: 'linear-gradient(170deg,#efe3cf,#d9c6a8)',
        border: '0.2em solid #5b4a3a',
        borderRadius: '0.6em',
        boxShadow: 'var(--shadow), inset 0 0 1.1em rgba(90,60,30,.35)',
        textAlign: 'center',
        fontFamily: "'Bebas Neue', sans-serif",
        color: '#5b1420',
        position: 'relative',
        ...style,
      }}
      initial={{ opacity: 0, x: -80, rotate: rotate - 15 }}
      animate={{ opacity: 1, x: 0, rotate }}
      transition={{ delay, type: 'spring', stiffness: 100, damping: 12 }}
      whileHover={{ rotate: rotate + 4, scale: 1.05 }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9em', color: '#5b4a3a' }}>
        <span>20</span><span>THESE</span><span>12</span>
      </div>
      <div style={{ fontSize: '2.9em', lineHeight: 0.9, letterSpacing: '0.04em', color: '#7a1f2b', textShadow: '1px 1px 0 #3d0c15' }}>MEMORIES</div>
      <div style={{ fontSize: '0.95em', color: '#5b4a3a', letterSpacing: '0.06em' }}>MAKE ME SMILE</div>
      {(['0.5em', 'calc(100% - 1em)'] as const).map((l, i) => (
        <span key={i} style={{ position: 'absolute', top: '0.5em', left: l, width: '0.5em', height: '0.5em', borderRadius: '50%', background: '#8a7a68' }} />
      ))}
    </motion.div>
  );
}
