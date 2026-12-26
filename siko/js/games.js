// The mini-games. Every game is a factory that gets `g` and returns { tick, draw, down, move, up }.
import { abs, box, clamp, closed, curve, ellipse, exp, fill, floor, heart, hypot, linear, max, min, oval, pi, pick, random, round, sin, star, stops, stroke, uniform, vertical, write } from './paint.js';
import { Actor, drawPiko } from './home.js';
import { BALL_ART, coin, FOOD_ART } from './items.js';
import { note, play } from './sound.js';
import { T } from './i18n.js';
import { Animator } from './siko.js';

const W = 390;
const shuffle = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const at = (p, x, y, scale, draw, angle = 0) => { p.save(); p.translate(x, y); p.rotate(angle); p.scale(scale, scale); draw(); p.restore(); };
const roll = (p) => { fill(p, box(-14, -17, 28, 34, 5), vertical(-17, 17, '#ffffff', '#d9dfea'), '#5a6480', 2); fill(p, oval(0, -16, 14, 5), '#ffffff', '#5a6480', 1.8); ellipse(p, '#b48a63', 0, -16, 9, 3.4); };
const clouds = (p, t, H, color = '#c8ffffff') => { for (let i = 0; i < 6; i++) { const x = (i * 97 + t * (6 + i)) % 500 - 55, y = 90 + (i * 131) % (H * .6); for (const [dx, dy, r] of [[-20, 5, 15], [0, 0, 22], [21, 5, 15]]) ellipse(p, color, x + dx, y + dy, 2 * r, 1.4 * r); } };
const clock = (p, left, total) => { fill(p, box(30, 84, 330, 12, 6), '#50ffffff', '#3f1d10', 2); fill(p, box(32, 86, max(1, 326 * left / total), 8, 4), left < 8 ? '#ff5d73' : '#7fd05a'); };

// 1. Jump from platform to platform.
function sky(g) {
  const H = g.H, hero = g.hero; hero.scale = .62;
  let vy = -760, x = W / 2, y = H - 160, goal = x, top = 0, next = H - 110, planks = [{ x: W / 2, y: H - 110, kind: 'still' }];
  const more = () => { while (next > -80) { next -= min(118, 62 + top / 260) * uniform(.8, 1.08); const kind = random() < min(.3, top / 16000) ? 'weak' : random() < min(.35, top / 9000) ? 'move' : random() < .07 ? 'spring' : 'still'; planks.push({ x: uniform(48, W - 48), y: next, kind, phase: random() * 6, prize: random() < .16 }); } };
  more();
  return {
    down: (a) => { goal = a; }, move: (a) => { goal = a; },
    keys: (keys, dt) => { goal = clamp(goal + ((keys.right ? 1 : 0) - (keys.left ? 1 : 0)) * 520 * dt, 0, W); },
    tick(dt) {
      const before = y;
      x += (goal - x) * (1 - exp(-12 * dt)); vy += 1500 * dt; y += vy * dt;
      hero.facing = goal > x ? 1 : -1;
      for (const plank of planks) {
        if (plank.kind === 'move') plank.x = W / 2 + 130 * sin(g.t * 1.3 + plank.phase);
        if (plank.prize && hypot(plank.x - x, plank.y - 30 - (y - 30)) < 40) { plank.prize = false; g.bonus(1); play('coin'); }
        if (vy > 0 && before <= plank.y && y >= plank.y && abs(x - plank.x) < 52 && !plank.gone) {
          y = plank.y; vy = plank.kind === 'spring' ? -1180 : -780; hero.act('PLAYING', .5, g.t); play(plank.kind === 'spring' ? 'pop' : 'jump');
          if (plank.kind === 'weak') plank.gone = true;
        }
      }
      if (y < H * .42) { const rise = H * .42 - y; y += rise; next += rise; top += rise; for (const plank of planks) plank.y += rise; more(); }
      planks = planks.filter((plank) => plank.y < H + 40);
      g.score = floor(top / 20);
      if (y > H + 90) g.over();
    },
    draw(p) {
      const high = min(1, top / 9000);
      p.fillRect(0, 0, W, H, vertical(0, H, high > .5 ? '#2a2a66' : '#6cc0f5', high > .5 ? '#8a7fd8' : '#dff4fd')); clouds(p, g.t, H);
      for (const plank of planks) if (!plank.gone) at(p, plank.x, plank.y, 1, () => {
        const [light, dark, ink] = { still: ['#a6df7c', '#5fa844', '#1d5424'], move: ['#9fd6ff', '#4c93d9', '#173a78'], weak: ['#f0c890', '#c08a4a', '#5c3210'], spring: ['#ffb1d2', '#e0609a', '#6d1a44'] }[plank.kind];
        if (plank.kind === 'spring') stroke(p, curve([-10, 0], [10, -4], [-10, -8], [10, -12]), '#5a6272', 3);
        fill(p, box(-42, 0, 84, 15, 7.5), vertical(0, 15, light, dark), ink, 2.2);
        if (plank.kind === 'weak') stroke(p, curve([-6, 1], [2, 7], [-3, 14]), ink, 1.8);
        if (plank.prize) coin(p, 0, -26, 11);
      });
      hero.x = x; hero.draw(p, y, g.t, g.look);
    },
  };
}

