import { controls, textStyle } from '../shared.js';

// HUD + on-screen touch controls. Runs on top of the Game scene.
export class UI extends Phaser.Scene {
  constructor() { super('UI'); }

  create() {
    this.scoreText = this.add.text(20, 14, '', textStyle(26));
    this.add.image(424, 31, 'coin');
    this.coinText = this.add.text(440, 14, '', textStyle(26));
    this.add.image(800, 30, `char-${this.registry.get('character') || 'amelie'}`);
    this.livesText = this.add.text(818, 14, '', textStyle(26));

    this.msg = this.add.text(480, 250, '', textStyle(40, { align: 'center', strokeThickness: 8 }))
      .setOrigin(0.5).setDepth(20);

    this.isTouch = this.sys.game.device.input.touch;
    this.buttons = [];
    if (this.isTouch) {
      // Generous hit zones: bottom-left half is a d-pad split in two, the right side is jump.
      this.buttons.push(
        this.makeButton('left', 100, 450, 58, '◀', (x, y) => y > 250 && x < 170),
        this.makeButton('right', 240, 450, 58, '▶', (x, y) => y > 250 && x >= 170 && x < 400),
        this.makeButton('jump', 860, 440, 72, 'JUMP', (x, y) => y > 160 && x >= 560),
      );
    }

    this.events.once('shutdown', () => Object.assign(controls, { left: false, right: false, jump: false }));
  }

  makeButton(name, x, y, r, label, hit) {
    const circle = this.add.circle(x, y, r, 0xffffff, 0.22).setStrokeStyle(4, 0xffffff, 0.55);
    this.add.text(x, y, label, textStyle(name === 'jump' ? 24 : 34, { strokeThickness: 0 }))
      .setOrigin(0.5).setAlpha(0.85);
    return { name, circle, hit };
  }

  showMessage(text, onTap) {
    this.msg.setText(text);
    this.buttons.forEach((b) => b.circle.setVisible(false));
    if (!onTap) return;
    let done = false;
    const fire = () => { if (!done) { done = true; onTap(); } };
    this.time.delayedCall(700, () => {
      this.input.once('pointerdown', fire);
      this.input.keyboard.once('keydown-SPACE', fire);
      this.input.keyboard.once('keydown-ENTER', fire);
    });
  }

  update() {
    const reg = this.registry;
    this.scoreText.setText(`SCORE ${String(reg.get('score') ?? 0).padStart(6, '0')}`);
    this.coinText.setText(`× ${String(reg.get('coins') ?? 0).padStart(2, '0')}`);
    this.livesText.setText(`× ${reg.get('lives') ?? 0}`);

    if (!this.isTouch) return;
    const state = { left: false, right: false, jump: false };
    for (const p of this.input.manager.pointers) {
      if (!p.isDown) continue;
      for (const b of this.buttons) if (b.hit(p.x, p.y)) state[b.name] = true;
    }
    Object.assign(controls, state);
    for (const b of this.buttons) b.circle.setFillStyle(0xffffff, state[b.name] ? 0.5 : 0.22);
  }
}
