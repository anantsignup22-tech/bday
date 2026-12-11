import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';

const LINKS = [
  { to: '/home', label: 'Home 🎀' },
  { to: '/memories', label: 'Memories 📸' },
  { to: '/letter', label: 'Letter 💌' },
  { to: '/reasons', label: 'Reasons 💗' },
  { to: '/wishes', label: 'Wishes 🎂' },
];

export function NavTabs() {
  const { pathname } = useLocation();
  return (
    <motion.nav className="nav" initial={{ y: -80 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 120, damping: 14 }}>
      {LINKS.map((l) => (
        <NavLink key={l.to} to={l.to} className={({ isActive }) => (isActive ? 'active' : '')}>
          {pathname === l.to && <motion.span layoutId="nav-pill" className="nav-pill" />}
          {l.label}
        </NavLink>
      ))}
    </motion.nav>
  );
}