// 2. Catch the food, dodge the plungers.
function rain(g) {
  const H = g.H, hero = g.hero, ground = H - 60; hero.scale = .95;
  let things = [], wait = .6, lives = 3, x = W / 2, goal = x, eaten = 0;
  const kinds = Object.keys(FOOD_ART);
  return {
    down: (a) => { goal = a; }, move: (a) => { goal = a; },
    keys: (keys, dt) => { goal = clamp(goal + ((keys.right ? 1 : 0) - (keys.left ? 1 : 0)) * 520 * dt, 40, W - 40); },
    tick(dt) {
      x += clamp(goal - x, -620 * dt, 620 * dt);
      if (abs(goal - x) > 6) { hero.facing = goal > x ? 1 : -1; if (hero.state === 'IDLE') hero.act('RUNNING', .2, g.t); }
      if ((wait -= dt) < 0) { wait = max(.34, .95 - g.t * .008); things.push({ x: uniform(34, W - 34), y: -30, v: uniform(170, 240) + g.t * 3.4, spin: uniform(-90, 90), kind: random() < min(.34, .16 + g.t * .003) ? 'plunger' : pick(kinds) }); }
      for (const thing of things) {
        thing.y += thing.v * dt;
        if (abs(thing.x - x) < 44 && thing.y > ground - 100 && thing.y < ground - 20) {
          thing.y = 9999;
          if (thing.kind === 'plunger') { lives--; hero.act('CRYING', .8, g.t); play('splat'); } else { g.score++; eaten++; hero.act('EATING', .4, g.t); play('pop'); }
        } else if (thing.y > ground && thing.y < 9000) { thing.y = 9999; if (thing.kind !== 'plunger') { lives--; play('no'); } }
      }
      things = things.filter((thing) => thing.y < 9000);
      if (lives <= 0) g.over();
    },
    draw(p) {
      p.fillRect(0, 0, W, H, vertical(0, H, '#ffd6a5', '#ffeccf')); clouds(p, g.t, H);
      p.fillRect(0, ground - 4, W, 80, '#e2a868'); p.fillRect(0, ground - 4, W, 4, '#7a4a24');
      for (const thing of things) at(p, thing.x, thing.y, 1.05, () => thing.kind === 'plunger' ? sucker(p) : FOOD_ART[thing.kind](p, g.t), thing.kind === 'plunger' ? 180 : 0);
      hero.x = x; hero.draw(p, ground + 6, g.t, g.look);
      for (let i = 0; i < 3; i++) fill(p, heart(36 + i * 30, 104, 1.3), i < lives ? '#ff5d73' : '#50ffffff', '#7d1220', 2);
    },
  };
}
const sucker = (p) => { stroke(p, curve([0, -8], [0, -44]), '#5f3a14', 8); stroke(p, curve([0, -8], [0, -44]), '#d99a52', 5); fill(p, closed([-22, 14], [-20, -10, 0, -11], [20, -10, 22, 14], [0, 20, -22, 14]), vertical(-11, 14, '#f4695c', '#b62a28'), '#5a0f10', 2); };

// 3. Drive over the hills.
function hills(g) {
  const H = g.H, hero = g.hero; hero.scale = .42;
  const height = (x) => H * .62 + (min(1, x / 900)) * (58 * sin(x / 170) + 34 * sin(x / 71 + 1) + min(40, x / 260) * sin(x / 41));
  const slope = (x) => Math.atan2(height(x + 8) - height(x - 8), 16);
  let x = 120, y = height(120), vx = 0, vy = 0, angle = 0, spin = 0, air = false, gas = 0, fuel = 1, items = [], last = 300;
  const press = (a, on) => { gas = on ? (a > W / 2 ? 1 : -1) : 0; };
  return {
    down: (a) => press(a, true), move: (a) => { if (gas) press(a, true); }, up: () => press(0, false),
    keys: (keys) => { if (keys.right || keys.left) gas = keys.right ? 1 : -1; else if (keys.released) gas = 0; },
    tick(dt) {
      while (last < x + 900) { last += uniform(130, 230); items.push({ x: last, fuel: floor(last / 760) > floor((last - 200) / 760) }); }
      fuel -= dt * (.022 + (gas > 0 ? .022 : 0));
      if (air) {
        vy += 900 * dt; y += vy * dt; x += vx * dt; spin -= gas * 3.4 * dt; spin *= exp(-.6 * dt); angle += spin * dt;
        if (y >= height(x)) {
          const a = slope(x), off = Math.atan2(sin(angle - a), Math.cos(angle - a));
          if (abs(off) > 1.25) { play('splat'); hero.act('FAINTED', 2, g.t); g.over(); return; }
          vx = max(-140, vx * Math.cos(a) + vy * sin(a) * .5); air = false; y = height(x); angle = a; spin = 0; if (vy > 260) play('bounce');
        }
      } else {
        const a = slope(x);
        vx += (gas * (fuel > 0 ? 430 : 0) + 520 * sin(a) - vx * .62) * dt; vx = clamp(vx, -160, 620);
        x = max(60, x + vx * Math.cos(a) * dt);
        const ground = height(x), climb = Math.tan(slope(x)) * vx;
        angle = slope(x);
        if (climb > vy + 26 && vx > 210) { air = true; vy = min(0, vy) * .9; y = ground - 1; spin = 0; } else { vy = climb; y = ground; }
      }
      for (const item of items) if (!item.got && abs(item.x - x) < 34 && abs(height(item.x) - 26 - y + 18) < 60) { item.got = true; if (item.fuel) { fuel = 1; play('drink'); } else { g.bonus(1); play('coin'); } }
      items = items.filter((item) => item.x > x - 300);
      g.score = max(g.score, floor((x - 120) / 12));
      if (fuel <= 0 && abs(vx) < 14 && !air) g.over();
    },
    draw(p) {
      p.fillRect(0, 0, W, H, vertical(0, H, '#8fd3f7', '#fff2d6')); clouds(p, g.t, H * .6);
      const camera = x - 120, land = [[-10, H + 10], [-10, height(camera - 10)]];
      for (let i = 0; i <= W + 10; i += 6) land.push([i, height(camera + i)]);
      land.push([W + 10, H + 10]);
      fill(p, closed(...land), vertical(H * .5, H, '#86cc6c', '#4f9a48')); stroke(p, curve(...land.slice(1, -1)), '#1d5424', 5);
      for (const item of items) if (!item.got) at(p, item.x - camera, height(item.x) - 28 + 3 * sin(g.t * 4 + item.x), 1, () => { if (item.fuel) { fill(p, box(-12, -14, 24, 28, 4), '#ff5d53', '#6d1a1a', 2.2); fill(p, box(2, -20, 9, 8, 2), '#ffd23f', '#6d1a1a', 1.8); write(p, 0, 6, '⛽︎', { size: 14, color: '#ffffff' }); } else coin(p, 0, 0, 11); });
      p.save(); p.translate(120, (air ? y : height(x)) - 13); p.rotate(angle * 180 / pi);
      hero.x = -2; hero.draw(p, -11, g.t, g.look);
      fill(p, closed([-36, -14], [-30, -20], [-14, -16], [22, -16], [30, -10, 38, -8], [38, 4], [-36, 4]), vertical(-20, 4, '#ff7d6e', '#d63a3f'), '#5c0a18', 2.4);
      ellipse(p, '#ffe9a0', 34, -5, 7, 7);
      for (const wheel of [-22, 24]) { fill(p, oval(wheel, 5, 10), '#2a2f3a', '#0f1218', 2.4); at(p, wheel, 5, 1, () => { ellipse(p, '#d3dbe6', 0, 0, 9, 9); stroke(p, curve([-4, 0], [4, 0]), '#5a6272', 1.8); }, x * 5); }
      p.restore();
      fill(p, box(30, 84, 150, 14, 7), '#60ffffff', '#3f1d10', 2); fill(p, box(32, 86, max(1, 146 * max(0, fuel)), 10, 5), fuel < .25 ? '#ff5d73' : '#ffb84d');
      for (const [px, sign] of [[62, '◀'], [W - 62, '▶']]) { p.setOpacity((gas > 0) === (px > 200) && gas ? 1 : .7); fill(p, oval(px, H - 70, 36), '#fff6ea', '#3f1d10', 3); write(p, px, H - 60, sign, { size: 28 }); p.setOpacity(1); }
    },
  };
}

