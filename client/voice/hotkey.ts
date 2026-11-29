// Double Shift (<400ms) and Ctrl+Space hotkey handlers

export function setupHotkeys(onToggle: () => void): () => void {
  let lastShiftPress = 0;

  const handleKeyDown = (event: KeyboardEvent) => {
    // 1. Ctrl + Space
    if (event.ctrlKey && event.code === 'Space') {
      event.preventDefault();
      onToggle();
      return;
    }

    // 2. Double Shift: two keydown events within 400ms
    if (event.key === 'Shift' || event.code === 'ShiftLeft' || event.code === 'ShiftRight') {
      // Don't trigger if it's a held down repeat
      if (event.repeat) return;

      const now = Date.now();
      if (now - lastShiftPress < 400 && now - lastShiftPress > 50) {
        event.preventDefault();
        onToggle();
        lastShiftPress = 0; // reset
      } else {
        lastShiftPress = now;
      }
    }
  };

  window.addEventListener('keydown', handleKeyDown);

  return () => {
    window.removeEventListener('keydown', handleKeyDown);
  };
}
