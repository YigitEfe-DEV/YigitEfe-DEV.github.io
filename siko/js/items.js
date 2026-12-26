// Food, potions, balls, plants and tools. Every item is drawn around the origin, about 48 units wide.
import { box, closed, cos, curve, ellipse, fading, fill, heart, oval, pi, radial, sin, star, stops, stroke, vertical } from './paint.js';


function plate(p) {
  fill(p, oval(0, 17, 25, 6), vertical(11, 23, '#ffffff', '#cfd9e9'), '#66728c', 1.8);
  stroke(p, oval(0, 16, 16, 3), '#c3cede', 1.2);
}
function bowl(p, light, dark, ink) {
  fill(p, closed([-23, -2], [23, -2], [22, 20, 8, 20], [-8, 20], [-22, 20, -23, -2]), vertical(-2, 20, light, dark), ink, 2);
}
function steam(p, t, y) {
  for (const x of [-7, 0, 7]) {
    const phase = (t * .5 + (x + 7) * .05) % 1;
    p.setOpacity(.7 * fading(phase));
    stroke(p, curve([x, y - 10 * phase], [x + 4, y - 5 - 10 * phase, x, y - 10 - 10 * phase]), '#ffffff', 2.4);
    p.setOpacity(1);
  }
}

export const FOOD_ART = {
  bread(p) {
    stroke(p, oval(0, 0, 15.5, 14.5), '#6b3410', 15);
    stroke(p, oval(0, 0, 15.5, 14.5), '#d98a3a', 11.5);
    stroke(p, curve([-13, -9], [-5, -18, 7, -15]), '#f3b768', 3.5);
    for (let i = 0; i < 22; i++) {
      const a = i * 2.4, r = 15 + 3.6 * sin(i * 5);
      ellipse(p, '#fff0c9', r * cos(a), r * .94 * sin(a), 2.6, 1.7);
    }
  },
  egg(p) {
    fill(p, oval(0, 2, 24, 18), vertical(-16, 20, '#4d5262', '#2b2e3a'), '#15161d', 2);
    fill(p, closed([-15, 0], [-18, -12, -4, -11], [6, -16, 12, -7], [21, 0, 12, 8], [4, 17, -6, 11], [-18, 13, -15, 0]), '#fffdf4', '#c9c3b2', 1.4);
    fill(p, oval(-1, -1, 7, 6.4), stops(radial(-3, -4, 10), [[0, '#ffe06a'], [1, '#f6a51d']]), '#b86c08', 1.4);
  },
  apple(p) {
    fill(p, closed([0, -10], [-8, -17, -22, -12, -20, 3], [-18, 18, -7, 23, 0, 19], [7, 23, 18, 18, 20, 3], [22, -12, 8, -17, 0, -10]),
      vertical(-14, 22, '#ff6a5e', '#c21f34'), '#5c0a18', 2);
    stroke(p, curve([0, -10], [0, -17, 4, -21]), '#5c3517', 3);
    fill(p, closed([3, -16], [9, -25, 18, -20], [12, -11, 3, -16]), '#74cb5b', '#2f7d3c', 1.5);
    ellipse(p, '#b0ffffff', -11, -3, 5, 9);
  },
  banana(p) {
    fill(p, closed([-20, -8], [-14, 18, 12, 18, 22, -10], [18, -14], [14, -11], [6, 4, -6, 6, -14, -12], [-19, -14]),
      vertical(-14, 16, '#ffe867', '#f2b51f'), '#7a4a06', 2);
    stroke(p, curve([-15, -4], [-6, 13, 12, 7]), '#d99a1c', 1.6);
    fill(p, closed([18, -14], [22, -10], [24, -18], [20, -19]), '#6b4a10', '#4a3208', 1.2);
  },
  carrot(p) {
    for (const [x, y] of [[-2, -26], [6, -27], [13, -22]]) stroke(p, curve([6, -12], [x, -18, x, y]), '#2f7d3c', 6);
    for (const [x, y] of [[-2, -26], [6, -27], [13, -22]]) stroke(p, curve([6, -12], [x, -18, x, y]), '#6cc45a', 3);
    fill(p, closed([-3, -13], [8, -18, 17, -6], [8, 12, -15, 23], [-20, 22, -17, 16], [-12, -2, -3, -13]), vertical(-14, 22, '#ff9d42', '#e2641a'), '#7a2f06', 2);
    for (const [a, b] of [[-6, -4], [-10, 5], [3, 2]]) stroke(p, curve([a, b], [a + 5, b + 1, a + 7, b + 4]), '#b84d0e', 1.6);
  },
  soup(p, t = 0) {
    bowl(p, '#fff4e2', '#e0c7a2', '#6b4a24');
    fill(p, oval(0, -3, 23, 7), '#e8892e', '#6b4a24', 1.8);
    ellipse(p, '#f7ae58', -5, -4, 18, 5);
    for (const [x, y] of [[-10, -3], [2, -5], [9, -2]]) ellipse(p, '#3f8a45', x, y, 4, 2);
    fill(p, closed([12, -9], [22, -13], [21, -4]), '#ffe45c', '#a87a08', 1.3);
    steam(p, t, -12);
  },
  beans(p, t = 0) {
    bowl(p, '#d9774a', '#9c4524', '#4f1c0a');
    fill(p, oval(0, -3, 23, 7), '#d9502a', '#4f1c0a', 1.8);
    for (const [x, y, a] of [[-14, -3, 20], [-6, -5, -30], [2, -1, 10], [9, -5, 40], [15, -2, -10], [-7, 0, 0]]) {
      p.save(); p.translate(x, y); p.rotate(a); fill(p, oval(0, 0, 4.4, 2.9), '#fff1d2', '#a07a4a', 1); p.restore();
    }
    steam(p, t, -12);
  },
  tea(p, t = 0) {
    fill(p, oval(0, 19, 19, 5), '#ffffff', '#b8354a', 2);
    fill(p, closed([-10, -18], [10, -18], [12, -6, 7, -1], [5, 8, 10, 17], [-10, 17], [-5, 8, -7, -1], [-12, -6, -10, -18]),
      vertical(-16, 17, '#e0621f', '#8f1f10'), '#4a1208', 1.9);
    fill(p, closed([-10, -19], [10, -19], [10.6, -13], [-10.6, -13]), '#c8f3fbff', '#4a1208', 1.3);
    stroke(p, curve([-6, -11], [-7.5, -5, -4, -1]), '#90ffffff', 2);
    steam(p, t, -22);
  },
  ayran(p) {
    fill(p, closed([-14, -14], [14, -14], [11, 20], [-11, 20]), vertical(-14, 20, '#e8ad72', '#a8672f'), '#5c3210', 2);
    for (const y of [-4, 6]) stroke(p, curve([-13 - y * -.05, y], [0, y + 3, 13 + y * -.05, y]), '#8a5224', 1.6);
    for (const [x, y, r] of [[-7, -17, 7], [1, -20, 8], [8, -16, 6.5]]) fill(p, oval(x, y, r, r * .8), '#ffffff', '#b9c2d0', 1.4);
    ellipse(p, '#ffffff', 0, -14, 24, 6);
  },
  donut(p) {
    fill(p, oval(0, 2, 22, 19), vertical(-16, 21, '#f0bd74', '#c07f38'), '#5c3210', 2);
    fill(p, closed([-20, -2], [-18, -19, 0, -18], [18, -19, 20, -2], [18, 8, 12, 4], [6, 13, 0, 8], [-7, 13, -11, 5], [-18, 9, -20, -2]), '#ff8dbd', '#a8386a', 1.8);
    fill(p, oval(0, -1, 7, 5.5), '#8a5426', '#5c3210', 1.8);
    [[-13, -7, 30], [-7, -13, -40], [3, -13, 10], [11, -9, 60], [14, -1, -20], [-13, 1, -60], [8, 5, 20], [-4, 7, 0]].forEach(([x, y, a], i) => {
      p.save(); p.translate(x, y); p.rotate(a); stroke(p, curve([-2, 0], [2, 0]), ['#ffffff', '#ffe45c', '#6bd4ff', '#8ee07a'][i % 4], 2.4); p.restore();
    });
  },
  icecream(p) {
    fill(p, closed([-11, 0], [11, 0], [0, 26]), vertical(0, 26, '#f2bd74', '#c98436'), '#6b3f12', 2);
    stroke(p, curve([-6, 6], [4, 15]), '#a5682a', 1.3); stroke(p, curve([6, 6], [-4, 15]), '#a5682a', 1.3);
    fill(p, oval(0, -5, 14, 10), vertical(-15, 5, '#ffd3e4', '#ff9cc0'), '#a8386a', 1.9);
    fill(p, oval(1, -16, 10, 8), vertical(-24, -8, '#fffbe8', '#ffe6a6'), '#a8742a', 1.8);
    fill(p, oval(2, -25, 4), '#e2304a', '#7a0c18', 1.4);
  },
  broccoli(p) {
    fill(p, closed([-6, 0], [6, 0], [7, 14, 10, 20], [-10, 20], [-7, 14, -6, 0]), vertical(0, 20, '#b7e07a', '#7fb548'), '#2c5a1c', 1.9);
    for (const [x, y, r] of [[-13, -2, 9], [13, -2, 9], [-7, -12, 10], [8, -12, 10], [0, -3, 10]]) {
      fill(p, oval(x, y, r), stops(radial(x - 3, y - 4, r * 1.5), [[0, '#6fcf5e'], [1, '#2f8a3a']]), '#1d5424', 1.8);
    }
  },
  strawberry(p) {
    fill(p, closed([0, -12], [-22, -16, -20, 4], [-15, 18, 0, 24], [15, 18, 20, 4], [22, -16, 0, -12]), vertical(-12, 24, '#ff5f66', '#cc1e3a'), '#6d0c1a', 2);
    for (const [x, y] of [[-10, -2], [0, -3], [10, -2], [-6, 7], [6, 7], [0, 15]]) ellipse(p, '#ffe48a', x, y, 2.6, 3.6);
    fill(p, closed([0, -8], [-8, -4, -16, -11], [-8, -13, -6, -18], [0, -14], [6, -18, 8, -13], [16, -11], [8, -4, 0, -8]), '#6cc45a', '#2f7d3c', 1.6);
  },
  coffee(p, t = 0) {
    fill(p, oval(0, 17, 22, 5.5), '#ffffff', '#3d6ba3', 2);
    stroke(p, curve([12, -2], [23, -4, 21, 4], [19, 10, 10, 9]), '#23426b', 5.4);
    stroke(p, curve([12, -2], [23, -4, 21, 4], [19, 10, 10, 9]), '#ffffff', 2.4);
    fill(p, closed([-14, -7], [14, -7], [13, 14, 6, 15], [-6, 15], [-13, 14, -14, -7]), vertical(-7, 15, '#ffffff', '#c9d8ec'), '#23426b', 2);
    stroke(p, curve([-12, 3], [-6, -1, 0, 3], [6, 7, 12, 3]), '#4c86e0', 2);
    fill(p, oval(0, -7, 14, 4.4), '#4a2412', '#23426b', 1.8);
    ellipse(p, '#a8764a', -3, -7.6, 9, 2.6);
    steam(p, t, -13);
  },
  lahmacun(p) {
    fill(p, oval(0, 1, 25, 19), vertical(-18, 20, '#f0c07a', '#c88a40'), '#6b4214', 2);
    fill(p, oval(0, 0, 20, 14.5), vertical(-14, 15, '#d9552e', '#a83218'), '#7d2410', 1.3);
    for (let i = 0; i < 14; i++) ellipse(p, ['#4c9a4a', '#f08a4a', '#7d1f10'][i % 3], 15 * cos(i * 2.1) * ((i % 4 + 1) / 4), 10 * sin(i * 2.1) * ((i % 3 + 1) / 3), 3.6, 2.4);
    fill(p, closed([8, -9], [21, -14], [18, -2]), '#ffe45c', '#a87a08', 1.4);
  },
  pizza(p) {
    fill(p, closed([-22, -12], [0, -24, 22, -12], [3, 23], [-3, 23]), vertical(-14, 22, '#ffd35c', '#f2a92e'), '#7a4206', 2);
    stroke(p, curve([-21, -12], [0, -23, 21, -12]), '#7a4206', 9);
    stroke(p, curve([-21, -12], [0, -23, 21, -12]), '#d9914a', 5.6);
    for (const [x, y, r] of [[-8, -3, 5], [8, -4, 5], [0, 9, 4.4]]) fill(p, oval(x, y, r), '#d63f34', '#7d1a14', 1.4);
    for (const [x, y] of [[0, -8], [6, 5], [-5, 5]]) ellipse(p, '#4c9a4a', x, y, 4, 2.6);
  },
  watermelon(p) {
    fill(p, closed([-25, -8], [25, -8], [23, 20, 0, 21], [-23, 20, -25, -8]), '#3f9a4a', '#1d5424', 2);
    fill(p, closed([-21, -8], [21, -8], [19, 15, 0, 16], [-19, 15, -21, -8]), '#f4ffe0');
    fill(p, closed([-18, -8], [18, -8], [16, 11, 0, 12], [-16, 11, -18, -8]), vertical(-8, 12, '#ff6a6e', '#e23a4b'));
    stroke(p, curve([-24, -8], [24, -8]), '#1d5424', 2);
    for (const [x, y] of [[-10, -3], [0, -2], [10, -3], [-5, 5], [5, 5]]) ellipse(p, '#33120e', x, y, 2.6, 4);
  },
  chocolate(p) {
    p.save(); p.rotate(-14);
    fill(p, box(-15, -23, 30, 46, 3), vertical(-23, 23, '#8a4e2c', '#54280f'), '#2c1206', 2);
    for (const x of [-8, 0.5]) for (const y of [-19, -10]) fill(p, box(x - 4, y, 11 * .8, 7.4, 1.5), '#a5643a', '#3d1a08', 1);
    fill(p, closed([-16, 0], [-11, -4], [-6, 0], [-1, -4], [4, 0], [9, -4], [16, 0], [16, 24], [-16, 24]), vertical(0, 24, '#ff5d73', '#b8122f'), '#4a0614', 2);
    fill(p, heart(0, 13, .8), '#ffe9d6');
    p.restore();
  },
  burger(p) {
    fill(p, box(-21, 9, 42, 12, 6), vertical(9, 21, '#f0b05c', '#c47a2c'), '#5c3210', 2);
    fill(p, box(-23, 2, 46, 9, 4.5), '#7a3a1c', '#3a1608', 1.8);
    fill(p, closed([-23, 1], [23, 1], [14, 5], [8, 1], [0, 8], [-6, 1], [-14, 5]), '#ffd23f', '#a87a08', 1.4);
    stroke(p, curve([-23, 0], [-17, 5, -11, 0], [-5, -4, 0, 1], [6, 5, 12, 0], [18, -4, 23, 0]), '#2f7d3c', 6);
    stroke(p, curve([-23, 0], [-17, 5, -11, 0], [-5, -4, 0, 1], [6, 5, 12, 0], [18, -4, 23, 0]), '#7fd05a', 3.4);
    fill(p, closed([-22, -2], [-24, -23, 0, -23], [24, -23, 22, -2]), vertical(-23, -2, '#f7bf6a', '#d08a38'), '#5c3210', 2);
    for (const [x, y] of [[-11, -13], [-3, -18], [6, -13], [13, -11], [1, -9]]) ellipse(p, '#fff3cf', x, y, 3.8, 2.6);
  },
  wrap(p) {
    p.save(); p.rotate(28);
    fill(p, box(-10, -25, 20, 48, 9), vertical(-25, 23, '#ffe3ad', '#dba65a'), '#6b4214', 2);
    for (const [x, y, c] of [[-5, -23, '#7fd05a'], [2, -26, '#d9552e'], [6, -22, '#7fd05a'], [-1, -22, '#a5643a']]) fill(p, oval(x, y, 4.6, 3.8), c, '#4a2a10', 1.2);
    fill(p, closed([-11, 0], [11, -5], [11, 16, 0, 25], [-11, 22, -11, 0]), '#fbfbff', '#77809a', 1.8);
    stroke(p, curve([-8, 9], [8, 4]), '#c3cbdc', 1.4);
    p.restore();
  },
  baklava(p) {
    plate(p);
    for (const [x, y] of [[-10, 5], [10, 5], [0, -6]]) {
      fill(p, closed([x - 12, y], [x, y - 7], [x + 12, y], [x + 12, y + 6], [x, y + 13], [x - 12, y + 6]), '#c9812c', '#6b3a08', 1.6);
      fill(p, closed([x - 12, y], [x, y - 7], [x + 12, y], [x, y + 7]), '#f3b04a', '#6b3a08', 1.4);
      ellipse(p, '#7fc04a', x, y, 9, 4);
    }
  },
  cake(p) {
    plate(p);
    fill(p, box(-19, -7, 38, 23, 4), vertical(-7, 16, '#ffe9d0', '#f0bb8e'), '#7a3f1c', 2);
    stroke(p, curve([-18, 5], [18, 5]), '#e23a5b', 3);
    fill(p, closed([-20, -4], [-20, -13, 0, -13], [20, -13, 20, -4], [17, 3, 13, -2], [8, 5, 3, -2], [-3, 5, -8, -2], [-14, 4, -20, -4]), '#ff9cc6', '#a8386a', 1.8);
    for (const [x, c] of [[-9, '#6bd4ff'], [0, '#ffe45c'], [9, '#8ee07a']]) {
      stroke(p, curve([x, -11], [x, -20]), '#7a3f1c', 4.6); stroke(p, curve([x, -11], [x, -20]), c, 2.8);
      fill(p, closed([x, -28], [x + 4, -22, x, -20], [x - 4, -22, x, -28]), '#ffc02e', '#d9601a', 1.2);
    }
  },
};

