// Siko: body, modes, clothes, props and poses. Ground is y = 0 and the body's centre line is x = 0.
import { abs, box, closed, cos, curve, ellipse, exp, fading, fill, heart, max, min, oval, Path, pi, radial, radians, sin, smooth, star, stops, stroke, trunc, uniform, vertical, write } from './paint.js';

const EYE_X = 17.5, EYE_Y = -54;
const MOUTH = '#6b1a22', TONGUE = '#ff8f92';
const GUM_POP = 2.6, SNEEZE_AT = 1, BUD_AT = .9;
// These hats sit on a rounded head, so the curled tip is left out.
const COVERING = ['cap', 'partyhat', 'beanie', 'chef', 'cowboy', 'wizard', 'santa', 'pirate', 'viking', 'crown', 'plunger', 'headphones'];

// How the eyes look in each state. Others are open.
const EYES = {
  SLEEPING: 'closed', YAWNING: 'closed', MEDITATING: 'closed', SICK: 'closed',
  HAPPY: 'smile', DANCING: 'smile', CLEANING: 'smile', JUGGLING: 'smile', SPINNING: 'smile',
  STUCK: 'squeeze', LAUGHING: 'squeeze', LIFTING: 'squeeze', ROCKING: 'squeeze',
  FAINTED: 'cross', CRYING: 'crying', PLAYING: 'wink', FLIPPING: 'wink',
};
const WICKED = ['SNEAKING', 'SHOVING'];
const SURPRISED = ['SCARED', 'FLEEING', 'SQUASHED', 'CURIOUS', 'DRAGGED', 'FALLING', 'SKATING'];
const EXCITED = ['HAPPY', 'DANCING', 'CLEANING', 'PLAYING', 'JUGGLING', 'SPINNING', 'FLIPPING'];
const DIRECT = ['spin', 'turn']; // Easing back to zero would play these backwards.

export const makePose = (values) => ({
  stretch: 0, lift: 0, lean: 0, sway: 0, stride: 0, arm: 0, gaze_x: 0, gaze_y: 0, prone: 0,
  press_x: 0, press_y: 0, melt: 0, spin: 0, turn: 0, ...values,
});

const skin = (body, limb, ink, shade, fold, glint, blush, iris, more) =>
  ({ body, limb, ink, shade, fold, glint, blush, iris, opacity: 1, scale: 1, feet: true, ...more });
const SKINS = {
  normal: skin(['#c98755', '#b06f42', '#9a5a34', '#7d4426'], ['#b5723f', '#854a28'],
    '#3f1d10', '5a2f17', '#b36a371d', 'f6d2ae', '#80f2797a', '#7a4426'),
  golden: skin(['#fff0a0', '#ffd84d', '#f2ae22', '#c47a0c'], ['#ffd95a', '#d8920f'],
    '#6b3f05', 'b06a00', '#b3b97708', 'ffffff', '#80ff8a5c', '#a8690a'),
  ninja: skin(['#5d5f73', '#454759', '#343545', '#232431'], ['#4b4d60', '#2a2b39'],
    '#12131b', '0c0d14', '#b31a1b26', 'a9aed0', '#66e06a7a', '#8a2f3c'),
  zombie: skin(['#b5cf8a', '#93b568', '#749650', '#56733b'], ['#9dbd70', '#5f7f42'],
    '#27381c', '36502a', '#b33c5a2c', 'e6f4c8', '#668a5a8a', '#b8d03a'),
  ghost: skin(['#ffffff', '#eef3ff', '#d5e0fb', '#b3c4ee'], ['#f5f8ff', '#c3d1f3'],
    '#6474a8', '8c9fd6', '#808c9fd6', 'ffffff', '#80ffa9c6', '#7f8fd0', { opacity: 0.78, feet: false }),
  angry: skin(['#ff9a62', '#f4623e', '#d63a2e', '#9d1f22'], ['#f0603f', '#a92526'],
    '#4a0c10', '7a1416', '#b3861a1b', 'ffd9b8', '#80ffd24a', '#b8231f'),
  ice: skin(['#f2fdff', '#bfeaf9', '#8bcdee', '#5a9fd6'], ['#c4ecfa', '#6fb1df'],
    '#234f7d', '3c7fb8', '#99407fb5', 'ffffff', '#80ff9fc0', '#3f8fd0'),
  space: skin(['#a58bff', '#7d63e0', '#5946b8', '#38307f'], ['#8f76ee', '#453a97'],
    '#1d1750', '2a2270', '#b32d2575', 'e2d8ff', '#80ff8ad0', '#54e0ff'),
  unicorn: skin(['#ffd1ec', '#ffe9b8', '#c9f2d4', '#bcd8ff'], ['#ffd6ee', '#c6c8ff'],
    '#7a4a86', 'b48ad0', '#80b07ac0', 'ffffff', '#a0ff86b4', '#b06ad8'),
  robot: skin(['#e4ebf2', '#b9c5d2', '#93a2b3', '#6a7889'], ['#c6d1dc', '#7f8e9e'],
    '#2a3542', '4b5866', '#99475564', 'ffffff', '#50ff9c5a', '#37e0ff'),
  hero: skin(['#c98755', '#b06f42', '#9a5a34', '#7d4426'], ['#b5723f', '#854a28'],
    '#3f1d10', '5a2f17', '#b36a371d', 'f6d2ae', '#90ff6f6f', '#7a4426'),
  baby: skin(['#f0c39a', '#dfa577', '#cc8b5e', '#ab6b43'], ['#e2aa7d', '#b97a50'],
    '#5f3218', '8a5230', '#99905433', 'fff0de', '#a0ff8a94', '#8a5230', { scale: 0.74 }),
};
// The party mode cycles through 24 hues.
const RAINBOW = [
  skin(['#ffa6a6', '#f76f6f', '#d94c4c', '#9e2828'], ['#f27979', '#ad3434'],
    '#400d0d', '661414', '#99591212', 'ffffff', '#80ffffff', '#8c2a2a'),
  skin(['#ffbca6', '#f7916f', '#d96f4c', '#9e4528'], ['#f29779', '#ad5234'],
    '#401a0d', '662914', '#99592412', 'ffffff', '#80ffffff', '#8c432a'),
  skin(['#ffd2a6', '#f7b36f', '#d9924c', '#9e6328'], ['#f2b679', '#ad7134'],
    '#40260d', '663d14', '#99593612', 'ffffff', '#80ffffff', '#8c5b2a'),
  skin(['#ffe9a6', '#f7d56f', '#d9b64c', '#9e8028'], ['#f2d479', '#ad8f34'],
    '#40330d', '665214', '#99594712', 'ffffff', '#80ffffff', '#8c742a'),
  skin(['#ffffa6', '#f7f76f', '#d9d94c', '#9e9e28'], ['#f2f279', '#adad34'],
    '#40400d', '666614', '#99595912', 'ffffff', '#80ffffff', '#8c8c2a'),
  skin(['#e9ffa6', '#d5f76f', '#b6d94c', '#809e28'], ['#d4f279', '#8fad34'],
    '#33400d', '526614', '#99475912', 'ffffff', '#80ffffff', '#748c2a'),
  skin(['#d2ffa6', '#b3f76f', '#92d94c', '#639e28'], ['#b6f279', '#71ad34'],
    '#26400d', '3d6614', '#99365912', 'ffffff', '#80ffffff', '#5b8c2a'),
  skin(['#bcffa6', '#91f76f', '#6fd94c', '#459e28'], ['#97f279', '#52ad34'],
    '#1a400d', '296614', '#99245912', 'ffffff', '#80ffffff', '#438c2a'),
  skin(['#a6ffa6', '#6ff76f', '#4cd94c', '#289e28'], ['#79f279', '#34ad34'],
    '#0d400d', '146614', '#99125912', 'ffffff', '#80ffffff', '#2a8c2a'),
  skin(['#a6ffbc', '#6ff791', '#4cd96f', '#289e45'], ['#79f297', '#34ad52'],
    '#0d401a', '146629', '#99125924', 'ffffff', '#80ffffff', '#2a8c43'),
  skin(['#a6ffd2', '#6ff7b3', '#4cd992', '#289e63'], ['#79f2b6', '#34ad71'],
    '#0d4026', '14663d', '#99125936', 'ffffff', '#80ffffff', '#2a8c5b'),
  skin(['#a6ffe9', '#6ff7d5', '#4cd9b6', '#289e80'], ['#79f2d4', '#34ad8f'],
    '#0d4033', '146652', '#99125947', 'ffffff', '#80ffffff', '#2a8c74'),
  skin(['#a6ffff', '#6ff7f7', '#4cd9d9', '#289e9e'], ['#79f2f2', '#34adad'],
    '#0d4040', '146666', '#99125959', 'ffffff', '#80ffffff', '#2a8c8c'),
  skin(['#a6e9ff', '#6fd5f7', '#4cb6d9', '#28809e'], ['#79d4f2', '#348fad'],
    '#0d3340', '145266', '#99124759', 'ffffff', '#80ffffff', '#2a748c'),
  skin(['#a6d2ff', '#6fb3f7', '#4c92d9', '#28639e'], ['#79b6f2', '#3471ad'],
    '#0d2640', '143d66', '#99123659', 'ffffff', '#80ffffff', '#2a5b8c'),
  skin(['#a6bcff', '#6f91f7', '#4c6fd9', '#28459e'], ['#7997f2', '#3452ad'],
    '#0d1a40', '142966', '#99122459', 'ffffff', '#80ffffff', '#2a438c'),
  skin(['#a6a6ff', '#6f6ff7', '#4c4cd9', '#28289e'], ['#7979f2', '#3434ad'],
    '#0d0d40', '141466', '#99121259', 'ffffff', '#80ffffff', '#2a2a8c'),
  skin(['#bca6ff', '#916ff7', '#6f4cd9', '#45289e'], ['#9779f2', '#5234ad'],
    '#1a0d40', '291466', '#99241259', 'ffffff', '#80ffffff', '#432a8c'),
  skin(['#d2a6ff', '#b36ff7', '#924cd9', '#63289e'], ['#b679f2', '#7134ad'],
    '#260d40', '3d1466', '#99361259', 'ffffff', '#80ffffff', '#5b2a8c'),
  skin(['#e9a6ff', '#d56ff7', '#b64cd9', '#80289e'], ['#d479f2', '#8f34ad'],
    '#330d40', '521466', '#99471259', 'ffffff', '#80ffffff', '#742a8c'),
  skin(['#ffa6ff', '#f76ff7', '#d94cd9', '#9e289e'], ['#f279f2', '#ad34ad'],
    '#400d40', '661466', '#99591259', 'ffffff', '#80ffffff', '#8c2a8c'),
  skin(['#ffa6e9', '#f76fd5', '#d94cb6', '#9e2880'], ['#f279d4', '#ad348f'],
    '#400d33', '661452', '#99591247', 'ffffff', '#80ffffff', '#8c2a74'),
  skin(['#ffa6d2', '#f76fb3', '#d94c92', '#9e2863'], ['#f279b6', '#ad3471'],
    '#400d26', '66143d', '#99591236', 'ffffff', '#80ffffff', '#8c2a5b'),
  skin(['#ffa6bc', '#f76f91', '#d94c6f', '#9e2845'], ['#f27997', '#ad3452'],
    '#400d1a', '661429', '#99591224', 'ffffff', '#80ffffff', '#8c2a43'),
];
const skin_for = (mode, clock) => mode === 'party' ? RAINBOW[trunc(clock * 5) % 24] : SKINS[mode] || SKINS.normal;

