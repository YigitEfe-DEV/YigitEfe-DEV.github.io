// Starts the game, fits the phone to the window and runs the clock.
import { Painter } from './paint.js';
import { Home } from './home.js';
import { Round } from './games.js';
import { $, decodeCard, Ui } from './ui.js';
import { setLanguage, T } from './i18n.js';
import { hushMusic, play, unlock } from './sound.js';
import * as store from './state.js';

const { s } = store;
if (s.language) setLanguage(s.language); else setLanguage((navigator.language || 'tr').startsWith('tr') ? 'tr' : 'en');
for (const node of document.querySelectorAll('[data-en]')) if (T(false, true)) node.textContent = node.dataset.en;
for (const node of document.querySelectorAll('[data-label-en]')) if (T(false, true)) node.setAttribute('aria-label', node.dataset.labelEn);

const canvas = $('#view'), painter = new Painter(canvas.getContext('2d')), phone = $('#phone');
let scale = 1, height = 800, fitted = 0, round = null, last = 0, asleep = false, sinceStore = 0, sinceSecond = 1;
store.advance();
const ui = new Ui(), home = new Home(ui);
ui.home = home;

function fit() {
  const width = innerWidth, high = innerHeight, framed = width > 520 || width > high;
  fitted = width;
  phone.classList.toggle('framed', framed);
  height = framed ? 800 : Math.max(560, Math.round(390 * high / width));
  scale = framed ? Math.min(1.25, (high - 32) / (height + 28)) : width / 390;
  phone.style.setProperty('--scale', scale);
  phone.style.setProperty('--height', `${height}px`);
  const density = Math.min(3, (devicePixelRatio || 1) * scale);
  canvas.width = Math.round(390 * density); canvas.height = Math.round(height * density);
  canvas.style.height = `${height}px`;
  home.H = height;
}
// Phones resize the page when the address bar moves. A running game waits for its end.
addEventListener('resize', () => { if (!round) fit(); else if (Math.abs(innerWidth - fitted) > 1) { stopGame(); fit(); } });
fit();

// Pointer

const point = (event) => { const box = canvas.getBoundingClientRect(); return [(event.clientX - box.left) * 390 / box.width, (event.clientY - box.top) * height / box.height]; };
let active = null;
const target = () => round ? round.done ? null : round.play : home;
canvas.addEventListener('pointerdown', (event) => {
  unlock();
  if (active !== null || event.button) return;
  active = event.pointerId; canvas.setPointerCapture(active);
  target()?.down?.(...point(event));
});
addEventListener('pointermove', (event) => { if (event.pointerId === active || (active === null && event.pointerType === 'mouse' && !round)) target()?.move?.(...point(event)); });
for (const name of ['pointerup', 'pointercancel']) addEventListener(name, (event) => { if (event.pointerId !== active) return; active = null; target()?.up?.(...point(event)); });
ui.onLift = (event, kind) => {
  unlock();
  if (active !== null || event.button) return;
  const [x, y] = point(event), from = [x, y];
  active = event.pointerId;
  home.lift(kind, x, y);
  // A tap feeds as well.
  const end = (up) => { if (up.pointerId !== event.pointerId) return; removeEventListener('pointerup', end); const [a, b] = point(up); if (Math.hypot(a - from[0], b - from[1]) < 10) home.give(kind); };
  addEventListener('pointerup', end);
};
canvas.addEventListener('contextmenu', (event) => event.preventDefault());
addEventListener('pointerdown', unlock);

// Keyboard

const keys = {};
const NAMES = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump' };
addEventListener('keydown', (event) => {
  unlock();
  if (event.key === 'Escape') { if (ui.open) ui.close(); else if (round) stopGame(); else if (home.visit) home.endVisit(); return; }
  if (event.target.closest?.('input, [role=tablist]')) return;
  const name = NAMES[event.code];
  if (!name || ui.open) return;
  if (round) { event.preventDefault(); if (!keys[name] && name === 'jump') keys.pressed = true; keys[name] = true; } else if (!event.repeat && !asleep) { if (name === 'left') home.go(-1); if (name === 'right') home.go(1); }
});
addEventListener('keyup', (event) => { const name = NAMES[event.code]; if (name) { keys[name] = false; keys.released = true; } });

// Games

