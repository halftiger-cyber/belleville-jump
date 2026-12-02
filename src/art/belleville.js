import { canvasTex, ellipse, shade, rng } from './draw.js';

// Original Belleville (Paris) scenery, all drawn in code:
// sky, the distant Paris skyline (as seen from Parc de Belleville), a street of
// Haussmann-style buildings with zinc roofs, cafés and street art, plus lamps and trees.

export const STREET_W = 1280;
export const STREET_H = 300;
export const SKYLINE_W = 1600;
export const SKYLINE_H = 270;

export function makeBelleville(scene) {
  canvasTex(scene, 'sky', 960, 540, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#7fbde8');
    g.addColorStop(0.55, '#bcdcf0');
    g.addColorStop(0.85, '#fbe3c8');
    g.addColorStop(1, '#f7cfa8');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });

  canvasTex(scene, 'clouds', 960, 200, (c) => {
    const cloud = (x, y, s) => {
      ellipse(c, x, y, 34 * s, 16 * s, 'rgba(255,255,255,0.9)');
      ellipse(c, x + 28 * s, y - 10 * s, 30 * s, 20 * s, 'rgba(255,255,255,0.9)');
      ellipse(c, x + 58 * s, y, 32 * s, 15 * s, 'rgba(255,255,255,0.9)');
    };
    cloud(80, 70, 1); cloud(380, 40, 0.7); cloud(600, 110, 1.1); cloud(840, 60, 0.8);
  });

  canvasTex(scene, 'skyline', SKYLINE_W, SKYLINE_H, drawSkyline);
  canvasTex(scene, 'street', STREET_W, STREET_H, drawStreet);

  // Paris street lamp
  canvasTex(scene, 'lamp', 22, 100, (c) => {
    const g = '#2f4a3a';
    c.fillStyle = g;
    c.fillRect(9, 22, 4, 74);           // pole
    c.fillRect(6, 92, 10, 8);           // base
    c.fillRect(7, 60, 8, 3);            // ring
    c.fillRect(5, 18, 12, 4);           // lantern base
    c.fillStyle = '#ffe9a8';
    c.fillRect(6, 6, 10, 12);           // glass
    c.fillStyle = g;
    c.fillRect(5, 4, 12, 3);            // lid
    c.beginPath(); c.moveTo(4, 5); c.lineTo(11, 0); c.lineTo(18, 5); c.fill();
    c.fillRect(10, 6, 2, 12);
  });

  // Plane tree (platane)
  canvasTex(scene, 'tree', 110, 160, (c) => {
    c.fillStyle = '#9a8c76'; c.fillRect(49, 70, 12, 90);
    c.fillStyle = '#c9bea6';
    [[51, 90, 5, 8], [55, 115, 4, 10], [50, 135, 6, 6]].forEach(([x, y, w, h]) => c.fillRect(x, y, w, h));
    const leaf = ['#4f8f3a', '#5fa346', '#6fb552'];
    [[55, 50, 48, 38, 0], [30, 62, 28, 22, 1], [80, 60, 28, 24, 1], [55, 30, 34, 26, 2], [40, 40, 22, 18, 2], [72, 42, 22, 18, 2]]
      .forEach(([x, y, rx, ry, i]) => ellipse(c, x, y, rx, ry, leaf[i]));
  });
}

function drawSkyline(c, W, H) {
  const r = rng(7);
  const far = '#a9bad0';
  const near = '#9aaecb';

  // rooftops of Paris
  c.fillStyle = far;
  for (let x = 0; x < W;) {
    const w = 20 + Math.floor(r() * 50);
    const h = 40 + Math.floor(r() * 45);
    c.fillRect(x, H - h, w, h);
    if (r() < 0.4) c.fillRect(x + 4, H - h - 6, 4, 6); // chimney
    x += w;
  }

  // a domed monument
  c.fillStyle = near;
  c.fillRect(330, H - 130, 60, 60);
  c.beginPath(); c.arc(360, H - 130, 28, Math.PI, 0); c.fill();
  c.fillRect(357, H - 175, 6, 20);

  // a lone tower block
  c.fillRect(1290, H - 150, 34, 150);

  // the Eiffel Tower
  const cx = 700, base = H - 40, top = base - 210;
  c.fillStyle = near;
  c.beginPath();
  c.moveTo(cx - 52, base);
  c.quadraticCurveTo(cx - 20, base - 70, cx - 9, top + 60);
  c.lineTo(cx - 3, top + 8);
  c.lineTo(cx, top);
  c.lineTo(cx + 3, top + 8);
  c.lineTo(cx + 9, top + 60);
  c.quadraticCurveTo(cx + 20, base - 70, cx + 52, base);
  c.closePath();
  c.fill();
  c.fillRect(cx - 30, base - 58, 60, 6);   // first platform
  c.fillRect(cx - 16, base - 120, 32, 5);  // second platform
  c.fillRect(cx - 1, top - 12, 2, 12);     // antenna
  c.globalCompositeOperation = 'destination-out'; // open the arch between the legs
  c.beginPath(); c.ellipse(cx, base, 30, 44, 0, Math.PI, 0); c.fill();
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = far;
  c.fillRect(cx - 60, base, 120, 40);       // rooftops in front of its feet
}