// Outlines
const OUTLINES = {tip: new Path('M-52 -26.5L-51.94 -27.82L-51.77 -29.12L-51.49 -30.39L-51.11 -31.62L-50.62 -32.82L-50.04 -33.99L-49.36 -35.11L-48.59 -36.19L-47.74 -37.23L-46.81 -38.21L-45.8 -39.14L-44.71 -40.01L-43.56 -40.82L-42.33 -41.58L-41.05 -42.26L-39.71 -42.88L-38.31 -43.42L-37.23 -43.77L-37.35 -43.99L-37.93 -45.31L-38.39 -46.67L-38.73 -48.08L-38.93 -49.52L-39 -51L-39 -53L-38.93 -54.48L-38.73 -55.92L-38.39 -57.33L-37.93 -58.69L-37.35 -60.01L-36.66 -61.27L-35.85 -62.48L-34.95 -63.63L-33.94 -64.71L-32.85 -65.73L-31.67 -66.67L-30.4 -67.53L-29.06 -68.3L-27.65 -68.99L-26.17 -69.59L-25.3 -69.87L-25.68 -71.15L-25.92 -72.56L-26 -74L-26 -76L-25.92 -77.44L-25.68 -78.85L-25.28 -80.21L-24.74 -81.52L-24.07 -82.77L-23.26 -83.96L-22.33 -85.08L-21.29 -86.12L-20.14 -87.07L-18.89 -87.94L-17.55 -88.72L-16.13 -89.39L-15.71 -89.55L-15.3 -90.11L-14.27 -91.29L-13.16 -92.35L-11.98 -93.31L-10.76 -94.17L-9.5 -94.97L-8.22 -95.69L-6.94 -96.37L-5.67 -97L-4.43 -97.61L-3.22 -98.2L-2.07 -98.79L-0.99 -99.38L0 -100L1.37 -101.05L2.46 -102.1L3.3 -103.16L3.87 -104.23L4.19 -105.31L4.25 -106.41L4.06 -107.52L3.62 -108.66L2.93 -109.81L2 -111L3.42 -110.95L4.8 -110.81L6.14 -110.57L7.42 -110.24L8.66 -109.82L9.84 -109.32L10.96 -108.74L12.03 -108.07L13.04 -107.33L13.98 -106.52L14.86 -105.63L15.67 -104.68L16.41 -103.66L17.07 -102.58L17.67 -101.43L18.18 -100.23L18.61 -98.97L18.96 -97.67L19.23 -96.31L19.41 -94.9L19.5 -93.46L19.49 -91.97L19.39 -90.44L19.2 -88.88L19.01 -87.86L20.14 -87.07L21.29 -86.12L22.33 -85.08L23.26 -83.96L24.07 -82.77L24.74 -81.52L25.28 -80.21L25.68 -78.85L25.92 -77.44L26 -76L26 -74L25.92 -72.56L25.68 -71.15L25.3 -69.87L26.17 -69.59L27.65 -68.99L29.06 -68.3L30.4 -67.53L31.67 -66.67L32.85 -65.73L33.94 -64.71L34.95 -63.63L35.85 -62.48L36.66 -61.27L37.35 -60.01L37.93 -58.69L38.39 -57.33L38.73 -55.92L38.93 -54.48L39 -53L39 -51L38.93 -49.52L38.73 -48.08L38.39 -46.67L37.93 -45.31L37.35 -43.99L37.23 -43.77L38.31 -43.42L39.71 -42.88L41.05 -42.26L42.33 -41.58L43.56 -40.82L44.71 -40.01L45.8 -39.14L46.81 -38.21L47.74 -37.23L48.59 -36.19L49.36 -35.11L50.04 -33.99L50.62 -32.82L51.11 -31.62L51.49 -30.39L51.77 -29.12L51.94 -27.82L52 -26.5L51.94 -25.18L51.77 -23.88L51.49 -22.61L51.11 -21.38L50.62 -20.18L50.04 -19.01L49.36 -17.89L48.59 -16.81L47.74 -15.77L46.81 -14.79L45.8 -13.86L44.71 -12.99L43.56 -12.18L42.33 -11.42L41.05 -10.74L39.71 -10.12L38.31 -9.58L36.86 -9.11L35.37 -8.72L33.83 -8.41L32.25 -8.18L30.64 -8.05L29 -8L-29 -8L-30.64 -8.05L-32.25 -8.18L-33.83 -8.41L-35.37 -8.72L-36.86 -9.11L-38.31 -9.58L-39.71 -10.12L-41.05 -10.74L-42.33 -11.42L-43.56 -12.18L-44.71 -12.99L-45.8 -13.86L-46.81 -14.79L-47.74 -15.77L-48.59 -16.81L-49.36 -17.89L-50.04 -19.01L-50.62 -20.18L-51.11 -21.38L-51.49 -22.61L-51.77 -23.88L-51.94 -25.18L-52 -26.5Z'), round: new Path('M-52 -26.5L-51.94 -27.82L-51.77 -29.12L-51.49 -30.39L-51.11 -31.62L-50.62 -32.82L-50.04 -33.99L-49.36 -35.11L-48.59 -36.19L-47.74 -37.23L-46.81 -38.21L-45.8 -39.14L-44.71 -40.01L-43.56 -40.82L-42.33 -41.58L-41.05 -42.26L-39.71 -42.88L-38.31 -43.42L-37.23 -43.77L-37.35 -43.99L-37.93 -45.31L-38.39 -46.67L-38.73 -48.08L-38.93 -49.52L-39 -51L-39 -53L-38.93 -54.48L-38.73 -55.92L-38.39 -57.33L-37.93 -58.69L-37.35 -60.01L-36.66 -61.27L-35.85 -62.48L-34.95 -63.63L-33.94 -64.71L-32.85 -65.73L-31.67 -66.67L-30.4 -67.53L-29.06 -68.3L-27.65 -68.99L-26.17 -69.59L-25.3 -69.87L-25.68 -71.15L-25.92 -72.56L-26 -74L-26 -76L-25.92 -77.44L-25.68 -78.85L-25.28 -80.21L-24.74 -81.52L-24.07 -82.77L-23.26 -83.96L-22.33 -85.08L-21.29 -86.12L-20.14 -87.07L-18.89 -87.94L-17.55 -88.72L-16.13 -89.39L-14.62 -89.95L-13.05 -90.4L-11.42 -90.73L-9.73 -90.93L-8 -91L8 -91L9.73 -90.93L11.42 -90.73L13.05 -90.4L14.62 -89.95L16.13 -89.39L17.55 -88.72L18.89 -87.94L20.14 -87.07L21.29 -86.12L22.33 -85.08L23.26 -83.96L24.07 -82.77L24.74 -81.52L25.28 -80.21L25.68 -78.85L25.92 -77.44L26 -76L26 -74L25.92 -72.56L25.68 -71.15L25.3 -69.87L26.17 -69.59L27.65 -68.99L29.06 -68.3L30.4 -67.53L31.67 -66.67L32.85 -65.73L33.94 -64.71L34.95 -63.63L35.85 -62.48L36.66 -61.27L37.35 -60.01L37.93 -58.69L38.39 -57.33L38.73 -55.92L38.93 -54.48L39 -53L39 -51L38.93 -49.52L38.73 -48.08L38.39 -46.67L37.93 -45.31L37.35 -43.99L37.23 -43.77L38.31 -43.42L39.71 -42.88L41.05 -42.26L42.33 -41.58L43.56 -40.82L44.71 -40.01L45.8 -39.14L46.81 -38.21L47.74 -37.23L48.59 -36.19L49.36 -35.11L50.04 -33.99L50.62 -32.82L51.11 -31.62L51.49 -30.39L51.77 -29.12L51.94 -27.82L52 -26.5L51.94 -25.18L51.77 -23.88L51.49 -22.61L51.11 -21.38L50.62 -20.18L50.04 -19.01L49.36 -17.89L48.59 -16.81L47.74 -15.77L46.81 -14.79L45.8 -13.86L44.71 -12.99L43.56 -12.18L42.33 -11.42L41.05 -10.74L39.71 -10.12L38.31 -9.58L36.86 -9.11L35.37 -8.72L33.83 -8.41L32.25 -8.18L30.64 -8.05L29 -8L-29 -8L-30.64 -8.05L-32.25 -8.18L-33.83 -8.41L-35.37 -8.72L-36.86 -9.11L-38.31 -9.58L-39.71 -10.12L-41.05 -10.74L-42.33 -11.42L-43.56 -12.18L-44.71 -12.99L-45.8 -13.86L-46.81 -14.79L-47.74 -15.77L-48.59 -16.81L-49.36 -17.89L-50.04 -19.01L-50.62 -20.18L-51.11 -21.38L-51.49 -22.61L-51.77 -23.88L-51.94 -25.18L-52 -26.5Z')};
const PUFF = new Path('M-20 -9.38L-20.56 -9.64L-21.94 -10.5L-23.19 -11.51L-24.29 -12.67L-25.23 -13.94L-25.98 -15.33L-26.54 -16.81L-26.88 -18.37L-27 -20L-26.88 -21.63L-26.54 -23.19L-25.98 -24.67L-25.23 -26.06L-24.29 -27.33L-23.19 -28.49L-21.94 -29.5L-20.56 -30.36L-19.06 -31.06L-17.46 -31.57L-15.76 -31.89L-14 -32L-13.83 -31.99L-13.48 -32.72L-12.66 -33.97L-11.7 -35.13L-10.61 -36.19L-9.38 -37.14L-8.04 -37.98L-6.6 -38.68L-5.06 -39.24L-3.44 -39.66L-1.75 -39.91L0 -40L1.75 -39.91L3.44 -39.66L5.06 -39.24L6.6 -38.68L8.04 -37.98L9.38 -37.14L10.61 -36.19L11.7 -35.13L12.66 -33.97L13.48 -32.72L13.83 -31.99L14 -32L15.76 -31.89L17.46 -31.57L19.06 -31.06L20.56 -30.36L21.94 -29.5L23.19 -28.49L24.29 -27.33L25.23 -26.06L25.98 -24.67L26.54 -23.19L26.88 -21.63L27 -20L26.88 -18.37L26.54 -16.81L25.98 -15.33L25.23 -13.94L24.29 -12.67L23.19 -11.51L21.94 -10.5L20.56 -9.64L20 -9.38L20 -3L19.12 -0.88L17 0L-17 0L-19.12 -0.88L-20 -3L-20 -9.38Z');
const BAND = new Path('M51.92 -25L51.77 -23.88L51.49 -22.61L51.11 -21.38L50.62 -20.18L50.04 -19.01L49.36 -17.89L48.59 -16.81L47.74 -15.77L46.81 -14.79L45.8 -13.86L44.71 -12.99L43.56 -12.18L42.33 -11.42L41.05 -10.74L39.71 -10.12L38.31 -9.58L36.86 -9.11L35.37 -8.72L33.83 -8.41L32.25 -8.18L30.64 -8.05L29 -8L-29 -8L-30.64 -8.05L-32.25 -8.18L-33.83 -8.41L-35.37 -8.72L-36.86 -9.11L-38.31 -9.58L-39.71 -10.12L-41.05 -10.74L-42.33 -11.42L-43.56 -12.18L-44.71 -12.99L-45.8 -13.86L-46.81 -14.79L-47.74 -15.77L-48.59 -16.81L-49.36 -17.89L-50.04 -19.01L-50.62 -20.18L-51.11 -21.38L-51.49 -22.61L-51.77 -23.88L-51.92 -25L51.92 -25Z');

