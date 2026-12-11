import { useState } from 'react';
import { motion } from 'motion/react';
import { useContent } from '../content';
import { PageTransition } from '../components/PageTransition';
import { RansomTitle } from '../components/RansomTitle';
import { PaperClip } from '../components/PaperClip';
import { Flower } from '../components/Flower';
import { bigCelebration } from '../celebrate';
import './pages.css';

const FRONTS = ['pink', 'blush', 'kraft', 'wine', 'cream'] as const;

export default function Reasons() {
  const config = useContent();
  const [flipped, setFlipped] = useState<Set<number>>(new Set());
  const total = config.reasons.length;

  const flip = (i: number) =>
    setFlipped((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      if (n.size === total && s.size === total - 1) bigCelebration(2000);
      return n;
    });

  return (
    <PageTransition>
      <div className="page-title">
        <RansomTitle lines={['WHY YOU', 'ARE SPECIAL']} size="clamp(30px, 6vw, 60px)" />
      </div>
      <p className="page-sub">
        {total} reasons (and counting) · {flipped.size}/{total} revealed
      </p>

      <div className="reasons-grid">
        {config.reasons.map((r, i) => {
          const rot = ((i * 53) % 11) - 5;
          const color = FRONTS[i % FRONTS.length];
          return (
            <motion.button
              key={i}
              className="reason"
              onClick={() => flip(i)}
              initial={{ opacity: 0, y: -50, rotate: rot + 20 }}
              animate={{ opacity: 1, y: 0, rotate: rot }}
              transition={{ delay: 0.1 + i * 0.06, type: 'spring', stiffness: 140, damping: 12 }}
              whileHover={{ scale: 1.06 }}
              aria-pressed={flipped.has(i)}
            >
              {i % 4 === 0 && <PaperClip size={40} style={{ position: 'absolute', top: -12, right: 18, zIndex: 3 }} />}
              <motion.div className="reason-inner" animate={{ rotateY: flipped.has(i) ? 180 : 0 }} transition={{ duration: 0.6, ease: 'easeInOut' }}>
                <div className={`reason-face front sticky ${color}`}>
                  <span className="reason-num">#{i + 1}</span>
                  <span style={{ fontSize: 22 }}>tap me ♡</span>
                </div>
                <div className="reason-face back sticky cream">{r}</div>
              </motion.div>
            </motion.button>
          );
        })}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 40 }}>
        <Flower size={130} delay={0.8} />
      </div>
    </PageTransition>
  );
}
