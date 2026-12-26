// Piko, Siko's round yellow neighbour. The artwork has its feet at (67, 113).
import { abs, cos, curve, fill, linear, max, min, Path, pi, radial, radians, round, sin, stops, stroke, ellipse as centred } from './paint.js';
import { above, held, plunger } from './siko.js';

const FOOT = 113, INK = '#642811', MOUTH_INK = '#823429', WHITE = '#fffbdc';
const WICKED = ['SNEAKING', 'SHOVING'];
const ROUND_MOUTH = ['CURIOUS', 'DRAGGED', 'FALLING', 'STUCK', 'SCARED', 'FLEEING', 'SQUASHED'];
const LAYERS = { body: [104, 100], arm: [23, 24], foot: [25, 20], shadow: [94, 13] };

/** An ellipse from its top left corner. */
const ellipse = (p, color, x, y, width, height) => centred(p, color, x + width / 2, y + height / 2, width, height);

export class Piko {
  _body(p) {
    let outline, yellow, rim, warm;
    outline = new Path(53, 3);
    outline.cubicTo(80, 2, 101, 21, 101, 48);
    outline.cubicTo(102, 74, 83, 94, 53, 95);
    outline.cubicTo(22, 96, 4, 79, 5, 52);
    outline.cubicTo(6, 24, 23, 4, 53, 3);
    outline.closeSubpath();
    yellow = stops(radial(45, 27, 84), [[0, '#fff0a0'], [.62, '#ffe88a'], [.84, '#ffdb69'], [1, '#f9bf43']]);
    fill(p, outline, yellow);
    p.save();
    p.setClipPath(outline);
    rim = new Path(3, 59);
    rim.cubicTo(17, 77, 34, 83, 52, 84);
    rim.cubicTo(76, 84, 94, 70, 104, 54);
    rim.lineTo(104, 100);
    rim.lineTo(0, 100);
    rim.closeSubpath();
    warm = stops(linear(0, 60, 0, 96), [[0, '#00ffca57'], [1, '#f9bd47']]);
    fill(p, rim, warm);
    p.translate(35, 13);
    p.rotate(-22);
    ellipse(p, '#e5fffce0', -9, -2.8, 18, 5.6);
    ellipse(p, '#d1fffce0', -14.4, -1.3, 3.5, 2.5);
    p.restore();
    stroke(p, outline, INK, 1.55);
  }

  _arm(p) {
    let shape, color, ink;
    shape = new Path(20.8, 11);
    shape.cubicTo(18, 4, 12, 1, 7.1, 2);
    shape.cubicTo(1, 3.3, -.4, 10.3, 3.2, 16.1);
    shape.cubicTo(6.2, 21.1, 12.2, 22.2, 17.1, 21.4);
    shape.cubicTo(21.5, 20.3, 22.2, 16.2, 20.8, 11);
    color = stops(radial(12, 9, 16), [[0, '#fff0a3'], [.57, '#ffe487'], [1, '#f6b63b']]);
    fill(p, shape, color);
    ink = new Path(20.6, 10.8);
    ink.cubicTo(17.6, 4, 12, 1, 7.1, 2);
    ink.cubicTo(1, 3.3, -.4, 10.3, 3.2, 16.1);
    ink.cubicTo(6.2, 21.1, 12.6, 22.2, 17.5, 21.3);
    stroke(p, ink, INK, 1.5);
  }

  _foot(p) {
    let shape, yellow;
    shape = new Path(7, 2);
    shape.cubicTo(11, .1, 21, 1, 23, 4.8);
    shape.cubicTo(23.5, 8.6, 20, 15.5, 16.4, 17.3);
    shape.cubicTo(12.6, 19.7, 2.7, 19.5, 1.8, 14.7);
    shape.cubicTo(.8, 11.2, 3.5, 4, 7, 2);
    shape.closeSubpath();
    yellow = stops(radial(10, 13, 14), [[0, '#fff0a1'], [.52, '#ffdb6c'], [1, '#e99c29']]);
    fill(p, shape, yellow, INK);
  }

  _shadow(p) {
    let tint;
    p.translate(47, 6.5);
    p.scale(1, .137);
    tint = stops(radial(0, 0, 47), [[0, '#75963532'], [.52, '#40b75d51'], [1, '#00d57765']]);
    ellipse(p, tint, -47, -47, 94, 94);
  }