// 4. Find the pairs before the time runs out.
function memory(g) {
  const H = g.H, top = max(120, H / 2 - 210); let cards, open = [], lock = 0, left = 60;
  const deal = () => { cards = shuffle(shuffle(Object.keys(FOOD_ART)).slice(0, 8).flatMap((key) => [key, key])).map((key) => ({ key, turn: 0, up: false, done: false })); };
  deal();
  return {
    down(x, y) {
      const column = floor((x - 23) / 88), row = floor((y - top) / 104), card = cards[row * 4 + column];
      if (column < 0 || column > 3 || row < 0 || row > 3 || !card || card.up || lock > 0) return;
      card.up = true; open.push(card); play('tap');
      if (open.length < 2) return;
      if (open[0].key === open[1].key) { for (const each of open) each.done = true; open = []; g.score++; left = min(60, left + 2); play('happy'); if (cards.every((each) => each.done)) { g.bonus(5); lock = .8; } } else lock = .75;
    },
    tick(dt) {
      left -= dt; if (left <= 0) { g.over(); return; }
      if (lock > 0 && (lock -= dt) <= 0) { if (cards.every((card) => card.done)) deal(); else { for (const card of open) card.up = false; open = []; } }
      for (const card of cards) card.turn += ((card.up ? 1 : 0) - card.turn) * (1 - exp(-14 * dt));
    },
    draw(p) {
      p.fillRect(0, 0, W, H, vertical(0, H, '#5fb0a4', '#2f6f78')); clock(p, left, 60);
      cards.forEach((card, i) => at(p, 23 + (i % 4) * 88 + 40, top + floor(i / 4) * 104 + 48, 1, () => {
        const face = card.turn > .5; p.scale(max(.04, abs(card.turn * 2 - 1)), 1); p.setOpacity(card.done ? .55 : 1);
        fill(p, box(-38, -46, 76, 92, 10), face ? '#fffaf0' : vertical(-46, 46, '#ffb84d', '#f08a3a'), '#3f1d10', 2.6);
        if (face) at(p, 0, 0, 1.15, () => FOOD_ART[card.key](p, g.t)); else fill(p, closed([-15, 14], [-19, 4, -10, 2], [-13, -6, -5, -8], [-3, -15, 2, -20], [4, -14, 7, -8], [13, -6, 10, 2], [19, 4, 15, 14]), '#c96a24');
        p.setOpacity(1);
      }));
    },
  };
}

// 5. Pop groups of the same color.
function pop(g) {
  const H = g.H, size = 48, columns = 7, rows = min(11, floor((H - 210) / size)), left = (W - columns * size) / 2, top = H - 70 - rows * size, colors = [['#ff8a7a', '#d6283c'], ['#ffe07a', '#eaa21a'], ['#9fe08a', '#3f9a44'], ['#8fd0ff', '#2f7fd0'], ['#d6b0ff', '#8248d0']];
  let grid = Array.from({ length: columns }, () => Array.from({ length: rows }, () => ({ c: floor(random() * 5), y: -60 * random() }))), time = 60;
  const group = (x, y) => { const seen = new Set(), stack = [[x, y]], color = grid[x][y].c; while (stack.length) { const [a, b] = stack.pop(), key = a * 100 + b; if (grid[a]?.[b]?.c !== color || seen.has(key)) continue; seen.add(key); stack.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); } return seen; };
  return {
    down(x, y) {
      const a = floor((x - left) / size), b = floor((y - top) / size);
      if (!grid[a]?.[b]) return;
      const found = group(a, b);
      if (found.size < 3) { play('no'); return; }
      g.score += found.size * (found.size - 1); time = min(60, time + found.size * .25); play('pop'); if (found.size > 5) { play('coin'); g.bonus(1); }
      for (let column = 0; column < columns; column++) {
        const kept = grid[column].filter((_, row) => !found.has(column * 100 + row)), gone = rows - kept.length;
        kept.forEach((cell, i) => { const old = grid[column].indexOf(cell); cell.y = (old - (i + gone)) * size + cell.y; });
        grid[column] = [...Array.from({ length: gone }, (_, i) => ({ c: floor(random() * 5), y: -gone * size - i * 6 })), ...kept];
      }
      if (!grid.some((column, i) => column.some((_, row) => group(i, row).size >= 3))) grid.forEach((column) => column.forEach((cell) => { cell.c = floor(random() * 5); }));
    },
    tick(dt) { time -= dt; for (const column of grid) for (const cell of column) cell.y *= exp(-13 * dt); if (time <= 0) g.over(); },
    draw(p) {
      p.fillRect(0, 0, W, H, vertical(0, H, '#6a5bd0', '#36307f')); clock(p, time, 60);
      fill(p, box(left - 8, top - 8, columns * size + 16, rows * size + 16, 16), '#40000000', '#1d1750', 3);
      p.save(); p.setClipPath(box(left - 8, top - 8, columns * size + 16, rows * size + 16, 16));
      grid.forEach((column, a) => column.forEach((cell, b) => at(p, left + a * size + size / 2, top + b * size + size / 2 + cell.y, 1, () => {
        fill(p, oval(0, 0, 21), vertical(-21, 21, ...colors[cell.c]), '#1d1750', 2); ellipse(p, '#90ffffff', -7, -10, 12, 7);
        for (const side of [-1, 1]) ellipse(p, '#1d1750', side * 6, 0, 4, 6); stroke(p, curve([-4, 7], [0, 11, 4, 7]), '#1d1750', 1.8);
      })));
      p.restore();
    },
  };
}

