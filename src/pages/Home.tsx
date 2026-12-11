import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import type { CSSProperties } from 'react';
import { useContent } from '../content';
import { PageTransition } from '../components/PageTransition';
import { RansomTitle } from '../components/RansomTitle';
import { Polaroid } from '../components/Polaroid';
import { StickyNote } from '../components/StickyNote';
import { WashiTape } from '../components/WashiTape';
import { PaperClip } from '../components/PaperClip';
import { Bow } from '../components/Bow';
import { CakeSticker } from '../components/CakeSticker';
import { LicensePlate } from '../components/LicensePlate';
import { BabysBreath, Flower, HeartLock } from '../components/Flower';
import { TornBanner } from '../components/TornBanner';
import { EmojiStrip } from '../components/EmojiStrip';
import { Burst, DoodleArrow, DoodleHeart, DoodleStar, FilledHeart, Twinkle } from '../components/Doodles';
import './home.css';
import './home-mobile.css';
import { HomeMobile } from './HomeMobile';
import { useIsMobile } from '../useIsMobile';

// position helper: values are % of the board (which keeps the source image's 2:3 ratio)
const at = (left: number, top: number, width?: number, extra: CSSProperties = {}): CSSProperties => ({
  position: 'absolute',
  left: `${left}%`,
  top: `${top}%`,
  width: width !== undefined ? `${width}%` : undefined,
  ...extra,
});

/** phones get a stacked layout; tablets & desktop keep the original collage untouched */
export default function Home() {
  const mobile = useIsMobile();
  if (!mobile) return <HomeDesktop />;
  return (
    <PageTransition>
      <HomeMobile />
      <p className="page-sub" style={{ marginTop: 36 }}>psst… tap the notes &amp; photos to explore 💌</p>
    </PageTransition>
  );
}

