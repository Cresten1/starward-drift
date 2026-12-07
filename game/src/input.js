// Starward Drift — keyboard and mouse state.
// The game polls this module each frame instead of juggling listeners.

const keys = new Set();
const pressed = new Set();   // keys that went down since the last frame
let mouse = { x: 0, y: 0, down: false, clicked: false };

export function bindInput(canvas) {
  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) e.preventDefault();
    if (!keys.has(e.code)) pressed.add(e.code);
    keys.add(e.code);
  });
  window.addEventListener("keyup", (e) => keys.delete(e.code));
  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  canvas.addEventListener("mousedown", () => { mouse.down = true; mouse.clicked = true; });
  window.addEventListener("mouseup", () => { mouse.down = false; });
}

export function held(...codes) {
  return codes.some((c) => keys.has(c));
}

export function justPressed(...codes) {
  return codes.some((c) => pressed.has(c));
}

export function mouseState() {
  return mouse;
}

export function endFrame() {
  pressed.clear();
  mouse.clicked = false;
}