  _layer(p, name, x, y, width, height) {
    const [w, h] = LAYERS[name];
    p.save();
    p.translate(x, y);
    p.scale(width / w, height / h);
    this['_' + name](p);
    p.restore();
  }

  _limb(p, name, x, y, width, height, angle, mirror) {
    p.save();
    p.translate(x, y);
    p.rotate(angle);
    if (mirror) {
      p.scale(-1, 1);
    }
    this._layer(p, name, -width / 2, 0, width, height);
    p.restore();
  }

  /** Draw one frame with the feet at the origin. */
  draw(p, pose, state, blink, t, { outfit = [], clock = 0 } = {}) {
    let airborne, facing, resting, step, x, y, tint, shade, arm_lift, opacity;
    p.save();
    airborne = min(1, abs(pose.press_x) + pose.press_y);
    p.save();
    p.translate(-67, -FOOT);
    p.setOpacity(max(.2, 1 - pose.lift * .027) * (1 - airborne));
    this._layer(p, 'shadow', 20, 107, 94, 13);
    p.setOpacity(1);
    p.restore();
    p.save();
    p.translate(pose.press_x * 34, -pose.press_y * 38 - pose.lift);
    p.scale(1 - .38 * abs(pose.press_x) + .16 * pose.press_y, 1 + .1 * abs(pose.press_x) - .32 * pose.press_y);
    p.scale((1 + .05 * pose.prone) * (1 + .3 * pose.melt), (1 - .49 * pose.prone) * (1 - .8 * pose.melt));
    if (pose.turn) {
      facing = cos(radians(pose.turn));
      p.scale(abs(facing) > .08 ? facing : .08, 1);
    }
    p.translate(-67, -FOOT);
    resting = ['SITTING', 'SLEEPING'].includes(state);
    if (!resting) {
      for (let side of [-1, 1]) {
        step = side * pose.stride;
        x = 66 + side * (19 + 12 * pose.prone) + step * .52;
        y = 94 - max(0, step) * .52 - 86 * pose.prone;
        this._limb(p, 'foot', x, y, 23, 20, step + side * (3 + 17 * pose.prone), side > 0);
      }
    }
    p.save();
    p.translate(67, 103);
    p.rotate(pose.lean * (1 - pose.prone));
    p.shear(pose.sway, 0);
    p.scale(1 - .47 * pose.stretch, 1 + pose.stretch);
    p.translate(-67, -103);
    this._layer(p, 'body', 15, 7, 104, 100);
    if (state === 'SICK') {
      tint = new Path();
      tint.addEllipse(21, 11, 94, 90);
      shade = min(1, t * 1.5) * .55;
      fill(p, tint, stops(radial(67, 40, 52), [[0, '#' + round(255 * shade).toString(16).padStart(2, '0') + '7abe54'], [1, '#007abe54']]));
    }
    for (let side of [-1, 1]) {
      arm_lift = pose.arm + side * pose.stride * .75;
      x = 66 + side * (43 - 4 * pose.prone);
      y = 58.3 + side * 1.5 - arm_lift * .56 + 17 * pose.prone;
      this._limb(p, 'arm', x, y, 21, 24, -side * (5 + arm_lift * 4 + 22 * pose.prone), side > 0);
    }
    if (outfit.includes('plunger')) {
      p.save();
      p.translate(64, 12);
      p.rotate(-8);
      plunger(p, clock);
      p.restore();
    }
    opacity = min(1, max(0, 1.65 - 2.2 * pose.prone));
    if (opacity) {
      p.save();
      p.setOpacity(opacity);
      p.translate(0, 64 + 30 * pose.prone);
      p.scale(1, 1 - .9 * pose.prone);
      p.translate(0, -64);
      this._face(p, pose, state, blink, t);
      p.restore();
    }
    p.translate(67, FOOT);
    held(p, state, t);
    p.restore();
    if (resting) {
      for (let side of [-1, 1]) {
        this._limb(p, 'foot', 66 + side * 24, 95, 22, 19, side * 14, side > 0);
      }
    }
    p.restore();
    above(p, state, t, () => null);
    p.restore();
  }

