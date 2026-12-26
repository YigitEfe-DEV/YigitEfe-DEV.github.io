// The rooms. The horizon `h` is where the wall meets the floor. All rooms are 390 units wide.
import { abs, box, closed, curve, ellipse, fading, fill, floor, heart, oval, pi, radial, sin, star, stops, stroke, vertical } from './paint.js';
import { WALLS } from './data.js';

const W = 390;
export const ROOMS = {
  salon: { name: ['Salon', 'Living room'], colors: ['#ffdf9e', '#f7cd7f', '#c98a5a'] },
  kitchen: { name: ['Mutfak', 'Kitchen'], colors: ['#c4e5c0', '#abd6ab', '#d9b48a'] },
  bath: { name: ['Banyo', 'Bathroom'], colors: ['#c3e9f5', '#a4d8ec', '#9fc3d6'] },
  lab: { name: ['Laboratuvar', 'Lab'], colors: ['#8d7fd0', '#7a6cc0', '#4a4185'] },
  games: { name: ['Oyun odası', 'Game room'], colors: ['#ffb59a', '#fa9f82', '#8a5a78'] },
  garden: { name: ['Bahçe', 'Garden'], colors: ['#8fd0f7', '#cdeefd', '#7cc46a'] },
  bedroom: { name: ['Yatak odası', 'Bedroom'], colors: ['#8fa6e0', '#7b93d3', '#8c6f94'] },
};
export const ROOM_KEYS = Object.keys(ROOMS);

function pattern(p, kind, color, h) {
  p.save();
  const clip = box(0, 0, W, h, 0); p.setClipPath(clip);
  if (kind === 'stripes') for (let x = 0; x < W; x += 52) p.fillRect(x, 0, 26, h, color);
  else if (kind === 'checks') for (let y = 0; y < h; y += 39) for (let x = (y / 39 % 2) * 39; x < W; x += 78) p.fillRect(x, y, 39, 39, color);
  else if (kind === 'bricks') {
    for (let y = 0, row = 0; y < h; y += 26, row++) for (let x = -30 + (row % 2) * 30; x < W; x += 60) fill(p, box(x + 2, y + 2, 56, 22, 3), color);
  } else if (kind !== 'none') {
    for (let y = 30, row = 0; y < h + 20; y += 48, row++) for (let x = (row % 2) * 32 + 12; x < W + 20; x += 64) {
      if (kind === 'dots') ellipse(p, color, x, y, 20, 20);
      else if (kind === 'hearts') fill(p, heart(x, y, 1.2), color);
      else if (kind === 'stars') star(p, x, y, 4 + (x * 7 + y * 3) % 6, color, '#a0ffffff');
      else fill(p, closed([x, y + 12], [x - 14, y, x, y - 14], [x + 14, y, x, y + 12]), color);
    }
  }
  p.restore();
}

/** Hour of the day from 0 to 24 decides the color of every window. */
function sky(hour) {
  if (hour < 5 || hour >= 21) return ['#1d2350', '#3b3f7d'];
  if (hour < 8) return ['#8fb4ee', '#ffd3b0'];
  if (hour < 18) return ['#6cc0f5', '#cdeefd'];
  return ['#6a6fc4', '#ff9f7a'];
}
const isNight = (hour) => hour < 6 || hour >= 20;

function heaven(p, x, y, width, height, hour, t) {
  p.fillRect(x, y, width, height, vertical(y, y + height, ...sky(hour)));
  if (isNight(hour)) {
    for (let i = 0; i < 12; i++) ellipse(p, '#fff6c9', x + (i * 73) % width, y + (i * 41) % (height * .8), 2 + sin(t * 2 + i), 2 + sin(t * 2 + i));
    fill(p, closed([x + width * .7, y + 14], [x + width * .7 + 22, y + 20, x + width * .7 + 14, y + 44], [x + width * .7 + 10, y + 26, x + width * .7, y + 14]), '#fff1b8');
  } else {
    ellipse(p, '#fff0a0', x + width * .74, y + 30, 32, 32);
    for (let i = 0; i < 2; i++) {
      const cx = x + (t * 5 + i * width * .6) % (width + 70) - 35, cy = y + 24 + i * 26;
      for (const [dx, dy, r] of [[-11, 3, 9], [0, 0, 13], [12, 3, 9]]) ellipse(p, '#e8ffffff', cx + dx, cy + dy, 2 * r, 1.4 * r);
    }
  }
}

