const KEY = 'bday-unlocked';

export function isUnlocked(): boolean {
  try {
    return sessionStorage.getItem(KEY) === '1';
  } catch {
    return (window as unknown as { __bdayUnlocked?: boolean }).__bdayUnlocked === true;
  }
}

export function setUnlocked() {
  (window as unknown as { __bdayUnlocked?: boolean }).__bdayUnlocked = true;
  try {
    sessionStorage.setItem(KEY, '1');
  } catch {
    /* storage blocked — in-memory flag above still works */
  }
}
