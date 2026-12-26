// The house: Siko, the rooms and everything that is touched directly on the canvas.
import { abs, clamp, cos, ellipse, exp, fill, heart, hypot, max, min, oval, Painter, pi, pick, random, sin, star, uniform, write } from './paint.js';
import { Animator, Character } from './siko.js';
import { Piko } from './piko.js';
import { BALL_ART, coin, dropping, FOOD_ART, foam as bubble, potion, pot, shower, soap } from './items.js';
import { darkness, drawRoom, ROOM_KEYS } from './rooms.js';
import { FOODS, FULL_GROWN, POTIONS, SEEDS } from './data.js';
import { T } from './i18n.js';
import { play } from './sound.js';
import * as store from './state.js';

const { s } = store;
export const W = 390;
const DIRT = [[-34, -26, 9, 5], [28, -74, 7, 4], [36, -30, 8, 5], [-22, -68, 6, 4], [8, -20, 9, 4], [-4, -90, 6, 3.4], [-46, -20, 6, 4]];
const siko = new Character(), piko = new Piko();
export const drawSiko = (p, ...rest) => siko.draw(p, ...rest);
export const drawPiko = (p, ...rest) => piko.draw(p, ...rest);

/** One character with its own state and pose. */
export class Actor {
  constructor(x, art = siko) { this.x = x; this.y = 0; this.art = art; this.state = 'IDLE'; this.started = 0; this.until = Infinity; this.facing = 1; this.scale = 1; this.animator = new Animator(); this.gaze = [0, 0]; }
  act(state, seconds, now) { this.state = state; this.started = now; this.until = now + seconds; }
  tick(now, dt, rest = 'IDLE') {
    if (now > this.until || (this.until === Infinity && this.state !== rest)) { this.state = rest; this.started = now; this.until = Infinity; }
    [this.pose, this.blink] = this.animator.sample(this, now, dt, this.facing, this.gaze, { fall_pitch: 0 });
  }
  draw(p, ground, now, options) {
    p.save();
    p.translate(this.x, ground - this.y); p.scale(this.scale, this.scale);
    this.art.draw(p, this.pose, this.state, this.blink, now - this.started, { clock: now, ...options });
    p.restore();
  }
}

const say = {
  hungry: () => T(['Karnım zil çalıyor!', 'My tummy is rumbling!']),
  tired: () => T(['Gözlerim kapanıyor...', 'I can hardly keep my eyes open...']),
  bored: () => T(['Çok sıkıldım!', 'I am so bored!']),
  dirty: () => T(['Sinekler beni seviyor ama...', 'The flies love me, but...']),
  sick: () => T(['Hiç iyi değilim...', 'I do not feel well...']),
  poop: () => T(['O ben değilim, yemin ederim.', 'That is not me, I swear.']),
  chat: () => T(pick([['Bugün formumdayım!', 'I am in great shape today!'], ['Üstüme basma, olur mu?', 'Please do not step on me.'], ['Yumuşacığım, değil mi?', 'I am so soft, right?'], ['Bugün ne yapıyoruz?', 'What are we doing today?'], ['Taze taze geldim!', 'Fresh as ever!'], ['Daha kötülerini gördüm.', 'I have seen worse.']])),
  full: () => T(pick([['Doydum, patlayacağım!', 'I am stuffed!'], ['Bir lokma daha yiyemem.', 'Not one more bite.']])),
  yummy: () => T(pick([['Çok lezzetli!', 'Delicious!'], ['Ellerine sağlık!', 'Compliments to the chef!'], ['Bir tane daha!', 'One more!']])),
  tickle: () => T(['Gıdıklanıyorum!', 'That tickles!']),
  clean: () => T(['Mis gibi oldum!', 'Fresh and clean!']),
  morning: () => T(['Günaydın!', 'Good morning!']),
  asleep: () => T(['Şşşt, Siko uyuyor.', 'Shh, Siko is sleeping.']),
};

export class Home {
  constructor(ui) {
    this.ui = ui;
    this.H = 844; this.t = 0;
    this.room = 0; this.slide = 0;
    this.siko = new Actor(W / 2);
    this.bits = []; this.foam = []; this.foamed = 0; this.rubbed = 0;
    this.food = Object.keys(s.foods)[0] || null;
    this.potion = Object.keys(s.potions)[0] || null;
    this.ball = null; this.drag = null; this.pokes = [];
    this.nextIdle = 6; this.nextChat = 3; this.dark = s.asleep ? 1 : 0; this.flying = null;
    this.visit = null; this.queue = []; this.talking = '';
    if (s.asleep) this.room = ROOM_KEYS.indexOf('bedroom');
    store.setRoomSource(() => this.key);
    this.siko.scale = this.size;
  }

