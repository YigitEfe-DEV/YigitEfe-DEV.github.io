// Everything that can be bought, unlocked or earned. Names are [Turkish, English].

/** key: [name, price, fill, health, fun, energy, fat, level] */
const FOODS_RAW = {
  bread: [['Simit', 'Simit'], 3, 14, 1, 4, 4, 2, 1],
  egg: [['Sahanda yumurta', 'Fried egg'], 4, 16, 3, 3, 4, 2, 1],
  apple: [['Elma', 'Apple'], 2, 8, 6, 2, 1, -1, 1],
  banana: [['Muz', 'Banana'], 3, 10, 4, 4, 3, 0, 1],
  carrot: [['Havuç', 'Carrot'], 2, 7, 8, 0, 1, -2, 1],
  soup: [['Mercimek çorbası', 'Lentil soup'], 5, 18, 7, 3, 2, 0, 2],
  beans: [['Kuru fasulye', 'Bean stew'], 7, 28, 3, 6, 4, 2, 2],
  tea: [['Çay', 'Tea'], 1, 2, 1, 5, 5, 0, 1],
  ayran: [['Ayran', 'Ayran'], 2, 5, 4, 3, 1, 0, 2],
  donut: [['Donut', 'Donut'], 5, 12, -3, 14, 5, 5, 2],
  icecream: [['Dondurma', 'Ice cream'], 6, 10, -2, 18, 3, 4, 3],
  broccoli: [['Brokoli', 'Broccoli'], 4, 9, 14, -5, 1, -4, 3],
  strawberry: [['Çilek', 'Strawberry'], 4, 7, 7, 8, 1, -1, 3],
  coffee: [['Türk kahvesi', 'Turkish coffee'], 4, 1, -1, 5, 20, 0, 4],
  lahmacun: [['Lahmacun', 'Lahmacun'], 9, 26, -1, 12, 4, 4, 4],
  pizza: [['Pizza', 'Pizza'], 9, 24, -4, 16, 4, 6, 5],
  watermelon: [['Karpuz', 'Watermelon'], 6, 12, 8, 10, 2, -1, 5],
  chocolate: [['Çikolata', 'Chocolate'], 5, 8, -3, 16, 8, 5, 5],
  burger: [['Burger', 'Burger'], 11, 34, -5, 16, 5, 7, 6],
  wrap: [['Dürüm', 'Wrap'], 11, 36, -2, 14, 5, 5, 7],
  baklava: [['Baklava', 'Baklava'], 13, 14, -4, 26, 9, 7, 8],
  cake: [['Yaş pasta', 'Birthday cake'], 18, 22, -6, 34, 8, 9, 10],
};
export const FOODS = Object.fromEntries(Object.entries(FOODS_RAW).map(
  ([key, [name, price, food, health, fun, energy, fat, level]]) => [key, { key, name, price, food, health, fun, energy, fat, level }]));