export function potion(p, [light, dark], t = 0) {
  const level = -2 + sin(t * 3);
  fill(p, closed([-6, -20], [6, -20], [6, -8], [20, 8, 17, 18], [14, 24, 0, 24], [-14, 24, -17, 18], [-20, 8, -6, -8]), '#a0e9f6ff', '#4a5a70', 2.2);
  fill(p, closed([-11, level + 1], [0, level + 3 * sin(t * 2.4), 11, level + 1], [17, 11, 15, 17], [12, 21.5, 0, 21.5], [-12, 21.5, -15, 17], [-17, 11, -11, level + 1]),
    vertical(level, 22, light, dark));
  for (let i = 0; i < 3; i++) {
    const phase = (t * .6 + i / 3) % 1;
    p.setOpacity(fading(phase)); ellipse(p, '#c8ffffff', -6 + i * 6, 17 - 15 * phase, 3, 3); p.setOpacity(1);
  }
  stroke(p, curve([-11, 6], [-14, 12, -11, 17]), '#e0ffffff', 2.6);
  fill(p, box(-8, -23, 16, 5, 2), '#dfeaf5', '#4a5a70', 1.8);
  fill(p, box(-5.5, -29, 11, 8, 2), '#c48a52', '#5c3517', 1.7);
}

export const BALL_ART = {
  red(p) { sphere(p, '#ff8a7a', '#d6283c', '#6d0c1a'); stroke(p, curve([-19, 3], [0, 13, 19, 3]), '#ffe9d6', 5); },
  soccer(p) {
    sphere(p, '#ffffff', '#ccd5e2', '#2a3542');
    fill(p, closed([0, -8], [8, -2], [5, 7], [-5, 7], [-8, -2]), '#2a3542');
    for (let i = 0; i < 5; i++) {
      const a = -pi / 2 + i * 2 * pi / 5;
      stroke(p, curve([8 * cos(a), 8 * sin(a)], [14 * cos(a), 14 * sin(a)]), '#2a3542', 1.8);
      fill(p, oval(18 * cos(a), 18 * sin(a), 2.8), '#2a3542');
    }
  },
  basket(p) {
    sphere(p, '#ffab57', '#d9691c', '#5c2806');
    for (const path of [curve([-20, 0], [20, 0]), curve([0, -20], [0, 20]), curve([-14, -14], [-4, 0, -14, 14]), curve([14, -14], [4, 0, 14, 14])]) stroke(p, path, '#5c2806', 1.8);
  },
  beach(p) {
    sphere(p, '#ffffff', '#dfe8f3', '#3d4a5c');
    ['#ff5d73', '#ffd23f', '#4ca8f0'].forEach((color, i) => {
      const a = i * 2 * pi / 3, b = a + pi / 3;
      fill(p, closed([0, 0], [14 * cos(a - .3), 14 * sin(a - .3), 19 * cos(a), 19 * sin(a)], [22 * cos(a + pi / 6), 22 * sin(a + pi / 6), 19 * cos(b), 19 * sin(b)], [14 * cos(b - .3), 14 * sin(b - .3), 0, 0]), color);
    });
    fill(p, oval(0, 0, 3.4), '#ffffff', '#3d4a5c', 1.4);
  },
  melon(p) {
    sphere(p, '#7fd05a', '#2f8a3a', '#1d5424');
    for (const x of [-13, 0, 13]) stroke(p, curve([x * .5, -18], [x * 1.5 - 3, -8, x * 1.3, 0], [x * 1.5 + 2, 8, x * .5, 18]), '#1f6b2c', 3.4);
  },
  planet(p) {
    sphere(p, '#c9a8ff', '#5a3fc0', '#1d1750');
    ellipse(p, '#8a6ee8', -5, -7, 13, 7); ellipse(p, '#7a5cdc', 7, 7, 9, 5);
    stroke(p, curve([-24, 7], [0, 17, 24, -7]), '#1d1750', 6); stroke(p, curve([-24, 7], [0, 17, 24, -7]), '#ffd97a', 3.4);
  },
};
function sphere(p, light, dark, ink) {
  fill(p, oval(0, 0, 20), stops(radial(-7, -8, 30), [[0, light], [1, dark]]), ink, 2);
  ellipse(p, '#90ffffff', -8, -10, 7, 4.5);
}

