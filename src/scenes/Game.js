import { TILE as T, textStyle, saveBest } from '../shared.js';
import { level1 } from '../levels/level1.js';
import { Player } from '../objects/Player.js';
import { Enemy } from '../objects/Enemy.js';
import { sfx } from '../sfx.js';
import { addBackdrop } from '../background.js';

const TILE_INDEX = { '#': 0, '=': 1, S: 2, '?': 4 };
const BLOCK = 4;
const BLOCK_USED = 5;

export class Game extends Phaser.Scene {
  constructor() { super('Game'); }

  create() {
    const rows = level1;
    this.mapW = rows[0].length * T;
    this.mapH = rows.length * T;
    this.lastBump = 0;

    this.backdrop = addBackdrop(this, 15 * T);
    this.addDecor(rows);

    // Parse the text grid into a tilemap + object spawn points.
    this.coins = this.physics.add.staticGroup();
    this.enemies = this.physics.add.group({ runChildUpdate: true, collideWorldBounds: true });
    let start = { x: 64, y: 400 };
    let flagAt = null;

    const data = rows.map((line, y) => [...line].map((ch, x) => {
      const cx = x * T + T / 2;
      const cy = y * T + T / 2;
      switch (ch) {
        case '#': return y > 0 && rows[y - 1][x] === '#' ? 3 : 0;
        // Star blocks are tiles too, so a row of bricks + blocks is one smooth surface.
        case '=': case 'S': case '?': return TILE_INDEX[ch];
        case 'o': this.addCoin(cx, cy); return -1;
        case 'E': this.enemies.add(new Enemy(this, cx, cy)); return -1;
        case 'P': start = { x: cx, y: cy }; return -1;
        case 'F': flagAt = { x: cx, y }; return 2; // stone base under the pole
        default: return -1;
      }
    }));

    const map = this.make.tilemap({ data, tileWidth: T, tileHeight: T });
    const tileset = map.addTilesetImage('tiles', 'tiles', T, T, 0, 0);
    this.layer = map.createLayer(0, tileset, 0, 0);
    this.layer.setCollisionBetween(0, 5);

    if (flagAt) this.addGoal(flagAt.x, flagAt.y);

    this.physics.world.setBounds(0, 0, this.mapW, this.mapH + 200);
    this.physics.world.setBoundsCollision(true, true, true, false); // open bottom = pits

    this.player = new Player(this, start.x, start.y, this.registry.get('character') || 'amelie');

    const alive = () => !this.player.dead;
    const enemyAlive = (e) => !e.dead;
    this.physics.add.collider(this.player, this.layer, this.hitTile, alive, this);
    this.physics.add.overlap(this.player, this.coins, (p, coin) => { coin.destroy(); this.gainCoin(); }, alive);
    this.physics.add.overlap(this.player, this.enemies, this.touchEnemy, (p, e) => !p.dead && !p.won && !e.dead, this);
    this.physics.add.collider(this.enemies, this.layer, null, enemyAlive);
    this.physics.add.collider(this.enemies, this.enemies, null, (a, b) => !a.dead && !b.dead);
    if (this.goal) this.physics.add.overlap(this.player, this.goal, this.reachGoal, () => !this.player.dead && !this.player.won, this);

    const cam = this.cameras.main;
    cam.setBounds(0, 0, this.mapW, this.mapH);
    cam.startFollow(this.player, true, 0.12, 0.12);
    cam.setDeadzone(80, 140);
    cam.fadeIn(250);

    this.scene.launch('UI');
    this.ui = this.scene.get('UI');
  }

  update(time, delta) {
    this.player.update(time, delta);
    this.backdrop.update(this.cameras.main.scrollX, delta);
    if (!this.player.dead && this.player.y > this.mapH + 40) this.killPlayer(false);
  }

  // Is there a solid tile at this world point? (used for corner correction)
  isSolidAt(x, y) {
    const tile = this.layer.getTileAtWorldXY(x, y);
    return !!(tile && tile.collides);
  }

  // Paris street lamps and plane trees along the pavement, where there's open space.
  addDecor(rows) {
    const groundRow = 15;
    const open = (col, fromRow) => {
      for (let y = fromRow; y < groundRow; y++) if (rows[y][col] !== ' ' && rows[y][col] !== 'o') return false;
      return rows[groundRow][col] === '#';
    };
    let next = 6;
    let tree = false;
    for (let col = 0; col < rows[0].length - 16; col++) {
      if (col < next) continue;
      const fits = tree ? open(col - 1, 10) && open(col, 10) && open(col + 1, 10) : open(col, 12);
      if (!fits) continue;
      const x = col * T + T / 2;
      this.add.image(x, groundRow * T, tree ? 'tree' : 'lamp').setOrigin(0.5, 1).setScale(tree ? 1 : 1.1);
      next = col + 7 + (col % 3) * 2;
      tree = !tree;
    }
  }

  addCoin(x, y) {
    const coin = this.coins.create(x, y, 'coin');
    coin.body.setSize(14, 18);
    this.tweens.add({ targets: coin, scaleX: 0.3, duration: 450, yoyo: true, repeat: -1, delay: (x % 300) * 2 });
  }

  addGoal(x, baseRow) {
    const poleBottom = baseRow * T;
    const pole = this.add.image(x, poleBottom, 'pole').setOrigin(0.5, 1);
    this.flag = this.add.image(x - 2, poleBottom - 280, 'flag').setOrigin(1, 0);
    // Goal zone: wider than the pole and reaching the ground, so walking into the base also counts.
    this.goal = this.physics.add.staticImage(x, poleBottom - 128, null).setVisible(false);
    this.goal.body.setSize(44, 320);
    this.goalBase = poleBottom;
    this.poleTop = pole.getTopCenter().y;
  }