  _face(p, pose, state, blink, t) {
    let sleeping, yawning, sad, startled, x, y, wink, relaxed, eye, arch, mouth;
    if (state === 'FAINTED') {
      this._fainted_face(p);
      return;
    }
    if (state === 'CRYING') {
      this._crying_face(p, t);
      return;
    }
    sleeping = state === 'SLEEPING';
    yawning = ['YAWNING', 'SICK'].includes(state);
    sad = state === 'SAD';
    startled = ROUND_MOUTH.includes(state) || WICKED.includes(state);
    for (let side of [-1, 1]) {
      x = 67 + side * 25;
      y = 34.5 - side * 3;
      if (state === 'PLAYING' && side > 0) {
        wink = new Path(x + 12, y - 6);
        wink.quadTo(x + 3, y - 1, x - 6, y + 5);
        wink.quadTo(x + 4, y + 2, x + 12, y + 4);
        stroke(p, wink, INK, 2.1);
      } else if (startled && blink < .8) {
        this._open_eye(p, x + side * -5, y + 3.5, pose, blink);
      } else if (state === 'PLAYING' && side > 0) {
        wink = new Path(x + 7, y - 7);
        wink.quadTo(x, y - 3, x - 6, y + 2);
        wink.quadTo(x + 3, y - .5, x + 10, y + 1);
        stroke(p, wink, INK, 2.35);
      } else if (sleeping || yawning || sad || blink >= .72) {
        relaxed = sleeping || yawning || sad;
        eye = new Path(x - 12, y);
        eye.cubicTo(x - 4, y + (relaxed ? 7 : 2), x + 5, y + (relaxed ? 7 : 2), x + 12, y + (relaxed ? 0 : -1));
        stroke(p, eye, INK, 1.9);
      } else {
        arch = 7.6 - blink * 6;
        y += pose.gaze_y * .22;
        x += pose.gaze_x * .27;
        eye = new Path(x - 14, y + (side < 0 ? 5 : 2));
        eye.cubicTo(x - 7, y - arch, x + 8, y - arch, x + 14, y - (side < 0 ? 2 : -3));
        eye.cubicTo(x + 5, y - arch + 2.5, x - 5, y - arch + 4.4, x - 14, y + (side < 0 ? 5 : 2));
        fill(p, eye, INK);
      }
    }
    if (WICKED.includes(state)) {
      for (let side of [-1, 1]) {
        stroke(p, curve([67 + side * 32, 19], [67 + side * 11, 28]), INK, 3.6);
      }
      stroke(p, curve([55, 68], [67, 60, 80, 68]), MOUTH_INK, 2.6);
    } else if (state === 'SICK') {
      stroke(p, curve([53, 66], [58, 60, 63, 66], [68, 72, 73, 66], [78, 60, 83, 66]), MOUTH_INK, 2.4);
    } else if (sad) {
      mouth = new Path(57, 72);
      mouth.quadTo(66, 62, 76, 72);
      stroke(p, mouth, MOUTH_INK, 2.1);
    } else if (startled || sleeping || yawning || ['EATING', 'SNACKING'].includes(state)) {
      this._round_mouth(p, pose, state, t);
    } else {
      this._grin(p, pose, state, t);
    }
  }

  _crying_face(p, t) {
    let x, eye, phase, tx, ty, tear, height, mouth;
    for (let side of [-1, 1]) {
      x = 67 + side * 22;
      eye = new Path(x - 10, 45 - side * 2);
      eye.quadTo(x, 39, x + 10, 45 + side * 2);
      stroke(p, eye, INK, 2.4);
      phase = (t * 1.8 + (side < 0 ? 0 : .45)) % 1;
      [tx, ty] = [x + side * (7 + 6 * phase), 48 + 31 * phase];
      tear = new Path(tx, ty);
      tear.cubicTo(tx + 2, ty + 4, tx + 5, ty + 6, tx + 5, ty + 9);
      tear.cubicTo(tx + 5, ty + 15, tx - 5, ty + 15, tx - 5, ty + 9);
      tear.cubicTo(tx - 5, ty + 6, tx - 2, ty + 4, tx, ty);
      p.save();
      p.setOpacity(p.opacity() * min(1, phase * 8, (1 - phase) * 5));
      fill(p, tear, '#93e5fc', '#478cbe', 1.2);
      ellipse(p, '#e9fbff', tx - 2.6, ty + 7, 2, 3.2);
      p.restore();
    }
    height = 12 + 7 * abs(sin(t * 8));
    mouth = new Path();
    mouth.addEllipse(56, 61, 22, height);
    this._paint_mouth(p, mouth, 61, 61 + height);
  }

