import { motion } from 'motion/react';
import type { CSSProperties, ReactNode } from 'react';

type Props = {
  src?: string;
  caption?: string;
  rotate?: number;
  style?: CSSProperties;
  className?: string;
  delay?: number;
  onClick?: () => void;
  children?: ReactNode;
};

export function Sparkles() {
  return (
    <>
      <span className="sparkle big" style={{ top: '6%', left: '58%', fontSize: '3.5em' }}>✦</span>
      <span className="sparkle big" style={{ bottom: '4%', left: '6%', fontSize: '4em' }}>✦</span>
      <span className="sparkle" style={{ top: '18%', left: '68%', fontSize: '1.1em' }}>✦</span>
      <span className="sparkle" style={{ top: '58%', left: '22%', fontSize: '1em' }}>✦</span>
      <span className="sparkle" style={{ bottom: '18%', right: '22%', fontSize: '0.8em' }}>✦</span>
    </>
  );
}

export function Polaroid({ src, caption, rotate = 0, style, className = '', delay = 0, onClick, children }: Props) {
  return (
    <motion.div
      className={`polaroid ${className}`}
      style={{ ...style, cursor: onClick ? 'pointer' : undefined }}
      initial={{ opacity: 0, scale: 0.6, rotate: rotate - 20, y: 40 }}
      animate={{ opacity: 1, scale: 1, rotate, y: 0 }}
      transition={{ delay, type: 'spring', stiffness: 120, damping: 13 }}
      whileHover={{ scale: 1.03, rotate: rotate * 0.4, zIndex: 5 }}
      onClick={onClick}
    >
      <div className="polaroid-frame">
        {src ? <img src={src} alt={caption ?? ''} /> : (<><Sparkles /><span className="polaroid-add">Add photo</span></>)}
      </div>
      {caption !== undefined && <div className="polaroid-caption">{caption}</div>}
      {children}
    </motion.div>
  );
}
