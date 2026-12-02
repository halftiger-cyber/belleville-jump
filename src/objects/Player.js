import { controls } from '../shared.js';
import { sfx } from '../sfx.js';

// Movement tuning. Max jump height = JUMP_V^2 / (2 * gravity 1800) ≈ 152px (4.7 tiles).
const RUN = 230;
const ACCEL_GROUND = 1600;
const ACCEL_AIR = 1100;
const DRAG_GROUND = 1800;
const DRAG_AIR = 300;
const JUMP_V = 740;
const JUMP_CUT = 0.45;   // velocity kept when jump is released early (short hop)
const FALL_EXTRA = 700;  // extra gravity while falling: quick rise, quicker fall, less floaty
const COYOTE_MS = 100;   // can still jump shortly after running off a ledge
const BUFFER_MS = 120;   // jump pressed shortly before landing still counts
const CORNER_NUDGE = 9;  // px Pip may be slid sideways when the head clips a block corner
const STOMP_BOUNCE_V = 420;  // small automatic bounce off an enemy
const STOMP_JUMP_V = 800;    // jumping off an enemy: a bit higher than a normal jump (~178px)
const STOMP_WINDOW_MS = 200; // jump pressed this long after a stomp still counts as jumping off
const AIR_JUMPS = 1;         // extra jumps allowed in mid-air (1 = double jump)
const DOUBLE_JUMP_V = 640;   // second jump is a little weaker than the first (~114px)

export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, character) {
    super(scene, x, y, `char-${character}`);
    this.tex = `char-${character}`;
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(5);
    this.body.setSize(18, 27).setOffset(3, 3);
    this.setMaxVelocity(RUN, 900);
    this.setCollideWorldBounds(true);

    this.keys = scene.input.keyboard.addKeys('LEFT,RIGHT,UP,SPACE,A,D,W,Z');
    this.coyote = 0;
    this.buffer = 0;
    this.prevJump = false;
    this.jumping = false;
    this.stompWindow = 0;
    this.airJumps = AIR_JUMPS;
    this.dead = false;
    this.won = false;
  }

  get jumpHeld() {
    const k = this.keys;
    return k.UP.isDown || k.SPACE.isDown || k.W.isDown || k.Z.isDown || controls.jump;
  }

  update(time, delta) {
    if (this.dead || this.won) return;
    const k = this.keys;
    const left = k.LEFT.isDown || k.A.isDown || controls.left;
    const right = k.RIGHT.isDown || k.D.isDown || controls.right;
    const jumpHeld = this.jumpHeld;
    const jumpPressed = jumpHeld && !this.prevJump;
    this.prevJump = jumpHeld;

    const body = this.body;
    const onGround = (body.blocked.down || body.touching.down) && body.velocity.y >= 0;
    const dir = (right ? 1 : 0) - (left ? 1 : 0);

    if (dir !== 0) {
      let accel = onGround ? ACCEL_GROUND : ACCEL_AIR;
      if (body.velocity.x !== 0 && Math.sign(body.velocity.x) !== dir) accel *= 2; // snappy turn
      this.setAccelerationX(accel * dir);
      this.setDragX(0);
      this.setFlipX(dir < 0);
    } else {
      this.setAccelerationX(0);
      this.setDragX(onGround ? DRAG_GROUND : DRAG_AIR);
    }

    if (onGround) {
      this.coyote = COYOTE_MS;
      this.jumping = false;
      this.airJumps = AIR_JUMPS;
    } else this.coyote -= delta;
    if (jumpPressed) this.buffer = BUFFER_MS; else this.buffer -= delta;

    if (this.stompWindow > 0) {
      this.stompWindow -= delta;
      if (jumpPressed) this.stompJump();
    }

    if (this.buffer > 0 && this.coyote > 0) {
      this.setVelocityY(-JUMP_V);
      this.buffer = 0;
      this.coyote = 0;
      this.jumping = true;
      sfx.jump();
    } else if (this.buffer > 0 && this.airJumps > 0 && !onGround) {
      this.doubleJump();
    }
    // (With no air jumps left, the press stays buffered so it still works on landing.)

    // Variable jump height: releasing early cuts the jump short.
    if (this.jumping && !jumpHeld && body.velocity.y < 0) {
      this.setVelocityY(body.velocity.y * JUMP_CUT);
      this.jumping = false;
    }

    body.setGravityY(body.velocity.y > 0 ? FALL_EXTRA : 0);
    if (body.velocity.y < 0) this.cornerCorrect(delta);

    this.setTexture(onGround ? this.tex : `${this.tex}-jump`);
  }

  // If only one edge of the head is about to hit something solid, slide sideways
  // past the corner instead of stopping the jump dead.
  cornerCorrect(delta) {
    const body = this.body;
    const solid = (x, y) => this.scene.isSolidAt(x, y);
    const headY = body.top + body.velocity.y * Math.max(delta, 16.7) / 1000 - 1;
    const left = body.left + 1;
    const right = body.right - 1;
    const hitL = solid(left, headY);
    const hitR = solid(right, headY);
    if (hitL === hitR) return; // clear, or a full head-on hit (that bumps blocks)

    const dir = hitL ? 1 : -1;
    for (let n = 1; n <= CORNER_NUDGE; n++) {
      if (!solid(left + dir * n, headY) && !solid(right + dir * n, headY)) {
        this.x += dir * n;
        return;
      }
    }
  }

  // Called when Pip stomps an enemy. Jump held (or pressed just before) = jump off it;
  // otherwise a small bounce, with a short window to still press jump.
  bounce() {
    this.coyote = 0;
    if (this.jumpHeld || this.buffer > 0) {
      this.stompJump();
    } else {
      this.setVelocityY(-STOMP_BOUNCE_V);
      this.jumping = false;
      this.stompWindow = STOMP_WINDOW_MS;
      this.airJumps = AIR_JUMPS;
    }
  }

  stompJump() {
    this.setVelocityY(-STOMP_JUMP_V);
    this.jumping = true; // releasing jump early still cuts it short
    this.buffer = 0;
    this.stompWindow = 0;
    this.airJumps = AIR_JUMPS; // stomping refreshes the double jump
    sfx.jump();
  }

  doubleJump() {
    this.setVelocityY(-DOUBLE_JUMP_V);
    this.airJumps -= 1;
    this.buffer = 0;
    this.jumping = true;
    sfx.doubleJump();

    // A quick spin and a puff of air under the feet.
    const scene = this.scene;
    scene.tweens.killTweensOf(this);
    this.setAngle(0);
    scene.tweens.add({ targets: this, angle: this.flipX ? -360 : 360, duration: 320, ease: 'Cubic.easeOut', onComplete: () => this.setAngle(0) });
    const puff = scene.add.ellipse(this.x, this.body.bottom, 22, 8, 0xffffff, 0.8).setDepth(4);
    scene.tweens.add({ targets: puff, scaleX: 2, scaleY: 1.5, alpha: 0, duration: 300, onComplete: () => puff.destroy() });
  }

  die(pop = true) {
    this.dead = true;
    this.setAcceleration(0, 0);
    this.setDrag(0, 0);
    this.setCollideWorldBounds(false);
    this.body.checkCollision.none = true;
    this.setTexture(`${this.tex}-jump`).setFlipY(true);
    this.body.setGravityY(0);
    this.scene.tweens.killTweensOf(this);
    this.setAngle(0);
    if (pop) this.setVelocity(0, -600);
    else { this.setVelocity(0, 0); this.body.allowGravity = false; }
  }
}
