// Double Caps Lock (<400ms) and Ctrl+Space hotkey handlers

export function setupHotkeys(onToggle: () => void): () => void {
  let lastCapsLockPress = 0;

  const handleKeyDown = (event: KeyboardEvent) => {
    // 1. Ctrl + Space
    if (event.ctrlKey && event.code === 'Space') {
      event.preventDefault();
      onToggle();
      return;
    }

    // 2. Double CapsLock: two keydown within 400ms
    if (event.key === 'CapsLock' || event.code === 'CapsLock') {
      const now = Date.now();
      if (now - lastCapsLockPress < 400) {
        event.preventDefault();
        onToggle();
        lastCapsLockPress = 0; // reset
      } else {
        lastCapsLockPress = now;
      }
    }
  };

  const handleKeyUp = (event: KeyboardEvent) => {
    // Check modifier state changes
    if (typeof event.getModifierState === 'function') {
      // Keep track if needed
    }
  };

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);

  return () => {
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('keyup', handleKeyUp);
  };
}
