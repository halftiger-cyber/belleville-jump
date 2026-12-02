import { STREET_H, SKYLINE_H } from './art/belleville.js';

// Layered Belleville Road (Battersea) backdrop with parallax. `groundY` is where the street meets the ground.
export function addBackdrop(scene, groundY = 480) {
  const { width: w } = scene.scale;
  scene.add.image(0, 0, 'sky').setOrigin(0).setScrollFactor(0);
  const clouds = scene.add.tileSprite(0, 10, w, 200, 'clouds').setOrigin(0).setScrollFactor(0);
  const skyline = scene.add.tileSprite(0, groundY - 120, w, SKYLINE_H, 'skyline').setOrigin(0, 1).setScrollFactor(0);
  const street = scene.add.tileSprite(0, groundY, w, STREET_H, 'street').setOrigin(0, 1).setScrollFactor(0);

  let drift = 0;
  return {
    update(scrollX, delta = 16) {
      drift += delta * 0.004;
      clouds.tilePositionX = scrollX * 0.04 + drift;
      skyline.tilePositionX = scrollX * 0.1;
      street.tilePositionX = scrollX * 0.35;
    },
  };
}