// Modes: small body parts and the aura around Siko
function flame(p, x, y, size, t, phase) {
  let lean, outer;
  lean = 4 * sin(t * 9 + phase) * size;
  outer = closed([x - 7 * size, y], [x - 9 * size, y - 9 * size, x - 1, y - 11 * size, x + lean, y - 23 * size], [x + 3 * size, y - 13 * size, x + 10 * size, y - 9 * size, x + 7 * size, y]);
  fill(p, outer, '#ff8a2a', '#a52a12', 1.3);
  ellipse(p, '#ffe07a', x, y - 4 * size, 7 * size, 9 * size);
}

function behind(p, mode, t, hat) {
  let wave, cape, flutter, tail;
  if (mode === 'hero') {
    wave = 6 * sin(t * 4);
    cape = closed([-24, -70], [-56, -40, -62 + wave, -2], [-30, -10 + wave / 2, 0, -3], [30, -10 - wave / 2, 62 + wave, -2], [56, -40, 24, -70]);
    fill(p, cape, vertical(-70, 0, '#f0414e', '#a5162c'), '#5c0a18', 1.7);
  } else if (mode === 'ninja') {
    for (let index = 0; index < 2; index++) {
      flutter = 5 * sin(t * 6 + index);
      tail = curve([-34, -62], [-48, -66 + flutter, -62, -58 + index * 9 - flutter]);
      stroke(p, tail, '#7d1220', 7.5);
      stroke(p, tail, '#e23a4b', 5);
    }
  } else if (mode === 'angry') {
    for (let [index, [x, y, size]] of [[-24, -82, .9], [20, -84, 1], [-40, -56, .75], [40, -56, .75]].entries()) {
      flame(p, x, y, size, t, index * 1.9);
    }
  } else if (mode === 'robot' && !hat) {
    stroke(p, curve([2, -104], [2, -120]), '#4b5866', 3);
    ellipse(p, sin(t * 5) > 0 ? '#ff5a5a' : '#8a2f35', 2, -122, 9, 9);
  }
}

function front(p, mode, t, ink, hat) {
  let band, horn, height;
  if (mode === 'ninja') {
    band = closed([-37, -70], [0, -63, 37, -70], [39, -63], [0, -56, -39, -63]);
    fill(p, band, '#e23a4b', '#7d1220', 1.5);
    fill(p, box(-9, -69, 18, 9, 2), vertical(-69, -60, '#f3f5fa', '#aeb6c6'), '#4a5162', 1.2);
  } else if (mode === 'zombie') {
    for (let [x, y, angle] of [[-31, -30, 15], [30, -76 + 8, -25]]) {
      p.save();
      p.translate(x, y);
      p.rotate(angle);
      stroke(p, curve([-8, 0], [8, 0]), ink, 1.7);
      for (let tick of [-5, 0, 5]) {
        stroke(p, curve([tick, -3], [tick, 3]), ink, 1.4);
      }
      p.restore();
    }
    fill(p, oval(12, -92, 6, 4), '#d98aa8', ink, 1.2);
  } else if (mode === 'ice') {
    for (let [x, length] of [[-44, 11], [-33, 15], [-20, 9], [22, 10], [34, 16], [45, 10]]) {
      fill(p, closed([x - 4, -17], [x + 4, -17], [x, -17 + length]), '#d8ffffff', '#4f93c8', 1.1);
    }
  } else if (mode === 'unicorn' && !hat) {
    horn = closed([-6, -99], [9, -128], [14, -96]);
    fill(p, horn, vertical(-128, -96, '#fff6c9', '#ffc75f'), '#a8691f', 1.5);
    for (let y of [-104, -111, -118]) {
      stroke(p, curve([(y + 99) * -.45 - 3, y], [12 - (y + 118) * -.05, y - 3]), '#c98a30', 1.1);
    }
    for (let [index, color] of ['#ff8ac2', '#ffcb6b', '#7fd8b4', '#86b4ff'].entries()) {
      stroke(p, curve([-8 - index * 4, -94 + index * 5], [-26 - index * 4, -86 + index * 6 + 2 * sin(t * 3 + index), -20 - index * 6, -68 + index * 5]), color, 5);
    }
  } else if (mode === 'robot') {
    for (let [x, y] of [[-40, -30], [40, -30], [-44, -17], [44, -17], [-29, -66], [29, -66]]) {
      ellipse(p, '#5a6878', x, y, 4.4, 4.4);
      ellipse(p, '#dfe7ee', x - .7, y - .7, 1.8, 1.8);
    }
    fill(p, box(-14, -26, 28, 13, 3), '#1e2a36', '#4b5866', 1.4);
    for (let index = 0; index < 5; index++) {
      height = 2 + 7 * abs(sin(t * 6 + index * 1.3));
      p.fillRect(trunc(-11 + index * 5), trunc(-15 - height), 3, trunc(height), '#5dffb0');
    }
  } else if (mode === 'hero') {
    fill(p, closed([-13, -27], [13, -27], [11, -17], [0, -9], [-11, -17]), '#ffd34d', '#8f1522', 1.7);
    write(p, 0, -15, 'S', { size: 12, color: '#c81f33', weight: 900 });
  }
}

function mask(p, mode, t) {
  let shape;
  if (mode === 'hero') {
    shape = closed([-35, -62], [-18, -70, 0, -60], [18, -70, 35, -62], [33, -45, 17, -43], [7, -44, 0, -50], [-7, -44, -17, -43], [-33, -45, -35, -62]);
    fill(p, shape, '#d82a3c', '#6d0c1a', 1.6);
  }
}

function over(p, mode, t, sleeping) {
  if (mode === 'baby') {
    fill(p, oval(0, -37, 10, 7), '#ffb3c7', '#a3506a', 1.5);
    fill(p, oval(0, -36, 5, 4.5), '#fff2f6', '#a3506a', 1.3);
  } else if (mode === 'angry' && !sleeping) {
    brows(p, '#4a0c10');
  }
}

export function brows(p, ink) {
  for (let side of [-1, 1]) {
    stroke(p, curve([side * 28, -69], [side * 9, -61]), ink, 4);
  }
}

function helmet(p) {
  let glass;
  glass = stops(radial(-16, -92, 78), [[0, '#58ffffff'], [.6, '#22bfe8ff'], [1, '#50a6d8ff']]);
  fill(p, oval(1, -72, 49, 48), glass, '#d9e6f5', 2.6);
  stroke(p, curve([-34, -88], [-28, -106, -12, -111]), '#d8ffffff', 4);
  fill(p, box(-39, -33, 78, 9, 4.5), vertical(-33, -24, '#ffffff', '#b4c0d2'), '#59657d', 1.5);
}

function aura(p, mode, t) {
  let phase, x, y, dx, dy, color, side, twinkle;
  if (mode === 'golden') {
    for (let index = 0; index < 5; index++) {
      phase = (t * .5 + index / 5) % 1;
      star(p, -58 + index * 29, -24 - index * 37 % 80, 7 * sin(pi * phase), '#fffbe0', '#d99a1c');
    }
  } else if (mode === 'ice') {
    for (let index = 0; index < 7; index++) {
      phase = (t * .28 + index * .143) % 1;
      p.setOpacity(fading(phase));
      [x, y] = [-62 + index * 20 + 6 * sin(t * 1.4 + index), -122 + 116 * phase];
      for (let turn = 0; turn < 3; turn++) {
        [dx, dy] = [3.4 * cos(turn * pi / 3 + t), 3.4 * sin(turn * pi / 3 + t)];
        stroke(p, curve([x - dx, y - dy], [x + dx, y + dy]), '#8fd0f5', 1.3);
      }
      p.setOpacity(1);
    }
  } else if (mode === 'ghost') {
    for (let index = 0; index < 4; index++) {
      phase = (t * .35 + index / 4) % 1;
      p.setOpacity(.6 * fading(phase));
      ellipse(p, '#cddbff', -42 + index * 28 + 5 * sin(t * 2 + index), -4 + 8 * phase, 11 - 7 * phase, 9 - 6 * phase);
      p.setOpacity(1);
    }
  } else if (mode === 'unicorn') {
    for (let index = 0; index < 4; index++) {
      phase = (t * .4 + index / 4) % 1;
      p.setOpacity(fading(phase));
      color = ['#ff8ac2', '#ffcb6b', '#7fd8b4', '#86b4ff'][index];
      if (index % 2) {
        fill(p, heart(-56 + index * 37, -40 - 55 * phase, .75), color, '#8a5a9a', 1);
      } else {
        star(p, -56 + index * 37, -40 - 55 * phase, 6, color, '#8a5a9a');
      }
      p.setOpacity(1);
    }
  } else if (mode === 'party') {
    for (let index = 0; index < 12; index++) {
      phase = (t * .55 + index * .37) % 1;
      p.save();
      p.setOpacity(fading(phase));
      p.translate(-64 + index * 47 % 128, -140 + 132 * phase);
      p.rotate(t * 220 + index * 40);
      p.fillRect(-3, -2, 6, 4, ['#ff6f91', '#ffc75f', '#5fd3a6', '#6db3ff', '#c58bff'][index % 5]);
      p.restore();
    }
  } else if (mode === 'zombie') {
    for (let index = 0; index < 3; index++) {
      phase = (t * .4 + index / 3) % 1;
      p.setOpacity(.75 * fading(phase));
      x = -38 + index * 38;
      stroke(p, curve([x, -92 - 26 * phase], [x + 6, -98 - 26 * phase, x, -104 - 26 * phase], [x - 6, -110 - 26 * phase, x, -116 - 26 * phase]), '#7fa94a', 2.6);
      p.setOpacity(1);
    }
  } else if (mode === 'angry') {
    for (let index = 0; index < 4; index++) {
      phase = (t * .9 + index / 4) % 1;
      side = index % 2 ? -1 : 1;
      p.setOpacity(.8 * fading(phase));
      ellipse(p, '#e9e4e4', side * (30 + 26 * phase), -86 - 14 * phase, 7 + 10 * phase, 6 + 8 * phase);
      p.setOpacity(1);
    }
  } else if (mode === 'space') {
    for (let index = 0; index < 6; index++) {
      twinkle = abs(sin(t * 1.7 + index * 1.3));
      star(p, -66 + index * 26, -128 + index * 53 % 96, 1.5 + 3 * twinkle, '#fff6c9', '#8a7be0');
    }
  }
}

// Clothes and accessories
function wearBack(p, outfit, t) {
  let wave, cape, bat, wing, x, y, shade;
  if (outfit.includes('cape')) {
    wave = 5 * sin(t * 3);
    cape = closed([-22, -72], [-54, -42, -60 + wave, -3], [-28, -11 + wave / 2, 0, -4], [28, -11 - wave / 2, 60 + wave, -3], [54, -42, 22, -72]);
    fill(p, cape, vertical(-72, 0, '#8a4be0', '#4b1f94'), '#291052', 1.7);
  }
  if (outfit.includes('wings') || outfit.includes('batwings')) {
    bat = outfit.includes('batwings');
    for (let side of [-1, 1]) {
      p.save();
      p.translate(side * 32, -58);
      p.scale(side, 1);
      p.rotate(9 * sin(t * 4));
      if (bat) {
        wing = closed([0, 0], [12, -34, 40, -32], [36, -22, 39, -12], [30, -15, 27, -2], [19, -8, 14, 8], [8, 2, 0, 10]);
        fill(p, wing, vertical(-34, 8, '#6b4a86', '#33203f'), '#1b0f24', 1.6);
        for (let [x, y] of [[39, -12], [27, -2]]) {
          stroke(p, curve([3, -2], [16, -20, x, y]), '#8d6aa8', 1);
        }
      } else {
        wing = closed([0, 8], [6, -32, 38, -36], [42, -26, 34, -20], [40, -12, 29, -8], [32, 1, 20, 2], [12, 10, 0, 8]);
        fill(p, wing, vertical(-36, 8, '#ffffff', '#cfe0f7'), '#7f93b8', 1.6);
        stroke(p, curve([7, -4], [18, -22, 31, -24]), '#a9bcdb', 1.2);
        stroke(p, curve([9, 1], [18, -9, 27, -11]), '#a9bcdb', 1.2);
      }
      p.restore();
    }
  }
  if (outfit.includes('balloon')) {
    [x, y] = [50 + 4 * sin(t * 1.6), -112 + 3 * sin(t * 2.3)];
    stroke(p, curve([48, -36], [42, -66, x, y + 15]), '#8a7a72', 1.2);
    fill(p, closed([x - 3, y + 18], [x + 3, y + 18], [x, y + 13]), '#d8304d', '#7a1428', 1.1);
    shade = stops(radial(x - 5, y - 6, 21), [[0, '#ff9fb0'], [1, '#e23b58']]);
    fill(p, oval(x, y, 13, 15.5), shade, '#7a1428', 1.5);
    ellipse(p, '#c8ffffff', x - 5, y - 6, 4, 6.5);
  }
}

