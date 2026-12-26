// The save: Siko's needs, belongings and progress. It lives in this browser only.
import { BALLS, FOODS, LEVEL_XP, MODE_NAMES, OUTFITS, POTIONS, SEEDS, WALLS } from './data.js';
import { ROOM_KEYS } from './rooms.js';

const KEY = 'siko-pocket';
const HOUR = 3600;
export const NEEDS = ['food', 'health', 'fun', 'energy'];
const now = () => Date.now() / 1000;

const fresh = () => ({
  name: 'Siko', coins: 100, level: 1, xp: 0, born: now(), last: now(),
  food: 62, health: 90, fun: 60, energy: 80, clean: 64, fat: 0, asleep: false,
  mode: 'normal', outfit: [], wardrobe: [], foods: { apple: 2, bread: 2, tea: 1, egg: 1 }, potions: {},
  balls: ['red'], ball: 'red', papers: ['plain'], walls: {}, pots: [null, null, null], poops: [], due: [], meals: 0,
  stats: {}, claimed: [], best: {}, streak: 0, lastGift: '', likes: 0, sound: true, music: true, language: '', greeted: false,
});

export const s = load();
const listeners = { level: () => {}, coins: () => {} };
export const on = (name, listener) => { listeners[name] = listener; };

function load() {
  const base = fresh();
  let raw;
  try { raw = JSON.parse(localStorage.getItem(KEY)); } catch { raw = null; }
  if (!raw || typeof raw !== 'object') return base;
  const known = (list, catalog) => Array.isArray(list) ? [...new Set(list)].filter((key) => Object.hasOwn(catalog, key)) : [];
  const counts = (map, catalog) => Object.fromEntries(Object.entries(map || {}).filter(([key, n]) => Object.hasOwn(catalog, key) && n > 0).map(([key, n]) => [key, Math.min(999, Math.floor(n))]));
  const save = { ...base };
  for (const key in base) if (typeof raw[key] === typeof base[key] && raw[key] !== null) save[key] = raw[key];
  for (const key of ['coins', 'level', 'xp', 'born', 'last', 'meals', 'streak', 'likes']) if (!(Number.isFinite(save[key]) && save[key] >= 0)) save[key] = base[key];
  for (const key of [...NEEDS, 'clean', 'fat']) save[key] = Number.isFinite(save[key]) ? limit(save[key]) : base[key];
  save.level = Math.max(1, Math.floor(save.level));
  save.name = String(save.name).slice(0, 14) || 'Siko';
  save.wardrobe = known(raw.wardrobe, OUTFITS);
  save.outfit = known(raw.outfit, OUTFITS).filter((key) => save.wardrobe.includes(key));
  save.balls = [...new Set(['red', ...known(raw.balls, BALLS)])];
  save.papers = [...new Set(['plain', ...known(raw.papers, WALLS)])];
  save.walls = Object.fromEntries(Object.entries(save.walls).filter(([room, key]) => ROOM_KEYS.includes(room) && save.papers.includes(key)));
  if (!save.balls.includes(save.ball)) save.ball = 'red';
  if (!Object.hasOwn(MODE_NAMES, save.mode)) save.mode = 'normal';
  save.foods = counts(raw.foods, FOODS);
  save.potions = counts(raw.potions, POTIONS);
  save.pots = [0, 1, 2].map((i) => { const pot = raw.pots?.[i]; return pot && Object.hasOwn(SEEDS, pot.seed) && Number.isFinite(pot.grown) && Number.isFinite(pot.water) ? pot : null; });
  save.poops = (Array.isArray(raw.poops) ? raw.poops : []).filter((poop) => Number.isFinite(poop?.x) && ROOM_KEYS.includes(poop.room)).slice(0, 6);
  save.due = (Array.isArray(raw.due) ? raw.due : []).filter(Number.isFinite).slice(0, 6);
  save.claimed = Array.isArray(raw.claimed) ? raw.claimed : [];
  return save;
}

let frozen = false;
export function store() {
  if (frozen) return;
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* Private windows may refuse storage. The game still runs. */ }
}
export function reset() { frozen = true; localStorage.removeItem(KEY); location.reload(); }

export function limit(value) { return Math.max(0, Math.min(100, value)); }
export function change(effects) { for (const key in effects) s[key] = limit(s[key] + effects[key]); }
export function bump(stat, by = 1) { s.stats[stat] = (s.stats[stat] || 0) + by; }

export function earn(coins) {
  s.coins += coins;
  bump('earned', coins);
  listeners.coins(coins);
}
export function pay(price) {
  if (s.coins < price) return false;
  s.coins -= price;
  listeners.coins(-price);
  return true;
}
export function gain(xp) {
  s.xp += xp;
  while (s.xp >= LEVEL_XP(s.level)) {
    s.xp -= LEVEL_XP(s.level);
    s.level += 1;
    s.stats.level = s.level;
    listeners.level(s.level);
  }
}

/** Let time pass, both while playing and after a break. */
export function advance() {
  const end = now();
  // A clock that was set back must not freeze the needs.
  let left = Math.min(Math.max(0, end - s.last), 7 * 24 * HOUR);
  let clock = end - left;
  while (left > 0) {
    const step = Math.min(left, 60), h = step / HOUR;
    const poor = [s.food < 12, s.clean < 12, s.energy < 5].filter(Boolean).length;
    change({
      food: -(s.asleep ? 4 : 9) * h, fun: -(s.asleep ? 2 : 11) * h, energy: (s.asleep ? 150 : -7) * h,
      clean: -(5 + 5 * s.poops.length) * h, fat: -1.5 * h, health: (poor ? -6 * poor : 4) * h,
    });
    clock += step;
    while (s.due.length && s.due[0] <= clock) {
      s.due.shift();
      if (s.poops.length < 6) s.poops.push({ x: 40 + Math.random() * 310, room: s.asleep ? 'bedroom' : room() });
    }
    for (const pot of s.pots) if (pot && pot.water > 0) {
      const grow = Math.min(step, pot.water);
      pot.water -= grow;
      pot.grown += grow;
    }
    left -= step;
  }
  s.last = end;
}
let room = () => ROOM_KEYS[Math.floor(Math.random() * ROOM_KEYS.length)];
export const setRoomSource = (source) => { room = source; };

/** From 0 (just planted) to 1 (ripe). Every pot asks for water twice. */
export const growth = (pot) => Math.min(1, pot.grown / (SEEDS[pot.seed].minutes * 60));
export const thirsty = (pot) => pot.water <= 0 && growth(pot) < 1;
export const waterPot = (pot) => { pot.water = SEEDS[pot.seed].minutes * 30 + 1; };

export const add = (shelf, key, count = 1) => { s[shelf][key] = (s[shelf][key] || 0) + count; };
export function take(shelf, key) {
  if (!s[shelf][key]) return false;
  if (!--s[shelf][key]) delete s[shelf][key];
  return true;
}
/** One piece per slot. */
export function wear(key) {
  if (s.outfit.includes(key)) s.outfit = s.outfit.filter((item) => item !== key);
  else s.outfit = [...s.outfit.filter((item) => OUTFITS[item].slot !== OUTFITS[key].slot), key];
}
export const today = (offset = 0) => { const date = new Date(Date.now() + offset * 864e5); return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`; };