  // ---- scoring -------------------------------------------------------------

  addScore(points, x, y) {
    this.registry.inc('score', points);
    if (x !== undefined) {
      const t = this.add.text(x, y, String(points), textStyle(18)).setOrigin(0.5).setDepth(10);
      this.tweens.add({ targets: t, y: y - 40, alpha: 0, duration: 700, onComplete: () => t.destroy() });
    }
  }

  gainCoin() {
    this.registry.inc('coins', 1);
    this.addScore(50);
    sfx.coin();
    if (this.registry.get('coins') >= 50) {
      this.registry.inc('coins', -50);
      this.registry.inc('lives', 1);
      sfx.oneUp();
      const t = this.add.text(this.player.x, this.player.y - 30, '1UP', textStyle(24, { color: '#7dff7a' })).setOrigin(0.5).setDepth(10);
      this.tweens.add({ targets: t, y: t.y - 50, alpha: 0, duration: 1000, onComplete: () => t.destroy() });
    }
  }

  // ---- collisions ----------------------------------------------------------

  // Called for every tile Pip collides with; reacts when a star block is hit from below.
  hitTile(player, tile) {
    if (tile.index !== BLOCK && tile.index !== BLOCK_USED) return;
    const body = player.body;
    const cx = tile.pixelX + T / 2;
    const fromBelow = body.blocked.up && body.top >= tile.pixelY + T - 2;
    if (!fromBelow || Math.abs(cx - player.x) > 18 || this.time.now - this.lastBump < 150) return;
    this.lastBump = this.time.now;

    const wasUsed = tile.index === BLOCK_USED;
    tile.index = BLOCK_USED;

    // Animate a stand-in image, since tiles themselves can't be tweened.
    tile.visible = false;
    const img = this.add.image(cx, tile.pixelY + T / 2, wasUsed ? 'block-used' : 'block').setDepth(2);
    this.tweens.add({
      targets: img, y: img.y - 8, duration: 80, yoyo: true,
      onComplete: () => { img.destroy(); tile.visible = true; },
    });
    if (!wasUsed) this.time.delayedCall(80, () => img.active && img.setTexture('block-used'));

    // Knock out any blob standing on the block.
    this.enemies.getChildren().forEach((e) => {
      if (!e.dead && Math.abs(e.x - cx) < 28 && Math.abs(e.body.bottom - tile.pixelY) < 6) {
        e.knockOut();
        this.addScore(100, e.x, e.y - 20);
      }
    });

    if (wasUsed) { sfx.bump(); return; }
    const coin = this.add.image(cx, tile.pixelY - T / 2, 'coin').setDepth(3);
    this.tweens.add({ targets: coin, y: coin.y - 50, alpha: 0, duration: 450, ease: 'Quad.easeOut', onComplete: () => coin.destroy() });
    this.gainCoin();
  }

  touchEnemy(player, enemy) {
    const p = player.body;
    const e = enemy.body;
    if (p.velocity.y > 0 && p.bottom <= e.top + 14) {
      enemy.squash();
      player.bounce();
      sfx.stomp();
      this.addScore(100, enemy.x, enemy.y - 20);
    } else {
      this.killPlayer(true);
    }
  }

  reachGoal(player) {
    player.won = true;
    player.setAcceleration(0, 0).setVelocity(0, 0).setTexture(`${player.tex}-jump`);
    player.body.allowGravity = false;
    player.x = this.goal.x - 10;
    player.setFlipX(false);

    const height = Math.max(0, this.goalBase - player.y);
    const bonus = Math.max(100, Math.round(height / T) * 200);
    this.addScore(bonus, player.x, player.y - 30);
    sfx.win();

    const slide = this.goalBase - player.y - 15;
    this.tweens.add({ targets: this.flag, y: this.goalBase - 40, duration: 900, ease: 'Quad.easeIn' });
    this.tweens.add({
      targets: player, y: this.goalBase - 15, duration: Math.max(200, slide * 3), ease: 'Linear',
      onComplete: () => {
        player.setTexture(player.tex);
        this.tweens.add({
          targets: player, x: player.x + 140, duration: 900, ease: 'Linear',
          onUpdate: () => { player.y = Math.min(this.goalBase + T - 15, player.y + 4); },
          onComplete: () => {
            const score = this.registry.get('score');
            saveBest(score);
            this.ui.showMessage(`LEVEL COMPLETE!\nScore ${score}\n\nTap to play again`, () => this.backToTitle());
          },
        });
      },
    });
  }

  killPlayer(pop) {
    if (this.player.dead || this.player.won) return;
    this.player.die(pop);
    this.cameras.main.stopFollow();
    sfx.die();
    if (pop) this.cameras.main.shake(150, 0.006);
    this.registry.inc('lives', -1);

    this.time.delayedCall(1800, () => {
      if (this.registry.get('lives') > 0) {
        this.cameras.main.fadeOut(250);
        this.cameras.main.once('camerafadeoutcomplete', () => this.scene.restart());
      } else {
        const score = this.registry.get('score');
        saveBest(score);
        this.ui.showMessage(`GAME OVER\nScore ${score}\n\nTap to try again`, () => this.backToTitle());
      }
    });
  }

  backToTitle() {
    this.scene.stop('UI');
    this.scene.start('Title');
  }
}