  get key() { return ROOM_KEYS[this.room]; }
  get horizon() { return this.H - 364; }
  get ground() { return this.H - (this.visit ? 268 : 224); }
  get tray() { return this.H - 82; }
  get size() { return this.visit ? 1.22 : 1.5 + .42 * min(1, (s.level - 1) / (FULL_GROWN - 1)); }
  get here() { return !s.asleep || this.key === 'bedroom'; }
  /** What Siko does when nothing else is going on. */
  get rest() {
    if (s.asleep) return 'SLEEPING';
    if (s.health < 20) return 'SICK';
    return min(s.food, s.fun, s.energy) < 12 ? 'SAD' : 'IDLE';
  }

  act(state, seconds) { this.siko.act(state, seconds, this.t); this.nextIdle = this.t + seconds + uniform(7, 15); }
  after(delay, run) { this.queue.push([this.t + delay, run]); }
  say(text, seconds = 2.6, who = 'siko') { this.ui.bubble(text, seconds, who); }

  // Rooms

  go(step) {
    if (this.visit) return;
    this.room = (this.room + step + ROOM_KEYS.length) % ROOM_KEYS.length;
    this.slide = step; this.drag = this.ball = this.flying = null;
    this.ui.bubble('');
    play('tap');
    this.ui.room();
  }
  open(key) { const step = ROOM_KEYS.indexOf(key) - this.room; if (step) { this.room += step; this.slide = Math.sign(step); this.ui.room(); } }
  lamp() {
    play('lamp');
    s.asleep = !s.asleep;
    if (s.asleep) { this.siko.until = 0; store.bump('slept'); this.ui.bubble(''); }
    else { this.act('YAWNING', 1.4); this.after(1.5, () => { this.act('HAPPY', 1.6); this.say(say.morning()); }); }
    this.ui.room(); store.store();
  }

  // Feeding

  get mouth() { return [this.siko.x, this.ground - 42 * this.siko.scale]; }
  shelf(kind) { return kind === 'food' ? 'foods' : 'potions'; }
  /** Step through the food or the potions on the tray. */
  turn(kind, step) {
    const keys = Object.keys(s[this.shelf(kind)]);
    this[kind] = keys.length ? keys[(max(0, keys.indexOf(this[kind])) + step + keys.length) % keys.length] : null;
    this.ui.tray();
  }
  give(kind) {
    if (!this[kind] || this.flying || this.blocked()) return;
    this.flying = { kind, key: this[kind], x: W / 2, y: this.tray, t: 0, from: [W / 2, this.tray] };
  }
  blocked() {
    if (!s.asleep) return false;
    this.ui.toast(say.asleep());
    return true;
  }
  swallow(kind, key) { kind === 'food' ? this.eat(key) : this.drink(key); this.turn(kind, 0); this.ui.hud(); store.store(); }
  eat(key) {
    const food = FOODS[key];
    if (s.food > 96 && food.food > 5) { this.act('REFUSING', 1.1); this.say(say.full()); play('no'); return; }
    if (!store.take('foods', key)) return;
    store.change({ food: food.food, health: food.health, fun: food.fun, energy: food.energy, fat: food.fat * (s.food > 80 ? 2 : 1), clean: -1.5 });
    this.act('EATING', 1.4);
    play(['tea', 'coffee', 'ayran'].includes(key) ? 'drink' : 'eat');
    const [x, y] = this.mouth;
    for (let i = 0; i < 10; i++) this.bit(x + uniform(-10, 10), y, uniform(-70, 70), uniform(-120, -20), .8, (p, life) => ellipse(p, '#d9a05a', 0, 0, 5 * life, 4 * life), 500);
    this.float(`+${food.food}`, x, y - 70);
    if (random() < .4) this.after(1.2, () => this.say(say.yummy()));
    store.bump('fed'); store.gain(3);
    if (++s.meals % 3 === 0) s.due.push(Date.now() / 1000 + uniform(25, 90));
  }
  drink(key) {
    if (!store.take('potions', key)) return;
    const mix = POTIONS[key], [x, y] = this.mouth;
    if (mix.effect) store.change(mix.effect); else s.mode = mix.mode;
    store.bump('potions'); store.gain(6);
    play('drink'); this.act('SPINNING', 2.2); this.after(.3, () => play('level'));
    for (let i = 0; i < 26; i++) { const a = random() * 2 * pi, v = uniform(60, 210); this.bit(x, y, v * cos(a), v * sin(a), 1, (p, life) => star(p, 0, 0, 9 * life, mix.colors[i % 2], '#ffffff')); }
    this.ui.room();
  }

