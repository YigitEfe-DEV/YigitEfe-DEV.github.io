// Everything around the canvas: gauges, buttons, panels and shops.
import { abs, min, Painter } from './paint.js';
import { ACHIEVEMENTS, BALLS, DAILY, FOODS, LEVEL_XP, MODE_NAMES, OUTFITS, POTIONS, SEEDS, SET_DISCOUNT, SETS, SLOTS, WALLS } from './data.js';
import { BALL_ART, coin, FOOD_ART, gift, potion, pot } from './items.js';
import { GAMES } from './games.js';
import { ROOMS } from './rooms.js';
import { Animator, makePose } from './siko.js';
import { drawPiko, drawSiko } from './home.js';
import { language, setLanguage, T } from './i18n.js';
import { Parrot, play } from './sound.js';
import * as store from './state.js';

const { s } = store;
export const $ = (selector) => document.querySelector(selector);

export function el(tag, options = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(options)) {
    if (key === 'on') for (const [name, run] of Object.entries(value)) node.addEventListener(name, run);
    else if (key === 'style') node.style.cssText = value;
    else if (key in node && key !== 'role') node[key] = value; else node.setAttribute(key, value);
  }
  node.append(...children.flat().filter((child) => child !== null && child !== undefined && child !== false));
  return node;
}

const ICONS = {
  food: '<path d="m9.500 13.200-3.700 3.700a2.200 2.200 0 1 0-2.300 3.500 2.200 2.200 0 1 0 3.600-2.200l3.700-3.700Z" fill="var(--cream)"/><path d="M19.800 4.200c3 3 2.300 8-1 10.600-3.300 2.500-7.300 2.300-9.300.300s-2.200-6 .3-9.300c2.600-3.300 7-4.600 10-1.600Z"/>',
  health: '<path d="M12 20.500C5 15.800 2.500 12.300 2.500 8.700A4.900 4.900 0 0 1 12 6.700a4.900 4.900 0 0 1 9.500 2c0 3.600-2.500 7.100-9.500 11.800Z"/>',
  fun: '<path d="M7.500 7h9a5 5 0 0 1 4.900 4.300l.8 4.700a2.700 2.700 0 0 1-4.800 2L15.500 16h-7l-1.900 2a2.700 2.700 0 0 1-4.800-2l.8-4.700A5 5 0 0 1 7.500 7Z"/><path d="M8 9.800v4M6 11.800h4M15.200 10.800h.1M17.700 12.800h.1" fill="none"/>',
  energy: '<path d="M13.500 2.500 5 13.500h5.500l-1 8L18.500 10H13Z"/>',
  hanger: '<path d="M12 9.500V8a2.200 2.200 0 1 0-2.200-2.200" fill="none"/><path d="m12 9.500 9 6.800c1 .8.500 2.200-.8 2.200H3.800c-1.300 0-1.800-1.400-.8-2.200Z"/>',
  friends: '<circle cx="8.500" cy="8.500" r="4"/><path d="M1.800 19.500c.3-4 3-6 6.700-6s6.400 2 6.700 6Z"/><path d="M15 5a3.800 3.800 0 0 1 .6 7.300M17.300 14c2.900.6 4.600 2.500 4.900 5.500" fill="none"/>',
  mic: '<rect x="8.500" y="2.500" width="7" height="12" rx="3.500"/><path d="M5 11.500a7 7 0 0 0 14 0M12 18.500v3M8.500 21.500h7" fill="none"/>',
  camera: '<path d="M4.500 7h3l1.700-2.500h5.600L16.500 7h3A2.500 2.500 0 0 1 22 9.500v7a2.500 2.500 0 0 1-2.500 2.500h-15A2.500 2.500 0 0 1 2 16.500v-7A2.500 2.500 0 0 1 4.500 7Z"/><circle cx="12" cy="13" r="3.800" fill="var(--cream)"/>',
  paint: '<rect x="3" y="3" width="15" height="6.500" rx="1.800"/><path d="M18 6.200h2.500v5.300L12 13v2.500" fill="none"/><rect x="10" y="15.500" width="4" height="6" rx="1.200"/>',
  cart: '<path d="M2 3.500h2.800l.7 3M5.500 6.500h16L19.500 15h-12Z"/><circle cx="9" cy="19.300" r="1.700"/><circle cx="17.500" cy="19.300" r="1.700"/>',
  fridge: '<rect x="5" y="2" width="14" height="19" rx="2.500"/><path d="M5 9h14M8.500 5v1.800M8.500 11.500v3.500M7.500 21v1.500M16.500 21v1.500" fill="none"/>',
  pad: '<path d="M7.500 7h9a5 5 0 0 1 4.900 4.300l.8 4.700a2.700 2.700 0 0 1-4.800 2L15.500 16h-7l-1.900 2a2.700 2.700 0 0 1-4.800-2l.8-4.700A5 5 0 0 1 7.500 7Z"/>',
  ball: '<circle cx="12" cy="12" r="9"/><path d="M4 8.500c5 3 11 3 16 0M4 15.500c5-3 11-3 16 0" fill="none"/>',
  lamp: '<path d="M7.500 3h9l3.500 9H4Z"/><path d="M12 12v8M8 20.500h8" fill="none"/>',
  home: '<path d="m2.500 11.500 9.500-8 9.500 8M5 10v10.500h14V10"/><path d="M10 20.500v-6h4v6" fill="var(--cream)"/>',
  undo: '<path d="M8.500 4 4 8.500 8.500 13M4.500 8.500H14a5.800 5.800 0 0 1 0 11.500H8" fill="none"/>',
  share: '<circle cx="6" cy="12" r="3"/><circle cx="17.500" cy="5.500" r="3"/><circle cx="17.500" cy="18.500" r="3"/><path d="m8.700 10.500 6.200-3.500M8.700 13.500l6.200 3.500" fill="none"/>',
};
/** Top and bottom of the part that fills up, in percent of the icon. */
const SPAN = { food: [10, 66], health: [14, 86], fun: [28, 80], energy: [8, 92] };
const icon = (name) => { const node = el('span', { className: 'icon', 'aria-hidden': 'true' }); node.innerHTML = `<svg viewBox="0 0 24 24">${ICONS[name]}</svg>`; return node; };