function wearLegs(p, outfit, outline) {
  let colors, band, frill, count, x, middle, sag, ring;
  colors = {'trousers': ['#4f83bf', '#3d6ba3', '#23426b'], 'shorts': ['#ef5b62', '#d8434e', '#7d1c2a']};
  for (let [name, [light, dark, ink]] of Object.entries(colors)) {
    if (!outfit.includes(name)) {
      continue;
    }
    fill(p, BAND, vertical(-25, -8, light, dark), ink, 1.7);
    stroke(p, curve([0, -25], [0, -8.5]), ink, 1.2);
    if (name === 'trousers') {
      for (let side of [-1, 1]) {
        stroke(p, curve([side * 34, -24], [side * 32, -17, side * 23, -17]), '#a9c9ec', 1.1);
      }
      ellipse(p, '#f3c565', 0, -21.5, 4, 4);
    } else {
      for (let [x, y] of [[-36, -17], [-15, -15], [15, -15], [36, -17]]) {
        ellipse(p, '#ffe9d6', x, y, 4.6, 4.6);
      }
      stroke(p, curve([0, -22], [-6, -27, -7, -18, 0, -22], [6, -27, 7, -18, 0, -22]), '#fff4e6', 1.4);
    }
  }
  if (outfit.includes('tutu')) {
    for (let [y, reach, drop, color] of [[-21, 63, 9, '#ff9cc6'], [-25, 57, 8, '#ffc3de']]) {
      frill = new Path(-46, y - 3);
      frill.quadTo(0, y + 5, 46, y - 3);
      frill.lineTo(reach, y + drop);
      count = 8;
      for (let index = 0; index < count; index++) {
        x = reach - (index + 1) * 2 * reach / count;
        middle = x + reach / count;
        sag = 5 * (1 - (middle / reach) ** 2);
        frill.quadTo(middle, y + drop + 9 + sag, x, y + drop + 5 * (1 - (x / reach) ** 2));
      }
      frill.closeSubpath();
      fill(p, frill, color, '#b04a7c', 1.4);
    }
    stroke(p, curve([-45, -29], [0, -20, 45, -29]), '#e0609a', 3.4);
  }
  if (outfit.includes('duck')) {
    ring = curve([-54, -26], [-40, -8, 0, -8], [40, -8, 54, -26]);
    stroke(p, ring, '#a86a00', 16);
    stroke(p, ring, '#ffd23f', 13);
    stroke(p, curve([-48, -26], [-34, -13, 0, -13]), '#fff0a8', 2.6);
    fill(p, oval(-53, -41, 12), stops(radial(-56, -45, 17), [[0, '#ffec8c'], [1, '#ffc928']]), '#a86a00', 1.6);
    fill(p, closed([-62, -43], [-74, -40, -62, -35]), '#ff8a2a', '#a84a08', 1.3);
    ellipse(p, '#33210a', -57, -44, 3.6, 4.6);
  }
}

function wearNeck(p, outfit, t) {
  let wrap, tail, chain;
  if (outfit.includes('bowtie')) {
    for (let side of [-1, 1]) {
      fill(p, closed([0, -25], [side * 7, -34, side * 15, -33], [side * 18, -25, side * 15, -17], [side * 7, -17, 0, -25]), '#e23a4b', '#6d0c1a', 1.5);
    }
    fill(p, oval(0, -25, 4, 4.5), '#ff6b78', '#6d0c1a', 1.4);
  }
  if (outfit.includes('tie')) {
    fill(p, closed([-5, -29], [5, -29], [3, -23], [-3, -23]), '#4c86e0', '#173a78', 1.4);
    fill(p, closed([-3, -23], [3, -23], [8, -9], [0, -2], [-8, -9]), '#3a6fc9', '#173a78', 1.5);
    for (let y of [-18, -12]) {
      stroke(p, curve([-4, y + 2], [4, y - 2]), '#cfe0ff', 1.5);
    }
  }
  if (outfit.includes('scarf')) {
    wrap = curve([-43, -36], [0, -14, 43, -36]);
    tail = closed([22, -27], [36, -30], [38 + 2 * sin(t * 3), -6], [25 + 2 * sin(t * 3), -4]);
    fill(p, tail, '#39a67c', '#145a40', 1.5);
    stroke(p, wrap, '#145a40', 12);
    stroke(p, wrap, '#4cc596', 9);
    for (let [x, y] of [[-30, -31], [-12, -27], [8, -27], [26, -30]]) {
      stroke(p, curve([x, y], [x + 3, y + 6]), '#e8fff4', 2);
    }
  }
  if (outfit.includes('chain')) {
    chain = curve([-39, -39], [0, -4, 39, -39]);
    stroke(p, chain, '#8a5a00', 5);
    stroke(p, chain, '#ffd34d', 3);
    fill(p, oval(0, -16, 8.5), vertical(-24, -8, '#ffec8c', '#f0a818'), '#8a5a00', 1.5);
    stroke(p, curve([3, -19], [-4, -21, -2.5, -16.5], [4.5, -15, 0, -12], [-3, -11.5, -3.5, -13]), '#8a5a00', 1.7);
  }
  if (outfit.includes('medal')) {
    for (let side of [-1, 1]) {
      stroke(p, curve([side * 34, -40], [side * 14, -26, 0, -19]), '#23539e', 5.5);
      stroke(p, curve([side * 34, -40], [side * 14, -26, 0, -19]), '#5b95ea', 3.4);
    }
    fill(p, oval(0, -13, 9), vertical(-22, -4, '#ffec8c', '#e99a10'), '#8a5a00', 1.6);
    star(p, 0, -13, 6.5, '#fff6c9', '#b87a08');
  }
}

function wearFace(p, outfit, gaze_x, gaze_y) {
  let ink, x, cell, rows;
  p.save();
  p.translate(gaze_x * .3, gaze_y * .3);
  if (outfit.includes('glasses') || outfit.includes('sunglasses') || outfit.includes('hearts')) {
    ink = outfit.includes('sunglasses') ? '#0f1019' : outfit.includes('glasses') ? '#d8433f' : '#b0185a';
    for (let side of [-1, 1]) {
      x = side * EYE_X;
      if (outfit.includes('sunglasses')) {
        fill(p, box(x - 13, EYE_Y - 9, 26, 18, 6, 8), vertical(EYE_Y - 9, EYE_Y + 9, '#1b1d2b', '#4a4f72'), ink, 1.8);
        stroke(p, curve([x - 8, EYE_Y - 1], [x - 6, EYE_Y - 5, x - 1, EYE_Y - 5.5]), '#b8ffffff', 1.8);
      } else if (outfit.includes('hearts')) {
        fill(p, heart(x, EYE_Y + 2.5, 1.75), '#c8ff5c98', ink, 2.2);
        stroke(p, curve([x - 9, EYE_Y - 3], [x - 8, EYE_Y - 7, x - 4, EYE_Y - 7]), '#c8ffffff', 1.8);
      } else {
        fill(p, oval(x, EYE_Y, 12.5), '#38d9f4ff', ink, 2.4);
      }
      stroke(p, curve([x + side * 12.8, EYE_Y - 2], [side * 38, EYE_Y - 4]), ink, 2.2);
    }
    stroke(p, curve([-5, EYE_Y - 2], [0, EYE_Y - 6, 5, EYE_Y - 2]), ink, 2.4);
  }
  if (outfit.includes('pixel')) {
    cell = 4.2;
    rows = ['XXXXXXXXXXXXXXXXXXX', ' XWXWXXX   XWXWXXX ', ' XXWXWXX   XXWXWXX ', '  XXXXX     XXXXX  '];
    for (let [row, line] of rows.entries()) {
      for (let [column, mark] of [...line].entries()) {
        if (mark !== ' ') {
          p.fillRect((column - 9.5) * cell, EYE_Y - 9 + row * cell, cell + .3, cell + .3, mark === 'W' ? '#ffffff' : '#0c0c12');
        }
      }
    }
  }
  if (outfit.includes('monocle')) {
    stroke(p, curve([EYE_X + 12, EYE_Y + 3], [EYE_X + 22, EYE_Y + 24, EYE_X + 17, EYE_Y + 33]), '#c99a26', 1.4);
    fill(p, oval(EYE_X, EYE_Y, 12.5), '#30ffffff', '#8a6410', 4);
    stroke(p, oval(EYE_X, EYE_Y, 12.5), '#f6cf5a', 2);
  }
  if (outfit.includes('eyepatch')) {
    stroke(p, curve([-37, -66], [0, -72, 27, -76]), '#17171f', 2.4);
    fill(p, closed([EYE_X - 12, EYE_Y - 9], [EYE_X, EYE_Y - 13, EYE_X + 12, EYE_Y - 9], [EYE_X + 12, EYE_Y + 9, EYE_X, EYE_Y + 11], [EYE_X - 12, EYE_Y + 9, EYE_X - 12, EYE_Y - 9]), '#23232e', '#0b0b10', 1.6);
  }
  if (outfit.includes('moustache')) {
    for (let side of [-1, 1]) {
      fill(p, closed([0, -46], [side * 9, -52, side * 15, -45], [side * 20, -41, side * 23, -47], [side * 23, -36, side * 12, -38], [side * 4, -38, 0, -43]), '#2a1a14', '#120a07', 1.2);
    }
  }
  if (outfit.includes('clown')) {
    fill(p, oval(0, -47, 7), stops(radial(-2, -50, 10), [[0, '#ff9a9a'], [1, '#e0202e']]), '#7a0c18', 1.5);
    ellipse(p, '#d8ffffff', -2.5, -50, 3, 2.4);
  }
  p.restore();
}

function wearHead(p, outfit, t) {
  let sheet, y, hat;
  if (outfit.includes('leaf')) {
    p.save();
    p.translate(12, -100);
    p.rotate(12);
    fill(p, curve([0, 0], [-3, -11, 9, -14, 19, -11], [17, -2, 9, 3, 0, 0]), '#74cb7b', '#2f7d4c', 1.5);
    stroke(p, curve([1, -1], [8, -4, 13, -8]), '#2f7d4c', 1.1);
    p.restore();
  }
  if (outfit.includes('paper')) {
    p.save();
    p.translate(4, -99);
    p.rotate(10);
    paper_roll(p, 0, 0);
    sheet = closed([14, -13], [19, -5, 16, 3], [18, 8, 15, 12], [6, 10], [9, 4, 6, 2]);
    fill(p, sheet, '#fafbff', '#77809a', 1.3);
    p.restore();
  }
  if (outfit.includes('halo')) {
    y = -121 + 2 * sin(t * 2.4);
    stroke(p, oval(2, y, 21, 6), '#c98a10', 6);
    stroke(p, oval(2, y, 21, 6), '#ffe98a', 3.6);
  }
  hat = outfit.find((item) => COVERING.includes(item));
  if (hat) {
    p.save();
    p.translate(0, -88);
    p.rotate(!['headphones', 'viking', 'chef'].includes(hat) ? -5 : 0);
    HATS[hat](p, t);
    p.restore();
  }
}

