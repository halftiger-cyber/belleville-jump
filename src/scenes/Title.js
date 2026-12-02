import { textStyle, getBest } from '../shared.js';
import { CHARACTERS } from '../characters.js';
import { addBackdrop } from '../background.js';
import { unlockAudio } from '../sfx.js';

export class Title extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    const { width: w, height: h } = this.scale;
    const touch = this.sys.game.device.input.touch;
    const groundY = h - 40;

    this.backdrop = addBackdrop(this, groundY);
    this.add.tileSprite(0, groundY, w, 40, 'ground-top').setOrigin(0, 0);

    this.add.text(w / 2, 110, 'BELLEVILLE JUMP', textStyle(70, { strokeThickness: 12 })).setOrigin(0.5);

    CHARACTERS.forEach((ch, i) => {
      const x = w / 2 + (i === 0 ? -70 : 70);
      const kid = this.add.image(x, groundY, `char-${ch.key}`).setScale(3).setOrigin(0.5, 1).setFlipX(i === 1);
      this.tweens.add({
        targets: kid, y: groundY - 60, duration: 380, yoyo: true, repeat: -1, ease: 'Quad.easeOut',
        repeatDelay: 400, delay: i * 390,
        onYoyo: () => kid.setTexture(`char-${ch.key}-jump`),
        onRepeat: () => kid.setTexture(`char-${ch.key}`),
      });
    });

    const start = this.add.text(w / 2, 230, touch ? 'TAP TO START' : 'PRESS SPACE TO START', textStyle(36)).setOrigin(0.5);
    this.tweens.add({ targets: start, alpha: 0.3, duration: 650, yoyo: true, repeat: -1 });

    const best = getBest();
    if (best > 0) this.add.text(w - 20, 16, `BEST ${best}`, textStyle(22)).setOrigin(1, 0);

    const go = () => {
      unlockAudio();
      this.scene.start('Select');
    };
    this.input.once('pointerdown', go);
    this.input.keyboard.once('keydown-SPACE', go);
    this.input.keyboard.once('keydown-ENTER', go);
  }

  update(time, delta) {
    this.backdrop.update(time * 0.03, delta);
  }
}