  _fainted_face(p) {
    let eye, mouth;
    for (let [x, y] of [[46, 44], [86, 42]]) {
      eye = new Path(x - 4.5, y - 4.5);
      eye.lineTo(x + 4.5, y + 4.5);
      eye.moveTo(x - 4.5, y + 4.5);
      eye.lineTo(x + 4.5, y - 4.5);
      stroke(p, eye, INK, 2.3);
    }
    mouth = new Path();
    mouth.addEllipse(59, 64, 16, 8);
    this._paint_mouth(p, mouth, 64, 72);
  }

  _open_eye(p, x, y, pose, blink) {
    let height;
    height = 17 * (1 - blink * .76);
    ellipse(p, INK, x - 4.65, y - height / 2, 9.3, height);
    ellipse(p, WHITE, x - 2.4 + pose.gaze_x * .33, y - height * .31 + pose.gaze_y * .24, 4.8, height * .62);
  }

  _grin(p, pose, state, t) {
    let happy, drop, mouth;
    happy = state === 'HAPPY';
    drop = happy ? 1.6 + 1.1 * sin(9 * t) : .55 * sin(3 * t);
    mouth = new Path(40, 49);
    mouth.cubicTo(55, 41, 85, 37, 98, 41);
    mouth.cubicTo(98, 55, 91, 72 + drop, 77, 74 + drop);
    mouth.cubicTo(59, 77 + drop, 45, 71, 40, 49);
    mouth.closeSubpath();
    this._paint_mouth(p, mouth, 42, 77);
    this._tongue(p, 73 + pose.gaze_x * .17, 62 + drop, 33, 28 + (happy ? 1.5 : 0));
  }

  _round_mouth(p, pose, state, t) {
    let center, chew, width, height, openness, y, mouth;
    center = 68 + pose.gaze_x * .55;
    if (['EATING', 'SNACKING'].includes(state)) {
      chew = abs(sin(t * 9));
      [width, height] = [15 + 5 * (1 - chew), 3.8 + 11 * chew];
    } else if (state === 'YAWNING') {
      openness = sin(pi * min(1, t / 1.35));
      [width, height] = [9 + 5 * openness, 6 + 13 * openness];
    } else if (state === 'SLEEPING') {
      [width, height] = [14, 6 + sin(t * 2)];
    } else {
      [width, height] = [12, 19];
    }
    y = ROUND_MOUTH.includes(state) ? 62 : 65;
    mouth = new Path();
    mouth.addEllipse(center - width / 2, y, width, height);
    this._paint_mouth(p, mouth, y, y + height);
    p.save();
    p.setClipPath(mouth);
    this._tongue(p, center, y + height * .42, width * .78, height * .79);
    p.restore();
  }

  _paint_mouth(p, path, top, bottom) {
    let cavity;
    cavity = stops(linear(0, top, 0, bottom), [[0, '#a63845'], [.52, '#e8777b'], [1, '#f99594']]);
    fill(p, path, cavity, MOUTH_INK, 1.55);
  }

  _tongue(p, x, y, width, height) {
    let tongue, shade, crease, glint;
    p.save();
    p.translate(x, y);
    p.scale(width / 33, height / 28);
    tongue = new Path(-16, 7);
    tongue.cubicTo(-14, 0, -6, -2, -1, .2);
    tongue.cubicTo(6, -5, 14, -1.5, 16, 4);
    tongue.cubicTo(20, 14, 13, 26, 5, 27);
    tongue.cubicTo(-4, 30, -13, 25, -14.5, 15);
    tongue.cubicTo(-15, 11, -15, 9, -16, 7);
    tongue.closeSubpath();
    shade = stops(linear(0, 0, 0, 29), [[0, '#ffaaa7'], [.35, '#ff9496'], [.78, '#ff9294'], [1, '#ed6673']]);
    fill(p, tongue, shade, MOUTH_INK, 1.35);
    crease = new Path(-1, .7);
    crease.cubicTo(3, 4.2, 3.9, 10.2, 4.1, 15.5);
    stroke(p, crease, '#e46974', 1.05);
    glint = new Path(-13.9, 6.2);
    glint.quadTo(-9, -.35, -2.7, 1.8);
    stroke(p, glint, '#ffbfba', .95);
    p.restore();
  }

}
