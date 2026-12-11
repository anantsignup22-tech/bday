import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useContent } from '../content';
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
import { DoodleArrow, DoodleHeart, DoodleStar, FilledHeart, Twinkle } from '../components/Doodles';

/**
 * Phone layout of the scrapbook: the same stickers as the desktop collage,
 * restacked into a vertical scroll so text and photos stay a readable size.
 */
export function HomeMobile() {
  const nav = useNavigate();
  const config = useContent();
  const [p1, p2] = config.heroPhotos;

  return (
    <div className="hm">
      {/* title */}
      <section className="hm-title">
        <Bow size={58} style={{ position: 'absolute', left: -6, top: -8, transform: 'rotate(-12deg)' }} />
        <DoodleStar size={20} style={{ position: 'absolute', right: 8, top: 4 }} />
        <Twinkle size={14} style={{ position: 'absolute', right: 34, top: 30 }} />
        <RansomTitle lines={['HAPPY', 'BIRTHDAY']} size="clamp(34px, 11.5vw, 52px)" delay={0.2} />
        <DoodleHeart size={26} className="beat" style={{ position: 'absolute', left: 6, bottom: -6 }} />
      </section>

      {/* photo 1 + cake + good vibes tag */}
      <section className="hm-photo hm-left">
        <WashiTape variant="hearts" width={96} rotate={-14} style={{ top: -6, left: -10 }} />
        <Polaroid src={p1.src} rotate={-2} delay={0.4} onClick={() => nav('/memories')}>
          <FilledHeart size={30} style={{ position: 'absolute', right: 12, bottom: 6, transform: 'rotate(10deg)' }} />
        </Polaroid>
        <motion.div className="hm-cake" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 3 }}>
          <CakeSticker size={92} />
        </motion.div>
        <div className="hm-tag">
          <PaperClip size={36} style={{ position: 'absolute', top: -16, left: 30, zIndex: 4 }} color="#a08a7a" />
          <StickyNote color="kraft" rotate={-5} delay={0.9} style={{ fontSize: 20, padding: '14px 10px 10px' }} onClick={() => nav('/wishes')}>
            Good vibes<br />only ♡
          </StickyNote>
        </div>
      </section>

      {/* reminder card */}
      <section className="hm-reminder">
        <PaperClip size={44} style={{ position: 'absolute', right: 10, top: -18, transform: 'rotate(25deg)', zIndex: 4 }} color="#c9a14a" />
        <motion.div
          className="reminder"
          initial={{ opacity: 0, x: 40, rotate: 6 }}
          whileInView={{ opacity: 1, x: 0, rotate: 1.5 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ type: 'spring', stiffness: 100, damping: 13 }}
          onClick={() => nav('/letter')}
        >
          <span className="reminder-tag">A little reminder:</span>
          <p>
            the world is<br />brighter because<br /><b>you’re in it</b> <span style={{ color: 'var(--burgundy)' }}>♥</span>
          </p>
          <span className="reminder-pill">Keep shining always! ♡</span>
        </motion.div>
        <div style={{ textAlign: 'center', marginTop: 14 }}>
          <EmojiStrip delay={0.6} style={{ fontSize: 22 }} />
        </div>
      </section>

      {/* sticky notes row */}
      <section className="hm-notes">
        <StickyNote color="pink" rotate={-4} delay={0.3} onClick={() => nav('/reasons')}>
          you are<br />so loved ♡
        </StickyNote>
        <StickyNote color="blush" rotate={3} delay={0.45} onClick={() => nav('/letter')}>
          thankful for<br />you every day ♡
        </StickyNote>
      </section>

      {/* photo 2 + bow + flower */}
      <section className="hm-photo hm-right">
        <WashiTape variant="gingham" width={84} rotate={3} style={{ top: -8, left: '36%' }} />
        <motion.div style={{ position: 'absolute', right: -10, top: -22, zIndex: 4 }} animate={{ rotate: [10, 4, 10] }} transition={{ repeat: Infinity, duration: 4 }}>
          <Bow size={70} />
        </motion.div>
        <Polaroid src={p2.src} rotate={2.5} delay={0.2} onClick={() => nav('/memories')} />
        <div className="hm-flower">
          <BabysBreath size={90} style={{ position: 'absolute', left: -14, top: -40 }} />
          <Flower size={112} delay={0.5} />
        </div>
      </section>

      {/* plate + lucky note */}
      <section className="hm-plate">
        <LicensePlate rotate={-5} style={{ fontSize: 14 }} />
        <StickyNote color="pink" rotate={5} delay={0.3} style={{ fontSize: 22 }} onClick={() => nav('/memories')}>
          So lucky<br />to have<br />you! ✿
        </StickyNote>
      </section>

      {/* closing banner */}
      <section className="hm-banner">
        <DoodleArrow size={46} style={{ transform: 'rotate(20deg)' }} />
        <TornBanner color="wine" rotate={-1} style={{ fontSize: 22, padding: '10px 18px', lineHeight: 1.3, textAlign: 'center' }}>
          Happy birthday, {config.name}<br />save this forever 🎂 <span style={{ color: 'var(--pink)' }}>♥</span>
        </TornBanner>
        <HeartLock size={44} />
      </section>
    </div>
  );
}