/** The droppings of a poop: a small swirl without a face. */
export function dropping(p, t) {
  const wobble = 1 + .04 * sin(t * 4);
  p.save(); p.scale(1 / wobble, wobble);
  ellipse(p, '#403a2013', 0, 1, 34, 7);
  fill(p, closed([-15, 0], [-19, -9, -10, -10], [-13, -17, -5, -18], [-3, -24, 2, -27], [4, -22, 7, -18], [13, -16, 10, -10], [19, -9, 15, 0]),
    vertical(-26, 0, '#a5713f', '#633414'), '#2f1508', 1.8);
  stroke(p, curve([-9, -9], [0, -5, 9, -9]), '#4a2410', 1.4); stroke(p, curve([-5, -17], [0, -14, 6, -17]), '#4a2410', 1.3);
  ellipse(p, '#90ffe0b8', -5, -13, 4, 2.4);
  p.restore();
  for (let i = 0; i < 2; i++) {
    const phase = (t * .5 + i / 2) % 1, x = -6 + i * 12;
    p.setOpacity(.7 * fading(phase));
    stroke(p, curve([x, -30 - 10 * phase], [x + 4, -34 - 10 * phase, x, -38 - 10 * phase], [x - 4, -42 - 10 * phase, x, -46 - 10 * phase]), '#8fae4a', 2.2);
    p.setOpacity(1);
  }
}