function pane(p, x, y, width, height, hour, t, ink = '#7a4a24', wood = '#fff4e2') {
  p.save(); p.setClipPath(box(x, y, width, height, 6)); heaven(p, x, y, width, height, hour, t); p.restore();
  stroke(p, box(x, y, width, height, 6), ink, 11); stroke(p, box(x, y, width, height, 6), wood, 7);
  for (const path of [curve([x + width / 2, y], [x + width / 2, y + height]), curve([x, y + height / 2], [x + width, y + height / 2])]) { stroke(p, path, ink, 6); stroke(p, path, wood, 3); }
  fill(p, box(x - 10, y + height + 3, width + 20, 9, 3), wood, ink, 2);
}

function planks(p, h, H, color) {
  p.fillRect(0, h, W, H - h, color);
  for (let i = 1; i < 7; i++) {
    const y = h + (H - h) * (i / 7) ** 1.5;
    p.fillRect(0, y, W, 2, '#22000000');
    for (let x = (i * 97) % 130 - 40; x < W; x += 150) p.fillRect(x, y, 2, 40, '#18000000');
  }
  p.fillRect(0, h - 9, W, 11, '#c8ffffff'); p.fillRect(0, h + 1, W, 3, '#28000000');
}

const DRAW = {
  salon(p, h, H, t, { hour }) {
    pane(p, 32, h - 268, 104, 118, hour, t);
    for (const [x, side] of [[14, 1], [154, -1]]) fill(p, closed([x, h - 286], [x + side * 34, h - 286], [x + side * 30, h - 210, x + side * 6, h - 138], [x, h - 138]), '#f0726a', '#7d2420', 2);
    stroke(p, curve([6, h - 288], [162, h - 288]), '#7d2420', 6);
    fill(p, box(196, h - 262, 66, 80, 3), '#fff8ea', '#7a4a24', 4);
    fill(p, heart(229, h - 218, 2), '#ff7d92', '#b8364f', 2);
    fill(p, box(282, h - 236, 78, 56, 3), '#cdeefd', '#7a4a24', 4);
    fill(p, closed([286, h - 184], [306, h - 214], [322, h - 194], [336, h - 208], [357, h - 184]), '#6cb06a');
    // Sofa
    fill(p, box(40, h - 104, 244, 90, 26), vertical(h - 104, h - 14, '#5fb0a4', '#3b877c'), '#1b463f', 2.6);
    fill(p, box(56, h - 52, 212, 44, 12), vertical(h - 52, h - 8, '#7cc7bb', '#4c9b8f'), '#1b463f', 2.4);
    for (const x of [22, 262]) fill(p, box(x, h - 74, 42, 74, 18), vertical(h - 74, h, '#6cbcb0', '#3b877c'), '#1b463f', 2.6);
    // Lamp
    stroke(p, curve([340, h - 6], [340, h - 118]), '#5c3517', 6);
    fill(p, oval(340, h - 2, 20, 6), '#8a5a34', '#5c3517', 2);
    fill(p, closed([322, h - 158], [358, h - 158], [370, h - 114], [310, h - 114]), isNight(hour) ? '#ffe9a0' : '#ffd97a', '#7a4a06', 2.4);
    fill(p, oval(195, h + 104, 168, 44), '#f0726a'); stroke(p, oval(195, h + 104, 150, 37), '#ffd3b0', 4);
  },
  kitchen(p, h, H, t, { hour }) {
    pane(p, 146, h - 268, 98, 84, hour, t);
    for (const x of [14, 266]) {
      fill(p, box(x, h - 278, 110, 88, 6), vertical(h - 278, h - 190, '#fff4dc', '#ecd3a8'), '#6b4a24', 2.4);
      stroke(p, curve([x + 55, h - 276], [x + 55, h - 192]), '#6b4a24', 2);
      for (const dx of [46, 64]) ellipse(p, '#c0683c', x + dx, h - 214, 6, 6);
    }
    p.fillRect(0, h - 176, W, 70, '#fdf8ec');
    for (let x = 0; x < W; x += 26) for (const y of [0, 23, 46]) if ((x / 26 + y / 23) % 2) p.fillRect(x, h - 176 + y, 26, 23, '#f2c98a');
    // Counter, stove and pan
    fill(p, box(-10, h - 92, 296, 96, 4), vertical(h - 92, h, '#f7d9a0', '#dbb272'), '#6b4a24', 2.4);
    for (const x of [6, 78, 218]) { fill(p, box(x, h - 74, 60, 64, 4), '#fbe6bd', '#6b4a24', 1.8); ellipse(p, '#c0683c', x + 50, h - 44, 6, 6); }
    fill(p, box(146, h - 80, 64, 76, 4), '#5a6272', '#2a2f3a', 2.2); fill(p, box(153, h - 62, 50, 34, 4), '#ffb84d', '#2a2f3a', 2);
    fill(p, box(-14, h - 104, 304, 15, 4), '#fffdf6', '#6b4a24', 2.4);
    fill(p, closed([152, h - 126], [204, h - 126], [200, h - 104], [156, h - 104]), '#e2574c', '#5c0a18', 2.2); stroke(p, curve([204, h - 120], [226, h - 126]), '#5c0a18', 6);
    for (let i = 0; i < 3; i++) { const f = (t * .4 + i / 3) % 1; p.setOpacity(.6 * fading(f)); ellipse(p, '#ffffff', 170 + i * 8 + 4 * sin(t * 2 + i), h - 134 - 36 * f, 10 + 10 * f, 8 + 8 * f); p.setOpacity(1); }
    // Fridge
    fill(p, box(294, h - 184, 90, 190, 12), vertical(h - 184, h, '#ff9486', '#e0605a'), '#6d1a1a', 2.8);
    stroke(p, curve([296, h - 118], [382, h - 118]), '#6d1a1a', 2.4);
    for (const [a, b] of [[h - 164, h - 134], [h - 100, h - 56]]) stroke(p, curve([308, a], [308, b]), '#ffe9e0', 6);
    fill(p, heart(350, h - 80, .9), '#ffe45c', '#a87a08', 1.4);
  },
  bath(p, h, H, t) {
    for (let y = h - 34, r = 0; y > -40; y -= 34, r++) for (let x = 0; x < W; x += 39) stroke(p, box(x + 1, y + 1, 37, 32, 4), '#70ffffff', 2);
    fill(p, oval(74, h - 214, 40, 50), vertical(h - 264, h - 164, '#e9f8ff', '#b5dcf0'), '#3d6b84', 6);
    stroke(p, curve([54, h - 206], [58, h - 238, 80, h - 246]), '#ffffff', 5);
    // Shower rail
    stroke(p, curve([330, h - 96], [330, h - 292], [330, h - 304, 316, h - 304], [262, h - 304]), '#4a5a70', 11);
    stroke(p, curve([330, h - 96], [330, h - 292], [330, h - 304, 316, h - 304], [262, h - 304]), '#d3dfeb', 7);
    fill(p, closed([244, h - 300], [280, h - 300], [294, h - 282], [230, h - 282]), '#c3d0de', '#4a5a70', 2.4);
    // Toilet, where Siko feels at home
    fill(p, box(26, h - 104, 78, 58, 8), vertical(h - 104, h - 46, '#ffffff', '#d5deec'), '#4a5a78', 2.4);
    fill(p, box(20, h - 112, 90, 13, 6), '#ffffff', '#4a5a78', 2.2);
    fill(p, closed([42, h - 22], [88, h - 22], [82, h + 4], [48, h + 4]), '#dbe4f0', '#4a5a78', 2.2);
    fill(p, closed([18, h - 46], [112, h - 46], [108, h - 16, 82, h - 14], [48, h - 14], [22, h - 16, 18, h - 46]), vertical(h - 46, h - 14, '#ffffff', '#cfd9e9'), '#4a5a78', 2.4);
    fill(p, box(13, h - 51, 104, 11, 5), '#ffffff', '#4a5a78', 2.2);
    // Tub
    fill(p, box(150, h - 86, 232, 84, 30), vertical(h - 86, h, '#ffffff', '#d3e1ee'), '#4a5a78', 2.8);
    fill(p, box(142, h - 94, 248, 18, 9), '#ffffff', '#4a5a78', 2.6);
    for (let i = 0; i < 9; i++) { const y = h - 98 + 2 * sin(t * 1.5 + i); fill(p, oval(166 + i * 26, y, 13 + i % 3 * 3), '#e8f8fdff', '#8abfd8', 1.4); }
    fill(p, oval(214, h - 122, 13), '#ffd23f', '#a86a00', 2); fill(p, oval(226, h - 108, 21, 13), '#ffd23f', '#a86a00', 2);
    fill(p, closed([202, h - 124], [190, h - 120], [202, h - 116]), '#ff8a2a', '#a84a08', 1.6); ellipse(p, '#33210a', 211, h - 126, 4, 5);
    fill(p, oval(195, h + 100, 130, 36), '#ffffff'); stroke(p, oval(195, h + 100, 116, 29), '#8accea', 4);
  },
  lab(p, h, H, t) {
    for (const [i, y] of [h - 264, h - 184].entries()) {
      for (let j = 0; j < 5; j++) {
        const x = 44 + j * 76, color = [['#ff8c96', '#d92f4b'], ['#ffe36b', '#f0a013'], ['#a9ec7f', '#4ba83c'], ['#9fe3ff', '#3f8fd0'], ['#ffb1e1', '#e05aa8']][(j + i * 2) % 5];
        const tall = (i + j) % 2;
        if (tall) { fill(p, box(x - 9, y - 46, 18, 46, 8), '#60ffffff', '#2a2350', 2); fill(p, box(x - 7, y - 26 + 2 * sin(t * 2 + j), 14, 24, 6), vertical(y - 26, y, ...color)); }
        else { fill(p, closed([x - 5, y - 40], [x + 5, y - 40], [x + 5, y - 28], [x + 20, y], [x - 20, y], [x - 5, y - 28]), '#60ffffff', '#2a2350', 2); fill(p, closed([x - 11, y - 16], [x + 11, y - 16], [x + 17, y - 2], [x - 17, y - 2]), vertical(y - 16, y, ...color)); }
      }
      fill(p, box(8, y, 374, 11, 3), '#c99a6a', '#3a2210', 2.4);
    }
    fill(p, box(-10, h - 88, 410, 14, 4), '#dfe6f2', '#2a2350', 2.4);
    for (const x of [16, 316]) fill(p, box(x, h - 74, 58, 76, 3), '#a9b4cc', '#2a2350', 2.4);
    // Bubbling cauldron
    for (let i = 0; i < 6; i++) { const f = (t * .5 + i / 6) % 1; p.setOpacity(fading(f)); fill(p, oval(322 + 16 * sin(i * 2.4), h - 134 - 70 * f, 3 + i % 3 * 2), '#a0b8ff7a', '#4ba83c', 1.4); p.setOpacity(1); }
    fill(p, oval(322, h - 104, 40, 30), vertical(h - 134, h - 74, '#5a6272', '#2b2f3a'), '#14161d', 2.6);
    fill(p, oval(322, h - 128, 32, 8), '#8ee05a', '#14161d', 2.6);
    fill(p, box(34, h - 146, 74, 56, 6), '#2b3550', '#14161d', 2.6);
    stroke(p, curve(...Array.from({ length: 15 }, (_, i) => [42 + i * 4, h - 118 + 14 * sin(i * .9 + t * 4) * sin(i * .3)])), '#7dffb0', 2.4);
  },
  games(p, h, H, t) {
    const colors = ['#ff5d73', '#ffd23f', '#5cb8f2', '#7fd05a'];
    stroke(p, curve([0, h - 292], [98, h - 250, 195, h - 288], [292, h - 250, 390, h - 292]), '#4a2338', 2.4);
    for (let i = 0; i < 12; i++) { const u = (i + .5) / 12, y = h - 291 + 26 * abs(sin(u * 2 * pi)); fill(p, closed([u * W - 12, y], [u * W + 12, y], [u * W, y + 24]), colors[i % 4], '#4a2338', 1.8); }
    // Arcade cabinet
    fill(p, closed([24, h + 4], [24, h - 122], [38, h - 214], [122, h - 214], [122, h + 4]), vertical(h - 214, h, '#5b6fe0', '#3a45a8'), '#1a1c4f', 2.8);
    fill(p, box(34, h - 208, 88, 26, 4), '#ffd23f', '#1a1c4f', 2.4);
    fill(p, heart(78, h - 196, 1), '#ff5d73', '#7d1220', 1.6);
    fill(p, box(38, h - 172, 78, 60, 5), '#141832', '#1a1c4f', 2.6);
    for (let i = 0; i < 6; i++) { const x = 48 + (i % 3) * 22 + 6 * sin(t * 2), y = h - 160 + floor(i / 3) * 15; fill(p, box(x, y, 12, 8, 2), colors[i % 4]); }
    fill(p, box(70 + 24 * sin(t * 1.7), h - 124, 14, 6, 2), '#ffffff');
    fill(p, closed([24, h - 96], [124, h - 104], [130, h - 84], [24, h - 78]), '#7d8cf0', '#1a1c4f', 2.4);
    stroke(p, curve([48, h - 92], [46, h - 108]), '#1a1c4f', 4); ellipse(p, '#ff5d73', 46, h - 112, 12, 12);
    for (const [i, x] of [82, 98, 114].entries()) ellipse(p, colors[i + 1], x, h - 94, 9, 6);
    // Hoop
    fill(p, box(232, h - 236, 110, 76, 6), '#fffdf6', '#4a2338', 3); stroke(p, box(266, h - 206, 42, 32, 2), '#e2574c', 3.4);
    for (let i = 0; i < 5; i++) stroke(p, curve([264 + i * 11.5, h - 166], [272 + i * 7.5, h - 134]), '#ffffff', 2.4);
    stroke(p, curve([272, h - 150], [303, h - 150]), '#ffffff', 2);
    stroke(p, oval(287, h - 167, 25, 6), '#7d1a14', 7); stroke(p, oval(287, h - 167, 25, 6), '#ff7a3d', 4);
    // Toy shelf
    fill(p, box(204, h - 74, 176, 78, 5), '#d99a62', '#4a2338', 2.6);
    for (const x of [212, 268, 324]) fill(p, box(x, h - 66, 48, 60, 3), '#8a5434');
    colors.slice(0, 3).forEach((c, i) => fill(p, box(220 + i * 13, h - 22 - i % 2 * 13, 13, 14, 2), c, '#4a2338', 1.6));
    fill(p, oval(292, h - 22, 14), '#ff8a5a', '#4a2338', 2); fill(p, closed([330, h - 8], [336, h - 46], [342, h - 56, 348, h - 46], [354, h - 8]), '#e9edf5', '#4a2338', 2); ellipse(p, '#5cb8f2', 342, h - 36, 8, 8);
    fill(p, oval(195, h + 104, 160, 42), '#5b6fe0'); stroke(p, oval(195, h + 104, 142, 35), '#ffd23f', 4);
  },
  garden(p, h, H, t, { hour }) {
    heaven(p, 0, 0, W, h, hour, t);
    const night = isNight(hour);
    fill(p, closed([-10, h], [-10, h - 60], [70, h - 130, 170, h - 50], [260, h - 124, 400, h - 70], [400, h]), night ? '#3d6b52' : '#93cf7a');
    // Tree
    stroke(p, curve([52, h + 4], [52, h - 100]), '#4a2a10', 23); stroke(p, curve([52, h + 4], [52, h - 100]), '#9a6a3a', 18);
    for (const [x, y, r] of [[24, -112, 34], [84, -112, 34], [54, -146, 42]]) fill(p, oval(x, h + y, r), night ? '#2c6b48' : '#5fb354', '#1d5424', 2.6);
    for (const [x, y] of [[26, -116], [72, -128], [52, -166], [90, -102]]) fill(p, oval(x, h + y, 6), '#ff5d53', '#7d1a14', 1.6);
    // Fence
    for (let i = 0; i < 13; i++) { const x = 6 + i * 32; fill(p, closed([x - 9, h + 2], [x - 9, h - 44], [x, h - 56], [x + 9, h - 44], [x + 9, h + 2]), '#fffaf0', '#8a7350', 2); }
    for (const y of [-34, -14]) fill(p, box(-6, h + y, 402, 8, 2), '#fffaf0', '#8a7350', 1.8);
    p.fillRect(0, h, W, H - h, vertical(h, H, night ? '#4a8a5a' : '#86cc6c', night ? '#2f6a48' : '#5aa84e'));
    for (let i = 0; i < 26; i++) { const x = (i * 83) % 390, y = h + 14 + (i * 47) % (H - h); stroke(p, curve([x - 5, y - 7], [x, y]), '#40205020', 2); stroke(p, curve([x + 5, y - 7], [x, y]), '#40205020', 2); }
    if (!night) for (let i = 0; i < 2; i++) {
      const x = 195 + 150 * sin(t * .3 + i * 2.4), y = h - 90 + 34 * sin(t * .9 + i), flap = 5 + 4 * abs(sin(t * 9 + i));
      for (const s of [-1, 1]) fill(p, oval(x + s * flap * .7, y, flap, 8), ['#ff9cc6', '#ffd23f'][i], '#6b3a4a', 1.4);
      stroke(p, curve([x, y - 7], [x, y + 7]), '#33210a', 2.4);
    }
  },
  bedroom(p, h, H, t, { hour }) {
    pane(p, 34, h - 266, 96, 104, hour, t, '#3b3f7d', '#fffdf6');
    for (let i = 0; i < 5; i++) { const x = 206 + i * 36; stroke(p, curve([x, 0], [x, h - 250 + (i * 37) % 60]), '#80ffffff', 1.6); star(p, x, h - 240 + (i * 37) % 60 + 2 * sin(t + i), 10, '#ffe89a', '#a87a08'); }
    // Bed
    fill(p, box(70, h - 150, 300, 154, 26), vertical(h - 150, h, '#c98a5a', '#96603a'), '#3f1d10', 3);
    fill(p, box(88, h - 134, 264, 60, 18), '#dca470', '#3f1d10', 2);
    fill(p, box(150, h - 108, 140, 60, 26), vertical(h - 108, h - 48, '#ffffff', '#dbe3f5'), '#4a5a88', 2.4);
    fill(p, box(62, h - 62, 316, 72, 18), vertical(h - 62, h + 8, '#ff9f8c', '#e8695f'), '#6d1a1a', 2.8);
    fill(p, box(62, h - 62, 316, 20, 10), '#fff4e6', '#6d1a1a', 2.4);
    for (let i = 0; i < 6; i++) fill(p, heart(94 + i * 50, h - 18, .9), '#ffd3c4');
    // Bedside table
    fill(p, box(6, h - 62, 52, 66, 5), vertical(h - 62, h, '#e0ac78', '#b87e4c'), '#3f1d10', 2.6); ellipse(p, '#ffe27a', 32, h - 30, 8, 8);
    fill(p, box(12, h - 88, 38, 26, 6), '#ff6f91', '#5c0a28', 2.2); fill(p, box(17, h - 83, 28, 16, 3), '#2b1a30');
    fill(p, oval(195, h + 104, 160, 42), '#fff4e6'); stroke(p, oval(195, h + 104, 142, 35), '#ff9f8c', 4);
  },
};

/** Paint a room into a 390 wide area. `wall` replaces the paint of indoor rooms. */
export function drawRoom(p, key, h, H, t, { wall = 'plain', hour = 12 } = {}) {
  const [top, bottom, ground] = WALLS[wall]?.colors ? [WALLS[wall].colors[0], WALLS[wall].colors[0], WALLS[wall].colors[2]] : ROOMS[key].colors;
  if (key !== 'garden') {
    p.fillRect(0, 0, W, h, vertical(0, h, top, bottom));
    if (WALLS[wall]?.colors) pattern(p, WALLS[wall].pattern, WALLS[wall].colors[1], h);
    planks(p, h, H, ground);
  }
  DRAW[key](p, h, H, t, { hour });
}

/** A soft pool of light for the dark bedroom. */
export function darkness(p, H, amount) {
  p.setOpacity(amount);
  p.fillRect(0, 0, W, H, stops(radial(195, H * .66, 330), [[0, '#8c0e1236'], [1, '#e60a0c26']]));
  p.setOpacity(1);
}
