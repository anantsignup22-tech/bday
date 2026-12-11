import { AnimatePresence } from 'motion/react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, type ReactElement } from 'react';
import { isUnlocked } from './unlock';
import { NavTabs } from './components/NavTabs';
import { MusicToggle } from './components/MusicToggle';
import Gate from './pages/Gate';
import Home from './pages/Home';
import Memories from './pages/Memories';
import Letter from './pages/Letter';
import Reasons from './pages/Reasons';
import Wishes from './pages/Wishes';
import Editor from './pages/Editor';
import './styles/mobile.css'; // must come after page styles

function RequireUnlock({ children }: { children: ReactElement }) {
  return isUnlocked() ? children : <Navigate to="/" replace />;
}

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const onGate = location.pathname === '/';
  const onEditor = location.pathname === '/edit';
  const chrome = !onGate && !onEditor;

  // hidden editor: Ctrl+Shift+E (or Cmd+Shift+E), or visit #/edit directly
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        navigate('/edit');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate]);
  return (
    <>
      {chrome && <NavTabs />}
      {chrome && <MusicToggle />}
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Gate />} />
          <Route path="/home" element={<RequireUnlock><Home /></RequireUnlock>} />
          <Route path="/memories" element={<RequireUnlock><Memories /></RequireUnlock>} />
          <Route path="/letter" element={<RequireUnlock><Letter /></RequireUnlock>} />
          <Route path="/reasons" element={<RequireUnlock><Reasons /></RequireUnlock>} />
          <Route path="/wishes" element={<RequireUnlock><Wishes /></RequireUnlock>} />
          <Route path="/edit" element={<Editor />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </>
  );
}
