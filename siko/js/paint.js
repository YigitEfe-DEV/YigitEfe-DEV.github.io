// A thin drawing layer over canvas. The art modules were ported from the desktop app's QPainter code.
export const { sin, cos, PI: pi, abs, exp, round, trunc, floor, hypot, random } = Math;
export const min = Math.min, max = Math.max;
export const radians = (degrees) => degrees * pi / 180;
export const clamp = (value, low, high) => min(high, max(low, value));
export const smooth = (value) => { value = clamp(value, 0, 1); return value * value * (3 - 2 * value); };
export const uniform = (low, high) => low + random() * (high - low);
export const pick = (list) => list[floor(random() * list.length)];

/** Colors are #rrggbb or #aarrggbb. */
const css = (color) => color.length === 9 ? '#' + color.slice(3) + color.slice(1, 3) : color;

export class Path extends Path2D {
  constructor(x, y) {
    super(typeof x === 'string' ? x : undefined);
    if (typeof x === 'number') this.moveTo(x, y);
  }
  quadTo(...a) { this.quadraticCurveTo(...a); }
  cubicTo(...a) { this.bezierCurveTo(...a); }
  closeSubpath() { this.closePath(); }
  addEllipse(x, y, width, height) {
    this.moveTo(x + width, y + height / 2);
    this.ellipse(x + width / 2, y + height / 2, abs(width / 2), abs(height / 2), 0, 0, 2 * pi);
  }
}

const gradient = (kind, coords) => ({ kind, coords, colors: [] });
export const radial = (x, y, r) => gradient('radial', [x, y, 0, x, y, max(.01, r)]);
export const linear = (...coords) => gradient('linear', coords);
export const stops = (target, colors) => { target.colors = colors; return target; };
export const vertical = (top, bottom, ...colors) =>
  stops(linear(0, top, 0, bottom), colors.map((color, i) => [i / max(1, colors.length - 1), color]));

export class Painter {
  constructor(context) { this.c = context; this.base = 1; }
  brush(value) {
    if (typeof value === 'string') return css(value);
    const made = value.kind === 'radial' ? this.c.createRadialGradient(...value.coords) : this.c.createLinearGradient(...value.coords);
    for (const [at, color] of value.colors) made.addColorStop(at, css(color));
    return made;
  }
  save() { this.c.save(); }
  restore() { this.c.restore(); }
  translate(x, y) { this.c.translate(x, y); }
  rotate(degrees) { this.c.rotate(radians(degrees)); }
  scale(x, y = x) { this.c.scale(x, y); }
  shear(x, y) { this.c.transform(1, y, x, 1, 0, 0); }
  setOpacity(value) { this.c.globalAlpha = clamp(value, 0, 1) * this.base; }
  opacity() { return this.c.globalAlpha / this.base; }
  setClipPath(path) { this.c.clip(path); }
  fillRect(x, y, width, height, brush) { this.c.fillStyle = this.brush(brush); this.c.fillRect(x, y, width, height); }
  /** Draw a group with an extra opacity. */
  faded(value, draw) {
    const before = this.base;
    this.base *= value;
    this.save(); this.c.globalAlpha = this.base; draw(); this.restore();
    this.base = before;
  }
}

export function fill(p, path, brush, outline = null, width = 1.6) {
  p.c.fillStyle = p.brush(brush);
  p.c.fill(path);
  if (outline) stroke(p, path, outline, width);
}

export function stroke(p, path, color, width) {
  p.c.lineCap = p.c.lineJoin = 'round';
  p.c.strokeStyle = p.brush(color);
  p.c.lineWidth = width;
  p.c.stroke(path);
}

export function ellipse(p, color, x, y, width, height) {
  p.c.fillStyle = p.brush(color);
  p.c.beginPath();
  p.c.ellipse(x, y, abs(width / 2), abs(height / 2), 0, 0, 2 * pi);
  p.c.fill();
}

/** Build a path from line (2 numbers), quadratic (4) and cubic (6) segments. */
export function curve(start, ...segments) {
  const path = new Path(...start);
  for (const s of segments) s.length === 2 ? path.lineTo(...s) : s.length === 4 ? path.quadTo(...s) : path.cubicTo(...s);
  return path;
}
export function closed(start, ...segments) { const path = curve(start, ...segments); path.closePath(); return path; }
export function box(x, y, width, height, rx = 3, ry = rx) {
  const path = new Path();
  path.roundRect(x, y, width, height, { x: rx, y: ry });
  return path;
}
export function oval(x, y, rx, ry = rx) { const path = new Path(); path.addEllipse(x - rx, y - ry, 2 * rx, 2 * ry); return path; }

export function star(p, x, y, radius, color, ink) {
  if (radius < .6) return;
  const n = radius * .27;
  fill(p, curve([x, y - radius], [x + n, y - n, x + radius, y], [x + n, y + n, x, y + radius],
    [x - n, y + n, x - radius, y], [x - n, y - n, x, y - radius]), color, ink, 1.1);
}
export const heart = (x, y, s) => closed([x, y + 6 * s], [x - 11 * s, y - 2 * s, x - 5 * s, y - 9 * s, x, y - 3 * s],
  [x + 5 * s, y - 9 * s, x + 11 * s, y - 2 * s, x, y + 6 * s]);
/** Opacity of a particle whose life runs from 0 to 1. */
export const fading = (phase, attack = 6, release = 3) => clamp(min(phase * attack, (1 - phase) * release), 0, 1);

export function write(p, x, y, message, { size = 16, color = '#3f1d10', halo = null, align = 'center', weight = 700, width = 4 } = {}) {
  p.c.font = `${weight} ${size}px Grandstander, "Trebuchet MS", sans-serif`;
  p.c.textAlign = align;
  p.c.lineJoin = 'round';
  if (halo) { p.c.strokeStyle = p.brush(halo); p.c.lineWidth = width; p.c.strokeText(message, x, y); }
  p.c.fillStyle = p.brush(color);
  p.c.fillText(message, x, y);
}
