import { Boot } from './scenes/Boot.js';
import { Title } from './scenes/Title.js';
import { Game } from './scenes/Game.js';
import { UI } from './scenes/UI.js';
import { Select } from './scenes/Select.js';
import { unlockAudio } from './sfx.js';

const debug = new URLSearchParams(location.search).has('debug');

window.game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: 960,
  height: 540,
  backgroundColor: '#6ec6f5',
  render: { roundPixels: true },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: { gravity: { y: 1800 }, debug },
  },
  input: { activePointers: 4 },
  scene: [Boot, Title, Select, Game, UI],
});

// iOS only allows sound after a user gesture.
for (const ev of ['touchend', 'pointerdown', 'keydown']) {
  document.addEventListener(ev, unlockAudio, { passive: true });
}

// Offline support (service workers need https or localhost).
const secure = location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname);
if ('serviceWorker' in navigator && secure) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
