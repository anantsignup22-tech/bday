import { useEffect, useState } from 'react';

/** keep in sync with the `@media (max-width: 640px)` blocks in the CSS */
export const MOBILE_QUERY = '(max-width: 640px)';

export function useIsMobile() {
  const get = () => typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches;
  const [mobile, setMobile] = useState(get);
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const on = () => setMobile(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return mobile;
}