function drawStreet(c, W, H) {
  const r = rng(42);
  const pick = (arr) => arr[Math.floor(r() * arr.length)];
  const facades = ['#efe2c4', '#e8d3a8', '#f3ead8', '#e9bf86', '#e8c4b4', '#dcd6cc', '#d9c49c'];
  const shops = ['CAFÉ', 'BAR', 'BOULANGERIE', 'ÉPICERIE', 'LIBRAIRIE', 'FLEURS', 'BISTROT'];
  const awnings = [['#c8323c', '#ffffff'], ['#2f6b4a', '#f3ead8'], ['#24427a', '#ffffff'], ['#d9822b', '#fff3dc']];

  let x = 0;
  let i = 0;
  while (x < W) {
    let bw = pick([112, 128, 144, 160]);
    if (W - x - bw < 96) bw = W - x;
    const kind = i % 5 === 3 ? 'mural' : 'house';
    drawBuilding(c, x, bw, H, kind, { r, pick, facades, shops, awnings });
    x += bw;
    i++;
  }

  // light haze so the street sits behind the gameplay
  c.fillStyle = 'rgba(214, 228, 240, 0.22)';
  c.fillRect(0, 0, W, H);
}

function drawBuilding(c, x, bw, H, kind, { r, pick, facades, shops, awnings }) {
  const p = (px, py, w, h, col) => { c.fillStyle = col; c.fillRect(px, py, w, h); };
  const floors = 3 + Math.floor(r() * 3);
  const floorH = 34;
  const groundH = 46;
  const facadeH = groundH + floors * floorH;
  const roofH = 28;
  const fTop = H - facadeH;
  const rTop = fTop - roofH;
  const facade = pick(facades);

  // zinc mansard roof with chimneys
  c.fillStyle = '#7f8c9c';
  c.beginPath();
  c.moveTo(x + 3, fTop); c.lineTo(x + 10, rTop); c.lineTo(x + bw - 10, rTop); c.lineTo(x + bw - 3, fTop);
  c.closePath(); c.fill();
  p(x + 10, rTop, bw - 20, 3, '#9aa6b4');
  for (let cx = x + 14; cx < x + bw - 20; cx += 30 + Math.floor(r() * 20)) {
    p(cx, rTop - 14, 8, 14, '#b5583a');
    p(cx - 1, rTop - 16, 10, 3, '#8f3f27');
    p(cx + 1, rTop - 20, 2, 4, '#c97a52');
    p(cx + 5, rTop - 19, 2, 3, '#c97a52');
  }

  // facade
  p(x, fTop, bw, facadeH, facade);
  p(x, fTop, 2, facadeH, shade(facade, 0.85));
  p(x + bw - 2, fTop, 2, facadeH, shade(facade, 0.85));
  p(x, fTop, bw, 4, shade(facade, 1.25)); // cornice
  p(x, fTop + 4, bw, 2, shade(facade, 0.8));

  if (kind === 'mural') {
    drawMural(c, x + 8, fTop + 14, bw - 16, facadeH - groundH - 22, r);
  } else {
    // dormer windows in the roof
    for (let dx = x + 16; dx < x + bw - 24; dx += 30) {
      p(dx, rTop + 8, 12, 14, '#e9e4da');
      p(dx + 2, rTop + 11, 8, 11, '#4b6077');
    }
    // window grid with iron balconies on the 2nd and top floors
    const cols = Math.max(2, Math.floor((bw - 16) / 28));
    const gap = (bw - cols * 14) / (cols + 1);
    for (let f = 0; f < floors; f++) {
      const wy = fTop + 10 + f * floorH;
      for (let k = 0; k < cols; k++) {
        const wx = Math.round(x + gap + k * (14 + gap));
        p(wx - 1, wy - 1, 16, 25, shade(facade, 1.15));
        p(wx, wy, 14, 23, '#4b6077');
        p(wx + 2, wy + 2, 4, 8, '#7d93ab');
        p(wx + 6, wy, 2, 23, shade(facade, 1.1));
        if (r() < 0.25) { p(wx, wy, 14, 23, '#f2d48a'); p(wx + 6, wy, 2, 23, shade(facade, 1.1)); } // lit window
      }
      if (f === 1 || f === floors - 1) {
        const by = wy + 17;
        p(x + 4, by, bw - 8, 2, '#2b2b33');
        p(x + 4, by + 7, bw - 8, 1, '#2b2b33');
        for (let bx = x + 5; bx < x + bw - 5; bx += 3) p(bx, by + 2, 1, 5, '#2b2b33');
      }
    }
  }

  // ground floor: café / shop / graffiti shutter
  const gTop = H - groundH;
  p(x, gTop, bw, groundH, shade(facade, 0.9));
  const roll = r();
  if (roll < 0.55) {
    const [a, b] = pick(awnings);
    // shop window and door
    p(x + 8, gTop + 18, bw - 34, groundH - 18, '#3d4f63');
    p(x + 10, gTop + 20, bw - 38, 6, '#6c829a');
    p(x + bw - 22, gTop + 16, 14, groundH - 16, shade(a, 0.7));
    // sign band
    p(x + 4, gTop + 2, bw - 8, 10, a);
    const name = pick(shops);
    c.fillStyle = b;
    let size = 9;
    c.font = `bold ${size}px "Trebuchet MS", sans-serif`;
    while (c.measureText(name).width > bw - 14 && size > 6) { size -= 1; c.font = `bold ${size}px "Trebuchet MS", sans-serif`; }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(name, x + bw / 2, gTop + 7.5);
    // striped awning with scalloped edge
    for (let sx = x + 6; sx < x + bw - 6; sx += 8) {
      p(sx, gTop + 12, 8, 9, ((sx - x) / 8) % 2 < 1 ? a : b);
      ellipse(c, sx + 4, gTop + 21, 4, 3, ((sx - x) / 8) % 2 < 1 ? a : b);
    }
    // café table
    if (name === 'CAFÉ' || name === 'BISTROT' || name === 'BAR') {
      p(x + 16, H - 14, 14, 2, '#2b2b33'); p(x + 22, H - 12, 2, 12, '#2b2b33');
      p(x + 36, H - 18, 2, 18, '#2b2b33'); p(x + 36, H - 10, 8, 2, '#2b2b33'); p(x + 42, H - 10, 2, 10, '#2b2b33');
    }
  } else {
    // rolled-down metal shutter covered in colourful tags
    p(x + 8, gTop + 8, bw - 16, groundH - 8, '#9aa0a8');
    for (let sy = gTop + 10; sy < H; sy += 4) p(x + 8, sy, bw - 16, 1, '#868c94');
    const colors = ['#ff4f81', '#ffd23f', '#3ec1d3', '#7ac74f', '#9b5de5', '#ff8c42'];
    c.lineWidth = 3; c.lineCap = 'round';
    for (let t = 0; t < 3; t++) {
      c.strokeStyle = pick(colors);
      c.beginPath();
      let tx = x + 14 + r() * (bw - 50);
      let ty = gTop + 18 + r() * 18;
      c.moveTo(tx, ty);
      for (let s = 0; s < 4; s++) { tx += 6 + r() * 8; ty += (r() - 0.5) * 16; c.lineTo(tx, ty); }
      c.stroke();
    }
    p(x + bw - 26, gTop + 10, 14, groundH - 10, '#5b4636'); // door
  }
}

