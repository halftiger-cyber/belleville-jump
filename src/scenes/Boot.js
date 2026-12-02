import { TILE as T } from '../shared.js';
import { CHARACTERS } from '../characters.js';
import { canvasTex, roundRect, ellipse } from '../art/draw.js';
import { drawKid } from '../art/kids.js';
import { makeBelleville } from '../art/belleville.js';
import { pixelPortrait } from '../pixelate.js';

// Almost all art is drawn in code. The only files loaded are optional character photos.
export class Boot extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    // Prefer the baked pixel portrait; only fall back to converting the photo if there is none.
    for (const ch of CHARACTERS) {
      if (ch.portraitImage) this.load.image(`portrait-${ch.key}`, ch.portraitImage);
      else if (ch.photo) this.load.image(`photo-${ch.key}`, ch.photo);
    }
    this.load.on('loaderror', (file) => console.warn('Could not load', file.src));
  }

  create() {
    // Characters: pixel-art sprites (+ portraits from photos when provided)
    for (const ch of CHARACTERS) {
      canvasTex(this, `char-${ch.key}`, 24, 30, (c) => drawKid(c, ch.look, false), true);
      canvasTex(this, `char-${ch.key}-jump`, 24, 30, (c) => drawKid(c, ch.look, true), true);
      if (this.textures.exists(`portrait-${ch.key}`)) {
        this.textures.get(`portrait-${ch.key}`).setFilter(Phaser.Textures.FilterMode.NEAREST);
      } else if (this.textures.exists(`photo-${ch.key}`)) {
        pixelPortrait(this, `photo-${ch.key}`, `portrait-${ch.key}`, { crop: ch.crop, ...ch.portrait });
      }
    }

    makeBelleville(this);
    this.makeBlocks();

    // Tileset: 0 pavement, 1 brick, 2 stone, 3 earth, 4 star block, 5 used block
    canvasTex(this, 'tiles', T * 6, T, (c) => {
      // 0 London pavement: grey paving slabs behind a granite kerb
      c.fillStyle = '#b9b5ad'; c.fillRect(0, 0, T, T);
      c.fillStyle = '#9d9991'; c.fillRect(0, 0, T, 6);
      c.fillStyle = '#c9c5bd'; c.fillRect(0, 0, T, 2);
      c.fillStyle = '#7f7b74'; c.fillRect(0, 6, T, 1);
      c.fillStyle = '#a6a29a';
      c.fillRect(0, 18, T, 1); c.fillRect(15, 7, 1, 11); c.fillRect(7, 19, 1, 13); c.fillRect(23, 19, 1, 13);
      c.fillStyle = '#c4c0b8'; c.fillRect(3, 10, 3, 1); c.fillRect(19, 24, 2, 1); c.fillRect(27, 12, 2, 1);
      // 1 brick
      c.fillStyle = '#c4503a'; c.fillRect(T, 0, T, T);
      c.fillStyle = '#7e2a1c';
      for (let y = 0; y < T; y += 8) c.fillRect(T, y, T, 2);
      for (let y = 0; y < T; y += 8) {
        const off = (y / 8) % 2 === 0 ? 0 : 8;
        c.fillRect(T + off + 2, y, 2, 8);
        c.fillRect(T + off + 18, y, 2, 8);
      }
      // 2 stone
      c.fillStyle = '#a99f8c'; c.fillRect(T * 2, 0, T, T);
      c.fillStyle = '#d2c9b6'; c.fillRect(T * 2, 0, T, 4); c.fillRect(T * 2, 0, 4, T);
      c.fillStyle = '#6f6656'; c.fillRect(T * 2, T - 4, T, 4); c.fillRect(T * 3 - 4, 0, 4, T);
      // 3 earth under the pavement
      c.fillStyle = '#6e5f50'; c.fillRect(T * 3, 0, T, T);
      c.fillStyle = '#5c4f42';
      [[5, 8], [20, 14], [11, 22], [26, 27], [3, 28], [17, 4]].forEach(([x, y]) => c.fillRect(T * 3 + x, y, 4, 3));
      // 4, 5 star blocks
      c.drawImage(this.textures.get('block').getSourceImage(), T * 4, 0);
      c.drawImage(this.textures.get('block-used').getSourceImage(), T * 5, 0);
    });

    // Separate copy of the pavement tile for title screens (adding a frame to 'tiles' would break the tileset).
    const tilesImg = this.textures.get('tiles').getSourceImage();
    canvasTex(this, 'ground-top', T, T, (c) => c.drawImage(tilesImg, 0, 0, T, T, 0, 0, T, T));

    const blob = (c, flat) => {
      c.fillStyle = '#7b4bc4';
      if (flat) {
        roundRect(c, 1, 2, 26, 8, 4); c.fill();
        c.fillStyle = '#fff'; c.fillRect(7, 4, 4, 2); c.fillRect(17, 4, 4, 2);
        return;
      }
      c.beginPath();
      c.arc(14, 14, 13, Math.PI, 0);
      c.lineTo(27, 20); c.quadraticCurveTo(14, 25, 1, 20);
      c.closePath(); c.fill();
      ellipse(c, 14, 19, 8, 3, '#a27de0');
      ellipse(c, 9, 11, 3, 3.5, '#fff');
      ellipse(c, 19, 11, 3, 3.5, '#fff');
      ellipse(c, 8.5, 12, 1.5, 2, '#1b1b2f');
      ellipse(c, 18.5, 12, 1.5, 2, '#1b1b2f');
      c.fillStyle = '#1b1b2f';
      c.save(); c.translate(9, 6.5); c.rotate(0.35); c.fillRect(-4, -1, 8, 2); c.restore();
      c.save(); c.translate(19, 6.5); c.rotate(-0.35); c.fillRect(-4, -1, 8, 2); c.restore();
    };
    canvasTex(this, 'blob', 28, 24, (c) => blob(c, false));
    canvasTex(this, 'blob-flat', 28, 12, (c) => blob(c, true));

    canvasTex(this, 'coin', 16, 20, (c) => {
      ellipse(c, 8, 10, 7.5, 9.5, '#c98a00');
      ellipse(c, 8, 10, 5.5, 7.5, '#ffd23f');
      c.fillStyle = '#fff6c2'; c.fillRect(6, 5, 2, 9);
    });

    canvasTex(this, 'pole', 12, 296, (c) => {
      c.fillStyle = '#dfe6ee'; c.fillRect(4, 8, 4, 288);
      c.fillStyle = '#9aa6b4'; c.fillRect(7, 8, 1, 288);
      ellipse(c, 6, 6, 6, 6, '#ffd23f');
    });
    canvasTex(this, 'flag', 36, 26, (c) => {
      // a Union Jack pennant
      c.save();
      c.beginPath(); c.moveTo(36, 0); c.lineTo(0, 13); c.lineTo(36, 26); c.closePath(); c.clip();
      c.fillStyle = '#1f3f8f'; c.fillRect(0, 0, 36, 26);
      c.lineCap = 'butt';
      c.strokeStyle = '#ffffff'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(36, 26); c.moveTo(0, 26); c.lineTo(36, 0); c.stroke();
      c.strokeStyle = '#d0202e'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(36, 26); c.moveTo(0, 26); c.lineTo(36, 0); c.stroke();
      c.fillStyle = '#ffffff'; c.fillRect(0, 9, 36, 8); c.fillRect(15, 0, 8, 26);
      c.fillStyle = '#d0202e'; c.fillRect(0, 11, 36, 4); c.fillRect(17, 0, 4, 26);
      c.restore();
    });

    this.scene.start('Title');
  }

  makeBlocks() {
    const block = (used) => (c) => {
      c.fillStyle = used ? '#8d6748' : '#f5b82e'; c.fillRect(0, 0, T, T);
      c.fillStyle = used ? '#5e4330' : '#b9781a';
      c.fillRect(0, T - 3, T, 3); c.fillRect(T - 3, 0, 3, T);
      c.fillStyle = used ? '#a88466' : '#ffe08a';
      c.fillRect(0, 0, T, 3); c.fillRect(0, 0, 3, T);
      c.fillStyle = used ? '#5e4330' : '#b9781a';
      [[5, 5], [25, 5], [5, 25], [25, 25]].forEach(([x, y]) => c.fillRect(x, y, 2, 2));
      if (!used) {
        c.fillStyle = '#fff';
        c.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? 10 : 4.5;
          const a = -Math.PI / 2 + (i * Math.PI) / 5;
          c.lineTo(16 + Math.cos(a) * r, 17 + Math.sin(a) * r);
        }
        c.closePath(); c.fill();
      }
    };
    canvasTex(this, 'block', T, T, block(false));
    canvasTex(this, 'block-used', T, T, block(true));
  }
}
