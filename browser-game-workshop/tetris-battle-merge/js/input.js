const SWIPE_THRESHOLD = 30;

export function bindInput(handlers) {
  const keyMap = {
    ArrowLeft: 'moveLeft',
    ArrowRight: 'moveRight',
    ArrowDown: 'softDrop',
    ArrowUp: 'rotate',
    ' ': 'hardDrop',
  };

  function onKeyDown(e) {
    const action = keyMap[e.key];
    if (!action) return;
    e.preventDefault();
    handlers[action]?.();
  }

  let touchStartX = 0;
  let touchStartY = 0;

  function onTouchStart(e) {
    const touch = e.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
  }

  function onTouchEnd(e) {
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartX;
    const dy = touch.clientY - touchStartY;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    if (Math.max(absDx, absDy) < SWIPE_THRESHOLD) return;

    if (absDx > absDy) {
      handlers[dx > 0 ? 'moveRight' : 'moveLeft']?.();
    } else {
      handlers[dy > 0 ? 'softDrop' : 'rotate']?.();
    }
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchend', onTouchEnd, { passive: true });

  return () => {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchend', onTouchEnd);
  };
}
