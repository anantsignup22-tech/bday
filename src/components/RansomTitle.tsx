import { motion } from 'motion/react';

const STYLES = [
  { bg: '#1e1a1a', color: '#f5ebe3', font: "'Bebas Neue', sans-serif" },
  { bg: '#f5ebe3', color: '#1e1a1a', font: "'Abril Fatface', serif" },
  { bg: '#e3cdb5', color: '#1e1a1a', font: "'Special Elite', monospace" },
  { bg: '#fbf7f3', color: '#1e1a1a', font: "'Bebas Neue', sans-serif" },
  { bg: '#d9d2cc', color: '#1e1a1a', font: "'Abril Fatface', serif" },
  { bg: '#f2c4c9', color: '#5b1420', font: "'Special Elite', monospace" },
  { bg: '#fbf7f3', color: '#7a1f2b', font: "'Abril Fatface', serif" },
];

// deterministic pseudo-random so letters don't reshuffle on re-render
const rand = (i: number, salt = 1) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

type Props = { lines: string[]; size?: string; delay?: number };

export function RansomTitle({ lines, size = 'clamp(34px, 7vw, 72px)', delay = 0 }: Props) {
  let idx = 0;
  return (
    <div className="ransom" style={{ fontSize: size }} aria-label={lines.join(' ')}>
      {lines.map((line, li) => (
        <div className="ransom-line" key={li} aria-hidden>
          {/* letters are grouped per word so narrow screens wrap between words, never mid-word */}
          {line.split(' ').map((word, wi) => {
            if (wi > 0) idx++; // the space keeps its slot so letter styles stay identical
            return (
              <span className="ransom-word" key={wi}>
                {word.split('').map((ch, ci) => {
                  const i = idx++;
                  const s = STYLES[Math.floor(rand(i) * STYLES.length)];
                  const rot = (rand(i, 2) - 0.5) * 14;
                  const lower = rand(i, 3) > 0.65;
                  return (
                    <motion.span
                      key={ci}
                      className="ransom-letter"
                      style={{ background: s.bg, color: s.color, fontFamily: s.font }}
                      initial={{ opacity: 0, y: -40, rotate: rot * 3, scale: 1.6 }}
                      animate={{ opacity: 1, y: 0, rotate: rot, scale: 1 }}
                      transition={{ delay: delay + i * 0.06, type: 'spring', stiffness: 260, damping: 14 }}
                      whileHover={{ rotate: -rot, scale: 1.15 }}
                    >
                      {lower ? ch.toLowerCase() : ch.toUpperCase()}
                    </motion.span>
                  );
                })}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}