// 6. Tap the color of the ink, not the word.
function ink(g) {
  const H = g.H, colors = [[['KIRMIZI', 'RED'], '#e23a4b'], [['MAVİ', 'BLUE'], '#2f7fd0'], [['YEŞİL', 'GREEN'], '#3f9a44'], [['SARI', 'YELLOW'], '#f0b41a'], [['MOR', 'PURPLE'], '#8248d0'], [['PEMBE', 'PINK'], '#f070b0']];
  let word, tint, options, left = 30, shake = 0;
  const ask = () => { tint = floor(random() * 6); word = random() < .25 ? tint : floor(random() * 6); options = shuffle([tint, ...shuffle([0, 1, 2, 3, 4, 5].filter((i) => i !== tint)).slice(0, 3)]); };
  ask();
  return {
    down(x, y) {
      const index = [0, 1, 2, 3].find((i) => abs(x - (110 + (i % 2) * 170)) < 78 && abs(y - (H - 260 + floor(i / 2) * 110)) < 48);
      if (index === undefined) return;
      if (options[index] === tint) { g.score++; left = min(30, left + 1); play('pop'); g.hero.act('HAPPY', .5, g.t); } else { left -= 4; shake = .4; play('no'); g.hero.act('CRYING', .7, g.t); }
      ask();
    },
    tick(dt) { left -= dt * (1 + g.score * .012); shake = max(0, shake - dt); if (left <= 0) g.over(); },
    draw(p) {
      p.fillRect(0, 0, W, H, vertical(0, H, '#fff2d6', '#ffd9b0')); clock(p, left, 30);
      g.hero.x = W / 2; g.hero.scale = .9; g.hero.draw(p, H * .33 + 60, g.t, g.look);
      const y = H * .33 + 90; fill(p, box(40 + 8 * sin(g.t * 60) * shake * 2, y, 310, 84, 18), '#ffffff', '#3f1d10', 3);
      write(p, W / 2, y + 58, T(colors[word][0]), { size: 44, color: colors[tint][1], weight: 900 });
      write(p, W / 2, y + 112, T('Yazının rengine dokun', 'Tap the color of the letters'), { size: 16, weight: 600 });
      options.forEach((color, i) => { const x = 110 + (i % 2) * 170, cy = H - 260 + floor(i / 2) * 110; fill(p, box(x - 76, cy - 40, 152, 88, 20), '#3f1d10'); fill(p, box(x - 76, cy - 46, 152, 88, 20), colors[color][1], '#3f1d10', 3); ellipse(p, '#60ffffff', x - 46, cy - 30, 30, 9); });
    },
  };
}

// 7. Follow the bucket that hides Siko.
function cups(g) {
  const H = g.H, spots = [75, 195, 315], y = H * .62; let order = [0, 1, 2], hidden = 1, phase = 'show', timer = 1.3, swaps = 0, move = null, choice = -1, lift = 1;
  const next = () => { phase = 'show'; timer = 1; hidden = floor(random() * 3); choice = -1; order = [0, 1, 2]; };
  const place = (cup) => { const x = spots[order.indexOf(cup)]; if (!move || !move.pair.includes(cup)) return [x, 0]; const [a, b] = move.pair.map((c) => spots[order.indexOf(c)]), first = cup === move.pair[0], u = move.u * move.u * (3 - 2 * move.u); return [first ? a + (b - a) * u : b + (a - b) * u, (first ? 34 : -34) * sin(pi * u)]; };
  return {
    down(x, py) {
      if (phase !== 'pick' || abs(py - y) > 110) return;
      choice = [0, 1, 2].find((cup) => abs(spots[order.indexOf(cup)] - x) < 56) ?? -1;
      if (choice < 0) return;
      phase = 'reveal'; timer = 1.2;
      if (choice === hidden) { g.score++; play('happy'); g.hero.act('HAPPY', 2, g.t); } else { play('bad'); g.hero.act('LAUGHING', 2, g.t); }
    },
    tick(dt) {
      lift += ((phase === 'show' || phase === 'reveal' ? 1 : 0) - lift) * (1 - exp(-12 * dt));
      if (phase === 'show' && (timer -= dt) < 0) { phase = 'mix'; swaps = 4 + min(9, g.score); timer = .4; }
      else if (phase === 'mix') {
        if (timer > 0) timer -= dt;
        else if (!move) { if (!swaps--) phase = 'pick'; else { move = { pair: shuffle([0, 1, 2]).slice(0, 2), u: 0 }; play('tap'); } }
        else if ((move.u += dt * min(6.4, 2.1 + g.score * .32)) >= 1) { const [a, b] = move.pair.map((cup) => order.indexOf(cup)); [order[a], order[b]] = [order[b], order[a]]; move = null; }
      } else if (phase === 'reveal' && (timer -= dt) < 0) choice === hidden ? next() : g.over();
    },
    draw(p) {
      p.fillRect(0, 0, W, H, vertical(0, H, '#ffb1c8', '#ffe0d0')); p.fillRect(0, y + 40, W, H, '#c98a5a'); p.fillRect(0, y + 40, W, 5, '#6b3a1c');
      write(p, W / 2, H * .24, phase === 'pick' ? T('Siko hangisinde?', 'Where is Siko?') : phase === 'reveal' && choice !== hidden ? T('Orada değilmiş!', 'Not in there!') : T('Gözünü ayırma!', 'Keep your eyes open!'), { size: 26, halo: '#ffffff', width: 6 });
      for (const cup of [0, 1, 2].sort((a, b) => place(a)[1] - place(b)[1])) {
        const [x, depth] = place(cup), up = lift * (cup === hidden || cup === choice ? 1 : 0) * 96;
        if (cup === hidden && lift > .03) { g.hero.x = x; g.hero.scale = .56; g.hero.draw(p, y + 58 + depth, g.t, g.look); }
        at(p, x, y + 60 + depth - up, 1, () => { fill(p, closed([-38, -92], [38, -92], [52, 0], [-52, 0]), vertical(-92, 0, '#7cc0ff', '#2f6fc0'), '#143a70', 3); fill(p, box(-56, -10, 112, 14, 7), '#ffd23f', '#143a70', 2.6); fill(p, oval(0, -92, 38, 9), '#a9d6ff', '#143a70', 2.6); star(p, 0, -48, 20, '#ffe89a', '#143a70'); });
      }
    },
  };
}