function paper_roll(p, x, y) {
  p.save();
  p.translate(x, y);
  fill(p, box(-14, -17, 28, 20, 4, 5), vertical(-17, 3, '#ffffff', '#d9dfea'), '#77809a', 1.5);
  fill(p, oval(0, -16, 14, 4.6), '#ffffff', '#77809a', 1.4);
  ellipse(p, '#b48a63', 0, -16, 9, 3.2);
  p.restore();
}

function cap(p, t) {
  fill(p, closed([-24, 4], [-24, -22, 0, -22], [24, -22, 24, 4], [0, 9, -24, 4]), vertical(-22, 6, '#57a6ff', '#2c6fd0'), '#123a78', 1.7);
  fill(p, closed([14, 1], [40, -3, 46, 7], [30, 9, 12, 7]), '#2461b8', '#123a78', 1.6);
  stroke(p, curve([0, -18], [-2, -6, 0, 6]), '#1d4f9c', 1.2);
  ellipse(p, '#1d4f9c', 0, -19, 6, 4);
}

function partyhat(p, t) {
  let cone;
  cone = closed([-19, 4], [2, -38], [20, 4], [0, 10, -19, 4]);
  fill(p, cone, vertical(-38, 6, '#ff8ac2', '#d9468f'), '#7a1f52', 1.6);
  p.save();
  p.setClipPath(cone);
  for (let y of [-26, -13, 0]) {
    stroke(p, curve([-24, y + 6], [24, y - 4]), '#ffe27a', 3.4);
  }
  p.restore();
  for (let turn = 0; turn < 6; turn++) {
    ellipse(p, ['#ffe27a', '#7fd8ff', '#ffffff'][turn % 3], 2 + 4.5 * cos(turn * pi / 3), -39 + 4.5 * sin(turn * pi / 3), 6, 6);
  }
}

function beanie(p, t) {
  fill(p, closed([-25, 0], [-24, -25, 0, -25], [24, -25, 25, 0]), vertical(-25, 0, '#ffb04d', '#e07a1c'), '#7a3c06', 1.7);
  for (let x of [-12, 0, 12]) {
    stroke(p, curve([x, -21], [x * 1.3, -10, x * 1.35, -2]), '#c4640f', 1.3);
  }
  fill(p, box(-28, -4, 56, 11, 5), '#fff1dc', '#7a3c06', 1.6);
  fill(p, oval(0, -28, 8), '#fff1dc', '#7a3c06', 1.5);
}

function chef(p, t) {
  fill(p, PUFF, vertical(-40, 0, '#ffffff', '#dbe3ee'), '#74809a', 1.7);
  fill(p, box(-23, -5, 46, 11, 4), '#ffffff', '#74809a', 1.6);
  for (let x of [-8, 6]) {
    stroke(p, curve([x, -9], [x - 1, -18]), '#b7c2d6', 1.3);
  }
}

function cowboy(p, t) {
  fill(p, closed([-20, 2], [-21, -26, -9, -25], [0, -18, 9, -25], [21, -26, 20, 2]), vertical(-26, 2, '#d49a5a', '#a86a30'), '#4f2c0e', 1.7);
  fill(p, box(-20.5, -7, 41, 7, 1), '#7a1f24', '#4f2c0e', 1.3);
  fill(p, closed([-46, -5], [-32, 4, 0, 3], [32, 4, 46, -5], [38, 13, 0, 12], [-38, 13, -46, -5]), '#c48745', '#4f2c0e', 1.7);
  star(p, 0, -3.5, 5, '#ffe27a', '#8a5a00');
}

function wizard(p, t) {
  fill(p, closed([-22, 3], [-10, -22, -2, -39], [10, -40, 20, -32], [9, -31, 12, -18], [18, -6, 22, 3], [0, 9, -22, 3]), vertical(-40, 5, '#6d6bf0', '#3731a8'), '#17124f', 1.7);
  fill(p, closed([-40, 2], [0, -6, 40, 2], [34, 13, 0, 12], [-34, 13, -40, 2]), '#4a44c8', '#17124f', 1.7);
  star(p, -4, -12, 6, '#ffe27a', '#8a5a00');
  star(p, 8, -24, 3.6 + sin(t * 4), '#ffe27a', '#8a5a00');
}

function santa(p, t) {
  fill(p, closed([-24, 0], [-20, -28, 6, -30], [28, -28, 32, -8], [24, -14, 18, -13], [22, -6, 24, 0]), vertical(-30, 0, '#f0414e', '#b8182c'), '#5c0a18', 1.7);
  fill(p, oval(32, -6, 7), '#ffffff', '#8a93a8', 1.5);
  fill(p, box(-28, -4, 56, 11, 5.5), '#ffffff', '#8a93a8', 1.6);
}

function pirate(p, t) {
  fill(p, closed([-41, 2], [-34, -8, -26, -18], [0, -40, 26, -18], [34, -8, 41, 2], [0, -7, -41, 2]), vertical(-30, 2, '#3a3a4a', '#1c1c26'), '#08080c', 1.7);
  stroke(p, curve([-37, 0], [0, -9, 37, 0]), '#e9c35a', 2);
  ellipse(p, '#ffffff', 0, -17, 12, 10);
  ellipse(p, '#ffffff', 0, -11.5, 7, 5);
  for (let side of [-1, 1]) {
    ellipse(p, '#1c1c26', side * 2.6, -17, 3.2, 3.6);
  }
}

function viking(p, t) {
  for (let side of [-1, 1]) {
    fill(p, closed([side * 19, -8], [side * 40, -8, side * 37, -31], [side * 29, -20, side * 17, -18]), vertical(-31, -6, '#fffaf0', '#e0c8a0'), '#6b5330', 1.6);
  }
  fill(p, closed([-25, 2], [-24, -25, 0, -25], [24, -25, 25, 2]), vertical(-25, 2, '#c5cfdb', '#7c8a9c'), '#333e4c', 1.7);
  fill(p, box(-27, -4, 54, 9, 3), '#d9a441', '#6b4a10', 1.5);
  fill(p, box(-3.5, -25, 7, 24, 2), '#d9a441', '#6b4a10', 1.3);
}

function crown(p, t) {
  let shape;
  shape = closed([-22, 4], [-27, -22], [-13, -10], [0, -29], [13, -10], [27, -22], [22, 4], [0, 9, -22, 4]);
  fill(p, shape, vertical(-29, 6, '#ffec8c', '#f0a818'), '#7a4c00', 1.8);
  for (let [x, y, color] of [[-27, -23, '#ff5a6e'], [0, -30, '#58b6ff'], [27, -23, '#ff5a6e']]) {
    fill(p, oval(x, y, 3.8), color, '#7a4c00', 1.2);
  }
  fill(p, oval(0, -3, 4.5), '#ff5a6e', '#7a4c00', 1.2);
  for (let x of [-13, 13]) {
    fill(p, oval(x, -3, 3), '#66e0a8', '#7a4c00', 1.1);
  }
}

export function plunger(p, t) {
  stroke(p, curve([3, -14], [12, -42]), '#5f3a14', 7);
  stroke(p, curve([3, -14], [12, -42]), '#d99a52', 4.6);
  fill(p, closed([-22, 5], [-20, -16, 1, -17], [21, -16, 22, 5], [0, 11, -22, 5]), vertical(-17, 6, '#f4695c', '#b62a28'), '#5a0f10', 1.7);
  stroke(p, curve([-14, -3], [-12, -11, -3, -12]), '#ffb3a8', 2);
}

function headphones(p, t) {
  let band;
  band = curve([-37, 27], [-37, -7, 0, -8], [37, -7, 37, 27]);
  stroke(p, band, '#171b28', 7);
  stroke(p, band, '#4a5470', 3.8);
  for (let side of [-1, 1]) {
    fill(p, box(side * 38 - 8, 15, 16, 25, 7), vertical(15, 40, '#ff6f91', '#c92a5a'), '#4f0c22', 1.7);
  }
}

const HATS = { cap, partyhat, beanie, chef, cowboy, wizard, santa, pirate, viking, crown, plunger, headphones };

// Things Siko holds, sits on or leaves in the air
function text(p, x, y, message, color, size = 11) {
  write(p, x, y, message, { size: size * 1.33, color, halo: '#ffffff', align: 'left', width: 3 });
}

function below(p, state, t) {
  let board, phase;
  if (state === 'THRONE') {
    fill(p, box(-42, -96, 84, 60, 9), vertical(-96, -36, '#ffffff', '#d5deec'), '#66728c', 1.8);
    fill(p, box(-46, -101, 92, 10, 5), '#ffffff', '#66728c', 1.7);
    fill(p, box(22, -88, 13, 5, 2.5), '#c9d3e4', '#66728c', 1.2);
    fill(p, closed([-30, -20], [30, -20], [22, 0], [-22, 0]), vertical(-20, 0, '#eef2f9', '#bcc8dc'), '#66728c', 1.7);
    fill(p, closed([-58, -30], [58, -30], [54, -9, 26, -8], [-26, -8], [-54, -9, -58, -30]), vertical(-30, -8, '#ffffff', '#cfd9e9'), '#66728c', 1.8);
    fill(p, box(-61, -34, 122, 9, 4.5), '#ffffff', '#66728c', 1.7);
  } else if (state === 'SKATING') {
    for (let x of [-25, 25]) {
      fill(p, oval(x, -2, 5), '#f4f0ea', '#3a2a22', 1.7);
      ellipse(p, '#8a7a70', x + 1.6 * cos(t * 18), -2 + 1.6 * sin(t * 18), 2.4, 2.4);
    }
    board = curve([-44, -14], [-39, -8, -31, -8], [31, -8], [39, -8, 44, -14]);
    stroke(p, board, '#3a1a5a', 7);
    stroke(p, board, '#b06bff', 4.4);
  } else if (state === 'MEDITATING') {
    for (let index = 0; index < 3; index++) {
      phase = (t * .4 + index / 3) % 1;
      p.setOpacity(.6 * fading(phase));
      stroke(p, oval(0, -58, 34 + 38 * phase), '#b99bff', 2.6);
      p.setOpacity(1);
    }
  }
}

