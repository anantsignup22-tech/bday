import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { ArcheryCanvas } from '../game/ArcheryCanvas';
import { RansomTitle } from '../components/RansomTitle';
import { StickyNote } from '../components/StickyNote';
import { DoodleHeart, DoodleStar, Twinkle } from '../components/Doodles';
import { Bow } from '../components/Bow';
import { heartBurst } from '../celebrate';
import { setUnlocked } from '../unlock';

const MISS_LINES = [
  'so close! try again 💗',
  'aim a little higher? 🏹',
  'almost had it! ✨',
  'cupid believes in you 💘',
  'one more time! 🥹',
];

export default function Gate() {
  const nav = useNavigate();
  const [misses, setMisses] = useState(0);
  const [hit, setHit] = useState(false);
  const [started, setStarted] = useState(false);

  const unlock = () => {
    setUnlocked();
    nav('/home');
  };

  const onHit = (at: { x: number; y: number }) => {
    setHit(true);
    heartBurst(at.x, at.y);
    setTimeout(() => heartBurst(at.x, at.y), 350);
    setTimeout(unlock, 2600);
  };

  return (
    <motion.main
      className="page gate"
      style={{ padding: 0, height: '100vh' }}
      exit={{ opacity: 0, scale: 1.08, filter: 'blur(6px)' }}
      transition={{ duration: 0.6 }}
    >
      <div className="torn-corner tl" />
      <div className="torn-corner tr" />
      <div className="torn-corner bl" />
      <div className="torn-corner br" />

      {/* scattered doodles (behind the canvas) */}
      <DoodleHeart size={40} style={{ position: 'absolute', top: '22%', left: '8%', transform: 'rotate(-12deg)' }} />
      <DoodleStar size={28} style={{ position: 'absolute', top: '14%', right: '18%' }} />
      <Twinkle size={18} style={{ position: 'absolute', bottom: '18%', left: '44%' }} />
      <DoodleHeart size={30} color="#c9707d" style={{ position: 'absolute', bottom: '12%', right: '10%', transform: 'rotate(14deg)' }} />
      <Bow size={80} className="gate-bow" style={{ position: 'absolute', top: 14, right: 18, transform: 'rotate(12deg)', zIndex: 1 }} />

      <div className="gate-top" style={{ position: 'absolute', top: 20, left: 0, right: 0, zIndex: 3, pointerEvents: 'none', textAlign: 'center' }}>
        <RansomTitle lines={['AIM FOR', 'MY HEART']} size="clamp(26px, 5.5vw, 56px)" />
        <AnimatePresence>
          {!started && (
            <motion.p
              className="hand"
              style={{ fontSize: 'clamp(20px, 2.6vw, 28px)', color: 'var(--wine)', margin: '10px 0 0' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.6, 1, 0.6] }}
              exit={{ opacity: 0 }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              drag back anywhere &amp; release to shoot 🏹
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <ArcheryCanvas onHit={onHit} onMiss={setMisses} onAimStart={() => setStarted(true)} />

      <AnimatePresence mode="wait">
        {misses > 0 && !hit && (
          <motion.div
            key={misses}
            className="gate-miss"
            style={{ position: 'absolute', bottom: 28, left: 16, zIndex: 3, pointerEvents: 'none' }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <StickyNote color="blush" rotate={-4} style={{ fontSize: 24, padding: '10px 16px' }}>
              {MISS_LINES[(misses - 1) % MISS_LINES.length]}
            </StickyNote>
          </motion.div>
        )}
      </AnimatePresence>

      {misses >= 5 && !hit && (
        <motion.button
          className="btn-paper gate-skip"
          style={{ position: 'absolute', bottom: 28, right: 16, zIndex: 4, fontSize: 20 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={unlock}
        >
          skip, just let me in →
        </motion.button>
      )}

      <AnimatePresence>
        {hit && (
          <motion.div
            style={{ position: 'fixed', inset: 0, zIndex: 5, display: 'grid', placeItems: 'center', pointerEvents: 'none' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div initial={{ scale: 0.3, rotate: -10 }} animate={{ scale: 1, rotate: -3 }} transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.3 }}>
              <RansomTitle lines={['BULLSEYE!']} size="clamp(40px, 9vw, 96px)" delay={0.3} />
              <p className="hand" style={{ textAlign: 'center', fontSize: 30, color: 'var(--wine)', marginTop: 12 }}>
                you unlocked a little surprise 💗
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.main>
  );
}
