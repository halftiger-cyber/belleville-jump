export const TILE = 32;
export const FONT = '"Trebuchet MS", "Arial Rounded MT Bold", system-ui, sans-serif';

// Touch-button state, written by the UI scene and read by the Player.
export const controls = { left: false, right: false, jump: false };

export function textStyle(size = 26, extra = {}) {
  return {
    fontFamily: FONT,
    fontSize: `${size}px`,
    fontStyle: 'bold',
    color: '#ffffff',
    stroke: '#1b1b2f',
    strokeThickness: Math.max(3, Math.round(size / 5)),
    resolution: 2,
    ...extra,
  };
}

const BEST_KEY = 'pipsjump.best';
export function getBest() {
  try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; }
}
export function saveBest(score) {
  try { if (score > getBest()) localStorage.setItem(BEST_KEY, String(score)); } catch { /* storage unavailable */ }
}
