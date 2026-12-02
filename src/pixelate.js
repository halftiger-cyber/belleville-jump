// Turns a photo into a small pixel-art portrait (runs in the browser, nothing to install).
// Steps: crop the face -> shrink to `size` px -> boost contrast and colour
//        -> reduce to a few colours (k-means) -> chunky pixels.
export function pixelPortrait(scene, srcKey, outKey, { size = 32, colors = 14, crop = null, gamma = 1 } = {}) {
  const img = scene.textures.get(srcKey).getSourceImage();
  const W = img.width, H = img.height;

  // Default crop: a centred square from the upper part of the photo (where faces usually are).
  let cx, cy, cw, ch;
  if (crop) {
    cx = crop.x * W; cy = crop.y * H; cw = crop.w * W; ch = crop.h * H;
  } else {
    const s = Math.min(W, H);
    cx = (W - s) / 2; cy = (H - s) * 0.2; cw = s; ch = s;
  }

  // Shrink in two steps for a cleaner average.
  const mid = document.createElement('canvas');
  mid.width = mid.height = size * 4;
  const m = mid.getContext('2d');
  m.imageSmoothingQuality = 'high';
  m.drawImage(img, cx, cy, cw, ch, 0, 0, size * 4, size * 4);

  const out = scene.textures.createCanvas(outKey, size, size);
  const o = out.getContext();
  o.imageSmoothingQuality = 'high';
  o.drawImage(mid, 0, 0, size, size);
  const data = o.getImageData(0, 0, size, size);
  const px = data.data;

  // Gentle contrast stretch (half-strength, ignoring the extreme 1%) + a light saturation lift.
  const lum = [];
  for (let i = 0; i < px.length; i += 4) lum.push(0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]);
  const sorted = [...lum].sort((a, b) => a - b);
  const lo = sorted[Math.floor(sorted.length * 0.01)];
  const hi = sorted[Math.floor(sorted.length * 0.99)];
  const k = 255 / Math.max(1, hi - lo);
  const STRETCH = 0.5;
  const SAT = 1.08;
  const pts = [];
  for (let i = 0; i < px.length; i += 4) {
    // gamma < 1 brightens mid-tones (faces in shade), > 1 darkens
    let [r, g, b] = [px[i], px[i + 1], px[i + 2]]
      .map((v) => v + ((v - lo) * k - v) * STRETCH)
      .map((v) => 255 * Math.pow(Math.max(0, v) / 255, gamma));
    const avg = (r + g + b) / 3;
    r = avg + (r - avg) * SAT; g = avg + (g - avg) * SAT; b = avg + (b - avg) * SAT;
    pts.push([clamp(r), clamp(g), clamp(b)]);
  }

  // k-means with farthest-point start, so small but important colours (eyes, lips) survive.
  const dist = (a, c) => (a[0] - c[0]) ** 2 + (a[1] - c[1]) ** 2 + (a[2] - c[2]) ** 2;
  const centers = [pts[Math.floor(pts.length / 2)].slice()];
  while (centers.length < colors) {
    let best = pts[0], bestD = -1;
    for (const pt of pts) {
      const d = Math.min(...centers.map((c) => dist(pt, c)));
      if (d > bestD) { bestD = d; best = pt; }
    }
    centers.push(best.slice());
  }
  const assign = new Array(pts.length).fill(0);
  for (let iter = 0; iter < 12; iter++) {
    const sums = centers.map(() => [0, 0, 0, 0]);
    pts.forEach((pt, i) => {
      let bi = 0, bd = Infinity;
      centers.forEach((c, ci) => { const d = dist(pt, c); if (d < bd) { bd = d; bi = ci; } });
      assign[i] = bi;
      const s = sums[bi]; s[0] += pt[0]; s[1] += pt[1]; s[2] += pt[2]; s[3]++;
    });
    sums.forEach((s, ci) => { if (s[3]) centers[ci] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]; });
  }
  pts.forEach((_, i) => {
    const c = centers[assign[i]];
    px[i * 4] = c[0]; px[i * 4 + 1] = c[1]; px[i * 4 + 2] = c[2]; px[i * 4 + 3] = 255;
  });
  o.putImageData(data, 0, 0);
  out.refresh();
  out.setFilter(Phaser.Textures.FilterMode.NEAREST);
  return out;
}

const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
