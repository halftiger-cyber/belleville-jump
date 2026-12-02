import { shade, outline } from './draw.js';

// Draws a 24x30 pixel-art kid facing right, from a `look` (see src/characters.js).
export function drawKid(c, look, jumping) {
  const p = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const L = look;
  const hair = L.hair;
  const hairLight = L.hairLight || shade(hair, 1.25);
  const hairDark = shade(hair, 0.8);
  const floral = L.topStyle === 'floral';
  const topMain = L.top;
  const backArm = shade(topMain, 0.82);

  // Small repeating flower print over a rectangle.
  const pattern = (x, y, w, h) => {
    if (!floral) return;
    const [a, b] = L.pattern;
    for (let yy = y; yy < y + h; yy++) {
      for (let xx = x; xx < x + w; xx++) {
        if ((xx * 3 + yy * 5) % 7 === 0) p(xx, yy, 1, 1, a);
        else if ((xx * 5 + yy * 2) % 11 === 0) p(xx, yy, 1, 1, b);
      }
    }
  };

  // --- hair behind the head
  switch (L.hairStyle) {
    case 'bob': p(6, 3, 3, 9, hair); break;
    case 'long':
      p(5, 3, 4, 16, hair); p(4, 5, 1, 13, hairDark); p(6, 6, 1, 10, hairLight);
      break;
    case 'wavy':
      p(5, 3, 4, 11, hair);
      p(4, 5, 1, 2, hair); p(4, 9, 1, 2, hair); p(5, 14, 1, 1, hair); p(7, 14, 1, 1, hair);
      p(6, 5, 1, 2, hairLight); p(7, 9, 1, 2, hairLight);
      break;
    case 'ponytail': p(5, 3, 2, 4, hair); p(3, 5, 3, 2, hair); p(2, 7, 3, 5, hair); p(3, 12, 2, 2, hair); break;
    case 'curly': p(5, 2, 4, 11, hair); p(4, 4, 1, 2, hair); p(4, 8, 1, 2, hair); p(5, 13, 3, 1, hair); break;
    default: break; // short
  }

  // --- back arm (behind the body)
  if (jumping) { p(4, 13, 3, 2, L.skin); p(7, 13, 1, 2, backArm); } else { p(7, 15, 2, 4, L.skin); p(7, 14, 2, 1, backArm); }

  // --- legs and shoes
  const skirtLike = L.bottomStyle === 'skirt' || L.bottomStyle === 'dress';
  if (skirtLike) {
    if (jumping) { p(9, 24, 2, 2, L.legs); p(14, 23, 2, 2, L.legs); p(8, 26, 3, 2, L.shoes); p(15, 25, 3, 2, L.shoes); } else { p(9, 24, 2, 3, L.legs); p(14, 24, 2, 3, L.legs); p(9, 27, 3, 2, L.shoes); p(14, 27, 3, 2, L.shoes); }
  } else {
    if (jumping) { p(8, 22, 3, 4, L.bottom); p(14, 22, 3, 3, L.bottom); p(8, 26, 4, 2, L.shoes); p(15, 25, 4, 2, L.shoes); } else { p(8, 22, 3, 5, L.bottom); p(14, 22, 3, 5, L.bottom); p(8, 27, 4, 2, L.shoes); p(14, 27, 4, 2, L.shoes); }
  }

  // --- skirt / dress / waist
  if (skirtLike) {
    const sk = L.bottom;
    p(8, 20, 9, 2, sk); p(7, 22, 11, 2, sk);
    pattern(7, 20, 11, 4);
    p(7, 23, 11, 1, L.trim || shade(sk, 0.8)); // hem (lace)
  } else {
    p(8, 20, 9, 2, L.bottom);
  }

  // --- torso
  if (L.topStripes) {
    for (let y = 13; y < 20; y++) p(8, y, 9, 1, y % 2 ? L.topStripes : topMain);
  } else {
    p(8, 13, 9, 7, topMain);
    pattern(8, 13, 9, 7);
    if (!floral) p(8, 19, 9, 1, shade(topMain, 0.8));
  }
  p(11, 12, 3, 1, shade(L.skin, 0.88)); // neck
  if (floral) p(10, 13, 5, 1, shade(L.skin, 0.95)); // open neckline

  // --- head
  p(8, 4, 9, 8, L.skin);                // face
  p(7, 1, 10, 3, hair);                 // top of hair
  p(9, 1, 4, 1, hairLight);             // shine
  p(6, 2, 2, 6, hair);
  p(8, 4, 9, 1, hair);                  // fringe / parting
  p(8, 5, 3, 1, hair);
  if (L.hairStyle !== 'short') p(8, 5, 2, 6, hair); // lock framing the face
  p(12, 7, 1, 2, L.eyes);               // eyes
  p(15, 7, 1, 2, L.eyes);
  p(16, 9, 1, 1, L.cheeks || '#f29b9b'); // rosy cheek
  p(11, 9, 1, 1, L.cheeks || '#f29b9b');
  if (jumping) {
    p(14, 10, 2, 1, '#9c3442'); // little "o" of excitement
  } else {
    p(12, 10, 1, 1, '#b0444f'); p(13, 10, 3, 1, '#ffffff'); p(16, 10, 1, 1, '#b0444f'); // toothy grin
  }

  // --- hair falling over the shoulder (in front of the body)
  if (L.hairStyle === 'long') { p(8, 11, 3, 6, hair); p(9, 17, 2, 1, hair); p(9, 12, 1, 4, hairLight); }
  if (L.hairStyle === 'wavy') { p(8, 11, 2, 3, hair); p(9, 14, 1, 1, hair); }

  // --- front arm with flutter sleeve
  if (jumping) {
    p(16, 9, 2, 4, L.skin); p(15, 13, 3, 2, topMain);
    if (L.trim) p(15, 12, 3, 1, L.trim);
  } else {
    p(15, 13, 3, 3, topMain); pattern(15, 13, 3, 3);
    if (L.trim) p(15, 16, 3, 1, L.trim);
    p(16, 17, 2, 3, L.skin);
  }

  // --- accessory
  const A = L.accessoryColor;
  switch (L.accessory) {
    case 'beret': p(7, 0, 11, 2, A); p(17, 1, 2, 1, A); p(8, 1, 9, 1, shade(A, 0.8)); break;
    case 'bow': p(3, 1, 2, 3, A); p(5, 2, 1, 1, shade(A, 0.75)); p(6, 1, 2, 3, A); break;
    case 'headband': p(7, 3, 10, 1, A); break;
    case 'pinkStrand': p(10, 12, 1, 6, A); p(9, 17, 1, 1, A); break; // coloured strand in the hair
    case 'glasses': p(11, 6, 3, 3, '#1b1b2f'); p(14, 6, 3, 3, '#1b1b2f'); p(12, 7, 1, 1, '#cfe8ff'); p(15, 7, 1, 1, '#cfe8ff'); break;
    default: break;
  }

  outline(c, 24, 30);
}
