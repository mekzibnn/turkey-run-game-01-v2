// Turkey Run v2 — keyboard + mouse input. Edge-triggered presses, held keys.
export function createInput() {
  const held = new Set();
  const pressed = new Set();
  let pointerDown = false;

  const JUMP_KEYS = ['Space', 'ArrowUp', 'KeyW'];
  const SLIDE_KEYS = ['ArrowDown', 'KeyS'];
  const DASH_KEYS = ['ShiftLeft', 'ShiftRight', 'KeyX'];
  const ANY_START = [...JUMP_KEYS, 'Enter', 'NumpadEnter'];

  function onKeyDown(e) {
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
    if (!e.repeat) pressed.add(e.code);
    held.add(e.code);
  }
  function onKeyUp(e) { held.delete(e.code); }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', () => held.clear());

  return {
    // consume one edge-triggered press; true once per physical keypress
    take(code) {
      if (pressed.has(code)) { pressed.delete(code); return true; }
      return false;
    },
    takeAny(codes) {
      for (const c of codes) if (this.take(c)) return true;
      return false;
    },
    held(code) { return held.has(code); },
    get jumpPressed() { return this.takeAny(JUMP_KEYS); },
    get slideHeld() { return SLIDE_KEYS.some((c) => held.has(c)); },
    get dashPressed() { return this.takeAny(DASH_KEYS); },
    get startPressed() { return this.takeAny(ANY_START); },
    get pausePressed() { return this.take('KeyP'); },
    get mutePressed() { return this.take('KeyM'); },
    get restartPressed() { return this.take('KeyR'); },
    get upPressed() { return this.take('ArrowUp') || this.take('KeyW'); },
    get downPressed() { return this.take('ArrowDown') || this.take('KeyS'); },
    get pointer() { return pointerDown; },
    consumePointer() { const p = pointerDown; pointerDown = false; return p; },
    attachPointer(el) {
      el.addEventListener('pointerdown', () => { pointerDown = true; });
    },
    // call once per frame after the world consumed presses
    endFrame() { pressed.clear(); },
  };
}