export function soap(p) {
  fill(p, box(-23, -13, 46, 28, 12), vertical(-13, 15, '#ffc3de', '#f07fb4'), '#8f2f62', 2.2);
  fill(p, box(-15, -7, 30, 14, 7), '#ffd9ea', '#e88ab8', 1.4);
  fill(p, heart(0, 1, .7), '#f07fb4');
  for (const [x, y, r] of [[-18, -16, 6], [-8, -20, 4], [17, -15, 5]]) fill(p, oval(x, y, r), '#c0f2fbff', '#90a8d8ea', 1.2);
}

export function shower(p) {
  stroke(p, curve([4, 0], [16, 8, 18, 28]), '#4a5a70', 12); stroke(p, curve([4, 0], [16, 8, 18, 28]), '#c9d6e4', 8);
  p.save(); p.rotate(-24);
  fill(p, closed([-10, -12], [10, -12], [19, 2], [-19, 2]), vertical(-12, 2, '#e9f0f7', '#a9b8c9'), '#4a5a70', 2.2);
  fill(p, box(-20, 1, 40, 6, 3), '#7fc4ee', '#2f6a94', 1.8);
  p.restore();
}

export const foam = (p, x, y, r) => {
  fill(p, oval(x, y, r), stops(radial(x - r * .3, y - r * .4, r * 1.5), [[0, '#ffffff'], [.7, '#f0eaf8ff'], [1, '#e0bcdcf2']]), '#b0a4cbe4', 1);
  ellipse(p, '#ffffff', x - r * .35, y - r * .4, r * .5, r * .32);
};