  // Particles

  bit(x, y, vx, vy, life, draw, gravity = 0) { if (this.bits.length < 160) this.bits.push({ x, y, vx, vy, life, full: life, draw, gravity }); }
  float(text, x, y, color = '#ffffff') { this.bit(x, y, 0, -46, 1.1, (p, life) => { p.setOpacity(min(1, life * 2)); write(p, 0, 0, text, { size: 24, color, halo: '#3f1d10', width: 5, weight: 800 }); }); }
  love(count = 3) { for (let i = 0; i < count; i++) this.bit(this.siko.x + uniform(-60, 60), this.ground - uniform(60, 150) * this.siko.scale, uniform(-12, 12), -60, 1.1, (p, life) => { p.setOpacity(min(1, life * 2)); fill(p, heart(0, 0, 1.4), '#ff7d92', '#b8364f', 1.4); }); }
  money(count, x = W / 2, y = this.ground - 90) { for (let i = 0; i < min(12, count); i++) this.bit(x, y, uniform(-120, 120), uniform(-320, -180), 1.1, (p) => coin(p, 0, 0, 10), 640); }

  // Pointer

  /** Position in Siko's own coordinates. */
  local(x, y) { return [(x - this.siko.x) / this.siko.scale, (y - this.ground) / this.siko.scale]; }
  touches(x, y) { const [a, b] = this.local(x, y); return this.here && b < 4 && b > -112 && abs(a) < 26 + (b + 112) * .38 * (1 + .3 * s.fat / 100); }

  down(x, y) {
    this.pointer = [x, y];
    const near = (a, b, r) => hypot(x - a, y - b) < r;
    if (this.visit) { this.drag = { kind: 'swipe', x, y }; this.visitTap(x, y); return; }
    for (const poop of s.poops) if (poop.room === this.key && near(poop.x, this.ground + 40, 30)) { this.scoop(poop); return; }
    if (this.key === 'bath') for (const [kind, at] of [['soap', 118], ['shower', 272]]) if (near(at, this.tray, 46)) { if (!this.blocked()) this.drag = { kind, x, y }; return; }
    if (this.key === 'garden' && y > this.H - 200) { const index = [70, 195, 320].findIndex((at) => abs(x - at) < 48); if (index >= 0) this.tend(index); return; }
    if (this.ball && near(this.ball.x, this.ball.y, 38)) { this.drag = { kind: 'ball', x, y }; this.ball.held = true; return; }
    if (this.touches(x, y)) { this.drag = { kind: 'pet', x, y, moved: 0, rub: 0 }; return; }
    this.drag = { kind: 'swipe', x, y };
  }
  /** Dragging starts on the button that covers the tray. */
  lift(kind, x, y) { if (this[kind] && !this.flying && !this.blocked()) this.drag = { kind, key: this[kind], x, y }; }

  move(x, y) {
    const drag = this.drag;
    if (!drag) { this.pointer = [x, y]; return; }
    const dx = x - drag.x, dy = y - drag.y, moved = hypot(dx, dy);
    this.pointer = [x, y];
    if (drag.kind === 'swipe') return;
    if (drag.kind === 'pet') {
      drag.moved += moved; drag.rub += moved;
      if (drag.rub > 90 && !s.asleep) {
        drag.rub = 0;
        if (this.siko.state !== 'HAPPY') this.act('HAPPY', 1.2); else this.siko.until = this.t + 1.2;
        store.change({ fun: 1.5 }); store.bump('petted'); this.love(2); play('happy');
        if (s.stats.petted % 4 === 0) store.gain(1);
      }
    }
    if (drag.kind === 'soap' && this.touches(x, y)) this.lather(x, y, moved);
    if (drag.kind === 'ball') { this.ball.vx = clamp(this.ball.vx * .5 + dx * 34, -1500, 1500); this.ball.vy = clamp(this.ball.vy * .5 + dy * 34, -1500, 1500); this.ball.x = x; this.ball.y = y; }
    drag.x = x; drag.y = y;
  }

  up(x, y) {
    const drag = this.drag;
    this.drag = null;
    if (!drag) return;
    if (drag.kind === 'swipe') { if (abs(x - drag.x) > 60 && abs(x - drag.x) > 1.3 * abs(y - drag.y)) this.go(x < drag.x ? 1 : -1); return; }
    if (drag.kind === 'ball' && this.ball) this.ball.held = false;
    if (drag.kind === 'pet' && drag.moved < 12) this.poke(...this.local(x, y));
    if (drag.kind === 'food' || drag.kind === 'potion') {
      const [mx, my] = this.mouth;
      if (hypot(x - mx, y - my) < 78 * this.siko.scale) this.swallow(drag.kind, drag.key);
    }
  }