/** A small canvas. The drawing is centred and `scale` maps its units to CSS pixels. */
function art(size, scale, draw, offset = 0) {
  const canvas = el('canvas', { width: size * 2, height: size * 2, style: `width:${size}px;height:${size}px`, 'aria-hidden': 'true' });
  const p = new Painter(canvas.getContext('2d'));
  p.scale(2, 2); p.translate(size / 2, size / 2 + offset); p.scale(scale, scale);
  draw(p);
  return canvas;
}
const portrait = (size, look, state = 'IDLE', at = 1.2, scale = size / 170) => art(size, scale, (p) => {
  const animator = new Animator(); animator.next_blink = 99;
  let pose = makePose();
  for (let i = 0; i < at * 40; i++) [pose] = animator.sample({ state, started: 0 }, i / 40, 1 / 40, 1, [0, 0]);
  drawSiko(p, pose, state, 0, at, { clock: at, ...look });
}, size * .36);
const price = (value) => el('span', { className: 'price' }, art(18, .8, (p) => coin(p, 0, 0, 10)), String(value));

export class Ui {
  constructor() {
    this.home = null; this.parrot = new Parrot((mode) => { if (this.home) this.home.talking = mode === 'off' ? '' : mode; if (mode === 'speaking') { store.bump('talked'); this.badge(); } });
    const gauge = (key, label) => el('button', { type: 'button', className: `gauge ${key}`, id: `gauge-${key}`, title: label, on: { click: () => this.toast(`${label}: %${Math.round(s[key])}`) } }, icon(key), el('span', { className: 'level' }, icon(key)));
    $('#hud').append(
      el('button', { type: 'button', id: 'level', on: { click: () => this.profile() } }, el('b'), el('i', { className: 'dot' })),
      el('div', { id: 'gauges' }, gauge('food', T('Tokluk', 'Food')), gauge('health', T('Sağlık', 'Health')), gauge('fun', T('Eğlence', 'Fun')), gauge('energy', T('Enerji', 'Energy'))),
      el('button', { type: 'button', id: 'coins', on: { click: () => this.shop('food') } }, art(22, .9, (p) => coin(p, 0, 0, 11)), el('b')),
    );
    $('#previous').onclick = () => this.home.go(-1);
    $('#next').onclick = () => this.home.go(1);
    $('#panel').addEventListener('click', (event) => { if (event.target.id === 'panel') this.close(); });
  }

  // Gauges, room bar and buttons

  hud() {
    const level = $('#level');
    level.querySelector('b').textContent = s.level;
    level.style.setProperty('--xp', s.xp / LEVEL_XP(s.level));
    level.setAttribute('aria-label', T(`Seviye ${s.level}. Profili aç`, `Level ${s.level}. Open profile`));
    $('#coins b').textContent = s.coins.toLocaleString(language());
    $('#coins').setAttribute('aria-label', T(`${s.coins} jeton. Dükkânı aç`, `${s.coins} coins. Open the shop`));
    for (const key of store.NEEDS) {
      const node = $(`#gauge-${key}`), value = s[key], [top, bottom] = SPAN[key];
      node.style.setProperty('--value', `${bottom - (bottom - top) * value / 100}%`);
      node.dataset.low = value < 20 ? 'very' : value < 45 ? 'yes' : '';
      node.setAttribute('aria-label', `${node.title}: %${Math.round(value)}`);
    }
    this.badge();
  }
  badge() { $('#level .dot').hidden = !Object.entries(ACHIEVEMENTS).some(([key, goal]) => !s.claimed.includes(key) && (s.stats[goal.stat] || 0) >= goal.target); }

