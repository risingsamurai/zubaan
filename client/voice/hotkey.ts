// Double Shift (<400ms) and Ctrl+Space hotkey handlers
// Does NOT trigger when focus is in an input, textarea, select, or contenteditable element.

export function setupHotkeys(onToggle: () => void): () => void {
  let lastShiftPress = 0;

  const isInputFocused = (): boolean => {
    const active = document.activeElement;
    if (!active) return false;
    const tag = active.tagName.toLowerCase();
    return (
      tag === 'input' ||
      tag === 'textarea' ||
      tag === 'select' ||
      (active as HTMLElement).isContentEditable
    );
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    // Never trigger while user is typing in an input, textarea, select, or contenteditable
    if (isInputFocused()) {
      return;
    }

    // Ignore key repeat events (e.g. key held down)
    if (event.repeat) {
      return;
    }

    // 1. Ctrl + Space
    if (event.ctrlKey && event.code === 'Space') {
      event.preventDefault();
      onToggle();
      return;
    }

    // 2. Double Shift (<400ms)
    if (event.key === 'Shift' || event.code === 'ShiftLeft' || event.code === 'ShiftRight') {
      const now = Date.now();
      if (now - lastShiftPress < 400 && now - lastShiftPress > 40) {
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