  poke(x, y) {
    if (s.asleep) { this.say('Zzz...', 1); return; }
    this.pokes = [...this.pokes.filter((at) => this.t - at < 1.8), this.t];
    if (this.pokes.length >= 5) {
      this.pokes = []; this.act('LAUGHING', 2.4); this.say(say.tickle()); play('laugh');
      store.change({ fun: 5 }); store.bump('tickled'); return;
    }
    if (y > -66 && y < -44 && abs(abs(x) - 17) < 11) { this.act('CRYING', 1.2); this.say(T('Gözüm!', 'My eye!'), 1.4); play('no'); return; }
    if (y < -92) { this.act('SQUASHED', .5); play('splat'); return; }
    this.act(pick(['PLAYING', 'CURIOUS', 'HAPPY']), .9); play('pop');
  }

  scoop(poop) {
    s.poops = s.poops.filter((other) => other !== poop);
    store.bump('poops'); store.earn(2); store.gain(1); play('splat');
    this.money(2, poop.x, this.ground + 20); this.float('+2', poop.x, this.ground - 10, '#ffe27a');
    this.ui.hud(); store.store();
  }

  lather(x, y, moved) {
    this.rubbed += moved;
    if (this.rubbed < 13 || this.foam.length >= 38) return;
    this.rubbed = 0;
    const [a, b] = this.local(x, y);
    this.foam.push([a + uniform(-9, 9), b + uniform(-9, 9), uniform(6, 12)]);
    this.foamed = max(this.foamed, this.foam.length);
    if (this.siko.state !== 'CLEANING') this.act('CLEANING', .8); else this.siko.until = this.t + .8;
    play('foam');
  }
  rinse(dt) {
    const { x, y } = this.drag;
    this.drops = (this.drops || 0) + dt;
    while (this.drops > .022) {
      this.drops -= .022;
      this.bit(x - 10 + uniform(-24, 24), y + 14, uniform(-14, 14), 420, .5, (p) => ellipse(p, '#c08fd4f5', 0, 0, 3.4, 11), 500);
    }
    if (abs(x - this.siko.x) > 74 * this.siko.scale || y > this.ground - 20) return;
    if (random() < .3) play('water');
    const [a] = this.local(x - 10, y), before = this.foam.length;
    this.foam = this.foam.filter(([fx]) => abs(fx - a) > 26 || random() > dt * 7);
    store.change({ clean: (before - this.foam.length) * 4 });
    if (before && !this.foam.length) {
      if (this.foamed >= 10) { store.bump('washed'); store.gain(8); store.change({ fun: 3, health: 3 }); this.say(say.clean()); this.act('HAPPY', 2); play('happy'); }
      this.foamed = 0; store.store();
    } else if (this.siko.state === 'IDLE') this.act('CLEANING', .5);
  }

  throwBall() {
    if (this.blocked()) return;
    this.ball = { x: 60, y: this.ground - 260, vx: 260, vy: -160, spin: 0, held: false, hit: 0 };
    play('jump');
  }
  roll(dt) {
    const ball = this.ball, floor = this.ground + 44, r = 26;
    if (ball.held) return;
    for (let left = dt; left > 0; left -= .008) {
      const h = min(left, .008);
      ball.vy += 1500 * h; ball.x += ball.vx * h; ball.y += ball.vy * h;
      if (ball.y > floor - r) { ball.y = floor - r; if (abs(ball.vy) > 130) play('bounce'); ball.vy = abs(ball.vy) > 90 ? -ball.vy * .74 : 0; ball.vx *= .97; }
      if (ball.y < 130 + r && ball.vy < 0) { ball.y = 130 + r; ball.vy *= -.7; }
      if ((ball.x < r && ball.vx < 0) || (ball.x > W - r && ball.vx > 0)) { ball.x = clamp(ball.x, r, W - r); ball.vx *= -.8; play('bounce'); }
      const scale = this.siko.scale, dx = ball.x - this.siko.x, dy = ball.y - (this.ground - 46 * scale), rx = 46 * scale + r, ry = 44 * scale + r;
      if ((dx / rx) ** 2 + (dy / ry) ** 2 < 1 && this.t > ball.hit) {
        const length = hypot(dx, dy) || 1;
        ball.hit = this.t + .25;
        ball.vx = 420 * dx / length + uniform(-60, 60); ball.vy = min(-520, 640 * dy / length);
        this.act('PLAYING', .8); play('bounce'); store.change({ fun: 2.5, energy: -.3 }); store.bump('bounces'); this.love(1);
        if (s.stats.bounces % 5 === 0) store.gain(2);
      }
    }
    ball.spin += ball.vx * dt * 2.2;
  }

