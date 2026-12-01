// Keyboard and mouse input, read as intent: a steer direction, a target x for
// the cart when the mouse is in charge, and one-shot actions (confirm, pause,
// mute) that the main loop drains each frame.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;

export function createInput(canvas, toFieldX) {
  const held = new Set();
  let actions = 0;
  let mouseX = null; // in field coordinates, once the mouse has moved

  function onKeyDown(event) {
    if (event.repeat) return;
    held.add(event.code);
    if (event.code === 'Space' || event.code === 'Enter') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      actions |= ACTION_PAUSE;
    } else if (event.code === 'KeyM') {
      actions |= ACTION_MUTE;
    }
  }
  function onKeyUp(event) {
    held.delete(event.code);
  }
  function onMouseMove(event) {
    mouseX = toFieldX(event.clientX);
  }
  function onPointerDown(event) {
    mouseX = toFieldX(event.clientX);
    actions |= ACTION_CONFIRM;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    // -1, 0 or 1 from the steering keys; the keys win over the mouse while held.
    direction() {
      const left = held.has('ArrowLeft') || held.has('KeyA');
      const right = held.has('ArrowRight') || held.has('KeyD');
      if (left === right) return 0;
      return left ? -1 : 1;
    },
    // Where the mouse wants the cart's centre, or null when it has not moved.
    mouseTarget() {
      return mouseX;
    },
    // The one-shot actions pressed since the last call; clears them.
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