// 8. Run and jump, twice in the air.
function run(g) {
  const H = g.H, hero = g.hero, ground = H * .72; hero.scale = .7;
  let y = 0, vy = 0, jumps = 0, things = [], gap = 520, far = 0, counted = 0, speed = 250;
  const jump = () => { if (jumps > 1) return; vy = jumps ? 560 : 680; jumps++; hero.act(jumps > 1 ? 'FLIPPING' : 'PLAYING', .8, g.t); play('jump'); };
  return {
    down: jump, keys: (keys) => { if (keys.pressed) jump(); },
    tick(dt) {
      speed = min(560, 250 + far * .025); far += speed * dt; vy -= 1750 * dt; y += vy * dt;
      if (y <= 0) { y = 0; vy = 0; jumps = 0; if (hero.state !== 'RUNNING') hero.act('RUNNING', 99, g.t); }
      if ((gap -= speed * dt) < 0) { gap = uniform(300, 520) + speed * .3; things.push({ x: W + 40, kind: 'plunger', tall: random() < .3 }); for (let i = 0; i < 3; i++) if (random() < .7) things.push({ x: W + 40 + (i - 1) * 46, kind: 'roll', y: 96 + (i === 1 ? 26 : 0) }); }
      for (const thing of things) {
        thing.x -= speed * dt;
        if (thing.kind === 'roll' && abs(thing.x - 92) < 34 && abs(thing.y - y - 34) < 42) { thing.x = -99; g.score += 5; g.bonus(.34); play('pop'); }
        if (thing.kind === 'plunger' && abs(thing.x - 92) < (thing.tall ? 32 : 28) && y < (thing.tall ? 72 : 48)) { play('splat'); hero.act('FAINTED', 2, g.t); g.over(); return; }
      }
      things = things.filter((thing) => thing.x > -60);
      const meters = floor(far / 40);
      g.score += meters - counted; counted = meters;
    },
    draw(p) {
      p.fillRect(0, 0, W, H, vertical(0, H, '#ffc4a0', '#fff0d8'));
      for (let i = 0; i < 9; i++) { const x = ((i * 90 - far * .25) % 810 + 810) % 810 - 100, tall = 90 + (i * 47) % 110; fill(p, box(x, ground - tall, 70, tall + 4, 4), '#f09a7a'); for (let j = 0; j < 6; j++) p.fillRect(x + 12 + (j % 2) * 28, ground - tall + 16 + floor(j / 2) * 28, 16, 16, '#ffd9b0'); }
      p.fillRect(0, ground, W, H, '#a86a4a'); p.fillRect(0, ground, W, 6, '#5c2f1a');
      for (let i = 0; i < 8; i++) p.fillRect(((i * 70 - far) % 560 + 560) % 560 - 60, ground + 34, 36, 6, '#c98a66');
      for (const thing of things) thing.kind === 'roll' ? at(p, thing.x, ground - thing.y, .72, () => roll(p), g.t * 120) : at(p, thing.x, ground - 14, thing.tall ? 1.4 : 1.05, () => sucker(p));
      hero.x = 92; hero.draw(p, ground - y + 4, g.t, g.look);
    },
  };
}

// 9. Score past Piko.
function kick(g) {
  const H = g.H, goal = { x: 55, y: H * .24, w: 280, h: 150 }, spot = [W / 2, H - 130]; let ball, path = [], misses = 0, note2 = '', wait = 0, keeper = W / 2, state = 'IDLE';
  const reset = () => { ball = { x: spot[0], y: spot[1], z: 0, fly: null, spin: 0 }; state = 'IDLE'; }; reset();
  return {
    down: (x, y) => { path = [[x, y, g.t]]; }, move: (x, y) => { if (path.length) path.push([x, y, g.t]); },
    up() {
      if (ball.fly || path.length < 2) return;
      const [a, b] = [path[0], path[path.length - 1]], dx = b[0] - a[0], dy = b[1] - a[1], middle = path[floor(path.length / 2)], time = max(.06, b[2] - a[2]);
      path = [];
      if (dy > -40) return;
      const power = clamp(hypot(dx, dy) / time / 900, .55, 1.5), bend = clamp((middle[0] - (a[0] + b[0]) / 2) * 3, -130, 130), reach = clamp(-dy / 190, .55, 1.5);
      ball.fly = { u: 0, x: clamp(spot[0] + dx * (spot[1] - goal.y - 60) / -dy, -60, W + 60), y: goal.y + goal.h - 18 - (reach * power - .5) * 128, bend, speed: 1.15 + power * .6 }; play('bounce');
    },
    tick(dt) {
      const swing = 60 + min(60, g.score * 5);
      if (!ball.fly) keeper = W / 2 + swing * sin(g.t * (1.3 + g.score * .07));
      else if (wait <= 0) {
        const f = ball.fly; f.u += dt * f.speed; const u = min(1, f.u); keeper += clamp(clamp(f.x, 90, 300) - keeper, -1, 1) * (62 + g.score * 7) * dt;
        ball.x = spot[0] + (f.x - spot[0]) * u + f.bend * 4 * u * (1 - u) * .5; ball.y = spot[1] + (f.y - spot[1]) * u - 70 * sin(pi * u); ball.z = u; ball.spin += dt * 700;
        if (u === 1) {
          const inside = ball.x > goal.x + 12 && ball.x < goal.x + goal.w - 12 && ball.y > goal.y + 8, saved = abs(ball.x - keeper) < 44 && ball.y > goal.y + goal.h - 118; wait = 1.1;
          if (inside && !saved) { g.score++; note2 = T('GOOOL!', 'GOAL!'); play('level'); state = 'CRYING'; } else { misses++; note2 = saved && inside ? T('Piko kurtardı!', 'Piko saves!') : T('Dışarı!', 'Out!'); play('no'); state = 'HAPPY'; }
        }
      }
      if (wait > 0 && (wait -= dt) <= 0) { note2 = ''; if (misses >= 3) g.over(); else reset(); }
    },
    draw(p) {
      p.fillRect(0, 0, W, H, vertical(0, H, '#8fd3f7', '#dff4fd')); clouds(p, g.t, H * .3);
      for (let i = 0; i < 8; i++) p.fillRect(0, goal.y + goal.h - 6 + i * 70, W, 70, i % 2 ? '#6cbc5a' : '#7bcb68');
      p.save(); p.setOpacity(.8); for (let i = 0; i <= 14; i++) stroke(p, curve([goal.x + i * 20, goal.y], [goal.x + i * 20, goal.y + goal.h]), '#ffffff', 1); for (let i = 0; i <= 7; i++) stroke(p, curve([goal.x, goal.y + i * 21], [goal.x + goal.w, goal.y + i * 21]), '#ffffff', 1); p.restore();
      const frame = curve([goal.x, goal.y + goal.h], [goal.x, goal.y], [goal.x + goal.w, goal.y], [goal.x + goal.w, goal.y + goal.h]); stroke(p, frame, '#3f1d10', 11); stroke(p, frame, '#ffffff', 7);
      g.guest.x = keeper; g.guest.scale = .86; if (g.guest.state !== state) g.guest.act(state, 99, g.t); g.guest.draw(p, goal.y + goal.h + 8, g.t, {});
      g.hero.x = 70; g.hero.scale = .85; g.hero.draw(p, H - 90, g.t, g.look);
      at(p, ball.x, ball.y, 1.35 - .75 * ball.z, () => { ellipse(p, '#303a2013', 0, 22, 36, 8); p.rotate(ball.spin); BALL_ART.soccer(p); });
      if (note2) write(p, W / 2, H * .55, note2, { size: 46, color: '#ffe27a', halo: '#3f1d10', width: 9, weight: 900 });
      for (let i = 0; i < 3; i++) at(p, 40 + i * 28, 100, .5, () => { p.setOpacity(i < 3 - misses ? 1 : .25); BALL_ART.soccer(p); });
    },
  };
}