  tend(index) {
    const plot = s.pots[index], x = [70, 195, 320][index], y = this.H - 100;
    if (!plot) { this.ui.seeds(index); return; }
    const seed = SEEDS[plot.seed];
    if (store.growth(plot) >= 1) {
      s.pots[index] = null; store.bump('harvested'); store.gain(5);
      if (seed.food) { store.add('foods', seed.food, seed.count); this.food = seed.food; this.float(`+${seed.count} ${T(FOODS[seed.food].name)}`, x, y - 60); play('pop'); }
      else { store.earn(seed.coins); this.money(12, x, y); this.float(`+${seed.coins}`, x, y - 60, '#ffe27a'); play('coin'); }
    } else if (store.thirsty(plot)) {
      store.waterPot(plot); play('water');
      for (let i = 0; i < 16; i++) this.bit(x + uniform(-26, 26), y - 90, uniform(-8, 8), uniform(80, 200), .6, (p) => ellipse(p, '#7cc8f2', 0, 0, 4, 9), 500);
    } else {
      const left = Math.ceil((seed.minutes * 60 - plot.grown) / 60);
      this.ui.toast(`${T(seed.name)}: ${left} ${T('dk kaldı', 'min left')}`);
    }
    this.ui.hud(); store.store();
  }
  plant(index, seed) { s.pots[index] = { seed, grown: 0, water: 0 }; play('pop'); store.store(); }

  // Visits