/** A clay pot. `growth` runs from 0 (seeded) to 1 (ripe), null is an empty pot. */
export function pot(p, seed, growth, thirsty, t) {
  if (growth !== null) plant(p, seed, growth, t);
  fill(p, closed([-24, -26], [24, -26], [18, 6], [-18, 6]), vertical(-26, 6, '#e08a5a', '#a8522c'), '#4f1c0a', 2.2);
  fill(p, box(-28, -34, 56, 11, 4), vertical(-34, -23, '#f0a070', '#c0683c'), '#4f1c0a', 2.2);
  if (growth === null) stroke(p, curve([-8, -44], [8, -44]), '#b0ffffff', 4), stroke(p, curve([0, -52], [0, -36]), '#b0ffffff', 4);
  if (thirsty) {
    const y = -98 + 3 * sin(t * 4);
    fill(p, oval(0, y, 15), '#ffffff', '#3d6ba3', 2);
    fill(p, closed([0, y - 9], [8, y + 1, 5, y + 6], [0, y + 10, -5, y + 6], [-8, y + 1, 0, y - 9]), '#5cb8f2', '#23629a', 1.5);
  }
}
function plant(p, seed, growth, t) {
  const sway = 3 * sin(t * 1.4), height = 12 + 34 * growth, top = -32 - height;
  const stem = curve([0, -32], [sway * .3, -32 - height / 2, sway, top]);
  stroke(p, stem, '#1d5424', 6); stroke(p, stem, seed === 'money' ? '#9a6a3a' : '#5cb84e', 3.4);
  for (const [at, side] of [[.35, -1], [.6, 1]]) {
    if (growth < at * .7) continue;
    const y = -32 - height * at, reach = 16 * Math.min(1, growth + .3);
    fill(p, closed([0, y], [side * reach * .5, y - 12, side * reach, y - 6], [side * reach * .6, y + 3, 0, y]), '#74cb5b', '#1d5424', 1.6);
  }
  if (growth < .75) return;
  const size = growth >= 1 ? 1 : .55;
  p.save(); p.translate(sway, top); p.scale(size, size);
  if (seed === 'sunflower') {
    for (let i = 0; i < 10; i++) { p.save(); p.rotate(i * 36); fill(p, oval(0, -15, 5, 8), '#ffd23f', '#a86a00', 1.5); p.restore(); }
    fill(p, oval(0, 0, 10), '#7a4420', '#3a1a08', 1.8);
  } else if (seed === 'money') {
    for (const [x, y] of [[-16, 6], [14, 8], [0, -10]]) coin(p, x, y, 9);
  } else {
    p.scale(.62, .62);
    FOOD_ART[seed](p);
  }
  p.restore();
  if (growth >= 1) star(p, 16, top - 12, 5 + 3 * sin(t * 5), '#fff6c9', '#d99a1c');
}