function HomeDesktop() {
  const config = useContent();
  const nav = useNavigate();
  const [p1, p2] = config.heroPhotos;

  return (
    <PageTransition>
      <div className="board">
        {/* torn burgundy paper edges */}
        <div className="board-edge e1" />
        <div className="board-edge e2" />
        <div className="board-edge e3" />
        <div className="board-edge e4" />
        <div className="newsprint" style={at(91, 72, 9, { height: '12%' })} />

        <div style={at(15, 2.5, 70)}>
          <RansomTitle lines={['HAPPY', 'BIRTHDAY']} size="9.2cqw" delay={0.2} />
        </div>
        <Bow size={0} style={{ ...at(14, 4.5, 15), height: 'auto', transform: 'rotate(-8deg)' }} />

        <WashiTape variant="hearts" width={0} rotate={-12} style={{ ...at(2, 17.5, 18), height: '4.5cqw' }} />

        <Polaroid
          src={p1.src}
          rotate={-1.5}
          style={at(6, 18, 51)}
          delay={0.5}
          onClick={() => nav('/memories')}
        >
          <FilledHeart size={0} color="#7a1f2b" className="fit" style={{ position: 'absolute', right: '6%', bottom: '2%', width: '13%', height: 'auto', transform: 'rotate(10deg)' }} />
        </Polaroid>

        <PaperClip size={0} style={{ ...at(4, 37.8, 3.5), height: 'auto', zIndex: 4 }} color="#a08a7a" />
        <StickyNote color="kraft" rotate={-4} style={{ ...at(1, 39.5, 12.5), fontSize: '3.6cqw', padding: '3cqw 1.5cqw 2.2cqw', zIndex: 3 }} delay={1.1} onClick={() => nav('/wishes')}>
          Good<br />vibes<br />only<br /><span style={{ fontSize: '0.8em' }}>♡</span>
        </StickyNote>

        <StickyNote color="pink" rotate={6} style={{ ...at(81, 4, 17), fontSize: '3.4cqw', padding: '2.5cqw 1.5cqw' }} delay={0.9} onClick={() => nav('/reasons')}>
          you are<br />so loved<br /><span style={{ fontSize: '0.9em' }}>♡</span>
        </StickyNote>
        <PaperClip size={0} style={{ ...at(84, 1.5, 4), height: 'auto', transform: 'rotate(20deg)', zIndex: 4 }} color="#b8b0a8" />

        <motion.div style={at(81, 16, 16)} animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 3 }}>
          <CakeSticker size={0} style={{ width: '100%', height: 'auto' }} />
        </motion.div>

        {/* reminder card */}
        <motion.div
          className="reminder"
          style={at(57, 26.5, 37)}
          initial={{ opacity: 0, x: 60, rotate: 8 }}
          animate={{ opacity: 1, x: 0, rotate: 1.5 }}
          transition={{ delay: 0.8, type: 'spring', stiffness: 100, damping: 13 }}
          onClick={() => nav('/letter')}
        >
          <span className="reminder-tag">A little reminder:</span>
          <p>
            the world is<br />brighter because<br /><b>you’re in it</b> <span style={{ color: 'var(--burgundy)' }}>♥</span>
          </p>
          <span className="reminder-pill">Keep shining always! ♡</span>
        </motion.div>
        <PaperClip size={0} style={{ ...at(92, 27, 3.8), height: 'auto', transform: 'rotate(25deg)', zIndex: 4 }} color="#c9a14a" />

        <div style={{ ...at(60.5, 48.3), zIndex: 3 }}>
          <EmojiStrip delay={1.4} style={{ fontSize: '3.6cqw', gap: '1cqw', padding: '1cqw 2cqw' }} />
        </div>

        <BabysBreath size={0} style={{ ...at(0, 54, 22), height: 'auto' }} />
        <div style={{ ...at(0, 62, 28), zIndex: 3 }}>
          <Flower size={0} style={{ width: '100%', height: 'auto' }} delay={1.2} />
        </div>

        <WashiTape variant="plain" width={0} rotate={-25} style={{ ...at(37, 63, 6), height: '3cqw' }} />
        <StickyNote color="pink" rotate={2} style={{ ...at(28.5, 64.5, 14), fontSize: '3.2cqw', padding: '3cqw 1.2cqw 2cqw', zIndex: 3 }} delay={1.3} onClick={() => nav('/letter')}>
          thankful<br />for you<br />every day<br /><span style={{ fontSize: '0.9em' }}>♡</span>
        </StickyNote>

        <Polaroid src={p2.src} rotate={2.5} style={at(41, 55.5, 52)} delay={0.7} onClick={() => nav('/memories')} />
        <WashiTape variant="gingham" width={0} rotate={3} style={{ ...at(58, 55, 15), height: '4.2cqw' }} />
        <motion.div style={{ ...at(80, 54.5, 17), zIndex: 4 }} animate={{ rotate: [10, 4, 10] }} transition={{ repeat: Infinity, duration: 4 }}>
          <Bow size={0} style={{ width: '100%', height: 'auto' }} />
        </motion.div>

        <div style={{ ...at(1, 77), zIndex: 4 }}>
          <LicensePlate style={{ fontSize: '2.2cqw' }} delay={1.5} />
        </div>

        <div style={{ ...at(28, 89.5), zIndex: 4 }}>
          <TornBanner color="wine" rotate={-1} delay={1.7} style={{ fontSize: '3.4cqw', padding: '1.6cqw 3.5cqw', lineHeight: 1.3 }}>
            Happy birthday, {config.name}<br />save this forever 🎂 <span style={{ color: 'var(--pink)' }}>♥</span>
          </TornBanner>
        </div>

        <WashiTape variant="wine" width={0} rotate={-4} style={{ ...at(84, 83.5, 10), height: '3cqw' }} />
        <StickyNote color="pink" rotate={4} style={{ ...at(79, 85, 19), fontSize: '3.4cqw', padding: '2.5cqw 1.5cqw', zIndex: 3 }} delay={1.6} onClick={() => nav('/memories')}>
          So lucky<br />to have<br />you! ✿
        </StickyNote>

        <HeartLock size={0} style={{ ...at(17.5, 90, 8), height: 'auto' }} />

        {/* doodles */}
        <DoodleStar size={0} style={{ ...at(10, 6, 3.5), height: 'auto' }} />
        <DoodleStar size={0} style={{ ...at(71, 6, 3), height: 'auto' }} />
        <Twinkle size={0} style={{ ...at(77, 5, 2.5), height: 'auto' }} />
        <DoodleHeart size={0} className="beat" style={{ ...at(5, 11, 5), height: 'auto' }} />
        <DoodleHeart size={0} className="beat" style={{ ...at(64, 20, 6), height: 'auto' }} />
        <DoodleHeart size={0} style={{ ...at(0, 32, 5), height: 'auto' }} />
        <DoodleHeart size={0} className="beat" style={{ ...at(19, 55, 6), height: 'auto' }} />
        <Twinkle size={0} style={{ ...at(59, 29.5, 2.4), height: 'auto' }} />
        <Burst size={0} style={{ ...at(57, 21, 3.5), height: 'auto' }} />
        <Burst size={0} style={{ ...at(94, 16, 3.5), height: 'auto' }} />
        <Twinkle size={0} style={{ ...at(95, 41, 2.6), height: 'auto' }} />
        <Twinkle size={0} style={{ ...at(30, 60, 2.4), height: 'auto' }} />
        <DoodleStar size={0} style={{ ...at(95, 68, 3.5), height: 'auto' }} />
        <DoodleArrow size={0} style={{ ...at(1, 75, 7), height: 'auto', transform: 'rotate(10deg)' }} />
        <DoodleArrow size={0} style={{ ...at(66, 91, 7), height: 'auto', transform: 'scaleX(-1) rotate(30deg)' }} />
        <DoodleStar size={0} style={{ ...at(7, 92, 4.5), height: 'auto' }} />
        <Twinkle size={0} style={{ ...at(73, 87, 2.4), height: 'auto' }} />
      </div>

      <motion.p className="page-sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.2 }} style={{ marginTop: 28 }}>
        psst… tap the notes &amp; photos to explore 💌
      </motion.p>
    </PageTransition>
  );
}
