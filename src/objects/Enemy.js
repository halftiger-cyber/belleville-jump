// A walker that patrols back and forth, turning at walls and ledges.
export class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'blob');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(4);
    this.body.setSize(24, 20).setOffset(2, 4);
    this.dir = -1;
    this.speed = 60;
    this.awake = false;
    this.dead = false;
  }

  update() {
    if (this.dead) return;
    const body = this.body;
    const cam = this.scene.cameras.main;

    // Stay put until the player gets close, so blobs don't wander off early.
    if (!this.awake) {
      if (this.x < cam.scrollX + cam.width + 64) this.awake = true;
      else { body.setVelocityX(0); return; }
    }

    if (body.blocked.left || body.touching.left) this.dir = 1;
    else if (body.blocked.right || body.touching.right) this.dir = -1;
    else if (body.blocked.down) {
      const aheadX = this.x + this.dir * (body.halfWidth + 2);
      const tile = this.scene.layer.getTileAtWorldXY(aheadX, body.bottom + 4);
      if (!tile || !tile.collides) this.dir *= -1;
    }

    body.setVelocityX(this.speed * this.dir);
    this.setFlipX(this.dir > 0);
  }

  squash() {
    this.dead = true;
    this.body.enable = false;
    this.setTexture('blob-flat');
    this.y += 8;
    this.scene.tweens.add({ targets: this, alpha: 0, delay: 350, duration: 250, onComplete: () => this.destroy() });
  }

  knockOut() {
    this.dead = true;
    this.body.checkCollision.none = true;
    this.setFlipY(true);
    this.setVelocity(this.dir * 60, -380);
    this.scene.time.delayedCall(1500, () => this.destroy());
  }
}
