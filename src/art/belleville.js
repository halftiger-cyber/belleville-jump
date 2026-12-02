import { canvasTex, ellipse, shade, rng } from './draw.js';

// Belleville Road, Battersea (London SW11), drawn in code:
// sky, the London skyline seen from Battersea (power station, Eye, Big Ben, St Paul's,
// the Shard, the Gherkin, the BT Tower), a terrace of late-Victorian two-storey houses
// in yellow London stock brick (bay windows, arched porches, sash windows, slate roofs,
// chimney stacks, low front walls) and the big Victorian board school, plus lamps and plane trees.

export const STREET_W = 1280;
export const STREET_H = 300;
export const SKYLINE_W = 1600;
export const SKYLINE_H = 270;

export function makeBelleville(scene) {
  canvasTex(scene, 'sky', 960, 540, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#86b9e0');
    g.addColorStop(0.55, '#c3dbee');
    g.addColorStop(0.85, '#eef0ee');
    g.addColorStop(1, '#f4e6d2');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });

  canvasTex(scene, 'clouds', 960, 200, (c) => {
    const cloud = (x, y, s) => {
      ellipse(c, x, y, 34 * s, 16 * s, 'rgba(255,255,255,0.92)');
      ellipse(c, x + 28 * s, y - 10 * s, 30 * s, 20 * s, 'rgba(255,255,255,0.92)');
      ellipse(c, x + 58 * s, y, 32 * s, 15 * s, 'rgba(255,255,255,0.92)');
    };
    cloud(80, 70, 1); cloud(330, 40, 0.8); cloud(560, 110, 1.2); cloud(800, 60, 0.9);
  });

  canvasTex(scene, 'skyline', SKYLINE_W, SKYLINE_H, drawSkyline);
  canvasTex(scene, 'street', STREET_W, STREET_H, drawStreet);

  // Victorian-style London lamp post (black, with a lantern)
  canvasTex(scene, 'lamp', 22, 100, (c) => {
    const g = '#22262c';
    c.fillStyle = g;
    c.fillRect(9, 24, 4, 70);           // post
    c.fillRect(7, 84, 8, 10);           // fluted lower section
    c.fillRect(5, 94, 12, 6);           // base
    c.fillRect(7, 40, 8, 2);            // collar
    c.fillRect(4, 22, 14, 3);           // ladder bar
    c.fillRect(6, 18, 10, 4);           // lantern base
    c.fillStyle = '#fff1c0';
    c.fillRect(6, 7, 10, 11);           // glass
    c.fillStyle = g;
    c.fillRect(10, 7, 2, 11);
    c.fillRect(5, 5, 12, 2);            // lid
    c.beginPath(); c.moveTo(4, 6); c.lineTo(11, 0); c.lineTo(18, 6); c.fill();
  });

  // London plane tree
  canvasTex(scene, 'tree', 110, 160, (c) => {
    c.fillStyle = '#9a8c76'; c.fillRect(49, 70, 12, 90);
    c.fillStyle = '#cfc4a8';
    [[51, 90, 5, 8], [55, 115, 4, 10], [50, 135, 6, 6]].forEach(([x, y, w, h]) => c.fillRect(x, y, w, h));
    const leaf = ['#4f8f3a', '#5fa346', '#6fb552'];
    [[55, 50, 48, 38, 0], [30, 62, 28, 22, 1], [80, 60, 28, 24, 1], [55, 30, 34, 26, 2], [40, 40, 22, 18, 2], [72, 42, 22, 18, 2]]
      .forEach(([x, y, rx, ry, i]) => ellipse(c, x, y, rx, ry, leaf[i]));
  });
}

// ---------------------------------------------------------------------------
// Distant London skyline (the bottom ~30px are hidden behind the houses)