// 10. Hold to fly, let go to sink.
function jet(g) {
  const H = g.H, hero = g.hero, low = H - 40; hero.scale = .6; let y = H * .45, vy = 0, on = false, walls = [], gap = 260, passed = 0, started = false;
  return {
    down() { on = started = true; }, up() { on = false; }, keys: (keys) => { if (keys.jump) on = started = true; else if (keys.released) on = false; },
    tick(dt) {
      if (!started) { y = H * .45 + 12 * sin(g.t * 3); return; }
      const speed = min(300, 165 + passed * 4);
      vy = clamp(vy + (on ? -1300 : 1000) * dt, -380, 460); y += vy * dt; if (on && random() < .3) play('foam');
      if (hero.state !== 'FLOATING') hero.act('SKATING', 99, g.t);
      if ((gap -= speed * dt) < 0) { gap = max(190, 270 - passed * 2); const room = max(150, 230 - passed * 3); walls.push({ x: W + 50, top: uniform(130, H - 180 - room), room, prize: random() < .6 }); }
      for (const wall of walls) {
        wall.x -= speed * dt;
        if (!wall.passed && wall.x < 60) { wall.passed = true; passed++; g.score++; play('tap'); }
        if (abs(wall.x - 100) < 58 && (y - 62 < wall.top || y > wall.top + wall.room)) { end(); return; }
        if (wall.prize && abs(wall.x - 100) < 32 && abs(wall.top + wall.room / 2 - y + 30) < 44) { wall.prize = false; g.bonus(1); play('coin'); }
      }
      walls = walls.filter((wall) => wall.x > -60); if (y > low || y < 40) end();
      function end() { play('splat'); hero.act('FAINTED', 2, g.t); g.over(); }
    },
    draw(p) {
      p.fillRect(0, 0, W, H, vertical(0, H, '#8f7fe0', '#ffc9d8')); clouds(p, g.t, H, '#70ffffff');
      for (const wall of walls) for (const [from, to] of [[-20, wall.top], [wall.top + wall.room, H + 20]]) {
        fill(p, box(wall.x - 30, from, 60, to - from, 4), stops(linear(wall.x - 30, 0, wall.x + 30, 0), [[0, '#ffffff'], [.6, '#eef1f8'], [1, '#c3cbdc']]), '#4a5470', 2.6);
        const end = from < 0 ? to : from; fill(p, oval(wall.x, end, 36, 11), '#ffffff', '#4a5470', 2.6); ellipse(p, '#b48a63', wall.x, end, 26, 8);
        for (let y2 = from + 40; y2 < to - 20; y2 += 44) stroke(p, curve([wall.x - 28, y2], [wall.x, y2 + 7, wall.x + 28, y2]), '#c3cbdc', 1.8);
      }
      for (const wall of walls) if (wall.prize) coin(p, wall.x, wall.top + wall.room / 2, 13);
      if (on) for (let i = 0; i < 4; i++) ellipse(p, ['#ffd23f', '#ff8a2a', '#ff5d53'][i % 3], 58 - i * 9 + uniform(-4, 4), y - 12 + uniform(-5, 5), 20 - i * 3, 15 - i * 2);
      fill(p, box(60, y - 46, 22, 40, 9), vertical(y - 46, y - 6, '#dfe6f2', '#8a97ae'), '#2a2f3a', 2.4); hero.x = 100; hero.facing = 1;
      p.save(); p.setClipPath(box(-10, -10, W + 20, H + 20)); hero.draw(p, y + 12, g.t, g.look); p.restore();
      if (!started) write(p, W / 2, H * .66, T('Uçmak için basılı tut', 'Hold to fly'), { size: 24, color: '#ffffff', halo: '#3f1d10', width: 6 });
    },
  };
}

