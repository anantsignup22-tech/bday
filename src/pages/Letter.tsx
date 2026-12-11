import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { fillName, useContent } from '../content';
import { PageTransition } from '../components/PageTransition';
import { RansomTitle } from '../components/RansomTitle';
import { WashiTape } from '../components/WashiTape';
import { Bow } from '../components/Bow';
import { FilledHeart } from '../components/Doodles';
import { BabysBreath } from '../components/Flower';
import './pages.css';

export default function Letter() {
  const config = useContent();
  const [opened, setOpened] = useState(false);
  const { letter, name } = config;
  const lines = [fillName(letter.greeting, name), ...letter.paragraphs];

  return (
    <PageTransition>
      <div className="page-title">
        <RansomTitle lines={['A LETTER', 'FOR YOU']} size="clamp(30px, 6vw, 60px)" />
      </div>

      <div className="letter-stage">
        <AnimatePresence mode="wait">
          {!opened ? (
            <motion.button
              key="env"
              className="envelope"
              onClick={() => setOpened(true)}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: [0, -8, 0] }}
              exit={{ opacity: 0, y: 80, rotate: 6, transition: { duration: 0.5 } }}
              transition={{ y: { repeat: Infinity, duration: 2.4 }, opacity: { duration: 0.5 } }}
              whileHover={{ scale: 1.04, rotate: -2 }}
              aria-label="Open the letter"
            >
              <div className="env-flap" />
              <motion.div className="env-seal" animate={{ scale: [1, 1.12, 1] }} transition={{ repeat: Infinity, duration: 1.4 }}>
                <FilledHeart size={34} color="#fde8ec" />
              </motion.div>
              <span className="env-to">to: {name} 💌</span>
              <span className="env-hint">tap to open</span>
            </motion.button>
          ) : (
            <motion.article
              key="letter"
              className="letter-paper"
              initial={{ opacity: 0, y: 160, rotate: 4, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, rotate: -1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 70, damping: 14 }}
            >
              <WashiTape variant="gingham" width={110} rotate={-6} style={{ top: -12, left: 30 }} />
              <WashiTape variant="hearts" width={90} rotate={8} style={{ top: -10, right: 30 }} />
              <Bow size={70} style={{ position: 'absolute', bottom: -24, right: -14, transform: 'rotate(14deg)' }} />
              <BabysBreath size={110} style={{ position: 'absolute', bottom: -10, left: -30, transform: 'rotate(-20deg)' }} />
              {lines.map((l, i) => (
                <motion.p
                  key={i}
                  className={i === 0 ? 'letter-greeting' : ''}
                  initial={{ opacity: 0, x: -20, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                  transition={{ delay: 0.7 + i * 0.9, duration: 0.8 }}
                >
                  {l}
                </motion.p>
              ))}
              <motion.div
                className="letter-sign"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9 + lines.length * 0.9 }}
              >
                {letter.signoff}
                <br />
                <b>{letter.signature}</b>
              </motion.div>
            </motion.article>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}