function drawSkyline(c, W, H) {
  const r = rng(11);
  const far = '#aebfd3';
  const near = '#9aaecb';
  const p = (x, y, w, h, col = near) => { c.fillStyle = col; c.fillRect(x, y, w, h); };

  // distant rooftops and the odd block of flats
  c.fillStyle = far;
  for (let x = 0; x < W;) {
    const w = 24 + Math.floor(r() * 46);
    const h = 30 + Math.floor(r() * 30) + (r() < 0.12 ? 50 : 0);
    c.fillRect(x, H - h, w, h);
    if (r() < 0.5) c.fillRect(x + 5, H - h - 6, 5, 6);
    x += w;
  }

  // Battersea Power Station: brick hall with four white chimneys
  const bx = 180, bw = 190, bTop = H - 105;
  p(bx, bTop, bw, 105);
  p(bx + 14, bTop - 14, bw - 28, 14);
  for (const cx of [bx + 6, bx + 30, bx + bw - 42, bx + bw - 18]) {
    c.fillStyle = '#c4d1e0';
    c.beginPath();
    c.moveTo(cx, bTop); c.lineTo(cx + 3, bTop - 95); c.lineTo(cx + 13, bTop - 95); c.lineTo(cx + 16, bTop); c.fill();
    p(cx + 2, bTop - 99, 12, 4, '#d6e0ea');
    p(cx + 1, bTop - 20, 14, 3, '#b3c2d4');
  }

  // The London Eye
  const ex = 620, ey = H - 120, er = 70;
  c.strokeStyle = near; c.lineWidth = 3;
  c.beginPath(); c.arc(ex, ey, er, 0, Math.PI * 2); c.stroke();
  c.lineWidth = 1;
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex + Math.cos(a) * er, ey + Math.sin(a) * er); c.stroke();
    ellipse(c, ex + Math.cos(a) * (er + 3), ey + Math.sin(a) * (er + 3), 3, 2.5, near);
  }
  ellipse(c, ex, ey, 5, 5, near);
  c.lineWidth = 4;
  c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex - 34, H); c.moveTo(ex, ey); c.lineTo(ex + 34, H); c.stroke();

  // Elizabeth Tower (Big Ben) and the Houses of Parliament
  const tx = 780;
  p(tx - 70, H - 60, 160, 60);
  for (let k = 0; k < 8; k++) p(tx - 66 + k * 20, H - 68, 4, 8);
  p(tx, H - 175, 18, 175);
  p(tx - 2, H - 180, 22, 5);
  ellipse(c, tx + 9, H - 160, 6, 6, '#d6e0ea');
  c.fillStyle = near;
  c.beginPath(); c.moveTo(tx - 1, H - 180); c.lineTo(tx + 9, H - 215); c.lineTo(tx + 19, H - 180); c.fill();

  // St Paul's Cathedral
  const sx = 1000;
  p(sx - 40, H - 70, 80, 70);
  p(sx - 26, H - 96, 52, 26);
  c.beginPath(); c.arc(sx, H - 96, 26, Math.PI, 0); c.fill();
  p(sx - 4, H - 136, 8, 16);
  p(sx - 1, H - 146, 2, 10);
  p(sx - 48, H - 92, 10, 22); p(sx + 38, H - 92, 10, 22);

  // The Shard
  c.fillStyle = near;
  c.beginPath();
  c.moveTo(1170, H); c.lineTo(1196, H - 236); c.lineTo(1200, H - 226); c.lineTo(1204, H - 246); c.lineTo(1230, H); c.fill();

  // The Gherkin
  c.beginPath();
  c.moveTo(1278, H);
  c.bezierCurveTo(1268, H - 90, 1278, H - 150, 1296, H - 160);
  c.bezierCurveTo(1314, H - 150, 1324, H - 90, 1314, H);
  c.fill();

  // BT Tower
  const btx = 1460;
  p(btx, H - 190, 14, 190);
  for (let k = 0; k < 4; k++) p(btx - 3, H - 182 + k * 12, 20, 5);
  p(btx + 6, H - 212, 2, 22);
}

// ---------------------------------------------------------------------------
// The terrace