// A big colourful street-art wall, Belleville style.
function drawMural(c, x, y, w, h, r) {
  const colors = ['#ff4f81', '#ffd23f', '#3ec1d3', '#7ac74f', '#9b5de5', '#ff8c42', '#ffffff'];
  c.save();
  c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = '#2d3a6b'; c.fillRect(x, y, w, h);
  for (let k = 0; k < 9; k++) {
    c.fillStyle = colors[Math.floor(r() * colors.length)];
    c.globalAlpha = 0.85;
    const cx = x + r() * w, cy = y + r() * h, rad = 10 + r() * (w / 3);
    if (k % 3 === 0) { c.beginPath(); c.moveTo(cx, cy - rad); c.lineTo(cx + rad, cy + rad); c.lineTo(cx - rad, cy + rad); c.fill(); } else { c.beginPath(); c.arc(cx, cy, rad, 0, Math.PI * 2); c.fill(); }
  }
  // a big smiling face in the middle
  c.globalAlpha = 1;
  const fx = x + w / 2, fy = y + h / 2, fr = Math.min(w, h) / 3.2;
  c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(fx, fy, fr, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#1b1b2f';
  c.beginPath(); c.arc(fx - fr / 3, fy - fr / 4, fr / 7, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(fx + fr / 3, fy - fr / 4, fr / 7, 0, Math.PI * 2); c.fill();
  c.lineWidth = Math.max(2, fr / 8); c.strokeStyle = '#1b1b2f';
  c.beginPath(); c.arc(fx, fy + fr / 10, fr / 2, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  c.restore();
}