export function held(p, state, t) {
  let body, rustle, page, y, radius, shade, splat;
  if (state === 'ROCKING') {
    p.save();
    p.translate(4, -23);
    p.rotate(-20 + 5 * sin(t * 9));
    stroke(p, curve([8, 0], [56, 0]), '#3a1a0c', 7);
    stroke(p, curve([8, 0], [56, 0]), '#a5673a', 4.4);
    fill(p, closed([52, -6], [66, -8], [68, 6], [52, 5]), '#2a2a36', '#0c0c12', 1.4);
    body = closed([10, -11], [-2, -5, -12, -20], [-30, -20, -26, 0], [-32, 20, -12, 19], [-1, 8, 10, 11], [15, 0, 10, -11]);
    fill(p, body, vertical(-20, 20, '#ff5d73', '#b8122f'), '#4a0614', 1.8);
    ellipse(p, '#2a0a10', -8, 0, 11, 11);
    for (let y of [-1.3, 1.3]) {
      stroke(p, curve([-20, y], [60, y]), '#ffeec2', .8);
    }
    p.restore();
  } else if (state === 'THRONE') {
    rustle = 1.2 * sin(t * 5);
    for (let side of [-1, 1]) {
      page = closed([0, -36], [side * 31, -39 + rustle], [side * 32, -8 + rustle], [0, -5]);
      fill(p, page, side < 0 ? '#fbf7ec' : '#efe9da', '#6d6656', 1.5);
      for (let line = 0; line < 4; line++) {
        y = -27 + line * 5;
        stroke(p, curve([side * 6, y], [side * 26, y - 1 + rustle]), '#a59d8a', 1.3);
      }
      stroke(p, curve([side * 6, -33], [side * 22, -34 + rustle]), '#4a4436', 2.6);
    }
  } else if (state === 'LIFTING') {
    y = -27 - 94 * lift_height(t);
    stroke(p, curve([-62, y], [62, y]), '#3a4350', 4.6);
    stroke(p, curve([-62, y], [62, y]), '#c5cfdb', 2.4);
    for (let side of [-1, 1]) {
      for (let [x, half, color] of [[55, 15, '#e23a4b'], [63, 11, '#3a6fc9']]) {
        fill(p, box(side * x - 3.5, y - half, 7, 2 * half, 2.5), color, '#1c1c26', 1.5);
      }
    }
  } else if (state === 'SNACKING') {
    icecream(p, 33, -38 + 1.5 * sin(t * 9));
  } else if (state === 'CHEWING') {
    if (t < GUM_POP) {
      radius = 3 + 23 * max(0, min(1, (t - .3) / (GUM_POP - .3))) + 1.2 * sin(t * 9);
      shade = stops(radial(-radius * .3, -36 - radius * .3, radius * 1.5), [[0, '#f0ffd0e6'], [1, '#e8ff6fae']]);
      fill(p, oval(0, -36, radius), shade, '#a82a68', 1.5);
      ellipse(p, '#d8ffffff', -radius * .35, -36 - radius * .4, radius * .4, radius * .28);
    } else {
      splat = closed([-19, -40], [-22, -52, -9, -49], [-4, -60, 5, -50], [18, -56, 18, -44], [26, -36, 14, -31], [10, -20, 1, -28], [-10, -20, -13, -31], [-24, -32, -19, -40]);
      fill(p, splat, '#f0ff7fb8', '#a82a68', 1.4);
    }
  }
}

function icecream(p, x, y) {
  p.save();
  p.translate(x, y);
  p.rotate(-14);
  fill(p, closed([-8, 0], [8, 0], [0, 24]), vertical(0, 24, '#f2bd74', '#c98436'), '#6b3f12', 1.5);
  stroke(p, curve([-4, 4], [4, 11]), '#a5682a', 1);
  stroke(p, curve([4, 4], [-4, 11]), '#a5682a', 1);
  fill(p, oval(0, -5, 11, 9), vertical(-14, 4, '#ffd3e4', '#ff9cc0'), '#a8386a', 1.5);
  fill(p, oval(1, -15, 8, 7), vertical(-22, -8, '#fffbe8', '#ffe6a6'), '#a8742a', 1.4);
  ellipse(p, '#e2304a', 2, -23, 6, 6);
  p.restore();
}

function lift_height(t) {
  return max(0, sin(t * 2.6 - pi / 2) * .5 + .5) ** 1.5;
}

export function above(p, state, t, body) {
  let phase, size, x, y, z, across, height, angle, reach, age, hop, puff, side;
  if (state === 'FAINTED') {
    for (let index = 0; index < 3; index++) {
      phase = t * 3.2 + index * 2 * pi / 3;
      star(p, 36 * cos(phase), -70 + 7 * sin(phase), 5.5 + sin(phase), '#ffe17b', '#cc771c');
    }
  } else if (state === 'HAPPY') {
    for (let [index, x] of [-46, 48, 30].entries()) {
      phase = (t * .75 + index * .37) % 1;
      p.setOpacity(fading(phase));
      fill(p, heart(x + 4 * sin(t * 4 + index), -72 - 34 * phase, 1), '#ff7d92', '#b8364f', 1.3);
      p.setOpacity(1);
    }
  } else if (state === 'CLEANING') {
    for (let index = 0; index < 7; index++) {
      phase = (t * .8 + index * .31) % 1;
      p.setOpacity(fading(phase, 6, 4));
      fill(p, oval(-54 + index * 18 + 5 * sin(t * 3 + index), -14 - 88 * phase, 4 + index % 3), '#70d5f3ff', '#d0ffffff', 1.3);
      p.setOpacity(1);
    }
    star(p, -44, -80, 6 * abs(sin(t * 4)), '#ffffff', '#8cc8e8');
    star(p, 47, -66, 6 * abs(cos(t * 4)), '#ffffff', '#8cc8e8');
  } else if (state === 'SLEEPING') {
    for (let index = 0; index < 3; index++) {
      phase = (t * .33 + index / 3) % 1;
      p.setOpacity(fading(phase, 5));
      size = 5 + 5 * phase;
      [x, y] = [34 + 22 * phase + 3 * sin(t * 2 + index), -72 - 36 * phase];
      z = curve([x, y], [x + size, y], [x, y + size], [x + size, y + size]);
      stroke(p, z, '#ffffff', 4);
      stroke(p, z, '#6a72c9', 2);
      p.setOpacity(1);
    }
  } else if (['DANCING', 'ROCKING'].includes(state)) {
    for (let [index, [x, note]] of [[-60, '♪'], [46, '♫'], [-48, '♫']].entries()) {
      phase = (t * .6 + index * .36) % 1;
      p.setOpacity(fading(phase));
      write(p, x + 5 * sin(t * 5 + index), -62 - 38 * phase, note, { size: 18, color: ['#ff7da0', '#5fb8ef', '#ffc34d'][index] });
      p.setOpacity(1);
    }
  } else if (state === 'JUGGLING') {
    for (let index = 0; index < 3; index++) {
      phase = (t * .85 + index / 3) % 1;
      across = phase < .5 ? phase * 2 : 2 - phase * 2;
      height = 4 * across * (1 - across);
      p.save();
      p.translate(-50 + 100 * across, -52 - 74 * height);
      p.scale(.62, .62);
      p.rotate(t * 260 + index * 120);
      paper_roll(p, 0, 7);
      p.restore();
    }
  } else if (state === 'LAUGHING') {
    for (let index = 0; index < 3; index++) {
      phase = (t * .7 + index / 3) % 1;
      p.setOpacity(fading(phase));
      text(p, [-68, 38, -34][index], [-74, -84, -108][index] - 18 * phase, 'HA', ['#ff8a2a', '#e23a4b', '#b06bff'][index]);
      p.setOpacity(1);
    }
  } else if (state === 'SNEEZING' && t > SNEEZE_AT) {
    phase = min(1, (t - SNEEZE_AT) / .7);
    p.setOpacity(1 - phase);
    for (let index = 0; index < 9; index++) {
      angle = -.5 + index * .12;
      reach = 14 + 48 * phase * (.6 + index * 7 % 5 / 10);
      ellipse(p, '#a8e2f5', 6 + reach * cos(angle), -38 + reach * sin(angle) + 16 * phase * phase, 5, 5);
    }
    text(p, -70, -104, 'HAPŞU!', '#3a6fc9', 10);
    p.setOpacity(1);
  } else if (state === 'BUDDING' && t > BUD_AT) {
    age = t - BUD_AT;
    hop = abs(sin(age * 7));
    p.save();
    p.translate(52, -13 * hop - max(0, 20 - 80 * age));
    p.scale(.3 * min(1, age * 5), .3 * min(1, age * 5) * (1 + .12 * hop));
    body();
    p.restore();
    if (age < .5) {
      star(p, 52, -30, 22 * age * 2 * (1 - age), '#fff6c9', '#d99a1c');
    }
  } else if (state === 'VANISHING') {
    puff = t < .85 ? (t - .15) / .75 : (t - .85) / .7;
    if ((0 < puff && puff < 1)) {
      for (let index = 0; index < 9; index++) {
        angle = index * 2 * pi / 9;
        reach = 16 + 30 * puff;
        p.setOpacity(.9 * (1 - puff));
        ellipse(p, ['#d5d8e6', '#b7bccf', '#f0f1f8'][index % 3], reach * 1.15 * cos(angle), -48 + reach * sin(angle), 34 - 12 * puff, 32 - 12 * puff);
      }
      p.setOpacity(1);
    }
  } else if (['SCARED', 'FLEEING'].includes(state)) {
    for (let side of [-1, 1]) {
      phase = (t * 1.5 + (side > 0 ? .5 : 0)) % 1;
      p.setOpacity(fading(phase));
      tear(p, side * (38 + 16 * phase), -92 - 8 * phase);
      p.setOpacity(1);
    }
  } else if (state === 'STINKING') {
    for (let index = 0; index < 8; index++) {
      phase = (t * .7 + index / 8) % 1;
      side = index % 2 ? -1 : 1;
      p.setOpacity(.72 * fading(phase, 5, 2));
      ellipse(p, ['#a9c94a', '#8fb23a'][index % 2], side * (20 + 52 * phase), -22 - 14 * sin(phase * 5 + index), 16 + 20 * phase, 13 + 16 * phase);
      p.setOpacity(1);
    }
  }
}

function flies(p, t) {
  let phase, x, y, flap;
  for (let index = 0; index < 2; index++) {
    phase = t * (2.3 + index * .6) + index * 2.4;
    [x, y] = [(46 + 8 * index) * cos(phase), -84 + 17 * sin(phase * 1.7)];
    flap = 2.5 + 1.8 * abs(sin(t * 34));
    for (let side of [-1, 1]) {
      ellipse(p, '#b4dcecf7', x + side * 2.6, y - 2.4, 4.6, flap);
    }
    ellipse(p, '#2b2b33', x, y, 5, 4);
  }
}

export function tear(p, x, y) {
  p.save();
  p.translate(x, y);
  fill(p, curve([0, 0], [2, 4, 5, 6, 5, 9], [5, 15, -5, 15, -5, 9], [-5, 6, -2, 4, 0, 0]), '#93e5fc', '#478cbe', 1.2);
  ellipse(p, '#e9fbff', -1.8, 8.8, 2, 3.2);
  p.restore();
}

function shadow(p, spread) {
  p.save();
  p.scale(spread, .13);
  p.fillRect(-56, -56, 112, 112, stops(radial(0, 0, 56), [[0, '#783a2013'], [.55, '#403a2013'], [1, '#003a2013']]));
  p.restore();
}

// Siko
export class Character {
  _paint_body(p, skin, outline) {
    let shade;
    fill(p, outline, vertical(-111, -8, ...skin.body));
    p.save();
    p.setClipPath(outline);
    for (let [y, half] of [[-65, 30], [-39, 43]]) {
      for (let side of [-1, 1]) {
        shade = stops(radial(side * half, y, 21), [[0, '#8c' + skin.shade], [1, '#00' + skin.shade]]);
        fill(p, oval(side * half, y, 21, 9), shade);
      }
    }
    fill(p, closed([-56, -21], [-34, -10, 34, -10, 56, -21], [56, 0], [-56, 0]), '#4a' + skin.shade);
    p.restore();
    for (let side of [-1, 1]) {
      stroke(p, curve([side * 25, -65], [side * 20, -61, side * 13, -61.5]), skin.fold, 1.7);
      stroke(p, curve([side * 38, -40.5], [side * 33, -35, side * 26, -35]), skin.fold, 1.7);
    }
    for (let [x, y, width, height, angle] of [[-13, -84, 13, 5, -28], [-28, -62, 12, 4.8, -32], [-41, -35, 12, 5, -36]]) {
      p.save();
      p.translate(x, y);
      p.rotate(angle);
      ellipse(p, '#cd' + skin.glint, 0, 0, width, height);
      ellipse(p, '#b0' + skin.glint, -width * .75, .6, 3, 2.8);
      p.restore();
    }
    stroke(p, outline, skin.ink, 1.8);
  }