ui.onGame = (key) => {
  const begin = () => {
    ui.close(true);
    round = new Round(key, height, home.look, finish); round.hero.act('HAPPY', .6, 0);
    phone.classList.add('playing'); $('#score').textContent = '0';
  };
  const finish = (done) => {
    const record = done.score > (s.best[key] || 0);
    if (record) s.best[key] = done.score;
    store.earn(done.coins); store.bump('played'); store.change({ fun: 14, energy: -5, food: -2, clean: -2 }); store.gain(4 + Math.min(16, Math.round(done.coins / 3)));
    store.store(); play(record ? 'level' : 'coin'); ui.hud();
    // A new level may have opened its own panel. Show the result first, the level afterwards.
    const levels = pending.splice(0), after = () => { for (const level of levels) ui.levelUp(level); };
    ui.result(done, record, () => { after(); if (!levels.length) begin(); else leave(); }, () => { leave(); after(); });
  };
  const leave = () => { ui.close(true); stopGame(); };
  ui.bubble(''); hushMusic(key === 'melody');
  round = new Round(key, height, home.look, null);
  phone.classList.add('playing');
  const preview = round; preview.idle = true;
  ui.intro(key, begin, leave);
};
function stopGame() { round = null; phone.classList.remove('playing'); hushMusic(false); for (const name in keys) keys[name] = false; if (ui.open) ui.close(true); fit(); ui.room(); }
$('#quit').onclick = () => { play('tap'); stopGame(); };

const pending = [];
store.on('level', (level) => { pending.push(level); });
store.on('coins', () => ui.hud());

// The phone itself

function lock(value) { asleep = value; $('#lock').hidden = !value; if (value) store.store(); hushMusic(value); (value ? $('#lock') : $('#power')).focus({ preventScroll: true }); tellTime(); }
$('#power').onclick = () => { play('lamp'); lock(!asleep); };
$('#lock').onclick = () => { play('lamp'); lock(false); };
ui.onSound = () => { $('#volume').setAttribute('aria-pressed', String(s.sound)); };
$('#volume').onclick = () => { s.sound = !s.sound; store.store(); ui.onSound(); play('tap'); ui.toast(s.sound ? T('Ses açık', 'Sound on') : T('Ses kapalı', 'Sound off')); };
ui.onSound();
function tellTime() {
  const now = new Date(), time = now.toLocaleTimeString(document.documentElement.lang, { hour: '2-digit', minute: '2-digit' });
  for (const node of document.querySelectorAll('.time')) node.textContent = time;
  $('#date').textContent = now.toLocaleDateString(document.documentElement.lang, { weekday: 'long', day: 'numeric', month: 'long' });
  $('#battery').style.setProperty('--charge', `${Math.round(s.energy)}%`);
  $('#news').textContent = s.food < 25 ? T(`${s.name} acıktı.`, `${s.name} is hungry.`) : s.energy < 20 ? T(`${s.name} uykulu.`, `${s.name} is sleepy.`) : s.clean < 30 ? T(`${s.name} kokuyor.`, `${s.name} smells.`) : T(`${s.name} seni özledi.`, `${s.name} misses you.`);
}

// Frames

function frame(at) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (at - last) / 1000); last = at;
  if ((sinceSecond += dt) >= 1) {
    sinceSecond = 0; store.advance(); tellTime();
    if (!round) { ui.hud(); if (!ui.open && !home.queue.length && pending.length) ui.levelUp(pending.shift()); }
  }
  if ((sinceStore += dt) > 8) { sinceStore = 0; store.store(); }
  if (asleep) return;
  painter.c.setTransform(canvas.width / 390, 0, 0, canvas.width / 390, 0, 0);
  painter.c.globalAlpha = 1;
  if (round) {
    if (!round.idle) { round.tick(dt, keys); keys.pressed = keys.released = false; } else round.hero.tick(round.t, dt), round.guest.tick(round.t, dt);
    if (!round) return;
    round.play.draw(painter);
    $('#score').textContent = round.score;
  } else { home.tick(dt); home.draw(painter); ui.placeBubble(); }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) store.store(); else store.advance(); });
addEventListener('pagehide', store.store);

ui.room(); tellTime();
function arrive() {
  const card = location.hash.startsWith('#ziyaret=') && decodeCard(location.hash.slice(9));
  if (!card) return false;
  history.replaceState(null, '', location.pathname);
  if (s.asleep) { ui.toast(T('Önce Siko’yu uyandır, sonra ziyarete git.', 'Wake Siko up before going on a visit.')); return true; }
  home.startVisit(card);
  return true;
}
addEventListener('hashchange', arrive);
if (!arrive() && !ui.daily()) home.say(s.greeted ? T('Beni özledin mi?', 'Did you miss me?') : T('Merhaba, ben Siko!', 'Hi, I am Siko!'));
s.greeted = true;
requestAnimationFrame((at) => { last = at; frame(at); });
