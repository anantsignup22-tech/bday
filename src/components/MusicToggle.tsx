import { useEffect, useRef, useState } from 'react';

// Drop an mp3 at /public/music.mp3 to enable background music.
export function MusicToggle() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [available, setAvailable] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const a = new Audio('music.mp3');
    a.loop = true;
    a.volume = 0.5;
    a.addEventListener('canplay', () => setAvailable(true), { once: true });
    audio.current = a;
    return () => a.pause();
  }, []);

  if (!available) return null;
  const toggle = () => {
    const a = audio.current!;
    if (playing) a.pause();
    else a.play().catch(() => {});
    setPlaying(!playing);
  };
  return (
    <button className="music-btn" onClick={toggle} aria-label={playing ? 'Pause music' : 'Play music'}>
      {playing ? '🔊' : '🔈'}
    </button>
  );
}