/** Potions either change the needs or switch the mode. */
export const POTIONS = {
  heal: { name: ['Şifa iksiri', 'Health potion'], price: 25, level: 1, colors: ['#ff8c96', '#d92f4b'], effect: { health: 100 } },
  power: { name: ['Enerji iksiri', 'Energy potion'], price: 25, level: 2, colors: ['#ffe36b', '#f0a013'], effect: { energy: 100 } },
  slim: { name: ['Zayıflama iksiri', 'Slimming potion'], price: 30, level: 2, colors: ['#a9ec7f', '#4ba83c'], effect: { fat: -100 } },
  joy: { name: ['Neşe iksiri', 'Joy potion'], price: 25, level: 3, colors: ['#ffb1e1', '#e05aa8'], effect: { fun: 100 } },
  baby: { name: ['Bebek iksiri', 'Baby potion'], price: 60, level: 3, colors: ['#ffe0c2', '#e2a26d'], mode: 'baby' },
  angry: { name: ['Öfke iksiri', 'Anger potion'], price: 60, level: 4, colors: ['#ff9a62', '#c22a24'], mode: 'angry' },
  ice: { name: ['Buz iksiri', 'Ice potion'], price: 80, level: 5, colors: ['#e0fbff', '#5a9fd6'], mode: 'ice' },
  zombie: { name: ['Zombi iksiri', 'Zombie potion'], price: 80, level: 6, colors: ['#c4e08e', '#5f7f42'], mode: 'zombie' },
  ninja: { name: ['Ninja iksiri', 'Ninja potion'], price: 100, level: 7, colors: ['#7f829c', '#232431'], mode: 'ninja' },
  ghost: { name: ['Hayalet iksiri', 'Ghost potion'], price: 100, level: 8, colors: ['#ffffff', '#b3c4ee'], mode: 'ghost' },
  hero: { name: ['Kahraman iksiri', 'Hero potion'], price: 120, level: 9, colors: ['#ff6a74', '#2f62c9'], mode: 'hero' },
  robot: { name: ['Robot iksiri', 'Robot potion'], price: 120, level: 10, colors: ['#e4ebf2', '#6a7889'], mode: 'robot' },
  space: { name: ['Uzay iksiri', 'Space potion'], price: 150, level: 11, colors: ['#b79fff', '#38307f'], mode: 'space' },
  party: { name: ['Parti iksiri', 'Party potion'], price: 150, level: 12, colors: ['#ff8ac2', '#58b6ff'], mode: 'party' },
  unicorn: { name: ['Unicorn iksiri', 'Unicorn potion'], price: 180, level: 13, colors: ['#ffd1ec', '#a9b8ff'], mode: 'unicorn' },
  golden: { name: ['Altın iksiri', 'Golden potion'], price: 300, level: 15, colors: ['#fff0a0', '#d8920f'], mode: 'golden' },
};
/** Returns Siko to the normal look. Always free. */
export const MODE_NAMES = {
  normal: ['Normal', 'Normal'], baby: ['Bebek', 'Baby'], angry: ['Öfkeli', 'Angry'], ice: ['Buz', 'Ice'], zombie: ['Zombi', 'Zombie'],
  ninja: ['Ninja', 'Ninja'], ghost: ['Hayalet', 'Ghost'], hero: ['Süper kahraman', 'Superhero'], robot: ['Robot', 'Robot'],
  space: ['Uzay', 'Space'], party: ['Parti', 'Party'], unicorn: ['Unicorn', 'Unicorn'], golden: ['Altın', 'Golden'],
};