  startVisit(guest) {
    this.visit = { ...guest, actor: new Actor(278, guest.piko ? piko : siko), hat: [] };
    this.visit.actor.facing = -1;
    this.siko.x = 108; this.siko.facing = 1;
    this.ball = this.flying = null; this.queue = []; this.bits = [];
    this.act('HAPPY', 1.5);
    this.after(.5, () => this.say(guest.piko ? T('Merhaba, ben Piko!', 'Hi, I am Piko!') : T(`Merhaba, ben ${guest.name}!`, `Hi, I am ${guest.name}!`), 2.4, 'guest'));
    this.after(.5, () => this.visit?.actor.act('HAPPY', 1.5, this.t));
    this.ui.room();
  }
  endVisit() { this.visit = null; this.siko.x = W / 2; this.siko.y = 0; this.queue = []; this.ui.bubble(''); this.ui.room(); }
  visitTap(x, y) {
    const guest = this.visit.actor;
    if (hypot(x - guest.x, y - (this.ground - 60)) < 76 && !this.queue.length) { guest.act('PLAYING', .9, this.t); play('pop'); }
    else if (this.touches(x, y) && !this.queue.length) this.poke(...this.local(x, y));
  }
  /** Move someone over time. `height` is the top of the arc. */
  tween(actor, x, seconds, height = 0) { const from = actor.x, began = this.t; actor.tween = () => { const u = min(1, (this.t - began) / seconds); actor.x = from + (x - from) * u; actor.y = height * 4 * u * (1 - u); if (u === 1) actor.tween = null; }; }
  scene(name) {
    if (this.queue.length || !this.visit) return;
    const me = this.siko, guest = this.visit.actor, act = (who, state, seconds) => who.act(state, seconds, this.t), home = 108, spot = 278;
    const back = (at) => this.after(at, () => { act(me, 'WALKING', .7); me.facing = -1; this.tween(me, home, .7); this.after(.75, () => { me.facing = 1; }); });
    const walk = (x, state = 'SNEAKING', seconds = 1) => { me.facing = 1; act(me, state, seconds); this.tween(me, x, seconds); };
    const laugh = (at, seconds = 2) => this.after(at, () => { act(me, 'LAUGHING', seconds); play('laugh'); });
    const cry = (at) => this.after(at, () => { act(guest, 'CRYING', 2.2); play('cry'); this.say(T(pick([['Çok kötüsün!', 'You are so mean!'], ['Bunu hak etmedim!', 'I did not deserve that!']])), 2, 'guest'); });
    ({
      shove: () => {
        walk(176); this.after(1.05, () => { act(me, 'SHOVING', .8); this.say(T('Çekil bakayım!', 'Out of my way!'), 1.6); });
        this.after(1.3, () => { act(guest, 'FALLING', .6); this.tween(guest, 326, .55, 120); play('jump'); });
        this.after(1.9, () => { act(guest, 'FAINTED', 1.6); play('splat'); }); laugh(1.9); cry(3.5); back(4.2); this.after(5.4, () => this.tween(guest, spot, .5));
      },
      sit: () => {
        walk(190); this.after(1.05, () => { act(me, 'PLAYING', .5); this.tween(me, spot, .45, 130); });
        this.after(1.5, () => { act(guest, 'SQUASHED', 2.4); act(me, 'SITTING', 2.4); me.tween = () => { me.y = 52 * guest.scale; }; play('splat'); this.say(T('Ne rahat koltuk!', 'Comfy chair!'), 2); });
        this.after(3.9, () => { act(me, 'PLAYING', .5); this.tween(me, 176, .45, 90); }); laugh(4.4, 1.6); cry(4.5); back(6.1);
      },
      stink: () => {
        walk(182, 'WALKING'); this.after(1.05, () => { me.facing = -1; act(me, 'STINKING', 2.4); play('fart'); this.say(T('Bir koku mu var?', 'Do you smell something?'), 2); });
        this.after(2, () => act(guest, 'SICK', 1.7)); this.after(3.7, () => { act(guest, 'FAINTED', 1.6); play('splat'); }); laugh(3.8); cry(5.4); back(5.9);
      },
      plunger: () => {
        walk(178); this.after(1.05, () => act(me, 'SHOVING', .7)); this.after(1.25, () => { if (this.visit) this.visit.hat = ['plunger']; act(guest, 'SCARED', 1.6); play('pop'); this.say(T('Çok yakıştı!', 'It suits you!'), 1.8); });
        laugh(1.9); cry(3.2); back(4.1); this.after(6.4, () => { if (this.visit) this.visit.hat = []; });
      },
      steal: () => {
        act(guest, 'SNACKING', 2.4); this.say(T('Yaşasın, dondurma!', 'Yay, ice cream!'), 1.6, 'guest'); this.after(1, () => walk(178));
        this.after(2.1, () => act(me, 'SHOVING', .3)); this.after(2.4, () => { act(me, 'SNACKING', 2.2); act(guest, 'SCARED', .9); play('eat'); this.say(T('Onu ben yerim!', 'That one is mine!'), 1.6); }); cry(3.3); laugh(4.6, 1.6); back(6.2);
      },
      revenge: () => {
        guest.facing = -1; act(guest, 'SNEAKING', 1); this.tween(guest, 200, 1); this.say(T('Yeter artık!', 'That is enough!'), 1.4, 'guest');
        this.after(1.05, () => { act(guest, 'SHOVING', .8); act(me, 'SCARED', .3); }); this.after(1.35, () => { act(me, 'FALLING', .6); this.tween(me, 62, .55, 130); play('jump'); });
        this.after(1.95, () => { act(me, 'FAINTED', 2); act(guest, 'DANCING', 3); play('splat'); }); this.after(4, () => { act(me, 'CRYING', 2); this.say(T('Tamam, özür dilerim!', 'Okay, I am sorry!'), 2); play('cry'); });
        this.after(5.2, () => { act(guest, 'WALKING', .7); guest.facing = 1; this.tween(guest, spot, .7); }); this.after(6.1, () => { guest.facing = -1; act(me, 'WALKING', .4); this.tween(me, home, .4); });
      },
      peace: () => {
        walk(168, 'WALKING'); this.after(1.1, () => { this.say(T('Barışalım mı?', 'Friends?'), 1.5); });
        this.after(2.4, () => { for (const who of [me, guest]) act(who, 'HAPPY', 1.8); this.love(8); play('happy'); this.say(T('Barıştık!', 'Friends!'), 1.6, 'guest'); });
        this.after(4.2, () => { for (const who of [me, guest]) act(who, 'DANCING', 3); play('level'); }); back(7.3);
      },
      dance: () => { for (const who of [me, guest]) act(who, 'DANCING', 4); play('happy'); this.after(4, () => {}); },
    })[name]();
    if (['shove', 'sit', 'stink', 'plunger', 'steal'].includes(name)) { store.bump('bullied'); store.change({ fun: 6 }); }
    if (name === 'peace') { store.bump('peace'); store.change({ fun: 10 }); }
    if (name === 'dance') store.change({ fun: 5 });
    store.gain(3); this.ui.hud();
  }

  // Frames