  room() {
    const { home } = this;
    if (!home) return;
    if (this.parrot.active && (home.key !== 'salon' || home.visit)) this.parrot.stop();
    const visit = home.visit;
    $('#room').textContent = visit ? T(`${visit.name} ile`, `With ${visit.name}`) : T(ROOMS[home.key].name);
    $('#previous').hidden = $('#next').hidden = Boolean(visit);
    document.documentElement.dataset.room = visit ? (visit.piko ? 'garden' : 'salon') : home.key;
    document.documentElement.dataset.dark = s.asleep && home.key === 'bedroom' ? 'yes' : '';
    const hour = new Date().getHours(), garden = visit ? visit.piko : home.key === 'garden', wall = visit ? visit.wall : s.walls[home.key];
    document.documentElement.dataset.light = home.key === 'lab' && !visit || (garden ? hour < 5 || hour >= 18 : wall === 'galaxy') || (s.asleep && home.key === 'bedroom') ? 'yes' : '';
    this.tray(); this.hud();
  }

  tray() {
    const { home } = this, tray = $('#tray');
    const button = (name, label, run, options = {}) => el('button', { type: 'button', className: `tool ${options.className || ''}`, 'aria-label': label, ...(options.pressed === undefined ? {} : { 'aria-pressed': String(options.pressed) }), on: { click: () => { play('tap'); run(); } } }, icon(name), el('small', {}, label));
    tray.className = home.visit ? 'visit' : home.key;
    if (home.visit) {
      const action = (name, label) => el('button', { type: 'button', className: 'chip', on: { click: () => home.scene(name) } }, label);
      tray.replaceChildren(...(home.visit.piko
        ? [action('shove', T('İt', 'Shove')), action('sit', T('Üstüne otur', 'Sit on Piko')), action('stink', T('Koku bombası', 'Stink bomb')), action('plunger', T('Pompa tak', 'Plunger')), action('steal', T('Dondurma çal', 'Steal ice cream')), action('peace', T('Barış', 'Make peace')), action('revenge', T('Piko intikam alsın', 'Piko’s revenge')), el('button', { type: 'button', className: 'chip', on: { click: () => this.startGame('xox') } }, T('XOX oyna', 'Play XOX'))]
        : [action('dance', T('Dans et', 'Dance')), el('button', { type: 'button', className: 'chip', on: { click: () => { home.love(8); play('happy'); home.visit.actor.act('HAPPY', 2, home.t); } } }, T('Kalp gönder', 'Send hearts'))]),
      el('button', { type: 'button', className: 'chip leave', on: { click: () => { play('tap'); home.endVisit(); } } }, T('Eve dön', 'Go home')));
      return;
    }
    const carousel = (kind, catalog) => {
      const key = home[kind], count = s[home.shelf(kind)][key];
      if (!key) return [el('p', { className: 'hint' }, kind === 'food' ? T('Buzdolabı boş', 'The fridge is empty') : T('İksirin yok', 'No potions yet'))];
      const label = T(catalog[key].name), node = el('button', { type: 'button', className: 'carry', 'aria-label': T(`${label} ver`, `Give ${label}`), on: { keydown: (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); home.give(kind); } } } }, el('span', { className: 'count' }, String(count)), el('small', {}, label));
      node.addEventListener('pointerdown', (event) => { event.preventDefault(); this.onLift?.(event, kind); });
      const arrow = (step, text) => el('button', { type: 'button', className: 'arrow', 'aria-label': text, on: { click: () => { play('tap'); home.turn(kind, step); } } }, step < 0 ? '‹' : '›');
      return [arrow(-1, T('Önceki', 'Previous')), node, arrow(1, T('Sonraki', 'Next'))];
    };
    tray.replaceChildren(...{
      salon: () => [button('hanger', T('Gardırop', 'Wardrobe'), () => this.wardrobe()), button('friends', T('Ziyaret', 'Visit'), () => this.visits()), button('mic', T('Konuş', 'Talk'), () => this.talk(), { pressed: this.parrot.active }), button('camera', T('Fotoğraf', 'Photo'), () => this.photo()), button('paint', T('Duvar', 'Walls'), () => this.shop('walls'))],
      kitchen: () => [button('fridge', T('Dolap', 'Fridge'), () => this.fridge('food')), ...carousel('food', FOODS), button('cart', T('Dükkân', 'Shop'), () => this.shop('food'))],
      bath: () => [el('p', { className: 'hint low' }, T('Sabunla, sonra durula', 'Soap, then rinse'))],
      lab: () => [button('undo', T('Normal', 'Normal'), () => { if (s.mode === 'normal') this.toast(T('Zaten normal.', 'Already normal.')); else { s.mode = 'normal'; play('pop'); home.act('SPINNING', 1.2); store.store(); } }), ...carousel('potion', POTIONS), button('cart', T('Dükkân', 'Shop'), () => this.shop('potions'))],
      games: () => [button('pad', T('Oyunlar', 'Games'), () => this.games(), { className: 'wide' }), button('ball', T('Top at', 'Throw ball'), () => home.throwBall(), { className: 'wide' }), button('cart', T('Dükkân', 'Shop'), () => this.shop('balls'), { className: 'wide' })],
      garden: () => [],
      bedroom: () => [button('lamp', s.asleep ? T('Uyandır', 'Wake up') : T('Uyut', 'Lights out'), () => home.lamp(), { className: 'wide', pressed: s.asleep }), button('paint', T('Duvar', 'Walls'), () => this.shop('walls'), { className: 'wide' })],
    }[home.key]());
  }

  // Messages

  bubble(text, seconds = 2.6, who = 'siko') {
    const node = $('#bubble');
    clearTimeout(this.bubbleTimer);
    node.hidden = !text;
    if (!text) return;
    node.textContent = text; node.dataset.who = who;
    this.bubbleWho = who; this.placeBubble();
    this.bubbleTimer = setTimeout(() => { node.hidden = true; }, seconds * 1000);
  }
  placeBubble() {
    const { home } = this, node = $('#bubble');
    if (node.hidden || !home) return;
    const actor = this.bubbleWho === 'guest' && home.visit ? home.visit.actor : home.siko;
    const half = node.offsetWidth / 2 + 10;
    node.style.left = `${Math.max(half, Math.min(390 - half, actor.x))}px`;
    node.style.top = `${Math.max(126, home.ground - actor.y - 128 * actor.scale)}px`;
  }
  toast(text) { const node = $('#toast'); node.textContent = text; node.hidden = false; clearTimeout(this.toastTimer); this.toastTimer = setTimeout(() => { node.hidden = true; }, 2200); }

  // Panels

  panel(title, body, { className = '', closable = true } = {}) {
    if (!this.opener) this.opener = document.activeElement;
    const close = closable && el('button', { type: 'button', className: 'close', 'aria-label': T('Kapat', 'Close'), on: { click: () => { play('tap'); this.close(); } } }, '×');
    const sheet = el('section', { className: `sheet ${className}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, el('header', {}, el('h2', {}, title), close), el('div', { className: 'body' }, body));
    $('#panel').replaceChildren(sheet);
    $('#panel').hidden = false;
    this.closable = closable;
    for (const id of ['hud', 'rooms', 'tray']) $(`#${id}`).inert = true;
    (sheet.querySelector(className === 'small' ? '.main' : '.close') || sheet.querySelector('button'))?.focus({ preventScroll: true });
    return sheet;
  }
  get open() { return !$('#panel').hidden; }
  close(force = false) {
    if (!this.open || (!this.closable && !force)) return;
    $('#panel').hidden = true; $('#panel').replaceChildren();
    for (const id of ['hud', 'rooms', 'tray']) $(`#${id}`).inert = false;
    this.opener?.isConnected && this.opener.focus({ preventScroll: true });
    this.opener = null;
    this.home.turn('food', 0); this.home.turn('potion', 0); this.hud(); store.store();
  }
  tabs(list, active, choose) {
    const row = el('div', { className: 'tabs', role: 'tablist' }, list.map(([key, label]) => el('button', { type: 'button', role: 'tab', 'aria-selected': String(key === active), on: { click: () => { play('tap'); choose(key); } } }, label)));
    requestAnimationFrame(() => row.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' }));
    return row;
  }
  card({ picture, title, note, cost, level = 1, owned, active, count, run }) {
    const locked = s.level < level && !owned;
    return el('button', { type: 'button', className: `card${active ? ' active' : ''}${locked ? ' locked' : ''}`, ...(active === undefined ? {} : { 'aria-pressed': String(Boolean(active)) }), on: { click: () => { if (locked) { play('no'); this.toast(T(`Seviye ${level} gerekli`, `Reach level ${level} first`)); } else run(); } } },
      picture, el('b', {}, title), note && el('small', {}, note), count ? el('span', { className: 'count' }, String(count)) : null,
      locked ? el('span', { className: 'price' }, T(`Seviye ${level}`, `Level ${level}`)) : owned ? el('span', { className: 'price own' }, active ? T('Kullanılıyor', 'In use') : T('Senin', 'Owned')) : cost !== undefined ? price(cost) : null);
  }
  /** Take the money or explain why not. */
  buy(cost) {
    if (store.pay(cost)) { play('coin'); store.store(); this.hud(); return true; }
    play('no'); this.toast(T('Jetonun yetmiyor. Oyun odasında kazanabilirsin.', 'Not enough coins. Earn some in the game room.'));
    return false;
  }
  /** Render a tab again without losing the scroll position. */
  again(render) { const body = $('#panel .body'), top = body?.scrollTop || 0; render(); const next = $('#panel .body'); if (next) next.scrollTop = top; }

  effects(item) {
    const parts = ['food', 'health', 'fun', 'energy'];
    const names = { food: T('tok', 'food'), health: T('sağlık', 'health'), fun: T('keyif', 'fun'), energy: T('enerji', 'energy') };
    return parts.filter((key) => abs(item[key]) >= 4).sort((a, b) => abs(item[b]) - abs(item[a])).slice(0, 2).map((key) => `${item[key] > 0 ? '+' : '−'}${abs(item[key])} ${names[key]}`).join(' · ');
  }

  shop(tab) {
    const render = () => {
      const home = this.home, room = home.key;
      const grids = {
        food: () => Object.values(FOODS).map((food) => this.card({ picture: art(64, 1.12, (p) => FOOD_ART[food.key](p)), title: T(food.name), note: this.effects(food), cost: food.price, level: food.level, count: s.foods[food.key], run: () => { if (this.buy(food.price)) { store.add('foods', food.key); home.food = food.key; this.again(render); } } })),
        potions: () => Object.entries(POTIONS).map(([key, item]) => this.card({ picture: art(64, 1.05, (p) => potion(p, item.colors, 1)), title: T(item.name), note: item.mode ? T(`${T(MODE_NAMES[item.mode])} görünümü`, `${T(MODE_NAMES[item.mode])} look`) : '', cost: item.price, level: item.level, count: s.potions[key], run: () => { if (this.buy(item.price)) { store.add('potions', key); home.potion = key; this.again(render); } } })),
        balls: () => Object.entries(BALLS).map(([key, item]) => { const owned = s.balls.includes(key); return this.card({ picture: art(64, 1.2, (p) => BALL_ART[key](p)), title: T(item.name), cost: item.price, level: item.level, owned, active: s.ball === key, run: () => { if (owned || this.buy(item.price)) { if (!owned) s.balls.push(key); s.ball = key; play('pop'); this.again(render); } } }); }),
        walls: () => Object.entries(WALLS).map(([key, item]) => { const owned = s.papers.includes(key), colors = item.colors || ROOMS[room].colors; return this.card({ picture: el('span', { className: `swatch ${item.pattern}`, style: `--a:${colors[0]};--b:${colors[1]};--c:${colors[2]}` }), title: T(item.name), cost: item.price, level: item.level, owned, active: (s.walls[room] || 'plain') === key, run: () => { if (owned || this.buy(item.price)) { if (!owned) s.papers.push(key); s.walls[room] = key; play('pop'); this.again(render); } } }); }),
      };
      this.panel(tab === 'walls' ? T(`Duvar: ${T(ROOMS[room].name)}`, `Walls: ${T(ROOMS[room].name)}`) : T('Dükkân', 'Shop'), [
        this.tabs([['food', T('Yemek', 'Food')], ['potions', T('İksir', 'Potions')], ['balls', T('Toplar', 'Balls')], ['walls', T('Duvar', 'Walls')]], tab, (key) => { tab = key; render(); }),
        tab === 'walls' && room === 'garden' ? el('p', { className: 'empty' }, T('Bahçenin duvarı yok. Bir odaya gir.', 'The garden has no walls. Go to a room first.')) : el('div', { className: 'grid' }, grids[tab]()),
      ]);
    };
    render();
  }

  fridge() {
    const home = this.home, keys = Object.keys(s.foods);
    this.panel(T('Buzdolabı', 'Fridge'), keys.length
      ? el('div', { className: 'grid' }, keys.map((key) => this.card({ picture: art(64, 1.12, (p) => FOOD_ART[key](p)), title: T(FOODS[key].name), note: this.effects(FOODS[key]), count: s.foods[key], run: () => { home.food = key; play('tap'); this.close(); } })))
      : [el('p', { className: 'empty' }, T('Dolap bomboş.', 'Nothing in here.')), el('button', { type: 'button', className: 'main', on: { click: () => this.shop('food') } }, T('Dükkâna git', 'Go to the shop'))]);
  }

  wardrobe(tab = 'sets') {
    const look = { mode: s.mode };
    const render = () => {
      const grid = tab === 'sets'
        ? Object.values(SETS).map((set) => {
          const missing = set.items.filter((key) => !s.wardrobe.includes(key)), level = Math.max(...set.items.map((key) => OUTFITS[key].level));
          const cost = Math.round(missing.reduce((sum, key) => sum + OUTFITS[key].price, 0) * SET_DISCOUNT), active = set.items.every((key) => s.outfit.includes(key)) && s.outfit.length === set.items.length;
          return this.card({ picture: portrait(92, { ...look, outfit: set.items }), title: T(set.name), cost, level, owned: !missing.length, active, run: () => { if (active) { s.outfit = []; play('pop'); } else if (!missing.length || this.buy(cost)) { s.wardrobe.push(...missing); s.stats.clothes = s.wardrobe.length; s.outfit = [...set.items]; play('happy'); this.home.act('SPINNING', 1.4); } this.again(render); this.hud(); } });
        })
        : Object.entries(OUTFITS).filter(([, item]) => item.slot === tab).map(([key, item]) => {
          const owned = s.wardrobe.includes(key);
          return this.card({ picture: portrait(92, { ...look, outfit: [key] }), title: T(item.name), cost: item.price, level: item.level, owned, active: s.outfit.includes(key), run: () => { if (!owned) { if (!this.buy(item.price)) return; s.wardrobe.push(key); s.stats.clothes = s.wardrobe.length; } store.wear(key); play('pop'); this.again(render); this.hud(); } });
        });
      this.panel(T('Gardırop', 'Wardrobe'), [this.tabs([['sets', T('Kombin', 'Sets')], ...Object.entries(SLOTS).map(([key, name]) => [key, T(name)])], tab, (key) => { tab = key; render(); }), el('div', { className: 'grid two' }, grid)]);
    };
    render();
  }

  seeds(index) {
    this.panel(T('Ne ekelim?', 'What shall we plant?'), el('div', { className: 'grid two' }, Object.entries(SEEDS).map(([key, seed]) => this.card({
      picture: art(92, .72, (p) => pot(p, key, 1, false, 1), 32), title: T(seed.name), cost: seed.price, level: seed.level,
      note: `${seed.minutes < 60 ? `${seed.minutes} ${T('dk', 'min')}` : `${seed.minutes / 60} ${T('saat', 'h')}`} · ${seed.food ? T(`${seed.count} adet`, `${seed.count} pieces`) : T(`${seed.coins} jeton`, `${seed.coins} coins`)}`,
      run: () => { if (this.buy(seed.price)) { this.home.plant(index, key); this.close(); this.toast(T('Sulamak için saksıya dokun', 'Tap the pot to water it')); } },
    }))));
  }

  games() {
    if (this.home.blocked()) return;
    this.panel(T('Mini oyunlar', 'Mini-games'), el('div', { className: 'grid two' }, Object.entries(GAMES).map(([key, game]) => {
      const node = this.card({ picture: el('span', { className: 'cover', style: `--a:${game.colors[0]};--b:${game.colors[1]}` }, art(84, 1.15, game.art)), title: T(game.name), note: s.best[key] ? T(`Rekor: ${s.best[key]}`, `Best: ${s.best[key]}`) : T('Henüz oynanmadı', 'Not played yet'), level: game.level, run: () => { this.close(); this.startGame(key); } });
      return node;
    })));
  }
  startGame(key) {
    if (s.energy < 6) { this.toast(T('Siko çok yorgun. Önce uyusun.', 'Siko is too tired. Bedtime first.')); play('no'); return; }
    this.onGame(key);
  }
  intro(key, begin, leave) {
    const game = GAMES[key];
    this.panel(T(game.name), [el('span', { className: 'cover big', style: `--a:${game.colors[0]};--b:${game.colors[1]}` }, art(120, 1.7, game.art)), el('p', { className: 'lead' }, T(game.help)), el('div', { className: 'row' }, el('button', { type: 'button', className: 'plain', on: { click: leave } }, T('Çık', 'Leave')), el('button', { type: 'button', className: 'main', on: { click: begin } }, T('Başla', 'Start')))], { className: 'small', closable: false });
    $('#panel .main').focus({ preventScroll: true });
  }
  result(round, record, again, leave) {
    this.panel(record ? T('Yeni rekor!', 'New record!') : T('Oyun bitti', 'Game over'), [
      portrait(120, { outfit: s.outfit, mode: s.mode }, record ? 'DANCING' : 'HAPPY', 1.3), el('p', { className: 'score' }, String(round.score)), el('p', { className: 'lead' }, T(`Rekor: ${s.best[round.key]}`, `Best: ${s.best[round.key]}`)),
      el('p', { className: 'reward' }, art(26, 1, (p) => coin(p, 0, 0, 12)), `+${round.coins}`),
      el('div', { className: 'row' }, el('button', { type: 'button', className: 'plain', on: { click: leave } }, T('Çık', 'Leave')), el('button', { type: 'button', className: 'main', on: { click: again } }, T('Tekrar', 'Again'))),
    ], { className: 'small', closable: false });
    $('#panel .main').focus({ preventScroll: true });
  }

  // Friends, talking and photos

  visits() {
    if (this.home.blocked()) return;
    const link = `${location.origin}${location.pathname}#ziyaret=${encodeCard({ name: s.name, level: s.level, outfit: s.outfit, mode: s.mode, wall: s.walls.salon || 'plain' })}`;
    const share = async () => {
      const text = T(`${s.name} seni bekliyor!`, `${s.name} is waiting for you!`);
      try { if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: 'Siko', text, url: link }); else { await navigator.clipboard.writeText(link); this.toast(T('Bağlantı kopyalandı', 'Link copied')); } }
      catch (error) { if (error.name !== 'AbortError') { field.hidden = false; field.select(); } }
    };
    const field = el('input', { className: 'link', readOnly: true, hidden: true, value: link, 'aria-label': T('Ziyaret bağlantısı', 'Visit link') });
    this.panel(T('Ziyaret', 'Visit'), [
      el('button', { type: 'button', className: 'neighbor', on: { click: () => { this.close(); this.home.startVisit({ piko: true, name: 'Piko' }); } } }, art(104, .72, (p) => drawPiko(p, makePose(), 'IDLE', 0, 0, {}), 40), el('span', {}, el('b', {}, 'Piko'), el('small', {}, T('Bahçe komşusu. Siko ona biraz fazla bulaşıyor.', 'The neighbor. Siko picks on Piko a little too much.')))),
      el('div', { className: 'invite' }, portrait(96, { outfit: s.outfit, mode: s.mode }, 'HAPPY'), el('p', {}, T('Bağlantını gönder, arkadaşın Siko’nu kendi ekranında ziyaret etsin.', 'Send your link and a friend can visit your Siko.'))),
      el('button', { type: 'button', className: 'main', on: { click: share } }, icon('share'), T('Bağlantını paylaş', 'Share your link')), field,
    ]);
  }

  async talk() {
    if (this.home.blocked()) return;
    if (this.parrot.active) { this.parrot.stop(); this.tray(); return; }
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { this.toast(T('Bu tarayıcı mikrofonu desteklemiyor.', 'This browser has no microphone support.')); return; }
    this.toast(T('Konuş, Siko tekrar etsin. Ses cihazından çıkmaz.', 'Say something and Siko repeats it. Audio stays on your device.'));
    try { await this.parrot.start(); } catch { this.toast(T('Mikrofon izni verilmedi.', 'Microphone access was not allowed.')); }
    this.tray();
  }

  photo() {
    const canvas = this.home.snapshot();
    play('shutter'); store.bump('photos'); this.badge();
    const flash = $('#flash'); flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go');
    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob), file = new File([blob], `${s.name}.png`, { type: 'image/png' }), shares = navigator.canShare?.({ files: [file] }) && matchMedia('(pointer: coarse)').matches;
      this.panel(T('Fotoğraf', 'Photo'), [el('img', { className: 'photo', src: url, alt: T(`${s.name} poz veriyor`, `${s.name} strikes a pose`) }), el('div', { className: 'row' }, el('a', { className: 'main', href: url, download: `${s.name}.png` }, T('İndir', 'Download')), shares && el('button', { type: 'button', className: 'plain', on: { click: () => navigator.share({ files: [file] }).catch(() => {}) } }, T('Paylaş', 'Share')))]);
    });
  }

  // Profile, goals and settings

  profile(tab = 'goals') {
    const render = () => {
      const days = Math.floor((Date.now() / 1000 - s.born) / 86400), number = (value) => Math.round(value || 0).toLocaleString(language());
      const pages = {
        goals: () => el('ul', { className: 'goals' }, Object.entries(ACHIEVEMENTS).sort(([a, x], [b, y]) => rank(a, x) - rank(b, y)).map(([key, goal]) => {
          const value = min(goal.target, s.stats[goal.stat] || 0), claimed = s.claimed.includes(key), ready = value >= goal.target && !claimed;
          return el('li', { className: claimed ? 'done' : '' }, el('span', {}, el('b', {}, T(goal.name)), el('progress', { max: goal.target, value }), el('small', {}, `${number(value)} / ${number(goal.target)}`)),
            claimed ? el('small', { className: 'tick' }, T('Alındı', 'Claimed')) : el('button', { type: 'button', className: ready ? 'main' : 'plain', disabled: !ready, on: { click: () => { s.claimed.push(key); store.earn(goal.coins); play('coin'); this.again(render); this.hud(); } } }, price(goal.coins)));
        })),
        stats: () => el('dl', { className: 'stats' }, [
          [T('Yaş', 'Age'), T(`${days} gün`, `${days} days`)], [T('Kilo', 'Weight'), `${Math.round(4 + s.level * .3 + s.fat * .08)} kg`], [T('Temizlik', 'Cleanliness'), `%${Math.round(s.clean)}`], [T('Yenen yemek', 'Meals'), number(s.stats.fed)], [T('Banyo', 'Baths'), number(s.stats.washed)],
          [T('Temizlenen kaka', 'Droppings cleaned'), number(s.stats.poops)], [T('Sevilme', 'Cuddles'), number(s.stats.petted)], [T('Oynanan oyun', 'Games played'), number(s.stats.played)], [T('Kazanılan jeton', 'Coins earned'), number(s.stats.earned)], [T('Hasat', 'Harvests'), number(s.stats.harvested)], [T('Zorbalık', 'Pranks'), number(s.stats.bullied)],
        ].map(([name, value]) => [el('dt', {}, name), el('dd', {}, value)]).flat()),
        settings: () => this.settings(render),
      };
      this.panel(s.name, [
        el('div', { className: 'who' }, portrait(100, { outfit: s.outfit, mode: s.mode, fat: s.fat / 100 }), el('div', {}, el('b', {}, T(`Seviye ${s.level}`, `Level ${s.level}`)), el('progress', { max: LEVEL_XP(s.level), value: s.xp }), el('small', {}, `${s.xp} / ${LEVEL_XP(s.level)} ${T('DP', 'XP')}`))),
        this.tabs([['goals', T('Başarımlar', 'Goals')], ['stats', T('İstatistik', 'Stats')], ['settings', T('Ayarlar', 'Settings')]], tab, (key) => { tab = key; render(); }), pages[tab](),
      ]);
    };
    const rank = (key, goal) => s.claimed.includes(key) ? 2 : (s.stats[goal.stat] || 0) >= goal.target ? 0 : 1;
    render();
  }
  settings(render) {
    const toggle = (key, label) => el('label', { className: 'toggle' }, label, el('input', { type: 'checkbox', role: 'switch', checked: s[key], on: { change: (event) => { s[key] = event.target.checked; store.store(); this.onSound(); play('tap'); } } }));
    const name = el('input', { type: 'text', maxLength: 14, value: s.name, id: 'name', autocomplete: 'off', on: { change: (event) => { s.name = event.target.value.trim() || 'Siko'; store.store(); this.again(render); } } });
    let armed = false;
    const reset = el('button', { type: 'button', className: 'plain danger', on: { click: () => { if (armed) store.reset(); else { armed = true; reset.textContent = T('Emin misin? Her şey silinir. Silmek için tekrar dokun.', 'Are you sure? Everything will be erased. Tap again to erase.'); } } } }, T('Baştan başla', 'Start over'));
    return el('div', { className: 'settings' }, el('label', { htmlFor: 'name' }, T('İsim', 'Name')), name, toggle('sound', T('Ses', 'Sound')), toggle('music', T('Müzik', 'Music')),
      el('div', { className: 'toggle' }, T('Dil', 'Language'), el('span', { className: 'row' }, [['tr', 'Türkçe'], ['en', 'English']].map(([key, label]) => el('button', { type: 'button', className: language() === key ? 'main' : 'plain', on: { click: () => { s.language = key; setLanguage(key); store.store(); location.reload(); } } }, label)))),
      el('p', { className: 'fine' }, T('Kayıt bu tarayıcıda tutulur. Tarayıcı verisini silersen Siko da gider.', 'The save lives in this browser. Clearing browser data also removes Siko.')), reset);
  }

  // Events

  levelUp(level) {
    const coins = 20 + level * 5; store.earn(coins); play('level');
    const news = [...Object.entries(FOODS).map(([key, item]) => [item, art(48, .85, (p) => FOOD_ART[key](p))]), ...Object.values(POTIONS).map((item) => [item, art(48, .8, (p) => potion(p, item.colors, 1))]), ...Object.entries(OUTFITS).map(([key, item]) => [item, () => portrait(48, { outfit: [key] })]), ...Object.values(GAMES).map((item) => [item, art(48, .85, item.art)]), ...Object.entries(BALLS).map(([key, item]) => [item, art(48, .9, (p) => BALL_ART[key](p))])].filter(([item]) => item.level === level).slice(0, 8);
    this.panel(T(`Seviye ${level}!`, `Level ${level}!`), [portrait(130, { outfit: s.outfit, mode: s.mode }, 'DANCING', 1.2), el('p', { className: 'reward' }, art(26, 1, (p) => coin(p, 0, 0, 12)), `+${coins}`), news.length ? el('p', { className: 'lead' }, T('Yeni açılanlar', 'Now available')) : null, el('div', { className: 'news' }, news.map(([item, picture]) => el('span', { title: T(item.name) }, typeof picture === 'function' ? picture() : picture))), el('button', { type: 'button', className: 'main', on: { click: () => this.close() } }, T('Harika!', 'Great!'))], { className: 'small' });
    this.hud();
  }
  daily() {
    if (s.lastGift === store.today()) return false;
    s.streak = s.lastGift === store.today(-1) ? s.streak % DAILY.length + 1 : 1;
    s.lastGift = store.today();
    const coins = DAILY[s.streak - 1];
    store.earn(coins); store.store(); this.hud();
    this.panel(T('Günlük hediye', 'Daily gift'), [art(120, 2, (p) => gift(p)), el('ol', { className: 'days' }, DAILY.map((value, i) => el('li', { className: i + 1 < s.streak ? 'past' : i + 1 === s.streak ? 'now' : '' }, el('small', {}, T(`${i + 1}. gün`, `Day ${i + 1}`)), price(value)))), el('p', { className: 'lead' }, T(`+${coins} jeton. Yarın yine gel.`, `+${coins} coins. Come back tomorrow.`)), el('button', { type: 'button', className: 'main', on: { click: () => { play('coin'); this.close(); } } }, T('Al', 'Take it'))], { className: 'small' });
    return true;
  }
}

/** A visiting card for the link. It carries only the look, never the save. */
export const encodeCard = (card) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([card.name, card.level, card.outfit, card.mode, card.wall])))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export function decodeCard(code) {
  try {
    const [name, level, outfit, mode, wall] = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), (char) => char.charCodeAt(0))));
    const slots = new Set();
    return {
      name: String(name).slice(0, 14) || 'Siko', level: Number.isFinite(level) ? Math.max(1, Math.floor(level)) : 1,
      outfit: (Array.isArray(outfit) ? outfit : []).filter((key) => Object.hasOwn(OUTFITS, key) && !slots.has(OUTFITS[key].slot) && slots.add(OUTFITS[key].slot)),
      mode: Object.hasOwn(MODE_NAMES, mode) ? mode : 'normal', wall: Object.hasOwn(WALLS, wall) ? wall : 'plain',
    };
  } catch { return null; }
}
