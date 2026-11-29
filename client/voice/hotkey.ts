// Double Caps Lock (<400ms) and Ctrl+Space hotkey handlers
// Does NOT trigger when focus is in an input, textarea, or contenteditable element.

export function setupHotkeys(onToggle: () => void): () => void {
  let lastCapsLockPress = 0;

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
    // Never trigger while user is typing in an input, textarea, or contenteditable
    if (isInputFocused()) {
      return;
    }

    // 1. Ctrl + Space
    if (event.ctrlKey && event.code === 'Space') {
      event.preventDefault();
      onToggle();
      return;
    }

    // 2. Double CapsLock (<400ms)
    if (event.key === 'CapsLock' || event.code === 'CapsLock') {
      const now = Date.now();
      if (now - lastCapsLockPress < 400 && now - lastCapsLockPress > 40) {
        event.preventDefault();
        onToggle();
        lastCapsLockPress = 0; // reset
      } else {
        lastCapsLockPress = now;
      }
    }
  };

  window.addEventListener('keydown', handleKeyDown);

  return () => {
    window.removeEventListener('keydown', handleKeyDown);
  };
}