// 11. Repeat the melody.
function melody(g) {
  const H = g.H, pads = [['#ff8a7a', '#d6283c', 329.6], ['#8fd0ff', '#2f7fd0', 440], ['#ffe07a', '#eaa21a', 554.4], ['#9fe08a', '#3f9a44', 659.3]], cy = H * .6;
  let tune = [], index = 0, mode = 'show', timer = 1, lit = -1, glow = 0;
  const hit = (i) => { lit = i; glow = .32; note(pads[i][2]); g.hero.act('DANCING', .5, g.t); }, more = () => { tune.push(floor(random() * 4)); index = 0; mode = 'show'; timer = .8; }; more();
  return {
    down(x, y) {
      if (mode !== 'play') return;
      const i = (x > W / 2 ? 1 : 0) + (y > cy ? 2 : 0); if (abs(x - W / 2) > 160 || abs(y - cy) > 160) return;
      if (tune[index] !== i) { play('bad'); g.hero.act('CRYING', 2, g.t); g.over(); return; }
      hit(i); if (++index === tune.length) { g.score++; more(); }
    },
    tick(dt) { glow -= dt; if (glow <= 0) lit = -1; if (mode === 'show' && (timer -= dt) < 0) { if (index === tune.length) { mode = 'play'; index = 0; } else { hit(tune[index++]); timer = max(.3, .62 - tune.length * .02); } } },
    draw(p) {
      p.fillRect(0, 0, W, H, vertical(0, H, '#3d3479', '#211b4d'));
      pads.forEach(([light, dark], i) => { const on = lit === i, x = W / 2 + (i % 2 ? 6 : -154), y = cy + (i > 1 ? 6 : -154); fill(p, box(x, y + 7, 148, 148, 30), '#120e30'); fill(p, box(x, y + (on ? 5 : 0), 148, 148, 30), on ? '#ffffff' : vertical(y, y + 148, light, dark), '#120e30', 3); if (on) fill(p, box(x + 8, y + 13, 132, 132, 24), light); });
      fill(p, oval(W / 2, cy, 58), '#211b4d', '#120e30', 3); g.hero.x = W / 2; g.hero.scale = .62; g.hero.draw(p, cy + 36, g.t, g.look);
      write(p, W / 2, cy - 184, mode === 'show' ? T('Dinle...', 'Listen...') : T('Sıra sende!', 'Your turn!'), { size: 26, color: '#ffffff' });
    },
  };
}

// 12. Noughts and crosses against Piko.
function xox(g) {
  const H = g.H, cell = 104, left = (W - 3 * cell) / 2, top = H * .4; let board, turn, wait, line, message, round2 = 0;
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], won = (who) => LINES.find((l) => l.every((i) => board[i] === who));
  const start = () => { board = Array(9).fill(''); line = null; message = ''; turn = round2++ % 2 ? 'o' : 'x'; wait = .8; }; start();
  const finish = (who) => { wait = 1.5; turn = ''; if (who === 'x') { g.score++; message = T('Kazandın!', 'You win!'); play('level'); g.hero.act('DANCING', 1.5, g.t); g.guest.act('CRYING', 1.5, g.t); } else if (who === 'o') { message = T('Piko kazandı!', 'Piko wins!'); play('cry'); g.hero.act('CRYING', 3, g.t); g.guest.act('DANCING', 3, g.t); } else message = T('Berabere!', 'A draw!'); };
  const put = (i, who) => { board[i] = who; play(who === 'x' ? 'pop' : 'tap'); line = won(who); if (line) finish(who); else if (board.every(Boolean)) finish(''); else { turn = who === 'x' ? 'o' : 'x'; wait = .7; } };
  const think = () => {
    const free = board.flatMap((mark, i) => mark ? [] : [i]), finds = (who) => free.find((i) => { board[i] = who; const hit = won(who); board[i] = ''; return hit; });
    const careful = random() < min(.97, .6 + g.score * .07), best = careful ? finds('o') ?? finds('x') : undefined;
    return best ?? (free.includes(4) && random() < .7 ? 4 : pick(free));
  };
  return {
    down(x, y) { const a = floor((x - left) / cell), b = floor((y - top) / cell); if (turn === 'x' && a >= 0 && a < 3 && b >= 0 && b < 3 && !board[b * 3 + a]) put(b * 3 + a, 'x'); },
    tick(dt) { if ((turn === 'o' || !turn) && (wait -= dt) < 0) { if (turn === 'o') put(think(), 'o'); else if (line && board[line[0]] === 'o') g.over(); else start(); } },
    draw(p) {
      p.fillRect(0, 0, W, H, vertical(0, H, '#bfe6c4', '#7fc49a')); g.hero.x = 96; g.hero.scale = .82; g.hero.facing = 1; g.hero.draw(p, H * .36, g.t, g.look); g.guest.x = 294; g.guest.scale = .82; g.guest.draw(p, H * .36, g.t, {});
      write(p, W / 2, H * .3, 'VS', { size: 24, weight: 900 }); fill(p, box(left - 10, top - 10, 3 * cell + 20, 3 * cell + 20, 20), '#fff6ea', '#3f1d10', 3);
      for (const i of [1, 2]) { stroke(p, curve([left + i * cell, top + 6], [left + i * cell, top + 3 * cell - 6]), '#d9b48a', 5); stroke(p, curve([left + 6, top + i * cell], [left + 3 * cell - 6, top + i * cell]), '#d9b48a', 5); }
      board.forEach((mark, i) => { if (!mark) return; const x = left + (i % 3 + .5) * cell, y = top + (floor(i / 3) + .5) * cell; if (line?.includes(i)) fill(p, box(x - 46, y - 46, 92, 92, 14), '#ffe89a'); if (mark === 'x') for (const s of [-1, 1]) { stroke(p, curve([x - 25, y - 25 * s], [x + 25, y + 25 * s]), '#3f1d10', 17); stroke(p, curve([x - 25, y - 25 * s], [x + 25, y + 25 * s]), '#b06f42', 11); } else { stroke(p, oval(x, y, 27), '#642811', 17); stroke(p, oval(x, y, 27), '#ffdb69', 11); } });
      write(p, W / 2, top + 3 * cell + 52, message || (turn === 'x' ? T('Sıra sende', 'Your turn') : T('Piko düşünüyor...', 'Piko is thinking...')), { size: 24 });
    },
  };
}