const BRICK = ['#cdb07a', '#c6a46c', '#d3b884', '#bf9d66']; // yellow London stock brick
const PAINT = ['#f1ece2', '#e9e1cf', '#dfe7ea', '#ecd9d2', '#d9e2cf'];
const DOORS = ['#1f2a44', '#22262c', '#9c2f2f', '#2f5b45', '#2f6f78', '#e0b23a', '#6b4b7a', '#c95f7d'];
const STUCCO = '#efe9dc';
const RED_BAND = '#ad5a40';
const SLATE = '#4d5464';

function drawStreet(c, W, H) {
  const r = rng(1879); // the year the street was built up, roughly
  const pick = (arr) => arr[Math.floor(r() * arr.length)];
  const HOUSE_W = 64;
  const SCHOOL_W = 256;
  const SCHOOL_AT = 6; // house index where the school sits

  let x = 0;
  for (let i = 0; x < W; i++) {
    if (i === SCHOOL_AT) { drawSchool(c, x, SCHOOL_W, H, r); x += SCHOOL_W; continue; }
    drawHouse(c, x, HOUSE_W, H, i % 2 === 1, { r, pick, chimney: i % 2 === 0 && x + HOUSE_W + 8 <= W });
    x += HOUSE_W;
  }

  // light haze so the street sits behind the gameplay
  c.fillStyle = 'rgba(214, 228, 240, 0.2)';
  c.fillRect(0, 0, W, H);
}

// Speckled brickwork with faint mortar courses.
function brickwork(c, x, y, w, h, base, r) {
  c.fillStyle = base; c.fillRect(x, y, w, h);
  c.fillStyle = shade(base, 1.08);
  for (let yy = y + 3; yy < y + h; yy += 4) c.fillRect(x, yy, w, 1);
  for (let k = 0; k < (w * h) / 40; k++) {
    c.fillStyle = r() < 0.5 ? shade(base, 0.86) : shade(base, 1.12);
    c.fillRect(x + Math.floor(r() * (w - 3)), y + Math.floor(r() * (h / 4)) * 4, 3, 2);
  }
}

function sash(p, x, y, w, h, lit) {
  p(x - 2, y - 3, w + 4, 3, STUCCO);           // lintel
  p(x - 2, y + h, w + 4, 2, STUCCO);           // sill
  p(x, y, w, h, '#ffffff');                     // frame
  p(x + 1, y + 1, w - 2, h - 2, lit ? '#f2d48a' : '#475c72');
  if (!lit) p(x + 2, y + 2, 2, Math.floor(h / 2) - 3, '#7d93ab');
  p(x, y + Math.floor(h / 2), w, 1, '#ffffff'); // meeting rail
  p(x + Math.floor(w / 2), y, 1, h, '#ffffff'); // glazing bar
}