  _foot(p, skin, x, y, angle, trousers) {
    if (!skin.feet) {
      return;
    }
    p.save();
    p.translate(x, y);
    p.rotate(angle);
    fill(p, box(-11.5, -11, 23, 13, 9, 6.5), vertical(-11, 2, ...skin.limb), skin.ink);
    if (trousers) {
      fill(p, box(-12.5, -15, 25, 11.5), '#4676ae', '#23426b', 1.5);
      stroke(p, curve([-10, -6.6], [0, -5.6, 10, -6.6]), '#a9c9ec', 1.1);
    }
    p.restore();
  }

  _arm(p, skin, side, raised) {
    p.save();
    p.translate(side * 47, -31);
    p.scale(side, 1);
    p.rotate(48 - raised * 9);
    fill(p, box(-5, -6.5, 23, 13, 6.5), vertical(-7, 7, ...skin.limb));
    stroke(p, curve([3, -6.5], [11.5, -6.5], [20.2, -6.5, 20.2, 6.5, 11.5, 6.5], [3, 6.5]), skin.ink, 1.7);
    p.restore();
  }

  /**
   * Draw one frame with the feet at the origin. `t` runs since the state began, `clock` runs all the time.
   * `fat` goes from 0 to 1. `marks` and `foam` paint on the body, below and above the clothes.
   */
  draw(p, pose, state, blink, t, { outfit = [], dirty = false, mode = 'normal', clock = 0, fat = 0, marks, foam } = {}) {
    let wide, skin, hat, body, outline, gone, airborne, facing, resting, trousers, solid, step;
    clock = clock || t;
    skin = skin_for(mode, clock);
    hat = outfit.find((item) => COVERING.includes(item));
    outline = hat ? OUTLINES.round : OUTLINES.tip;
    p.save();
    p.scale(skin.scale, skin.scale);
    wide = 1 + .3 * fat;
    gone = .0;
    if (state === 'VANISHING') {
      gone = t < 1 ? min(1, max(0, (t - .3) / .25)) : max(0, 1 - (t - 1) / .25);
    }
    airborne = min(1, abs(pose.press_x) + pose.press_y);
    p.setOpacity(max(.15, 1 - pose.lift * .027) * (1 - airborne) * (1 - gone) * (state === 'FLOATING' ? .35 : 1));
    shadow(p, wide + .1 * pose.prone);
    p.setOpacity(1);
    below(p, state, t);
    p.setOpacity(skin.opacity * (1 - gone));
    p.save();
    p.translate(pose.press_x * 34, -pose.press_y * 42 - pose.lift);
    p.scale(1 - .38 * abs(pose.press_x) + .16 * pose.press_y, 1 + .1 * abs(pose.press_x) - .32 * pose.press_y);
    p.scale(1 + .13 * pose.prone, 1 - .44 * pose.prone);
    if (pose.spin) {
      p.translate(0, -56);
      p.rotate(pose.spin);
      p.translate(0, 56);
    }
    facing = cos(radians(pose.turn));
    if (pose.turn) {
      p.scale(abs(facing) > .08 ? facing : .08, 1);
    }
    resting = ['SITTING', 'SLEEPING', 'MEDITATING', 'THRONE'].includes(state);
    trousers = outfit.includes('trousers');
    solid = 1 - pose.melt;
    if (!resting && solid > .6) {
      for (let side of [-1, 1]) {
        step = side * pose.stride;
        this._foot(p, skin, side * (19 * wide + 9 * pose.prone) + step * .5, -2 - max(0, step) * .5, step + side * 12 * pose.prone, trousers);
      }
    }
    p.save();
    p.translate(0, -5);
    p.rotate(pose.lean * (1 - pose.prone));
    p.shear(pose.sway, 0);
    p.scale((1 - .47 * pose.stretch) * (1 + .26 * pose.melt), (1 + pose.stretch) * (1 - .8 * pose.melt));
    p.translate(0, 5);
    p.scale(wide, 1 + .03 * fat);
    behind(p, mode, clock, hat);
    wearBack(p, outfit, clock);
    this._paint_body(p, skin, outline);
    if (marks) marks(p, outline);
    front(p, mode, clock, skin.ink, hat);
    wearLegs(p, outfit, outline);
    if (facing >= 0) {
      wearNeck(p, outfit, clock);
    }
    if (solid > .6) {
      for (let side of [-1, 1]) {
        this._arm(p, skin, side, pose.arm + side * pose.stride * .5);
      }
    }
    if (facing >= 0) {
      p.save();
      p.scale(1 / wide, 1); // Only the body gets wider.
      mask(p, mode, clock);
      this._face(p, skin, mode, pose, state, blink, t);
      if (WICKED.includes(state) && mode !== 'angry') {
        brows(p, skin.ink);
      }
      over(p, mode, clock, EYES[state] === 'closed');
      wearFace(p, outfit, pose.gaze_x, pose.gaze_y);
      p.restore();
    }
    wearHead(p, outfit, clock);
    if (mode === 'space') {
      helmet(p);
    }
    if (foam) foam(p);
    held(p, state, t);
    p.restore();
    if (resting) {
      for (let side of [-1, 1]) {
        if (state === 'MEDITATING') {
          this._foot(p, skin, side * 13, -2, side * -24, trousers);
        } else {
          this._foot(p, skin, side * 24, -1, side * 10, trousers);
        }
      }
    }
    p.restore();
    p.setOpacity(1);
    if (!gone) {
      aura(p, mode, clock);
    }
    above(p, state, t, () => this._miniature(p, skin, mode, outline));
    if (dirty && !['CLEANING', 'STUCK'].includes(state)) {
      flies(p, clock);
    }
    p.restore();
  }

  _miniature(p, skin, mode, outline) {
    for (let side of [-1, 1]) {
      this._foot(p, skin, side * 19, -2, 0, false);
    }
    this._paint_body(p, skin, outline);
    this._face(p, skin, mode, makePose(), 'IDLE', 0, 0);
  }

  _face(p, skin, mode, pose, state, blink, t) {
    let gaze, look, size;
    gaze = [pose.gaze_x, pose.gaze_y];
    for (let side of [-1, 1]) {
      ellipse(p, skin.blush, side * 30 + gaze[0] * .25, -43.5, 11, 6.5);
    }
    look = EYES[state] || 'open';
    if (state === 'SNEEZING') {
      look = (SNEEZE_AT - .35 < t && t < SNEEZE_AT + .5) ? 'squeeze' : 'open';
    } else if (state === 'BUDDING' && t < BUD_AT) {
      look = 'squeeze';
    }
    size = SURPRISED.includes(state) ? 1.13 : 1;
    for (let side of [-1, 1]) {
      this._eye(p, skin, mode, side, look, gaze, blink, size, t);
    }
    this._mouths(p, skin, state, look, gaze[0], t);
  }

  _eye(p, skin, mode, side, look, gaze, blink, size, t) {
    let x, y, ink, phase, width, height;
    [x, y] = [side * EYE_X, EYE_Y];
    ink = skin.ink;
    if (look === 'cross') {
      stroke(p, curve([x - 5, y - 5], [x + 5, y + 5]), ink, 2.8);
      stroke(p, curve([x - 5, y + 5], [x + 5, y - 5]), ink, 2.8);
    } else if (look === 'squeeze') {
      stroke(p, curve([side * (EYE_X + 6), y - 5], [side * (EYE_X - 5), y], [side * (EYE_X + 6), y + 5]), ink, 2.6);
    } else if (look === 'crying') {
      stroke(p, curve([x - side * 7, y - 1], [x, y - 5, x + side * 7, y + 3]), ink, 2.7);
      phase = (t * 1.8 + (side < 0 ? 0 : .45)) % 1;
      p.save();
      p.setOpacity(p.opacity() * min(1, phase * 8, (1 - phase) * 5));
      tear(p, x + side * (3 + 8 * phase), y + 3 + 27 * phase);
      p.restore();
    } else if (look === 'smile' || (look === 'wink' && side > 0)) {
      stroke(p, curve([x - 7, y + 3], [x, y - 9, x + 7, y + 3]), ink, 2.8);
    } else if (look === 'closed' || blink > .72) {
      stroke(p, curve([x - 7, y], [x, y + 6, x + 7, y]), ink, 2.5);
    } else if (mode === 'robot') {
      fill(p, box(x - 9, y - 7, 18, 14, 3), '#16212c', ink, 1.5);
      fill(p, box(x - 5 + gaze[0], y - 4 + gaze[1] * .6, 10, 8 * (1 - blink * .8), 2), skin.iris);
    } else {
      [x, y] = [x + gaze[0] * .5, y + gaze[1] * .5];
      if (mode === 'zombie' && side > 0) {
        size *= 1.3;
      }
      [width, height] = [12.5 * size, 16 * size * (1 - blink * .8)];
      if (mode === 'zombie') {
        fill(p, oval(x, y, width * .62, height * .55), '#f6f7dc', ink, 1.6);
        ellipse(p, '#2a120a', x + gaze[0] * .4, y + 1, 4.5, 5.5);
        return;
      }
      ellipse(p, '#2a120a', x, y, width, height);
      ellipse(p, skin.iris, x, y + height * .24, width * .62, height * .34);
      ellipse(p, '#ffffff', x - 2 + gaze[0] * .2, y - height * .2 + gaze[1] * .15, 5 * size, height * .37);
      ellipse(p, '#e6ffffff', x + 2.7 + gaze[0] * .15, y + height * .2, 2.3, height * .15);
    }
  }

  _mouths(p, skin, state, look, gaze, t) {
    let ink, chew, openness;
    ink = skin.ink;
    if (state === 'STUCK' || (state === 'BUDDING' && look === 'squeeze')) {
      stroke(p, curve([-9, -39], [-6, -44, -3, -39], [0, -34, 3, -39], [6, -44, 9, -39]), ink, 2.3);
    } else if (state === 'FAINTED') {
      this._mouth(p, ink, 0, -44, 13, 9);
    } else if (state === 'CRYING') {
      this._mouth(p, ink, 0, -44, 19, 9 + 5 * abs(sin(t * 8)));
    } else if (state === 'SAD') {
      for (let side of [-1, 1]) {
        stroke(p, curve([side * 25, -63], [side * 19, -67, side * 13, -68]), ink, 1.9);
      }
      stroke(p, curve([-8, -36], [0, -44, 8, -36]), ink, 2.4);
    } else if (['EATING', 'SNACKING'].includes(state)) {
      chew = abs(sin(t * 9));
      this._mouth(p, ink, gaze * .5, -45, 17 - 4 * chew, 4 + 9 * chew);
    } else if (state === 'YAWNING') {
      openness = sin(pi * min(1, t / 1.35));
      this._mouth(p, ink, 0, -45, 9 + 6 * openness, 5 + 12 * openness);
    } else if (state === 'SLEEPING') {
      this._mouth(p, ink, 0, -43, 8, 5.5 + sin(t * 2));
    } else if (state === 'MEDITATING' || (state === 'CHEWING' && t < GUM_POP)) {
      stroke(p, curve([-6, -40], [0, -36, 6, -40]), ink, 2.3);
    } else if (state === 'LAUGHING') {
      this._mouth(p, ink, 0, -47, 27, 15 + 4 * sin(t * 16));
    } else if (state === 'LIFTING') {
      fill(p, box(-9, -43, 18, 8, 3), '#ffffff', ink, 1.7);
      for (let x of [-4, 0, 4]) {
        stroke(p, curve([x, -43], [x, -35]), ink, 1);
      }
    } else if (state === 'SNEEZING' && t < SNEEZE_AT) {
      this._mouth(p, ink, 0, -45, 8 + 6 * t, 8 + 8 * t);
    } else if (state === 'OPEN') {
      this._mouth(p, ink, gaze * .8, -48, 25, 20 + sin(t * 6));
    } else if (state === 'REFUSING') {
      stroke(p, curve([-7, -38], [7, -38]), ink, 2.6);
    } else if (['STINKING', 'SICK'].includes(state)) {
      stroke(p, curve([-9, -40], [2, -34, 10, -43]), ink, 2.5);
    } else if (SURPRISED.includes(state)) {
      this._mouth(p, ink, gaze * .5, -44, 10, 12);
    } else {
      this._grin(p, ink, gaze * .4, state, t);
    }
  }

