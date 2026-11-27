// ASCII samurai duel: fixed background behind the whole page.
//
// Rendering: every frame the scene is drawn as vector shapes into an
// offscreen buffer at sub-cell resolution (SX x SY samples per character).
// Channels carry layers:
//   R  sun (and steel, when G is also lit)
//   G  line art: fighter outlines, inner seams, blades
//   B  landscape (<= 120) or fighter mask (255, black cut-out)
// Each character cell is then printed with the glyph whose shape best
// matches its samples (glyph bitmaps are measured from the real font), so
// outlines come out as clean / \ | _ ( ) < > strokes instead of blobs.
//
// Story (15 s loop): stance, three exchanges, a held breath, an iai pass,
// one fighter falls, the victor cleans and sheathes the blade, fade, repeat.
//
// Honours prefers-reduced-motion (one still frame), pauses in hidden tabs,
// and dims itself as the page scrolls so content stays readable.
(() => {
  const TAU = Math.PI * 2, D2R = Math.PI / 180;
  const SX = 3, SY = 5; // samples per character cell
  const LOOP = 15;
  const GLYPHS = " |/\\-_()<>^v'`,.~=:;!\"[]{}+*x#o";
  const MONO = `"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`;

  const canvas = document.createElement("canvas");
  canvas.className = "battle-bg";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d", { alpha: false });
  const sc = document.createElement("canvas");
  const sx = sc.getContext("2d", { willReadFrequently: true });
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let W = 0, H = 0, dpr = 1, cols = 0, rows = 0, CW = 6, CH = 11, FONT = 9;
  let U = 300, CX = 0, GY = 0, LW = 1.6;
  let raf = 0, lastNow = 0, tl = 0, hold = 0, shake = 0, flash = 0, streak = 0;
  let atlas = [];
  const memo = new Map(); // sample pattern -> best glyph
  const fx = { sparks: [], blood: [], petals: [], gusts: [], pool: 0 };
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------------- poses (facing right; units of U, relative to hip) ----------------
  // hand = grip position, blade = blade angle (deg, y down), fF/fB = foot x.
  const base = { hx: 0, hy: 0.02, lean: 6, hand: [0.24, -0.18], blade: -38, fF: 0.2, fB: -0.24, tilt: 0, blen: 1 };
  const pose = (o) => ({ ...base, ...o });
  const P = {
    stance: pose({}),
    jodan: pose({ hy: 0, lean: 0, hand: [0.06, -0.55], blade: -125, fF: 0.18, fB: -0.22 }),
    hasso: pose({ lean: 2, hand: [0.1, -0.42], blade: -75, fB: -0.26 }),
    strike: pose({ hx: 0.04, hy: 0.08, lean: 24, hand: [0.38, -0.1], blade: 20, fF: 0.42, fB: -0.34 }),
    block: pose({ hy: 0.04, lean: -4, hand: [0.18, -0.48], blade: -12, fB: -0.26 }),
    parry: pose({ hy: 0.03, lean: 0, hand: [0.22, -0.3], blade: -95, fB: -0.26 }),
    thrust: pose({ hx: 0.05, hy: 0.07, lean: 22, hand: [0.45, -0.22], blade: -4, fF: 0.44, fB: -0.36 }),
    waki: pose({ hy: 0.05, lean: -6, hand: [-0.02, -0.12], blade: -195, fF: 0.22, fB: -0.28 }),
    sweep: pose({ hx: 0.04, hy: 0.07, lean: 18, hand: [0.4, -0.24], blade: -10, fF: 0.4, fB: -0.32 }),
    recoil: pose({ hx: -0.04, lean: -10, hand: [0.16, -0.16], blade: -55, fF: 0.12, fB: -0.32 }),
    dash: pose({ hx: 0.03, hy: 0.09, lean: 34, hand: [0.1, -0.06], blade: -198, fF: 0.4, fB: -0.42 }),
    passEnd: pose({ hx: 0.05, hy: 0.1, lean: 18, hand: [0.44, -0.16], blade: -2, fF: 0.48, fB: -0.45 }),
    stagger: pose({ hx: 0.0, hy: 0.08, lean: -8, hand: [0.3, -0.04], blade: 30, fF: 0.42, fB: -0.38 }),
    kneel: pose({ hy: 0.27, lean: -4, hand: [0.2, 0.0], blade: 70, fF: 0.24, fB: -0.1 }),
    fallen: pose({ hy: 0.0, lean: 0, hand: [0.3, -0.36], blade: -92, fF: 0.07, fB: -0.05, tilt: -88 }),
    chiburi: pose({ hy: 0.04, lean: 8, hand: [0.32, -0.1], blade: 38 }),
    noto: pose({ lean: 4, hand: [0.0, -0.04], blade: 172, blen: 0, fF: 0.16, fB: -0.2 }),
  };

  // [time, pose, x (U from centre)]. A starts left facing right, B right facing left.
  const TRACK_A = [
    [0, "stance", -1.0], [1.4, "stance", -0.9], [2.0, "jodan", -0.95], [2.42, "strike", -0.36],
    [2.9, "recoil", -0.75], [3.55, "stance", -0.8], [4.0, "parry", -0.7], [4.3, "waki", -0.62],
    [4.68, "sweep", -0.36], [5.15, "stance", -0.44], [5.42, "strike", -0.32], [5.68, "block", -0.36],
    [5.94, "thrust", -0.26], [6.5, "recoil", -0.85], [7.4, "hasso", -0.95], [8.4, "hasso", -0.95],
    [8.78, "dash", -0.25], [9.08, "passEnd", 0.58], [10.3, "passEnd", 0.6], [10.9, "chiburi", 0.6],
    [11.8, "noto", 0.6], [14.6, "noto", 0.6], [14.62, "stance", -1.0], [15, "stance", -1.0],
  ];
  const TRACK_B = [
    [0, "stance", 1.0], [1.4, "stance", 0.92], [2.1, "stance", 0.9], [2.38, "block", 0.52],
    [2.9, "recoil", 0.85], [3.5, "stance", 0.8], [3.98, "thrust", 0.36], [4.35, "recoil", 0.62],
    [4.66, "parry", 0.55], [5.15, "jodan", 0.56], [5.4, "block", 0.46], [5.66, "strike", 0.36],
    [5.92, "parry", 0.46], [6.5, "recoil", 0.85], [7.4, "jodan", 0.95], [8.4, "jodan", 0.95],
    [8.78, "dash", 0.25], [9.08, "passEnd", -0.6], [9.7, "stagger", -0.6], [10.4, "kneel", -0.6],
    [11.2, "kneel", -0.6], [11.9, "fallen", -0.62], [14.6, "fallen", -0.62], [14.62, "stance", 1.0],
    [15, "stance", 1.0],
  ];
  const CLASHES = [2.36, 3.98, 4.66, 5.4, 5.66, 5.92];
  const CUT = 8.95, WOUND = 9.75;
  let CURVE_A = null, CURVE_B = null; // built lazily (P must exist)

  // Motion curves: every pose parameter is a piecewise cubic Hermite curve
  // through its keyframes. Tangents follow the neighbouring slopes
  // (harmonic mean, zero at reversals), so movement flows through a key
  // instead of stopping dead at each one, and never overshoots a pose.
  const PARAMS = ["x", "hx", "hy", "lean", "h0", "h1", "blade", "fF", "fB", "tilt", "blen"];
  function buildCurves(track) {
    const T = track.map((k) => k[0]);
    const V = PARAMS.map((name) => track.map(([, p, x]) => (name === "x" ? x : name === "h0" ? P[p].hand[0] : name === "h1" ? P[p].hand[1] : P[p][name])));
    const M = V.map((v) => v.map((_, k) => {
      if (k === 0 || k === v.length - 1) return 0;
      const h0 = T[k] - T[k - 1], h1 = T[k + 1] - T[k];
      if (h0 < 0.05 || h1 < 0.05) return 0; // teleports (loop reset)
      const d0 = (v[k] - v[k - 1]) / h0, d1 = (v[k + 1] - v[k]) / h1;
      return d0 * d1 <= 0 ? 0 : 2 / (1 / d0 + 1 / d1);
    }));
    return { T, V, M };
  }
  function sample(cv, t) {
    const { T, V, M } = cv;
    let i = 0;
    while (i < T.length - 2 && T[i + 1] <= t) i++;
    const h = T[i + 1] - T[i], s = clamp((t - T[i]) / h, 0, 1), s2 = s * s, s3 = s2 * s;
    const a0 = 2 * s3 - 3 * s2 + 1, a1 = s3 - 2 * s2 + s, a2 = -2 * s3 + 3 * s2, a3 = s3 - s2;
    const b0 = 6 * s2 - 6 * s, b1 = 3 * s2 - 4 * s + 1, b2 = -6 * s2 + 6 * s, b3 = 3 * s2 - 2 * s;
    const o = {}, vel = {};
    PARAMS.forEach((name, k) => {
      const v = V[k], m = M[k];
      o[name] = a0 * v[i] + a1 * h * m[i] + a2 * v[i + 1] + a3 * h * m[i + 1];
      vel[name] = (b0 * v[i] + b1 * h * m[i] + b2 * v[i + 1] + b3 * h * m[i + 1]) / h;
    });
    o.hand = [o.h0, o.h1];
    o.vel = vel;
    return o;
  }

  function ik(ax, ay, tx, ty, l1, l2, s) {
    let dx = tx - ax, dy = ty - ay, d = Math.hypot(dx, dy) || 1e-6;
    const maxD = (l1 + l2) * 0.999;
    if (d > maxD) { tx = ax + (dx / d) * maxD; ty = ay + (dy / d) * maxD; d = maxD; }
    const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    const th = Math.atan2(ty - ay, tx - ax) + s * a;
    return [ax + l1 * Math.cos(th), ay + l1 * Math.sin(th)];
  }

  // Resolve a pose into world-space points (px). Everything is rotated by
  // `tilt` around the feet so a fighter can fall.
  const steps = [0, 0]; // per-fighter gait phase, advanced by distance travelled
  function rig(p, f, t, seed, phase) {
    const speed = Math.abs(p.vel.x + f * p.vel.hx); // U per second
    const lift = clamp(speed * 0.045, 0, 0.07) * U;
    const bob = Math.sin(t * 2.1 + seed) * 0.006 - Math.abs(Math.sin(phase * Math.PI)) * clamp(speed * 0.01, 0, 0.02);
    const hip = [CX + (p.x + f * p.hx) * U, GY - (0.46 - p.hy - bob) * U];
    const X = (x) => hip[0] + f * x * U, Y = (y) => hip[1] + y * U;
    const L = p.lean * D2R, s = Math.sin(L), c = Math.cos(L);
    const R = {
      f, blen: p.blen, tilt: p.tilt, hip,
      sh: [X(s * 0.31), Y(-c * 0.31)],
      neck: [X(s * 0.35), Y(-c * 0.35)],
      head: [X(s * 0.43), Y(-c * 0.43)],
      hand: [X(p.hand[0]), Y(p.hand[1])],
      fF: [X(p.fF), GY - lift * Math.max(0, Math.sin(phase * Math.PI))], fB: [X(p.fB), GY - lift * Math.max(0, -Math.sin(phase * Math.PI))],
      speed, vx: (p.vel.x + f * p.vel.hx) * U,
    };
    const ang = f > 0 ? p.blade * D2R : Math.PI - p.blade * D2R;
    R.dir = [Math.cos(ang), Math.sin(ang)];
    R.kF = ik(...hip, ...R.fF, 0.25 * U, 0.25 * U, -f);
    R.kB = ik(...hip, ...R.fB, 0.25 * U, 0.25 * U, -f);
    R.hand2 = [R.hand[0] - R.dir[0] * 0.07 * U, R.hand[1] - R.dir[1] * 0.07 * U];
    const shN = [R.sh[0] + f * 0.03 * U, R.sh[1]], shF = [R.sh[0] - f * 0.03 * U, R.sh[1] + 0.01 * U];
    R.armN = [shN, ik(...shN, ...R.hand, 0.17 * U, 0.16 * U, f), R.hand];
    R.armF = [shF, ik(...shF, ...R.hand2, 0.17 * U, 0.16 * U, f), R.hand2];
    R.base = [R.hand[0] + R.dir[0] * 0.04 * U, R.hand[1] + R.dir[1] * 0.04 * U];
    R.tip = [R.base[0] + R.dir[0] * 0.62 * U * p.blen, R.base[1] + R.dir[1] * 0.62 * U * p.blen];
    if (p.tilt) {
      const a = f * p.tilt * D2R, ca = Math.cos(a), sa = Math.sin(a);
      const px = (R.fF[0] + R.fB[0]) / 2 + f * Math.sign(p.tilt) * 0.04 * U, py = GY - 0.04 * U;
      const rot = (q) => { const dx = q[0] - px, dy = q[1] - py; q[0] = px + dx * ca - dy * sa; q[1] = py + dx * sa + dy * ca; };
      for (const k of ["hip", "sh", "neck", "head", "hand", "hand2", "kF", "kB", "fF", "fB", "base", "tip"]) rot(R[k]);
      for (const q of [...R.armN, ...R.armF]) rot(q);
      R.dir = [R.dir[0] * ca - R.dir[1] * sa, R.dir[0] * sa + R.dir[1] * ca];
    }
    return R;
  }

  // ---------------- scene buffer ----------------
  const INK = "rgb(0,255,255)", MASK = "rgb(0,0,255)";
  function seg(a, b, w, col) { sx.strokeStyle = col; sx.lineWidth = w; sx.beginPath(); sx.moveTo(a[0], a[1]); sx.lineTo(b[0], b[1]); sx.stroke(); }
  // A capsule part: ink outline ring, black interior. Drawn back to front, so
  // nearer parts occlude farther ones and their seams stay visible.
  function limb(a, b, w) { seg(a, b, w + LW * 2, INK); seg(a, b, w, MASK); }
  function shape(pts) {
    sx.beginPath(); sx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) sx.lineTo(pts[i][0], pts[i][1]);
    sx.closePath();
    sx.strokeStyle = INK; sx.lineWidth = LW * 2; sx.stroke();
    sx.fillStyle = MASK; sx.fill();
  }
  function disc(c, r) { sx.beginPath(); sx.arc(c[0], c[1], r + LW, 0, TAU); sx.fillStyle = INK; sx.fill(); sx.beginPath(); sx.arc(c[0], c[1], r, 0, TAU); sx.fillStyle = MASK; sx.fill(); }
  function detail(a, b) { seg(a, b, LW, INK); }

  function drawFighter(R, t, seed) {
    const f = R.f, u = U;
    sx.lineCap = "round"; sx.lineJoin = "round";
    const ax = R.sh[0] - R.hip[0], ay = R.sh[1] - R.hip[1], al = Math.hypot(ax, ay);
    const ux = ax / al, uy = ay / al, nx = -uy, ny = ux; // torso axis + normal
    const at = (k, w) => [R.hip[0] + ux * k * u + nx * w * u * f, R.hip[1] + uy * k * u + ny * w * u * f];
    const mid = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

    // far side: back leg, far arm, scabbard
    limb(R.hip, R.kB, 0.11 * u); limb(R.kB, R.fB, 0.095 * u);
    limb([R.fB[0], R.fB[1] - 0.01 * u], [R.fB[0] + f * 0.06 * u, R.fB[1] - 0.01 * u], 0.03 * u);
    limb(R.armF[0], R.armF[1], 0.055 * u); limb(R.armF[1], R.armF[2], 0.045 * u);
    const sayaA = at(0.03, -0.06), sayaB = at(-0.08, -0.4);
    limb(sayaA, sayaB, 0.022 * u);
    if (R.blen < 0.5) limb(sayaA, at(0.1, 0.06), 0.03 * u); // sheathed hilt

    // front leg + hakama skirt with pleats
    limb(R.hip, R.kF, 0.11 * u); limb(R.kF, R.fF, 0.095 * u);
    limb([R.fF[0], R.fF[1] - 0.01 * u], [R.fF[0] + f * 0.06 * u, R.fF[1] - 0.01 * u], 0.03 * u);
    const hemF = mid(R.kF, R.fF, 0.55), hemB = mid(R.kB, R.fB, 0.55);
    shape([at(0.02, -0.09), at(0.02, 0.09), [hemF[0] + f * 0.05 * u, hemF[1]], [hemB[0] - f * 0.05 * u, hemB[1]]]);
    detail(at(-0.02, 0.0), mid(hemF, hemB, 0.5));
    detail(at(-0.02, 0.04), mid(hemF, hemB, 0.2));

    // torso, obi, collar, kataginu wings
    shape([at(0, -0.08), at(0, 0.08), at(0.3, 0.105), at(0.3, -0.105)]);
    detail(at(0.03, -0.085), at(0.03, 0.085));
    detail(at(0.075, -0.085), at(0.075, 0.085));
    detail(at(0.3, -0.03), at(0.17, 0.05)); detail(at(0.3, 0.04), at(0.17, 0.05));
    shape([at(0.33, -0.2), at(0.33, 0.2), at(0.25, 0.1), at(0.25, -0.1)]);

    // head: neck, skull, topknot, hachimaki band + streaming tails
    limb(R.sh, R.neck, 0.045 * u);
    disc(R.head, 0.062 * u);
    detail(at(0.44, -0.062), at(0.45, 0.06));
    limb(at(0.5, -0.02), at(0.53, -0.05), 0.026 * u);
    const gust = 1 + clamp(R.speed * 0.5, 0, 1.2); // faster travel, longer and wilder tails
    const td = Math.abs(R.vx) > 0.15 * U ? Math.sign(R.vx) : f; // tails trail the direction of travel
    const wind = (k, i) => Math.sin(t * (9 + R.speed * 4) + k * 6 + seed + i * 1.7) * 0.03 * u * k * gust;
    for (let i = 0; i < 2; i++) {
      const o = at(0.445, -0.06);
      sx.strokeStyle = INK; sx.lineWidth = LW * 1.2; sx.beginPath(); sx.moveTo(o[0], o[1]);
      for (let k = 0.2; k <= 1.001; k += 0.2) sx.lineTo(o[0] - td * k * 0.24 * u * gust * 0.8 * (1 - i * 0.2), o[1] + k * (0.02 + i * 0.04) * u / gust + wind(k, i));
      sx.stroke();
    }

    // near arm with hanging sleeve, grip, guard
    const [s0, e0, h0] = R.armN;
    const droop = 0.11 * u * Math.cos(R.tilt * D2R); // sleeves hang with gravity
    shape([s0, e0, [lerp(s0[0], e0[0], 0.5), lerp(s0[1], e0[1], 0.5) + droop]]);
    limb(s0, e0, 0.06 * u); limb(e0, h0, 0.048 * u);
    if (R.blen > 0.5) {
      limb([R.hand[0] - R.dir[0] * 0.11 * u, R.hand[1] - R.dir[1] * 0.11 * u], R.hand, 0.028 * u);
      limb([R.base[0] - R.dir[1] * 0.035 * u, R.base[1] + R.dir[0] * 0.035 * u], [R.base[0] + R.dir[1] * 0.035 * u, R.base[1] - R.dir[0] * 0.035 * u], 0.016 * u);
    }
  }

  function drawBlade(R, col = "rgb(255,255,0)", from = 0) {
    if (R.blen < 0.05) return;
    // steel = R+G lit; slight curve (sori) toward the back edge
    const n = [-R.dir[1], R.dir[0]], len = Math.hypot(R.tip[0] - R.base[0], R.tip[1] - R.base[1]);
    sx.strokeStyle = col; sx.lineWidth = LW * 1.5; sx.lineCap = "round";
    const bow = -0.035 * len * R.f;
    const cx = (R.base[0] + R.tip[0]) / 2 + n[0] * bow, cy = (R.base[1] + R.tip[1]) / 2 + n[1] * bow;
    const q = (k) => [(1 - k) * (1 - k) * R.base[0] + 2 * (1 - k) * k * cx + k * k * R.tip[0], (1 - k) * (1 - k) * R.base[1] + 2 * (1 - k) * k * cy + k * k * R.tip[1]];
    sx.beginPath();
    for (let k = from; k <= 1.0001; k += 0.1) { const [x, y] = q(Math.min(1, k)); k === from ? sx.moveTo(x, y) : sx.lineTo(x, y); }
    sx.stroke();
  }

  function resetBuffer() {
    sx.setTransform(1, 0, 0, 1, 0, 0);
    sx.globalCompositeOperation = "source-over"; sx.globalAlpha = 1;
    sx.fillStyle = "#000"; sx.fillRect(0, 0, sc.width, sc.height);
    sx.setTransform(SX / CW, 0, 0, SY / CH, 0, 0);
  }

  // Slow-moving backdrop: sun, ridges, mist, ground.
  function drawBackground(t) {
    resetBuffer();
    const sunR = 0.8 * U, sunX = CX, sunY = GY - 0.82 * U;
    const g = sx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR);
    g.addColorStop(0, "rgb(140,0,0)"); g.addColorStop(0.85, "rgb(210,0,0)"); g.addColorStop(1, "rgb(255,0,0)");
    sx.fillStyle = g; sx.beginPath(); sx.arc(sunX, sunY, sunR, 0, TAU); sx.fill();
    sx.fillStyle = "#000";
    for (let i = 0; i < 6; i++) {
      const by = sunY + sunR * (0.15 + i * 0.15) + ((t * 10) % (sunR * 0.15));
      sx.fillRect(sunX - sunR, by, sunR * 2, sunR * 0.02 * (1 + i));
    }
    for (const [b0, amp, shade, sp] of [[GY - 0.55 * U, 0.55 * U, 70, 0.0007], [GY - 0.18 * U, 0.32 * U, 115, 0.0016]]) {
      sx.fillStyle = `rgb(0,0,${shade})`; sx.beginPath(); sx.moveTo(0, H);
      for (let x = 0; x <= W + 20; x += 16) {
        const n = Math.sin(x * sp * 6.1 + shade) * 0.6 + Math.sin(x * sp * 13.7) * 0.3 + Math.abs(Math.sin(x * sp * 3.3 + 1)) * 0.5;
        sx.lineTo(x, b0 - n * amp);
      }
      sx.lineTo(W, H); sx.closePath(); sx.fill();
    }
    for (let i = 0; i < 3; i++) {
      const my = GY - U * (0.3 + i * 0.42), off = (t * (14 + i * 9)) % W;
      sx.fillStyle = `rgba(0,0,90,${0.35 - i * 0.07})`;
      for (let k = -1; k < 2; k++) sx.fillRect(off + k * W * 0.7 - W * 0.2, my, W * 0.45, U * 0.05);
    }
    sx.fillStyle = "rgb(0,0,95)"; sx.fillRect(0, GY, W, H - GY);
  }

  function drawFighters(t, A, B, fade, ghosts) {
    resetBuffer();
    if (fade <= 0.01) return;
    sx.globalAlpha = fade;
    // swing smear first, so bodies occlude it; brightness falls off with age
    for (const [gA, gB, k] of ghosts) for (const [g, R] of [[gA, A], [gB, B]]) {
      if (Math.hypot(g.tip[0] - R.tip[0], g.tip[1] - R.tip[1]) < U * 0.025 * k) continue; // slow: no smear
      drawBlade(g, `rgb(255,${Math.round(205 - k * 14)},0)`, 0.4); // outer blade only: the tip sweeps, the hilt barely moves
    }
    // the fallen fighter is drawn first so the victor stays in front
    for (const R of tl > WOUND ? [B, A] : [A, B]) { drawFighter(R, t, R === A ? 0 : 2.3); drawBlade(R); }
    sx.globalAlpha = 1;
  }

  // ---------------- glyph atlas: measure each glyph's shape from the font ----------------
  function buildAtlas() {
    const gw = Math.ceil(CW), gc = document.createElement("canvas");
    gc.width = gw; gc.height = CH;
    const g = gc.getContext("2d", { willReadFrequently: true });
    atlas = []; memo.clear();
    for (const ch of GLYPHS) {
      g.fillStyle = "#000"; g.fillRect(0, 0, gw, CH);
      g.fillStyle = "#fff"; g.font = `${FONT}px ${MONO}`; g.textBaseline = "top"; g.fillText(ch, 0, 0);
      const d = g.getImageData(0, 0, gw, CH).data, v = new Float32Array(SX * SY);
      for (let y = 0; y < CH; y++) for (let x = 0; x < gw; x++) {
        const k = Math.min(SY - 1, Math.floor((y / CH) * SY)) * SX + Math.min(SX - 1, Math.floor((x / gw) * SX));
        v[k] += d[(y * gw + x) * 4] / 255;
      }
      let n = 0, ink = 0;
      for (const q of v) { n += q * q; ink += q; }
      n = Math.sqrt(n) || 1;
      for (let k = 0; k < v.length; k++) v[k] /= n;
      atlas.push({ ch, v, ink: ink / ((gw * CH) / (SX * SY)) });
    }
  }

  // ---------------- sprite sheet: every glyph pre-rendered in every colour bucket ----------------
  // Printing thousands of cells with fillText each frame is the expensive
  // part, so glyphs are rasterised once here and blitted with drawImage.
  const CHARS = Array.from(new Set((GLYPHS + " .,:;-~=+*_'").split(""))).join("");
  const CIDX = new Map([...CHARS].map((ch, i) => [ch, i]));
  let sheet = null, sw0 = 0, sh0 = 0;
  function buildSheet() {
    sw0 = Math.ceil(CW * dpr) + 1; sh0 = Math.ceil(CH * dpr);
    sheet = document.createElement("canvas");
    sheet.width = sw0 * CHARS.length; sheet.height = sh0 * FAM.length * LEVELS;
    const g = sheet.getContext("2d");
    g.font = `${FONT * dpr}px ${MONO}`; g.textBaseline = "top";
    for (let f = 0; f < FAM.length; f++) for (let l = 1; l <= LEVELS; l++) {
      g.fillStyle = FAM[f](l / LEVELS);
      const y = (f * LEVELS + l - 1) * sh0;
      for (let i = 0; i < CHARS.length; i++) g.fillText(CHARS[i], i * sw0, y);
    }
  }

  // ---------------- effects ----------------
  function contact(A, B) {
    let best = 1e12, bx = CX, by = GY - U * 0.6;
    for (let i = 0; i <= 14; i++) for (let j = 0; j <= 14; j++) {
      const a = [lerp(A.base[0], A.tip[0], i / 14), lerp(A.base[1], A.tip[1], i / 14)];
      const b = [lerp(B.base[0], B.tip[0], j / 14), lerp(B.base[1], B.tip[1], j / 14)];
      const d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
      if (d < best) { best = d; bx = (a[0] + b[0]) / 2; by = (a[1] + b[1]) / 2; }
    }
    return [bx, by];
  }
  function burst(list, x, y, n, power, up, life) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = (0.3 + Math.random()) * power * U;
      list.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up * U, life: 1, decay: life * (0.7 + Math.random() * 0.8) });
    }
  }
  function seedAmbient() {
    fx.petals.length = 0; fx.gusts.length = 0;
    for (let i = 0; i < Math.round((W * H) / 26000); i++) fx.petals.push({ x: Math.random() * W, y: Math.random() * H, s: 0.4 + Math.random(), p: Math.random() * TAU });
    for (let i = 0; i < 14; i++) fx.gusts.push({ x: Math.random() * W, y: Math.random() * H * 0.95, len: 3 + Math.random() * 8, v: 0.5 + Math.random() });
  }
  const crossed = (a, b, c) => (a <= b ? a < c && b >= c : a < c || b >= c);

  // ---------------- character grid ----------------
  let grid, gcol, galpha, cut, lastBg = -1e9, bgDim = -1;
  const bgc = document.createElement("canvas");
  const FAM = [
    (a) => `rgba(244,240,232,${a})`, // ink: fighters
    (a) => `rgba(226,72,52,${a})`, // sun
    (a) => `rgba(130,142,160,${a})`, // landscape
    (a) => `rgba(255,196,120,${a})`, // sparks
    (a) => `rgba(240,150,150,${a})`, // petals
    (a) => `rgba(255,255,255,${a})`, // steel
    (a) => `rgba(196,24,40,${a})`, // blood
  ];
  const LEVELS = 6;
  function put(x, y, ch, fam, a) {
    const c = Math.floor(x / CW), r = Math.floor(y / CH);
    if (c < 0 || r < 0 || c >= cols || r >= rows) return;
    const i = r * cols + c;
    if (a < galpha[i]) return;
    grid[i] = ch; gcol[i] = fam; galpha[i] = a;
  }
  function dirChar(ang) {
    const d = ((ang / D2R) % 180 + 180) % 180;
    return d < 22.5 || d >= 157.5 ? "-" : d < 67.5 ? "\\" : d < 112.5 ? "|" : "/";
  }

  function frame(dt, still) {
    const prev = tl;
    if (still) tl = 9.9;
    else if (hold > 0) hold -= dt;
    else {
      const slow = tl > 8.7 && tl < 9.3 ? 0.22 : tl > 9.3 && tl < 9.9 ? 0.55 : 1;
      tl = (tl + dt * slow) % LOOP;
    }
    const t = performance.now() / 1000;
    const fade = tl > 13.9 ? clamp(1 - (tl - 13.9) / 0.7, 0, 1) : tl < 0.5 ? tl / 0.5 : 1;
    if (!CURVE_A) { CURVE_A = buildCurves(TRACK_A); CURVE_B = buildCurves(TRACK_B); }
    const pA = sample(CURVE_A, tl), pB = sample(CURVE_B, tl);
    if (!still && hold <= 0) for (const [k, pp] of [[0, pA], [1, pB]]) steps[k] += Math.abs(pp.vel.x) * dt * 2.6;
    const A = rig(pA, 1, t, 0, steps[0]);
    const B = rig(pB, -1, t, 2.3, steps[1]);
    // motion blur: the same choreography sampled a few sub-frames back
    const ghosts = [];
    const fast = Math.abs(pA.vel.blade) + Math.abs(pB.vel.blade) > 120 || Math.abs(pA.vel.x) + Math.abs(pB.vel.x) > 1.2;
    if (fade > 0.5 && fast) for (let k = 1; k <= 7; k++) {
      const tg = tl - k * 0.008;
      if (tg <= 0) break;
      ghosts.push([rig(sample(CURVE_A, tg), 1, t, 0, steps[0]), rig(sample(CURVE_B, tg), -1, t, 2.3, steps[1]), k]);
    }

    if (!still && prev !== tl) {
      for (const c of CLASHES) if (crossed(prev, tl, c)) {
        const [bx, by] = contact(A, B);
        burst(fx.sparks, bx, by, 34, 1.1, 0.4, 1.3);
        fx.flashAt = [bx, by]; flash = 0.65; shake = 0.55; hold = 0.07;
        fx.ring = { x: bx, y: by, life: 1 };
      }
      if (crossed(prev, tl, CUT)) { streak = 1; fx.streakY = GY - 0.62 * U; flash = 1; fx.flashAt = [CX, GY - 0.62 * U]; shake = 1; }
      if (crossed(prev, tl, WOUND)) {
        const wx = lerp(B.hip[0], B.sh[0], 0.6), wy = lerp(B.hip[1], B.sh[1], 0.6);
        for (let i = 0; i < 46; i++) {
          const a = (-60 - Math.random() * 70) * D2R, v = (0.4 + Math.random() * 1.1) * U;
          fx.blood.push({ x: wx, y: wy, vx: Math.cos(a) * v * -B.f, vy: Math.sin(a) * v, life: 1, decay: 0.45 + Math.random() * 0.5 });
        }
        fx.wound = 1;
      }
      if (tl < prev) { fx.pool = 0; fx.wound = 0; }
    }
    if (still) { fx.wound = 1; fx.pool = 1; }
    if (tl > 11.9 && tl < 13.9) fx.pool = Math.min(1, fx.pool + dt * 0.35);
    shake *= Math.pow(0.02, dt); flash *= Math.pow(0.06, dt); streak *= Math.pow(0.004, dt);

    const now = performance.now();
    const dim = (W < 1024 ? 0.6 : 1) * (1 - 0.62 * clamp(window.scrollY / (H * 0.8), 0, 1));
    if (still || now - lastBg > 220 || Math.abs(dim - bgDim) > 0.03) { renderBackground(t, dim); lastBg = now; bgDim = dim; }

    // fighters: sample only the region around the duel
    drawFighters(t, A, B, fade, ghosts);
    const c0 = clamp(Math.floor((CX - 2.2 * U) / CW), 0, cols), c1 = clamp(Math.ceil((CX + 2.2 * U) / CW), 0, cols);
    const r0 = clamp(Math.floor((GY - 1.7 * U) / CH), 0, rows), r1 = rows;
    grid.fill(" "); gcol.fill(0); galpha.fill(0); cut.fill(0);
    if (c1 > c0 && r1 > r0) {
      const rw = (c1 - c0) * SX;
      const img = sx.getImageData(c0 * SX, r0 * SY, rw, (r1 - r0) * SY).data;
      const v = new Float32Array(SX * SY), N = SX * SY;
      for (let r = r0; r < r1; r++) for (let c = c0; c < c1; c++) {
        let gmax = 0, gsum = 0, rLine = 0, mask = 0;
        for (let yy = 0; yy < SY; yy++) for (let xx = 0; xx < SX; xx++) {
          const p = (((r - r0) * SY + yy) * rw + (c - c0) * SX + xx) * 4;
          const G = img[p + 1], k = yy * SX + xx;
          v[k] = G / 255; gsum += v[k]; if (v[k] > gmax) gmax = v[k];
          if (G > 80) rLine += img[p];
          if (img[p + 2] > 200) mask++;
        }
        const i = r * cols + c;
        if (gmax > 0.3) {
          // line art: pick the glyph whose shape best matches the samples
          // samples quantised to 2 bits each -> 30-bit key; patterns repeat a lot
          let key = 0;
          for (let k = 0; k < N; k++) { const q = Math.min(3, (v[k] * 4) | 0); v[k] = (q + 0.5) / 4; key = key * 4 + q; }
          let best = memo.get(key);
          if (best === undefined) {
            let n = 0, gs = 0; for (let k = 0; k < N; k++) { n += v[k] * v[k]; gs += v[k]; }
            n = Math.sqrt(n);
            const ink = gs / N;
            let bs = -1e9; best = 1;
            for (let gI = 1; gI < atlas.length; gI++) {
              const g = atlas[gI]; let d = 0;
              for (let k = 0; k < N; k++) d += v[k] * g.v[k];
              const sc2 = d / n - 0.35 * Math.abs(g.ink - ink * 1.6);
              if (sc2 > bs) { bs = sc2; best = gI; }
            }
            memo.set(key, best);
          }
          const steel = rLine / Math.max(1, gsum * 255) > 0.5;
          grid[i] = atlas[best].ch; gcol[i] = steel ? 5 : 0; galpha[i] = steel ? 0.25 + gmax * 0.75 : 0.7 + gmax * 0.3;
          cut[i] = 1;
        } else if (mask > N * 0.5) cut[i] = 1; // black cut-out over the backdrop
      }
    }

    // overlays: wind, petals, sparks, blood, iai streak
    for (const g of fx.gusts) {
      if (!still) { g.x -= g.v * dt * W * 0.9; if (g.x < -g.len * CW) { g.x = W + Math.random() * W * 0.3; g.y = Math.random() * H * 0.95; } }
      for (let k = 0; k < g.len; k++) put(g.x + k * CW, g.y, k === 0 ? "~" : "-", 2, 0.2);
    }
    for (const p of fx.petals) {
      if (!still) {
        p.x -= (40 + 30 * p.s) * dt; p.y += (18 + 14 * p.s) * dt + Math.sin(t * 2 + p.p) * 0.4;
        if (p.x < -10 || p.y > H + 10) { p.x = W + Math.random() * 60; p.y = Math.random() * H * 0.8; }
      }
      put(p.x, p.y, Math.sin(t * 3 + p.p) > 0 ? "," : "'", 4, 0.22 + p.s * 0.2);
    }
    if (fx.ring && fx.ring.life > 0) { // impact speed-lines
      const g2 = fx.ring; g2.life -= dt * 7;
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * TAU, r0 = U * (0.06 + (1 - g2.life) * 0.1);
        for (let s2 = 0; s2 < 3; s2++) put(g2.x + Math.cos(a) * (r0 + s2 * CW), g2.y + Math.sin(a) * (r0 + s2 * CW), dirChar(a), 3, 0.9 * g2.life);
      }
    }
    for (const list of [fx.sparks, fx.blood]) for (let i = list.length - 1; i >= 0; i--) {
      const s = list[i], isB = list === fx.blood;
      s.x += s.vx * dt; s.y += s.vy * dt; s.vy += U * 2.4 * dt; s.vx *= 0.985; s.life -= s.decay * dt;
      if (s.life <= 0 || s.y > GY + 2) { if (isB && s.y > GY) fx.pool = Math.min(1, fx.pool + 0.01); list.splice(i, 1); continue; }
      put(s.x, s.y, isB ? (s.life > 0.5 ? "*" : ".") : s.life > 0.66 ? "*" : s.life > 0.33 ? "+" : ".", isB ? 6 : 3, 0.4 + s.life * 0.6);
    }
    if (fx.wound && fade > 0.05 && tl > WOUND) { // cut line across the fallen fighter's torso
      const a = [lerp(B.hip[0], B.sh[0], 0.25) - B.f * 0.09 * U, lerp(B.hip[1], B.sh[1], 0.25)];
      const b = [lerp(B.hip[0], B.sh[0], 0.85) + B.f * 0.09 * U, lerp(B.hip[1], B.sh[1], 0.85)];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]), ch = dirChar(Math.atan2(b[1] - a[1], b[0] - a[0]));
      for (let s2 = 0; s2 <= d; s2 += CW * 0.5) put(lerp(a[0], b[0], s2 / d), lerp(a[1], b[1], s2 / d), ch, 6, 0.95 * fade);
    }
    if (fx.pool > 0 && fade > 0.05) { // pool spreading under the fallen
      const cx = B.hip[0] - B.f * 0.05 * U, w = fx.pool * U * 0.55;
      for (let x = cx - w; x <= cx + w; x += CW) put(x, GY + CH * 0.2, Math.abs(x - cx) < w * 0.6 ? "=" : "_", 6, 0.7 * fade);
    }
    if (streak > 0.03) { // the iai flash: one horizontal stroke across the duel
      const half = W * 0.38 * Math.min(1, (1 - streak) * 6 + 0.3);
      for (let x = CX - half; x <= CX + half; x += CW) put(x, fx.streakY, "-", 5, streak);
    }

    // print: backdrop layer, black out the fighters, then blit glyph sprites
    const ox = Math.round((Math.random() - 0.5) * shake * 6 * dpr), oy = Math.round((Math.random() - 0.5) * shake * 6 * dpr);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bgc, ox, oy);
    const cw = CW * dpr, chh = CH * dpr;
    ctx.beginPath();
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (cut[i] || grid[i] !== " ") ctx.rect(Math.round(c * cw + ox), Math.round(r * chh + oy), Math.ceil(cw) + 1, Math.ceil(chh));
    }
    ctx.fill();
    for (let r = 0; r < rows; r++) {
      const y = Math.round(r * chh + oy);
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c, ch = grid[i];
        if (ch === " ") continue;
        const gi = CIDX.get(ch);
        if (gi === undefined) continue;
        const fam = gcol[i], a = galpha[i] * (fam === 0 || fam === 5 ? dim : dim * 0.9);
        const lv = clamp(Math.round(a * LEVELS), 1, LEVELS);
        ctx.drawImage(sheet, gi * sw0, (fam * LEVELS + lv - 1) * sh0, sw0, sh0, Math.round(c * cw + ox), y, sw0, sh0);
      }
    }
    if (flash > 0.02) { // clash / cut bloom
      const c = fx.flashAt, r = U * 1.5 * flash * dpr;
      const fg = ctx.createRadialGradient(c[0] * dpr, c[1] * dpr, 0, c[0] * dpr, c[1] * dpr, r);
      fg.addColorStop(0, `rgba(226,72,52,${0.35 * flash * dim})`); fg.addColorStop(1, "rgba(226,72,52,0)");
      ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = fg;
      ctx.fillRect(c[0] * dpr - r, c[1] * dpr - r, r * 2, r * 2);
      ctx.globalCompositeOperation = "source-over";
    }
  }

  // Backdrop -> characters, printed into its own layer a few times a second.
  function renderBackground(t, dim) {
    drawBackground(t);
    const img = sx.getImageData(0, 0, sc.width, sc.height).data, sw = sc.width, N = SX * SY;
    const g = bgc.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#000"; g.fillRect(0, 0, bgc.width, bgc.height);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.font = `${FONT}px ${MONO}`; g.textBaseline = "top";
    const RAMP = " .,:;-~=+*", buckets = new Map();
    for (let r = 0; r < rows; r++) {
      buckets.clear();
      for (let c = 0; c < cols; c++) {
        let rS = 0, bS = 0;
        for (let yy = 0; yy < SY; yy += 2) for (let xx = 0; xx < SX; xx++) {
          const p = ((r * SY + yy) * sw + c * SX + xx) * 4; rS += img[p]; bS += img[p + 2];
        }
        const n2 = SX * Math.ceil(SY / 2) * 255, Rv = rS / n2, Bv = bS / n2;
        let ch, fam, a;
        if (Rv > Bv && Rv > 0.06) {
          const k = clamp((Rv - 0.35) / 0.65, 0, 1);
          ch = r % 2 ? (k > 0.8 ? "=" : "-") : k > 0.9 ? ":" : " "; fam = 1; a = 0.28 + k * 0.5;
        } else if (Bv > 0.06) { ch = RAMP[clamp(Math.round(Bv * 9), 1, 9)]; fam = 2; a = 0.08 + Bv * 0.4; }
        else continue;
        if (ch === " ") continue;
        const key = fam * 10 + clamp(Math.round(a * dim * 0.9 * LEVELS), 1, LEVELS);
        let row = buckets.get(key);
        if (!row) { row = new Array(cols).fill(" "); buckets.set(key, row); }
        row[c] = ch;
      }
      for (const [key, row] of buckets) { g.fillStyle = FAM[Math.floor(key / 10)]((key % 10) / LEVELS); g.fillText(row.join(""), 0, r * CH); }
    }
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    FONT = W < 640 ? 8 : 9;
    ctx.font = `${FONT}px ${MONO}`;
    CW = ctx.measureText("M").width; // exact advance so row strings align
    CH = Math.round(FONT * 1.22);
    cols = Math.ceil(W / CW); rows = Math.ceil(H / CH);
    sc.width = cols * SX; sc.height = rows * SY;
    LW = Math.max(1.2, CW / SX * 0.95);
    grid = new Array(cols * rows); gcol = new Uint8Array(cols * rows); galpha = new Float32Array(cols * rows); cut = new Uint8Array(cols * rows);
    bgc.width = canvas.width; bgc.height = canvas.height; lastBg = -1e9;
    // Wide screens: hero copy left, duel right. Narrow: duel centred low.
    if (W >= 1024) { U = Math.min(H * 0.42, W * 0.22); CX = W * 0.71; GY = H * 0.9; }
    else { U = Math.min(H * 0.3, W * 0.36); CX = W * 0.5; GY = H * 0.95; }
    buildAtlas();
    buildSheet();
    seedAmbient();
    frame(0, motion.matches);
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (now - lastNow < 1000 / 30) return;
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    frame(dt, false);
  }
  function start() {
    cancelAnimationFrame(raf);
    if (motion.matches || document.hidden) { frame(0, true); return; }
    lastNow = performance.now();
    raf = requestAnimationFrame(loop);
  }

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("scroll", () => { if (motion.matches) frame(0, true); }, { passive: true });
  document.addEventListener("visibilitychange", start);
  motion.addEventListener?.("change", start);
  document.fonts?.ready.then(resize);
  resize();
  start();
})();
