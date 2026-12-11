import { motion } from 'motion/react';
import type { CSSProperties } from 'react';

const EMOJI = ['🥹', '🫶', '💗', '🧿', '🪬', '🫀'];

export function EmojiStrip({ style, delay = 0 }: { style?: CSSProperties; delay?: number }) {
  return (
    <div className="emoji-strip" style={style}>
      {EMOJI.map((e, i) => (
        <motion.span
          key={e}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: delay + i * 0.08, type: 'spring', stiffness: 400, damping: 10 }}
          whileHover={{ y: -6, scale: 1.3 }}
          style={{ display: 'inline-block' }}
        >
          {e}
        </motion.span>
      ))}
    </div>
  );
}
