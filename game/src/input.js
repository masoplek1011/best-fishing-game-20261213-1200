// Keyboard + mouse. Input only reports intent; main.js owns the rules.
export function createInput(canvas, handlers) {
  const held = { action: false };
  const keysDown = new Set();

  function pressAction() {
    if (held.action) return;
    held.action = true;
    handlers.onActionDown();
  }
  function releaseAction() {
    if (!held.action) return;
    held.action = false;
    handlers.onActionUp();
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    keysDown.add(key);
    if (key === ' ' || key === 'enter') {
      event.preventDefault();
      pressAction();
    } else {
      handlers.onKey(key);
    }
  });
  window.addEventListener('keyup', (event) => {
    const key = event.key.toLowerCase();
    keysDown.delete(key);
    if (key === ' ' || key === 'enter') releaseAction();
  });

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('mousedown', (event) => {
    const point = canvasPoint(event);
    if (handlers.onClick(point.x, point.y)) return; // UI consumed it
    pressAction();
  });
  window.addEventListener('mouseup', releaseAction);
  canvas.addEventListener('mousemove', (event) => {
    const point = canvasPoint(event);
    handlers.onAim(point.x, point.y);
  });
  canvas.addEventListener('touchstart', (event) => {
    event.preventDefault();
    const touch = event.touches[0];
    const point = canvasPoint(touch);
    if (handlers.onClick(point.x, point.y)) return;
    pressAction();
  }, { passive: false });
  canvas.addEventListener('touchend', (event) => {
    event.preventDefault();
    releaseAction();
  }, { passive: false });

  return { held, keysDown };
}

export function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}