const outfit = (slot, price, level, ...name) => ({ slot, price, level, name });
export const SLOTS = { head: ['Baş', 'Head'], face: ['Yüz', 'Face'], neck: ['Boyun', 'Neck'], back: ['Sırt', 'Back'], legs: ['Alt', 'Legs'] };
export const OUTFITS = {
  leaf: outfit('head', 10, 1, 'Yaprak toka', 'Leaf clip'),
  paper: outfit('head', 25, 1, 'Tuvalet kâğıdı', 'Paper roll'),
  cap: outfit('head', 40, 2, 'Şapka', 'Cap'),
  partyhat: outfit('head', 35, 2, 'Parti şapkası', 'Party hat'),
  beanie: outfit('head', 45, 3, 'Bere', 'Beanie'),
  plunger: outfit('head', 50, 3, 'Pompa', 'Plunger'),
  chef: outfit('head', 60, 4, 'Aşçı şapkası', 'Chef hat'),
  santa: outfit('head', 70, 4, 'Noel şapkası', 'Santa hat'),
  cowboy: outfit('head', 80, 5, 'Kovboy şapkası', 'Cowboy hat'),
  headphones: outfit('head', 90, 5, 'Kulaklık', 'Headphones'),
  wizard: outfit('head', 100, 6, 'Büyücü şapkası', 'Wizard hat'),
  pirate: outfit('head', 100, 7, 'Korsan şapkası', 'Pirate hat'),
  viking: outfit('head', 120, 8, 'Viking miğferi', 'Viking helmet'),
  halo: outfit('head', 150, 9, 'Hale', 'Halo'),
  crown: outfit('head', 250, 10, 'Taç', 'Crown'),
  glasses: outfit('face', 25, 1, 'Gözlük', 'Glasses'),
  moustache: outfit('face', 30, 2, 'Bıyık', 'Moustache'),
  clown: outfit('face', 30, 2, 'Palyaço burnu', 'Clown nose'),
  eyepatch: outfit('face', 40, 3, 'Göz bandı', 'Eyepatch'),
  sunglasses: outfit('face', 60, 4, 'Güneş gözlüğü', 'Sunglasses'),
  hearts: outfit('face', 65, 5, 'Kalpli gözlük', 'Heart glasses'),
  monocle: outfit('face', 80, 6, 'Monokl', 'Monocle'),
  pixel: outfit('face', 120, 8, 'Piksel gözlük', 'Pixel shades'),
  bowtie: outfit('neck', 25, 1, 'Papyon', 'Bow tie'),
  tie: outfit('neck', 35, 2, 'Kravat', 'Tie'),
  scarf: outfit('neck', 40, 3, 'Atkı', 'Scarf'),
  medal: outfit('neck', 90, 6, 'Madalya', 'Medal'),
  chain: outfit('neck', 140, 8, 'Altın zincir', 'Gold chain'),
  balloon: outfit('back', 30, 2, 'Balon', 'Balloon'),
  cape: outfit('back', 80, 5, 'Pelerin', 'Cape'),
  batwings: outfit('back', 130, 7, 'Yarasa kanadı', 'Bat wings'),
  wings: outfit('back', 150, 9, 'Melek kanadı', 'Angel wings'),
  shorts: outfit('legs', 30, 1, 'Şort', 'Shorts'),
  trousers: outfit('legs', 60, 3, 'Pantolon', 'Trousers'),
  tutu: outfit('legs', 70, 5, 'Tütü', 'Tutu'),
  duck: outfit('legs', 80, 6, 'Ördek simit', 'Duck ring'),
};
export const SETS = {
  king: { name: ['Kral', 'King'], items: ['crown', 'medal', 'cape'] },
  rapper: { name: ['Rapçi', 'Rapper'], items: ['cap', 'pixel', 'chain'] },
  wizard: { name: ['Büyücü', 'Wizard'], items: ['wizard', 'glasses', 'cape'] },
  pirate: { name: ['Korsan', 'Pirate'], items: ['pirate', 'eyepatch', 'trousers'] },
  cowboy: { name: ['Kovboy', 'Cowboy'], items: ['cowboy', 'moustache', 'scarf'] },
  angel: { name: ['Melek', 'Angel'], items: ['halo', 'wings'] },
  vampire: { name: ['Vampir', 'Vampire'], items: ['monocle', 'bowtie', 'batwings'] },
  clown: { name: ['Palyaço', 'Clown'], items: ['partyhat', 'clown', 'bowtie', 'balloon'] },
  beach: { name: ['Tatilci', 'Beachgoer'], items: ['sunglasses', 'duck'] },
  ballet: { name: ['Balerin', 'Ballerina'], items: ['hearts', 'tutu'] },
  chef: { name: ['Aşçı', 'Chef'], items: ['chef', 'moustache', 'tie'] },
  santa: { name: ['Noel Siko', 'Santa'], items: ['santa', 'scarf', 'trousers'] },
};
export const SET_DISCOUNT = .8;

export const BALLS = {
  red: { name: ['Kırmızı top', 'Red ball'], price: 0, level: 1 },
  soccer: { name: ['Futbol topu', 'Football'], price: 40, level: 2 },
  basket: { name: ['Basketbol topu', 'Basketball'], price: 60, level: 4 },
  beach: { name: ['Plaj topu', 'Beach ball'], price: 60, level: 5 },
  melon: { name: ['Karpuz top', 'Melon ball'], price: 90, level: 7 },
  planet: { name: ['Gezegen', 'Planet'], price: 140, level: 9 },
};

