import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useContent } from '../content';
import { PageTransition } from '../components/PageTransition';
import { RansomTitle } from '../components/RansomTitle';
import { CakeSticker } from '../components/CakeSticker';
import { StickyNote } from '../components/StickyNote';
import { TornBanner } from '../components/TornBanner';
import { EmojiStrip } from '../components/EmojiStrip';
import { Bow } from '../components/Bow';
import { Twinkle } from '../components/Doodles';
import { bigCelebration } from '../celebrate';
import './pages.css';

const NOTE_COLORS = ['pink', 'blush', 'kraft', 'cream', 'wine', 'pink'] as const;

export default function Wishes() {
  const config = useContent();
  const [blown, setBlown] = useState(false);
  const [listening, setListening] = useState(false);
  const stopMic = useRef<() => void>(() => {});

  const blow = () => {
    if (blown) return;
    setBlown(true);
    stopMic.current();
    setListening(false);
    setTimeout(() => bigCelebration(4000), 400);
  };

  // optional: blow into the microphone to put the candles out
  const listen = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ac = new AudioContext();
      const an = ac.createAnalyser();
      an.fftSize = 512;
      ac.createMediaStreamSource(stream).connect(an);
      const buf = new Uint8Array(an.frequencyBinCount);
      let raf = 0;
      let loud = 0;
      const tick = () => {
        an.getByteFrequencyData(buf);
        // breath noise is strong in the low bins
        const lowAvg = buf.slice(0, 24).reduce((a, b) => a + b, 0) / 24;
        loud = lowAvg > 150 ? loud + 1 : 0;
        if (loud > 8) blow();
        else raf = requestAnimationFrame(tick);
      };
      stopMic.current = () => {
        cancelAnimationFrame(raf);
        stream.getTracks().forEach((t) => t.stop());
        ac.close().catch(() => {});
      };
      setListening(true);
      tick();
    } catch {
      setListening(false);
    }
  };

  useEffect(() => () => stopMic.current(), []);

  return (
    <PageTransition>
      <div className="page-title">
        <AnimatePresence mode="wait">
          {!blown ? (
            <motion.div key="a" exit={{ opacity: 0, scale: 0.8 }}>
              <RansomTitle lines={['MAKE A WISH']} size="clamp(30px, 6vw, 60px)" />
            </motion.div>
          ) : (
            <motion.div key="b" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <RansomTitle lines={['HAPPY BIRTHDAY', config.name.toUpperCase()]} size="clamp(30px, 6.5vw, 66px)" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <p className="page-sub">{blown ? 'may every wish come true ✨' : 'close your eyes, make a wish… then blow out the candles'}</p>

      <div className="cake-stage">
        <Bow size={70} style={{ position: 'absolute', top: 0, left: '12%', transform: 'rotate(-14deg)' }} />
        <Twinkle size={24} style={{ position: 'absolute', top: '20%', right: '14%' }} />
        <motion.button
          className="cake-btn"
          onClick={blow}
          whileHover={!blown ? { scale: 1.04 } : undefined}
          whileTap={!blown ? { scale: 0.96 } : undefined}
          animate={blown ? { rotate: [0, -3, 3, 0] } : { y: [0, -6, 0] }}
          transition={blown ? { duration: 0.6 } : { repeat: Infinity, duration: 2.5 }}
          aria-label="Blow out the candles"
        >
          <CakeSticker size={260} lit={!blown} candles={5} style={{ maxWidth: '100%', height: 'auto' }} />
          <AnimatePresence>
            {blown &&
              [0, 1, 2, 3, 4].map((i) => (
                <motion.span
                  key={i}
                  className="smoke"
                  style={{ left: `${35 + i * 7.5}%` }}
                  initial={{ opacity: 0.7, y: 0, scale: 0.6 }}
                  animate={{ opacity: 0, y: -90, scale: 2, x: (i - 2) * 6 }}
                  transition={{ duration: 2, delay: i * 0.08 }}
                />
              ))}
          </AnimatePresence>
        </motion.button>

        {!blown && (
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn-paper" onClick={blow}>blow ✨</button>
            <button className="btn-paper" style={{ background: 'var(--rose)' }} onClick={listen} disabled={listening}>
              {listening ? 'listening… blow! 🌬️' : '🎤 use my breath'}
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {blown && (
          <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
            <div className="wishes-wall">
              {config.wishes.map((w, i) => (
                <StickyNote key={i} className="wish-note" color={NOTE_COLORS[i % NOTE_COLORS.length]} rotate={((i * 41) % 9) - 4} delay={0.9 + i * 0.15} style={{ fontSize: 26, minHeight: 120, display: 'grid', placeItems: 'center' }}>
                  {w}
                </StickyNote>
              ))}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, marginTop: 40 }}>
              <EmojiStrip delay={2} />
              <TornBanner delay={2.3} rotate={-1}>
                with love, {config.from} 💗
              </TornBanner>
              <button className="btn-paper" style={{ background: 'var(--rose)' }} onClick={() => bigCelebration(3000)}>
                more confetti! 🎉
              </button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
