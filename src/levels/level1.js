// Level 1, built as a text grid. Legend:
//   '#' ground   '=' brick   'S' stone   '?' star block (gives a coin)
//   'o' coin     'E' enemy   'P' player start   'F' goal flag (on a stone base)
// Row 15 is the ground surface; a full jump is about 4.7 tiles (150px) high,
// so the row-11 layer (4 tiles up) can be landed on from the ground.
const W = 212;
const H = 17;
const g = Array.from({ length: H }, () => Array(W).fill(' '));

const put = (x, y, ch) => { if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = ch; };
const row = (x1, x2, y, ch) => { for (let x = x1; x <= x2; x++) put(x, y, ch); };
const col = (x, y1, y2, ch) => { for (let y = y1; y <= y2; y++) put(x, y, ch); };
const gap = (x1, x2) => { row(x1, x2, 15, ' '); row(x1, x2, 16, ' '); };
const pillar = (x, h) => { col(x, 15 - h, 14, 'S'); col(x + 1, 15 - h, 14, 'S'); };
const stairsUp = (x, n) => { for (let i = 0; i < n; i++) col(x + i, 14 - i, 14, 'S'); };
const stairsDown = (x, n) => { for (let i = 0; i < n; i++) col(x + i, 14 - (n - 1 - i), 14, 'S'); };

row(0, W - 1, 15, '#');
row(0, W - 1, 16, '#');
put(3, 14, 'P');

// 1. Warm-up: coins, star blocks, first blob
row(8, 10, 13, 'o');
put(13, 11, '?');
row(18, 22, 11, '='); put(19, 11, '?'); put(21, 11, '?');
put(20, 7, '?');
put(26, 14, 'E');

// 2. Stone pillars with blobs between them
pillar(31, 2); put(36, 14, 'E');
pillar(41, 3); put(46, 14, 'E'); put(48, 14, 'E');
pillar(52, 3); row(52, 53, 11, 'o');

// 3. First pit, then floating platforms
gap(58, 60); row(58, 60, 12, 'o');
row(64, 68, 12, '='); row(64, 68, 11, 'o');
put(66, 8, '?');
row(70, 77, 9, '='); row(71, 72, 8, 'o'); row(75, 76, 8, 'o'); put(74, 8, 'E');

// 4. Two more pits
gap(80, 81);
gap(86, 89); row(87, 88, 11, 'o');

// 5. Block cluster and a group of blobs
row(95, 99, 11, '='); put(95, 11, '?'); put(97, 11, '?'); put(99, 11, '?');
put(97, 7, '?');
put(101, 14, 'E'); put(104, 14, 'E'); put(107, 14, 'E');

// 6. Stone stairs over a small pit
stairsUp(112, 4);
gap(116, 117);
stairsDown(118, 4);

// 7. Wide pit with a stepping-stone platform
gap(130, 138);
row(133, 135, 12, '='); row(133, 135, 10, 'o');
put(145, 14, 'E'); put(150, 14, 'E'); put(152, 14, 'E');

// 8. Climb to the high road
row(156, 158, 11, '?');
row(160, 163, 11, '=');
row(164, 170, 8, '='); row(164, 167, 7, 'o'); put(169, 7, 'E');
put(173, 14, 'E'); put(176, 14, 'E');

// 9. Final staircase and goal
stairsUp(180, 8);
col(188, 7, 14, 'S');
row(192, 195, 13, 'o');
put(198, 14, 'F');

export const level1 = g.map((r) => r.join(''));