/** Two wall colors, a floor and a pattern. The first one comes with the house. */
const wall = (price, level, colors, pattern, ...name) => ({ price, level, colors, pattern, name });
export const WALLS = {
  plain: wall(0, 1, null, 'none', 'Ev boyası', 'House paint'),
  stripes: wall(60, 2, ['#ffd98a', '#ffcb66', '#b9774a'], 'stripes', 'Çizgili', 'Stripes'),
  dots: wall(80, 3, ['#ff9fb2', '#ffb9c7', '#8e5566'], 'dots', 'Puantiye', 'Polka dots'),
  leaves: wall(120, 5, ['#8fcf9a', '#6db57c', '#7a5a3c'], 'leaves', 'Yapraklı', 'Leaves'),
  checks: wall(120, 6, ['#9fd3f2', '#83c0e8', '#e9edf5'], 'checks', 'Damalı', 'Checks'),
  bricks: wall(150, 8, ['#d9795c', '#c5654a', '#6d5648'], 'bricks', 'Tuğla', 'Bricks'),
  hearts: wall(180, 9, ['#f58fb0', '#ffc2d4', '#a3506a'], 'hearts', 'Kalpli', 'Hearts'),
  galaxy: wall(260, 11, ['#3d3479', '#ffe9a8', '#231d4f'], 'stars', 'Galaksi', 'Galaxy'),
};

/** Minutes to grow, seed price and harvest. */
export const SEEDS = {
  carrot: { name: ['Havuç', 'Carrot'], price: 2, minutes: 2, level: 1, food: 'carrot', count: 3 },
  strawberry: { name: ['Çilek', 'Strawberry'], price: 5, minutes: 10, level: 2, food: 'strawberry', count: 4 },
  sunflower: { name: ['Ayçiçeği', 'Sunflower'], price: 10, minutes: 30, level: 3, coins: 28, count: 1 },
  watermelon: { name: ['Karpuz', 'Watermelon'], price: 12, minutes: 60, level: 5, food: 'watermelon', count: 5 },
  money: { name: ['Para ağacı', 'Money tree'], price: 40, minutes: 240, level: 7, coins: 130, count: 1 },
};

/** The counter in the save, the goal and the reward. */
const goal = (stat, target, coins, tr, en) => ({ stat, target, coins, name: [tr, en] });
export const ACHIEVEMENTS = {
  feed1: goal('fed', 1, 10, 'İlk lokma', 'First bite'),
  feed2: goal('fed', 50, 60, 'Obur', 'Big eater'),
  feed3: goal('fed', 250, 200, 'Dipsiz kuyu', 'Bottomless pit'),
  wash1: goal('washed', 1, 10, 'Mis gibi', 'Squeaky clean'),
  wash2: goal('washed', 25, 80, 'Köpük ustası', 'Foam master'),
  poop1: goal('poops', 10, 30, 'Temizlikçi', 'Janitor'),
  poop2: goal('poops', 100, 150, 'Kaka avcısı', 'Poop hunter'),
  pet1: goal('petted', 20, 20, 'Sevgi kelebeği', 'Cuddler'),
  pet2: goal('petted', 300, 120, 'En iyi arkadaş', 'Best friend'),
  tickle: goal('tickled', 25, 50, 'Gıdık gıdık', 'Tickle monster'),
  sleep: goal('slept', 7, 70, 'Uykucu', 'Sleepyhead'),
  game1: goal('played', 1, 10, 'Oyuncu', 'Player'),
  game2: goal('played', 50, 120, 'Salon kralı', 'Arcade king'),
  coins: goal('earned', 1000, 150, 'Zengin', 'Rich'),
  ball: goal('bounces', 100, 60, 'Top cambazı', 'Ball juggler'),
  garden: goal('harvested', 10, 80, 'Bahçıvan', 'Gardener'),
  potion: goal('potions', 5, 60, 'Çılgın bilim insanı', 'Mad scientist'),
  dress: goal('clothes', 12, 120, 'Moda ikonu', 'Fashion icon'),
  bully: goal('bullied', 10, 40, 'Mahalle zorbası', 'Neighborhood bully'),
  peace: goal('peace', 1, 40, 'Barış elçisi', 'Peacemaker'),
  photo: goal('photos', 1, 15, 'Gülümse!', 'Say cheese!'),
  talk: goal('talked', 10, 30, 'Geveze', 'Chatterbox'),
  level: goal('level', 10, 200, 'Büyüdüm!', 'All grown up'),
};

export const DAILY = [15, 20, 25, 30, 40, 50, 100];
export const LEVEL_XP = (level) => 30 + level * 20;
export const FULL_GROWN = 10;