function drawHouse(c, x, w, H, mirror, { r, pick, chimney }) {
  const p = (px, py, pw, ph, col) => { c.fillStyle = col; c.fillRect(px, py, pw, ph); };
  const X = (lx, lw) => (mirror ? x + w - lx - lw : x + lx);

  const groundH = 56, firstH = 48;
  const base = H - 6;
  const gTop = base - groundH;
  const fTop = gTop - firstH;
  const roofTop = fTop - 22;

  const painted = r() < 0.22;
  const wall = painted ? pick(PAINT) : pick(BRICK);

  // slate roof (continuous along the terrace), the odd roof light
  p(x, roofTop, w, fTop - roofTop, SLATE);
  for (let yy = roofTop + 3; yy < fTop; yy += 3) p(x, yy, w, 1, shade(SLATE, 0.85));
  p(x, roofTop, w, 2, shade(SLATE, 1.3)); // ridge
  if (r() < 0.3) { p(X(22, 12), roofTop + 6, 12, 9, '#2b3442'); p(X(23, 10), roofTop + 7, 10, 2, '#6f87a3'); }

  // chimney stack on the party wall, with clay pots
  if (chimney) {
    const cx = x + w - 8; // shared with the next house
    brickwork(c, cx, roofTop - 24, 16, 26, BRICK[1], r);
    p(cx - 1, roofTop - 26, 18, 3, shade(BRICK[1], 0.8));
    for (const px of [cx + 1, cx + 6, cx + 11]) { p(px, roofTop - 32, 4, 6, '#c8673f'); p(px, roofTop - 33, 4, 1, '#9e4b2c'); }
  }

  // facade
  if (painted) p(x, fTop, w, groundH + firstH, wall);
  else brickwork(c, x, fTop, w, groundH + firstH, wall, r);
  p(x, fTop, w, 3, STUCCO);              // eaves cornice
  p(x, fTop + 3, w, 2, painted ? shade(wall, 0.85) : RED_BAND);
  p(x, gTop - 4, w, 3, painted ? shade(wall, 0.88) : RED_BAND); // string course
  p(mirror ? x + w - 1 : x, fTop, 1, groundH + firstH, shade(wall, 0.8)); // party wall line

  // first floor: a wide sash over the bay, a narrow one over the porch
  sash(p, X(13, 18), fTop + 12, 18, 26, r() < 0.2);
  sash(p, X(43, 12), fTop + 12, 12, 26, r() < 0.15);

  // ground floor canted bay window
  const bx = X(5, 34), bw = 34;
  p(bx - 1, gTop + 1, bw + 2, 4, SLATE);        // little bay roof
  p(bx - 1, gTop + 5, bw + 2, 2, STUCCO);
  p(bx, gTop + 7, bw, base - gTop - 7, STUCCO);
  p(bx + 2, gTop + 10, 7, 28, '#3a4e62');        // side lights (in shade)
  p(bx + bw - 9, gTop + 10, 7, 28, '#3a4e62');
  p(bx + 11, gTop + 10, 12, 28, r() < 0.25 ? '#f2d48a' : '#4b6077');
  p(bx + 12, gTop + 12, 3, 10, '#8aa0b6');
  p(bx + 2, gTop + 23, bw - 4, 1, '#ffffff');    // meeting rails
  p(bx + 9, gTop + 10, 2, 28, STUCCO);
  p(bx + bw - 11, gTop + 10, 2, 28, STUCCO);
  p(bx, gTop + 39, bw, 2, shade(STUCCO, 0.85));  // sill
  p(bx, base - 6, bw, 6, shade(STUCCO, 0.92));

  // recessed arched porch with a coloured front door and fanlight
  const dx = X(42, 16);
  p(dx - 1, gTop + 6, 18, base - gTop - 6, STUCCO);
  c.fillStyle = STUCCO; c.beginPath(); c.arc(dx + 8, gTop + 8, 9, Math.PI, 0); c.fill();
  p(dx + 2, gTop + 10, 12, base - gTop - 10, '#5d5348');
  c.fillStyle = '#5d5348'; c.beginPath(); c.arc(dx + 8, gTop + 10, 6, Math.PI, 0); c.fill();
  const door = pick(DOORS);
  p(dx + 4, gTop + 16, 8, base - gTop - 18, door);
  p(dx + 4, gTop + 12, 8, 3, '#a9c2d6');       // fanlight
  p(dx + 5, gTop + 19, 2, 6, shade(door, 1.25)); p(dx + 9, gTop + 19, 2, 6, shade(door, 1.25));
  p(dx + 10, gTop + 29, 1, 1, '#e8c64a');       // knob
  p(dx + 1, base - 2, 14, 2, '#cfcac0');       // step

  // front garden: low wall with railings or a hedge, and a gate gap at the path
  const gate = X(42, 16);
  const front = r();
  for (let wx = x; wx < x + w; wx++) {
    if (wx >= gate && wx < gate + 16) continue;
    p(wx, H - 7, 1, 7, painted ? shade(wall, 0.85) : shade(BRICK[3], 0.9));
    p(wx, H - 8, 1, 1, STUCCO);
    if (front < 0.5 && wx % 3 === 0) p(wx, H - 14, 1, 6, '#22262c');
  }
  if (front >= 0.5 && front < 0.8) ellipse(c, X(4, 34) + 17, H - 10, 18, 5, '#4f7d3a');
  if (r() < 0.35) {                              // wheelie bin
    const wb = X(30, 8);
    const col = pick(['#22262c', '#2f5b45', '#2a4f8a']);
    p(wb, H - 15, 8, 13, col); p(wb - 1, H - 16, 10, 2, shade(col, 1.3));
  }
  // black-and-white tiled path through the gate
  for (let k = 0; k < 8; k++) p(gate + 3 + k * 1.25, H - 2, 1, 2, k % 2 ? '#f4f1ea' : '#2b2b33');
}