  _mouth(p, ink, x, top, width, height) {
    let mouth;
    mouth = oval(x, top + height / 2, width / 2, height / 2);
    fill(p, mouth, MOUTH);
    p.save();
    p.setClipPath(mouth);
    ellipse(p, TONGUE, x, top + height, width * .85, height * .8);
    p.restore();
    stroke(p, mouth, ink, 1.7);
  }

  _grin(p, ink, x, state, t) {
    let excited, drop, half, mouth;
    excited = EXCITED.includes(state);
    drop = excited ? 3.2 + 1.2 * sin(9 * t) : .5 * sin(3 * t);
    half = excited ? 13.5 : 11.5;
    mouth = curve([x - half, -45], [x, -42.5, x + half, -45], [x + half - .5, -33 + drop, x + 6, -30.5 + drop, x, -30.5 + drop], [x - 6, -30.5 + drop, x - half + .5, -33 + drop, x - half, -45]);
    fill(p, mouth, MOUTH);
    p.save();
    p.setClipPath(mouth);
    ellipse(p, TONGUE, x, -30 + drop, 17, 13);
    stroke(p, curve([x, -35 + drop], [x + .6, -33 + drop, x, -30 + drop]), '#e2656d', 1.1);
    p.restore();
    stroke(p, mouth, ink, 1.8);
  }

}

// Poses
export class Pose {
}

export class Animator {
  constructor(now = 0) { this.next_blink = now + 2; this.pose = makePose(); }

  sample(fsm, now, dt, facing, gaze, { fall_pitch = 0, drift = 0, edge = [0, 0] } = {}) {
    let state, t, breath, target, running, stride, jump, beat, sob, slide, raised, wind_up, pushed, ease, current, value, blink_phase, blink;
    state = fsm.state;
    t = max(0, now - fsm.started);
    breath = sin(now * (state === 'SLEEPING' ? 1.9 : 2.6));
    target = makePose({stretch: breath * .022, sway: .018 * sin(now * 1.7), gaze_x: gaze[0], gaze_y: gaze[1]});
    if (['WALKING', 'RUNNING', 'FLEEING'].includes(state)) {
      running = state !== 'WALKING';
      stride = sin(t * (running ? 15 : 10));
      target.stride = stride * (running ? 13 : 9);
      target.lift = abs(stride) * (running ? 6 : 3);
      target.lean = facing * (running ? 7 : 4);
      target.sway = -facing * .05 + .06 * stride;
    } else if (['SITTING', 'SLEEPING'].includes(state)) {
      target.stretch -= .1;
      target.lean = state === 'SLEEPING' ? -5 : 0;
    } else if (state === 'PLAYING') {
      jump = t < .72 ? sin(pi * min(1, t / .72)) : sin(pi * min(1, (t - .72) / .65));
      target.lift = 24 * jump;
      target.stretch += .15 * jump - .11 * (1 - jump) ** 4;
      target.arm = 9 * jump;
    } else if (state === 'DANCING') {
      beat = sin(t * 7);
      target.lift = abs(beat) * 8;
      target.lean = 7 * sin(t * 3.5);
      target.sway = .16 * beat;
      target.stretch += .07 * sin(t * 14);
      target.stride = 7 * beat;
      target.arm = 8;
    } else if (state === 'HAPPY') {
      target.arm = 6 + 3 * sin(t * 15);
      target.sway = .06 * sin(t * 9);
    } else if (state === 'CLEANING') {
      target.arm = 5 + 4 * sin(t * 12);
      target.sway = .09 * sin(t * 10);
    } else if (state === 'DRAGGED') {
      target.stretch += .14;
      target.lean = 5 * sin(t * 7);
      target.sway = .07 * sin(t * 9);
      target.arm = 6 + 3 * sin(t * 10);
    } else if (state === 'FALLING') {
      target.stretch += .13;
      target.arm = 9;
      target.lean = 14 * drift;
      target.sway = .12 * drift;
      target.prone = .65 * fall_pitch;
    } else if (state === 'STUCK') {
      target = makePose({press_x: edge[0], press_y: edge[1], arm: 7, stretch: .015 * sin(t * 30)});
    } else if (state === 'LANDING') {
      target.stretch -= .27 * max(0, 1 - t / .28);
    } else if (state === 'FAINTED') {
      target.stretch = -.12 * exp(-10 * t);
      target.prone = 1;
    } else if (state === 'CRYING') {
      sob = sin(t * 11);
      target.stretch = -.08 + .035 * sob;
      target.sway = .03 * sob;
      target.arm = 2 * sob;
    } else if (state === 'FLOATING') {
      target.stretch += .05;
      target.lean = 24 * drift;
      target.sway = -.1 * drift + .03 * sin(t * 3);
      target.arm = 7 + 2 * sin(t * 4);
    } else if (state === 'FLIPPING') {
      jump = t % 1.1 / 1.1;
      target.lift = 27 * sin(pi * jump);
      target.spin = -360 * facing * smooth(jump * 1.25 - .125);
      target.stretch = -.05;
      target.arm = 9;
    } else if (state === 'SPINNING') {
      target.turn = 1080 * smooth(t / 2.2);
      target.lift = 5 * abs(sin(t * 6));
      target.arm = 6;
    } else if (state === 'MOONWALKING') {
      slide = sin(t * 7);
      target.stride = 9 * slide;
      target.lean = 9 * facing;
      target.sway = .05 * slide;
      target.arm = 3 * slide;
    } else if (state === 'SKATING') {
      target.lift = 13 + (t % 2 > 1.3 ? 20 * sin(pi * (t % 2 - 1.3) / .7) : sin(t * 14));
      target.lean = 11 * facing;
      target.arm = 7 + 2 * sin(t * 5);
    } else if (state === 'MELTING') {
      target.melt = smooth(t / 1.4) * (1 - smooth((t - 2.6) / .7));
      target.stretch = .02 * sin(t * 6) + .12 * smooth((t - 3.1) / .2) * (1 - smooth((t - 3.3) / .4));
    } else if (state === 'JUGGLING') {
      target.arm = 7;
      target.stride = 6 * sin(t * 10.7);
      [target.gaze_x, target.gaze_y] = [4 * sin(t * 5.3), -3.3];
    } else if (state === 'ROCKING') {
      target.arm = 4 + 3 * sin(t * 18);
      target.sway = .13 * sin(t * 9);
      target.lift = 5 * abs(sin(t * 9));
      target.stretch += .06 * sin(t * 18);
    } else if (state === 'LIFTING') {
      raised = max(0, sin(t * 2.6 - pi / 2) * .5 + .5) ** 1.5;
      target.arm = 1 + 13 * raised;
      target.stretch = -.09 + .15 * raised + .006 * sin(t * 45);
    } else if (state === 'MEDITATING') {
      target.lift = 22 * smooth(t) + 3 * sin(t * 1.8);
      target.arm = 3;
    } else if (state === 'THRONE') {
      target.lift = 22;
      target.arm = 3;
      [target.gaze_x, target.gaze_y] = [3 * sin(t * 1.6), 3];
      target.stretch -= .03;
    } else if (state === 'CHEWING') {
      target.stretch += t < 2.6 ? .06 * min(1, t / 2.6) : -.16 * exp(-7 * (t - 2.6));
      target.arm = 3;
    } else if (state === 'SNEEZING') {
      wind_up = smooth(t / .9);
      target.stretch = t < 1 ? .16 * wind_up : -.2 * exp(-4 * (t - 1));
      target.lean = t < 1 ? -7 * facing * wind_up : 12 * facing * exp(-4 * (t - 1));
    } else if (state === 'LAUGHING') {
      target.stretch = -.05 + .07 * sin(t * 24);
      target.lean = 5 * sin(t * 5);
      target.arm = 5 + 2 * sin(t * 24);
    } else if (state === 'BUDDING') {
      target.stretch = t < .9 ? -.17 + .02 * sin(t * 40) : .2 * exp(-5 * (t - .9));
      target.gaze_x = t < .9 ? 0 : 4.3;
      target.arm = t < .9 ? 0 : 6 + 2 * sin(t * 9);
    } else if (state === 'VANISHING') {
      target.arm = 9;
      target.stretch = -.1;
    } else if (state === 'SNEAKING') {
      stride = sin(t * 7);
      target.stride = 7 * stride;
      target.stretch = -.1 + .03 * abs(stride);
      target.lean = 7 * facing;
      target.arm = 4 + 2 * stride;
    } else if (state === 'SHOVING') {
      pushed = smooth((t - .14) / .1) * (1 - smooth((t - .45) / .3));
      target.lean = facing * (24 * pushed - (t < .14 ? 10 : 0));
      target.sway = -.12 * facing * pushed;
      target.arm = 3 + 6 * pushed;
    } else if (state === 'SCARED') {
      target.stretch = .07 + .02 * sin(t * 45);
      target.lean = 1.6 * sin(t * 52);
      target.arm = 9;
    } else if (state === 'SQUASHED') {
      target.melt = .55 + .03 * sin(t * 5);
    } else if (state === 'SICK') {
      target.lean = 7 * sin(t * 2.6);
      target.sway = .06 * sin(t * 2.1);
      target.stretch = -.04 + .02 * sin(t * 5);
    } else if (state === 'SNACKING') {
      target.arm = 4 + sin(t * 9);
      target.stretch += .025 * sin(t * 18);
    } else if (state === 'OPEN') {
      target.stretch += .05;
      target.arm = 5 + sin(t * 8);
    } else if (state === 'REFUSING') {
      target.lean = 7 * sin(t * 15);
      target.arm = -1;
    } else if (state === 'STINKING') {
      target.stretch = -.05 + .04 * sin(t * 8);
      target.sway = .06 * sin(t * 6);
      target.arm = 4;
    }
    ease = 1 - exp(-(state === 'STUCK' ? 40 : 18) * dt);
    for (const name in target) {
      this.pose[name] = DIRECT.includes(name) ? target[name] : this.pose[name] + (target[name] - this.pose[name]) * ease;
    }
    if (now > this.next_blink + .22) {
      this.next_blink = now + uniform(2.7, 6.0);
    }
    blink_phase = (now - this.next_blink) / .22;
    blink = (0 <= blink_phase && blink_phase <= 1) ? sin(pi * blink_phase) : .0;
    return [this.pose, blink];
  }

}