  tick(dt) {
    this.t += dt;
    const now = this.t, me = this.siko;
    this.slide *= exp(-10 * dt); if (abs(this.slide) < .003) this.slide = 0;
    this.dark += ((s.asleep ? 1 : 0) - this.dark) * (1 - exp(-6 * dt));
    me.scale += (this.size - me.scale) * (1 - exp(-4 * dt));
    for (const entry of this.queue.filter(([at]) => at <= now)) { this.queue.splice(this.queue.indexOf(entry), 1); entry[1](); }
    if (this.flying) {
      const f = this.flying, [mx, my] = this.mouth; f.t = min(1, f.t + dt * 2.6);
      f.x = f.from[0] + (mx - f.from[0]) * f.t; f.y = f.from[1] + (my - f.from[1]) * f.t - 90 * 4 * f.t * (1 - f.t);
      if (f.t === 1) { this.flying = null; this.swallow(f.kind, f.key); }
    }
    const carried = this.flying || (this.drag && ['food', 'potion'].includes(this.drag.kind) ? this.drag : null);
    if (carried && !['EATING', 'REFUSING', 'SPINNING'].includes(me.state)) {
      const near = hypot(carried.x - me.x, carried.y - this.mouth[1]) < 150;
      if (near && me.state !== 'OPEN') me.act('OPEN', 60, now); else if (!near && me.state === 'OPEN') me.until = 0;
    } else if (me.state === 'OPEN') me.until = 0;
    if (this.talking === 'speaking' && me.state !== 'EATING') me.act('EATING', 60, now);
    if (this.talking !== 'speaking' && me.state === 'EATING' && me.until > now + 5) me.until = 0;
    if (this.talking === 'listening' && me.state === 'IDLE') me.act('CURIOUS', 60, now);
    if (!this.talking && me.state === 'CURIOUS' && me.until > now + 5) me.until = 0;
    if (this.drag?.kind === 'shower') this.rinse(dt);
    if (this.ball) this.roll(dt);
    if (!this.visit && !this.drag && !this.ball && !s.asleep && !this.talking && me.state === 'IDLE' && now > this.nextIdle) this.idle();
    const focus = this.ball || this.pointer, [mx, my] = this.mouth;
    me.gaze = this.visit ? [2.6, 0] : focus ? [clamp(((focus.x ?? focus[0]) - mx) / 34, -4.3, 4.3), clamp(((focus.y ?? focus[1]) - my) / 60, -3.3, 3.3)] : [0, 0];
    me.tween?.();
    me.tick(now, dt, this.visit && this.rest !== 'SLEEPING' ? 'IDLE' : this.rest);
    if (me.y && !me.tween) me.y = 0;
    if (this.visit) { const guest = this.visit.actor; guest.scale = 1.22; guest.gaze = [-2.6, 0]; guest.tween?.(); guest.tick(now, dt); if (!guest.tween) guest.y = 0; }
    for (const bit of this.bits) { bit.life -= dt; bit.vy += bit.gravity * dt; bit.x += bit.vx * dt; bit.y += bit.vy * dt; }
    this.bits = this.bits.filter((bit) => bit.life > 0);
  }

  idle() {
    const line = s.health < 25 ? 'sick' : s.food < 25 ? 'hungry' : s.energy < 20 ? 'tired' : s.clean < 30 ? 'dirty' : s.poops.some((poop) => poop.room === this.key) ? 'poop' : s.fun < 25 ? 'bored' : 'chat';
    if (line === 'tired') this.act('YAWNING', 1.4);
    else if (line === 'chat' && random() < .72) {
      const [state, seconds] = pick([['DANCING', 3], ['SNEEZING', 1.8], ['CHEWING', 3.4], ['MEDITATING', 4], ['THRONE', 4.5], ['ROCKING', 3.2], ['JUGGLING', 3.6], ['FLIPPING', 1.1], ['SPINNING', 2.2], ['STINKING', 2], ['BUDDING', 3], ['LIFTING', 3.6], ['HAPPY', 1.6], ['MELTING', 3.6]]);
      this.act(state, seconds);
      if (state === 'STINKING') play('fart');
      return;
    }
    this.nextIdle = this.t + uniform(9, 16);
    this.say(say[line](), 3);
  }

