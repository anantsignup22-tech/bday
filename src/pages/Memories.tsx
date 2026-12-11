import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useContent } from '../content';
import { PageTransition } from '../components/PageTransition';
import { RansomTitle } from '../components/RansomTitle';
import { Polaroid, Sparkles } from '../components/Polaroid';
import { WashiTape } from '../components/WashiTape';
import { PaperClip } from '../components/PaperClip';
import { LicensePlate } from '../components/LicensePlate';
import { DoodleHeart, Twinkle } from '../components/Doodles';
import './pages.css';

const TAPES = ['hearts', 'gingham', 'plain', 'wine'] as const;

export default function Memories() {
  const config = useContent();
  const [open, setOpen] = useState<number | null>(null);
  const items = config.memories;
  const go = (d: number) => setOpen((i) => (i === null ? i : (i + d + items.length) % items.length));

  return (
    <PageTransition>
      <div className="page-title">
        <RansomTitle lines={['OUR MEMORIES']} size="clamp(30px, 6vw, 60px)" />
      </div>
      <p className="page-sub">every picture, a little piece of my heart</p>

      <div className="memories-grid">
        {items.map((m, i) => {
          const rot = ((i * 37) % 9) - 4;
          return (
            <div key={i} className="memory-cell">
              {i % 3 === 1 ? (
                <PaperClip size={46} style={{ position: 'absolute', top: -14, left: '20%', zIndex: 4, transform: 'rotate(-10deg)' }} />
              ) : (
                <WashiTape variant={TAPES[i % TAPES.length]} width={80} rotate={rot * -2} style={{ top: -10, left: '50%', marginLeft: -40 }} />
              )}
              <Polaroid src={m.src} caption={m.caption} rotate={rot} delay={0.15 + i * 0.08} onClick={() => setOpen(i)} />
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24, marginTop: 48, flexWrap: 'wrap' }}>
        <DoodleHeart size={44} className="beat" />
        <LicensePlate rotate={-4} delay={0.6} />
        <Twinkle size={26} />
      </div>

      <AnimatePresence>
        {open !== null && (
          <motion.div
            className="lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
          >
            <motion.div
              key={open}
              className="polaroid lightbox-card"
              initial={{ scale: 0.6, rotate: -8, opacity: 0 }}
              animate={{ scale: 1, rotate: -1, opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={(_, info) => {
                if (info.offset.x < -80) go(1);
                else if (info.offset.x > 80) go(-1);
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="polaroid-frame">
                {items[open].src ? <img src={items[open].src} alt={items[open].caption} draggable={false} /> : (<><Sparkles /><span className="polaroid-add">Add photo</span></>)}
              </div>
              <div className="polaroid-caption" style={{ fontSize: 30 }}>{items[open].caption}</div>
            </motion.div>
            <button className="lb-btn prev" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="Previous">‹</button>
            <button className="lb-btn next" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="Next">›</button>
            <button className="lb-btn close" onClick={() => setOpen(null)} aria-label="Close">×</button>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