// The big Victorian board school: yellow stock brick, red bands, tall windows, gables and a bell turret.
function drawSchool(c, x, w, H, r) {
  const p = (px, py, pw, ph, col) => { c.fillStyle = col; c.fillRect(px, py, pw, ph); };
  const base = H - 4;
  const top = base - 168;
  const wall = '#c9a96f';

  // roof behind the gables
  p(x + 4, top - 18, w - 8, 20, SLATE);
  for (let yy = top - 15; yy < top; yy += 3) p(x + 4, yy, w - 8, 1, shade(SLATE, 0.85));

  brickwork(c, x, top, w, base - top, wall, r);

  // three Dutch-style gables
  const gw = 64;
  for (const gx of [x + 16, x + w / 2 - gw / 2, x + w - 16 - gw]) {
    c.fillStyle = wall;
    c.beginPath();
    c.moveTo(gx, top); c.lineTo(gx, top - 16); c.lineTo(gx + 12, top - 16); c.lineTo(gx + 12, top - 30);
    c.lineTo(gx + gw / 2, top - 42); c.lineTo(gx + gw - 12, top - 30); c.lineTo(gx + gw - 12, top - 16);
    c.lineTo(gx + gw, top - 16); c.lineTo(gx + gw, top); c.fill();
    p(gx + gw / 2 - 5, top - 30, 10, 10, STUCCO);   // round stone roundel
    c.fillStyle = '#9aaecb'; c.beginPath(); c.arc(gx + gw / 2, top - 25, 3, 0, Math.PI * 2); c.fill();
  }

  // bell turret
  const tx = x + w / 2;
  p(tx - 8, top - 66, 16, 22, STUCCO);
  p(tx - 4, top - 62, 8, 12, '#3a4e62');
  c.fillStyle = '#4f7d6a';
  c.beginPath(); c.moveTo(tx - 11, top - 66); c.lineTo(tx, top - 86); c.lineTo(tx + 11, top - 66); c.fill();
  p(tx - 1, top - 94, 2, 8, '#22262c');

  // red brick bands and tall arched windows on three floors
  for (let f = 0; f < 3; f++) {
    const fy = top + 8 + f * 52;
    p(x, fy - 6, w, 3, RED_BAND);
    for (let wx = x + 12; wx < x + w - 20; wx += 26) {
      p(wx, fy + 6, 16, 34, '#ffffff');
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(wx + 8, fy + 6, 8, Math.PI, 0); c.fill();
      p(wx + 1, fy + 6, 14, 33, '#4b6077');
      c.fillStyle = '#4b6077'; c.beginPath(); c.arc(wx + 8, fy + 6, 7, Math.PI, 0); c.fill();
      p(wx + 1, fy + 18, 14, 1, '#ffffff'); p(wx + 1, fy + 29, 14, 1, '#ffffff'); p(wx + 7, fy, 2, 39, '#ffffff');
      p(wx + 2, fy + 8, 3, 9, '#7d93ab');
      c.fillStyle = RED_BAND; c.beginPath(); c.arc(wx + 8, fy + 6, 10, Math.PI, 0); c.arc(wx + 8, fy + 6, 8, 0, Math.PI, true); c.fill();
    }
  }

  // name plaque
  p(tx - 46, top + 1, 92, 12, STUCCO);
  c.fillStyle = '#5b4636';
  c.font = 'bold 9px "Trebuchet MS", sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('BELLEVILLE SCHOOL', tx, top + 7.5);

  // playground railings (green, with a gate)
  p(x, base - 2, w, 6, '#9a968f');
  for (let rx = x; rx < x + w; rx += 4) p(rx, base - 22, 1, 20, '#2f5b45');
  p(x, base - 22, w, 2, '#2f5b45'); p(x, base - 10, w, 1, '#2f5b45');
}