  draw(p) {
    const { H, t } = this, hour = new Date().getHours() + new Date().getMinutes() / 60;
    const shift = this.slide * W;
    const paint = (key, x) => { p.save(); p.translate(x, 0); p.setClipPath(Home.frame(H)); drawRoom(p, key, this.horizon, H, t, { wall: this.visit ? this.visit.wall : s.walls[key], hour }); p.restore(); };
    if (this.visit) paint(this.visit.piko ? 'garden' : 'salon', 0);
    else {
      if (abs(shift) > 1) paint(ROOM_KEYS[(this.room - Math.sign(shift) + ROOM_KEYS.length) % ROOM_KEYS.length], shift - Math.sign(shift) * W);
      paint(this.key, shift);
    }
    p.save(); p.translate(shift, 0);
    if (this.visit) {
      const { actor, hat, outfit, mode } = this.visit;
      actor.draw(p, this.ground, t, this.visit.piko ? { outfit: hat } : { outfit, mode });
    }
    if (this.here) this.siko.draw(p, this.ground, t, this.look);
    if (!this.visit) {
      for (const poop of s.poops) if (poop.room === this.key) { p.save(); p.translate(poop.x, this.ground + 52); dropping(p, t + poop.x); p.restore(); }
      this.drawTools(p);
    }
    if (this.ball) this.at(p, this.ball.x, this.ball.y, 1.3, () => { ellipse(p, '#303a2013', 0, (this.ground + 44 - this.ball.y) / 1.3, 40, 8); p.rotate(this.ball.spin); BALL_ART[s.ball](p); });
    p.restore();
    if (this.dark > .02 && this.key === 'bedroom') darkness(p, H, this.dark);
    for (const bit of this.bits) { p.save(); p.translate(bit.x, bit.y); bit.draw(p, bit.life / bit.full); p.restore(); }
    const item = this.flying || (this.drag && ['food', 'potion'].includes(this.drag.kind) ? this.drag : null);
    if (item) this.at(p, item.x, item.y, 1.7, () => this.thing(p, item.kind, item.key));
  }
  /** The picture on a card with Siko's name. */
  snapshot() {
    const canvas = document.createElement('canvas'), p = new Painter(canvas.getContext('2d')), top = this.ground - 330;
    canvas.width = 780; canvas.height = 1000;
    p.scale(2, 2); p.fillRect(0, 0, W, 500, '#fff6ea');
    p.save(); const view = new Path2D(); view.roundRect(16, 16, W - 32, 410, 14); p.setClipPath(view); p.translate(0, 16 - top); this.draw(p); p.restore();
    write(p, W / 2, 460, s.name, { size: 30, weight: 800 }); write(p, W / 2, 483, 'efeyigit.me/siko', { size: 14, color: '#8a5a3c', weight: 600 });
    return canvas;
  }
  static frame(H) { const path = new Path2D(); path.rect(0, 0, W, H); return path; }
  at(p, x, y, scale, draw) { p.save(); p.translate(x, y); p.scale(scale, scale); draw(); p.restore(); }
  thing(p, kind, key) { kind === 'food' ? FOOD_ART[key](p, this.t) : potion(p, POTIONS[key].colors, this.t); }

  get look() {
    const spots = s.clean < 72 ? min(DIRT.length, Math.ceil((72 - s.clean) / 10)) : 0;
    return {
      outfit: s.outfit, mode: s.mode, fat: s.fat / 100, dirty: s.clean < 25,
      marks: spots && ((p, outline) => {
        p.save(); p.setClipPath(outline);
        for (const [x, y, rx, ry] of DIRT.slice(0, spots)) { fill(p, oval(x, y, rx, ry), '#a05c6b2a'); ellipse(p, '#905c6b2a', x + rx, y + ry, rx * .7, ry * .7); }
        p.restore();
      }),
      foam: this.foam.length && ((p) => { for (const [x, y, r] of this.foam) bubble(p, x, y + .6 * sin(this.t * 3 + x), r); }),
    };
  }

  drawTools(p) {
    const { key, tray, t, drag } = this;
    if (key === 'kitchen' || key === 'lab') {
      const kind = key === 'kitchen' ? 'food' : 'potion', held = this.flying || drag?.kind === kind, left = (s[this.shelf(kind)][this[kind]] || 0) - (held ? 1 : 0);
      if (left > 0) this.at(p, W / 2, tray + 2 * sin(t * 2), 1.5, () => this.thing(p, kind, this[kind]));
    } else if (key === 'bath') {
      for (const [kind, x, draw] of [['soap', 118, soap], ['shower', 272, shower]]) {
        const active = drag?.kind === kind;
        this.at(p, active ? drag.x : x, active ? drag.y : tray, 1.4, () => draw(p));
      }
    } else if (key === 'garden') {
      s.pots.forEach((plot, i) => this.at(p, [70, 195, 320][i], this.H - 58, 1.15, () => pot(p, plot?.seed, plot ? store.growth(plot) : null, plot && store.thirsty(plot), t + i)));
    }
  }
}
