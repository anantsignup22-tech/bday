import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';

const LINKS = [
  { to: '/home', label: 'Home', icon: '🎀' },
  { to: '/memories', label: 'Memories', icon: '📸' },
  { to: '/letter', label: 'Letter', icon: '💌' },
  { to: '/reasons', label: 'Reasons', icon: '💗' },
  { to: '/wishes', label: 'Wishes', icon: '🎂' },
];

export function NavTabs() {
  const { pathname } = useLocation();
  return (
    <motion.nav className="nav" initial={{ y: -80 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 120, damping: 14 }}>
      {LINKS.map((l) => (
        <NavLink key={l.to} to={l.to} className={({ isActive }) => (isActive ? 'active' : '')}>
          {pathname === l.to && <motion.span layoutId="nav-pill" className="nav-pill" />}
          <span className="nav-text">{l.label}</span> <span className="nav-icon">{l.icon}</span>
        </NavLink>
      ))}
    </motion.nav>
  );
}
