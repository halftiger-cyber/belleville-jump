import { textStyle } from '../shared.js';
import { CHARACTERS } from '../characters.js';
import { addBackdrop } from '../background.js';
import { sfx } from '../sfx.js';

const LAST_KEY = 'belleville.character';

export class Select extends Phaser.Scene {
  constructor() { super('Select'); }

  create() {
    const { width: w, height: h } = this.scale;
    const touch = this.sys.game.device.input.touch;
    this.chosen = false;

    this.backdrop = addBackdrop(this, h - 40);
    this.add.tileSprite(0, h - 40, w, 40, 'ground-top').setOrigin(0, 0);
    this.add.text(w / 2, 52, 'WHO WANTS TO PLAY?', textStyle(44, { strokeThickness: 9 })).setOrigin(0.5);

    this.cards = CHARACTERS.map((ch, i) => {
      const x = w / 2 + (i === 0 ? -180 : 180);
      const y = 275;
      const panel = this.add.rectangle(x, y, 280, 320, 0x1b1b2f, 0.6).setStrokeStyle(4, 0xffffff, 0.6);
      let kid;
      if (this.textures.exists(`portrait-${ch.key}`)) {
        this.add.image(x, y - 75, `portrait-${ch.key}`).setDisplaySize(144, 144);
        this.add.rectangle(x, y - 75, 144, 144).setStrokeStyle(4, 0xffffff, 0.9);
        kid = this.add.image(x, y + 95, `char-${ch.key}`).setScale(3).setOrigin(0.5, 1);
      } else {
        kid = this.add.image(x, y + 60, `char-${ch.key}`).setScale(7).setOrigin(0.5, 1);
      }
      this.add.text(x, y + 125, ch.name.toUpperCase(), textStyle(34)).setOrigin(0.5);
      panel.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.choose(i));
      return { panel, kid, ch };
    });

    let last = 0;
    try { last = Math.max(0, CHARACTERS.findIndex((c) => c.key === localStorage.getItem(LAST_KEY))); } catch { /* ignore */ }
    this.sel = last;
    this.highlight();

    this.add.text(w / 2, h - 70, touch ? 'Tap a player' : '← → to pick, SPACE to play', textStyle(22)).setOrigin(0.5);
    const kb = this.input.keyboard;
    kb.on('keydown-LEFT', () => { this.sel = 0; this.highlight(); });
    kb.on('keydown-RIGHT', () => { this.sel = CHARACTERS.length - 1; this.highlight(); });
    kb.on('keydown-SPACE', () => this.choose(this.sel));
    kb.on('keydown-ENTER', () => this.choose(this.sel));
  }

  highlight() {
    this.cards.forEach((c, i) => {
      const on = i === this.sel;
      c.panel.setStrokeStyle(on ? 7 : 4, on ? 0xffd23f : 0xffffff, on ? 1 : 0.5);
      c.panel.setFillStyle(0x1b1b2f, on ? 0.75 : 0.5);
    });
  }

  choose(i) {
    if (this.chosen) return;
    this.chosen = true;
    this.sel = i;
    this.highlight();
    const { ch, kid } = this.cards[i];
    try { localStorage.setItem(LAST_KEY, ch.key); } catch { /* ignore */ }
    sfx.coin();
    kid.setTexture(`char-${ch.key}-jump`);
    this.tweens.add({ targets: kid, y: kid.y - 40, duration: 220, yoyo: true, ease: 'Quad.easeOut' });
    this.registry.set({ character: ch.key, score: 0, coins: 0, lives: 3 });
    this.time.delayedCall(550, () => this.scene.start('Game'));
  }

  update(time, delta) {
    this.backdrop.update(time * 0.03, delta);
  }
}