export function coin(p, x, y, r) {
  fill(p, oval(x, y, r), vertical(y - r, y + r, '#ffec8c', '#f0a818'), '#8a5a00', r * .2);
  stroke(p, oval(x, y, r * .66), '#d9940f', r * .12);
  fill(p, closed([x - r * .34, y + r * .32], [x - r * .5, y + r * .02, x - r * .16, y], [x - r * .2, y - r * .3, x + r * .06, y - r * .46], [x + r * .1, y - r * .1, x + r * .22, y], [x + r * .5, y + r * .02, x + r * .34, y + r * .32]), '#a86a08');
}

export function gift(p, t = 0) {
  p.save(); p.rotate(3 * sin(t * 6));
  fill(p, box(-20, -6, 40, 28, 3), vertical(-6, 22, '#ff6f91', '#c92a5a'), '#5c0a28', 2.2);
  fill(p, box(-23, -14, 46, 11, 3), '#ff8aa8', '#5c0a28', 2.2);
  fill(p, box(-4.5, -14, 9, 36, 1), '#ffe27a', '#a87a08', 1.4);
  for (const side of [-1, 1]) fill(p, closed([0, -14], [side * 4, -28, side * 15, -25], [side * 17, -15, 0, -14]), '#ffe27a', '#a87a08', 1.8);
  p.restore();
}