const entry = (make, level, rate, colors, tr, en, help, helpEn, art) => ({ make, level, rate, colors, name: [tr, en], help: [help, helpEn], art });
/** `rate` is the number of coins per point. */
export const GAMES = {
  sky: entry(sky, 1, .1, ['#8fd3f7', '#4c93d9'], 'Gökyüzü Zıplayışı', 'Sky Jump', 'Parmağını sağa sola kaydır, platformlara zıpla.', 'Slide left and right to land on the platforms.', (p) => { fill(p, box(-26, 14, 52, 12, 6), '#7fd05a', '#1d5424', 2); fill(p, box(-14, -18, 40, 10, 5), '#ffb1d2', '#6d1a44', 2); stroke(p, curve([-14, 8], [-10, -8]), '#ffffff', 3); }),
  rain: entry(rain, 1, .5, ['#ffd6a5', '#f0a060'], 'Yemek Yağmuru', 'Food Rain', 'Yemekleri yakala, pompalardan kaç.', 'Catch the food and dodge the plungers.', (p) => at(p, 0, 0, 1.1, () => FOOD_ART.donut(p))),
  run: entry(run, 1, .06, ['#ffc4a0', '#e8805a'], 'Siko Koşu', 'Siko Run', 'Zıplamak için dokun, havada bir kez daha zıpla.', 'Tap to jump. Tap again in the air.', (p) => at(p, 0, 0, 1.15, () => roll(p), -14)),
  memory: entry(memory, 1, 1, ['#7cc7bb', '#2f6f78'], 'Hafıza', 'Memory', 'Aynı yemekleri eşleştir.', 'Match the pairs of food.', (p) => { fill(p, box(-24, -20, 26, 38, 5), '#ffb84d', '#3f1d10', 2); fill(p, box(0, -16, 26, 38, 5), '#fffaf0', '#3f1d10', 2); at(p, 13, 3, .45, () => FOOD_ART.apple(p)); }),
  kick: entry(kick, 2, 2, ['#9fe08a', '#3f9a44'], 'Serbest Vuruş', 'Free Kick', 'Topu kaleye doğru fırlat. Kalede Piko var.', 'Flick the ball past Piko.', (p) => at(p, 0, 0, 1.2, () => BALL_ART.soccer(p))),
  pop: entry(pop, 2, .04, ['#b9a8ff', '#5a48c0'], 'Balon Patlat', 'Popper', 'Yan yana en az 3 aynı renge dokun.', 'Tap groups of at least 3 matching colors.', (p) => { for (const [x, y, c] of [[-12, 8, '#ff8a7a'], [12, 8, '#ffe07a'], [0, -13, '#8fd0ff']]) fill(p, oval(x, y, 13), c, '#1d1750', 2); }),
  xox: entry(xox, 2, 6, ['#d2f0c8', '#6cb48a'], 'Piko ile XOX', 'XOX with Piko', 'Üç tane yan yana diz. Kaybedene kadar oyna.', 'Three in a row. Play until you lose.', (p) => { for (const s of [-1, 1]) stroke(p, curve([-24, -12 * s], [-2, 10 * s]), '#8a4a26', 7); stroke(p, oval(15, 0, 11), '#f0b41a', 7); }),
  hills: entry(hills, 3, .08, ['#8fd3f7', '#5fa844'], 'Tepe Yolu', 'Hill Drive', 'Sağ gaz, sol fren. Havada dengeni koru.', 'Right is gas, left is brake. Keep your balance in the air.', (p) => { fill(p, closed([-28, 4], [-20, -12], [6, -14], [14, -4], [28, -2], [28, 8], [-28, 8]), '#ff6a5e', '#5c0a18', 2); for (const x of [-15, 16]) fill(p, oval(x, 10, 8), '#2a2f3a', '#0f1218', 2); }),
  ink: entry(ink, 3, .5, ['#fff0c0', '#f0b050'], 'Renk Tuzağı', 'Color Trap', 'Yazıya değil, yazının rengine dokun.', 'Tap the color of the ink, not the word.', (p) => ['#e23a4b', '#2f7fd0', '#3f9a44', '#f0b41a'].forEach((c, i) => fill(p, box(-23 + (i % 2) * 24, -23 + floor(i / 2) * 24, 22, 22, 6), c, '#3f1d10', 2))),
  jet: entry(jet, 4, 1, ['#c9b8ff', '#e88ab0'], 'Jet Siko', 'Jet Siko', 'Uçmak için basılı tut, rulolara çarpma.', 'Hold to fly. Do not hit the rolls.', (p) => { fill(p, box(-14, -22, 13, 32, 6), '#dfe6f2', '#2a2f3a', 2); fill(p, box(2, -22, 13, 32, 6), '#dfe6f2', '#2a2f3a', 2); for (const x of [-8, 8]) fill(p, closed([x - 6, 11], [x + 6, 11], [x, 27]), '#ff8a2a', '#a52a12', 1.6); }),
  cups: entry(cups, 5, 2, ['#ffc4d4', '#e07a9a'], 'Siko’yu Bul', 'Find Siko', 'Siko’nun saklandığı kovayı takip et.', 'Follow the bucket that hides Siko.', (p) => { fill(p, closed([-17, -20], [17, -20], [23, 20], [-23, 20]), vertical(-20, 20, '#7cc0ff', '#2f6fc0'), '#143a70', 2.4); star(p, 0, 0, 11, '#ffe89a', '#143a70'); }),
  melody: entry(melody, 6, 2, ['#8a7fd8', '#3d3479'], 'Melodi', 'Melody', 'Melodiyi dinle, aynı sırayla çal.', 'Listen, then repeat the melody.', (p) => write(p, 0, 16, '♫', { size: 48, color: '#ffe27a', halo: '#120e30', width: 7 })),
};

/** One round of a game, shared by the canvas and the score display. */
export class Round {
  constructor(key, H, look, finish) {
    this.key = key; this.H = H; this.t = 0; this.score = 0; this.extra = 0; this.done = 0; this.look = look; this.finish = finish;
    this.hero = new Actor(W / 2); this.guest = new Actor(W / 2, { draw: drawPiko }); this.guest.animator = new Animator();
    this.play = GAMES[key].make(this);
  }
  bonus(coins) { this.extra += coins; }
  over() { this.done ||= this.t + .9; }
  get coins() { return round(this.score * GAMES[this.key].rate + this.extra); }
  tick(dt, keys) {
    this.t += dt;
    if (!this.done) { this.play.keys?.(keys, dt); this.play.tick(dt); } else if (this.t > this.done && this.finish) { const finish = this.finish; this.finish = null; finish(this); }
    this.hero.tick(this.t, dt); this.guest.tick(this.t, dt);
  }
}
