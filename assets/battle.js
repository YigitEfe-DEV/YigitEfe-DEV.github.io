// ASCII samurai duel — fixed background behind the whole page.
//
// How it works: every frame the scene (sun, mountains, mist, two posed
// fighters) is drawn as vector shapes into a tiny offscreen canvas where one
// pixel == one character cell. Each colour channel carries a layer:
//   R = sun (vermilion), G = fighters (white), B = landscape (grey-blue).
// That buffer is then printed as monospace characters: density from
// brightness, and slash/pipe/dash characters on silhouette edges. Blades,
// sparks, petals and wind are printed straight into the character grid so
// they stay crisp.
//
// Honours prefers-reduced-motion (one still frame), pauses in hidden tabs,
// and dims itself as the page scrolls so content stays readable.
(() => {
  const RAMP = " .,:;-~=+*xX#%@";
  const TAU = Math.PI * 2;
  const D2R = Math.PI / 180;
  const LOOP = 9; // seconds per choreography loop
  const CLASHES = [2.42, 5.02, 6.86];

  const canvas = document.createElement("canvas");
  canvas.className = "battle-bg";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d", { alpha: false });

  const sc = document.createElement("canvas"); // scene buffer, 1px per cell
  const sx = sc.getContext("2d", { willReadFrequently: true });

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let W = 0, H = 0, dpr = 1, cols = 0, rows = 0, CW = 9, CH = 16, FONT = 14;
  let U = 300, CX = 0, GY = 0; // fighter unit (px), duel centre, ground line
  let raf = 0, lastNow = 0, tl = 0, prevTl = 0, shake = 0, flash = 0;
  const sparks = [], petals = [], gusts = [], trailA = [], trailB = [];

  // ---------- poses (facing right, units relative to hip) ----------
  const P = {
    stance: { hx: 0, hy: 0, lean: 6, hand: [0.24, -0.16], blade: -35, fF: [0.2, 0.46], fB: [-0.24, 0.46] },
    jodan: { hx: 0, hy: -0.01, lean: 0, hand: [0.06, -0.52], blade: -130, fF: [0.18, 0.46], fB: [-0.22, 0.46] },
    hasso: { hx: 0, hy: 0, lean: 2, hand: [0.1, -0.4], blade: -72, fF: [0.2, 0.46], fB: [-0.24, 0.46] },
    lunge: { hx: 0.02, hy: 0.05, lean: 26, hand: [0.36, -0.22], blade: -18, fF: [0.38, 0.41], fB: [-0.4, 0.46] },
    strike: { hx: 0.06, hy: 0.07, lean: 24, hand: [0.36, -0.1], blade: 22, fF: [0.4, 0.39], fB: [-0.34, 0.46] },
    block: { hx: 0, hy: 0.03, lean: -4, hand: [0.18, -0.46], blade: -16, fF: [0.2, 0.46], fB: [-0.26, 0.46] },
    recoil: { hx: -0.04, hy: 0, lean: -9, hand: [0.16, -0.14], blade: -52, fF: [0.14, 0.46], fB: [-0.3, 0.46] },
  };

  // [time, pose, x (units from centre)] — A on the left, B on the right.
  const TRACK_A = [
    [0, "stance", -1.12], [1.2, "stance", -1.02], [1.85, "jodan", -1.05],
    [2.3, "lunge", -0.5], [2.6, "strike", -0.4], [3.05, "recoil", -0.82],
    [3.8, "stance", -0.92], [4.4, "stance", -0.86], [4.85, "block", -0.62],
    [5.15, "block", -0.64], [5.6, "recoil", -0.92], [6.3, "hasso", -0.98],
    [6.82, "lunge", -0.34], [7.55, "lunge", -0.31], [8.15, "recoil", -1.0],
    [9, "stance", -1.12],
  ];
  const TRACK_B = [
    [0, "stance", 1.12], [1.2, "stance", 1.04], [1.95, "stance", 1.0],
    [2.25, "block", 0.6], [2.55, "block", 0.62], [3.05, "recoil", 0.88],
    [3.8, "stance", 0.96], [4.25, "jodan", 1.0], [4.8, "lunge", 0.5],
    [5.1, "strike", 0.4], [5.6, "recoil", 0.9], [6.3, "jodan", 1.0],
    [6.82, "lunge", 0.34], [7.55, "lunge", 0.31], [8.15, "recoil", 1.0],
    [9, "stance", 1.12],
  ];

  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function sample(track, t) {
    let i = 0;
    while (i < track.length - 2 && track[i + 1][0] <= t) i++;
    const [t0, p0, x0] = track[i], [t1, p1, x1] = track[i + 1];
    const k = ease(clamp((t - t0) / (t1 - t0), 0, 1));
    const a = P[p0], b = P[p1];
    return {
      x: lerp(x0, x1, k),
      hx: lerp(a.hx, b.hx, k), hy: lerp(a.hy, b.hy, k), lean: lerp(a.lean, b.lean, k),
      hand: [lerp(a.hand[0], b.hand[0], k), lerp(a.hand[1], b.hand[1], k)],
      blade: lerp(a.blade, b.blade, k),
      fF: [lerp(a.fF[0], b.fF[0], k), lerp(a.fF[1], b.fF[1], k)],
      fB: [lerp(a.fB[0], b.fB[0], k), lerp(a.fB[1], b.fB[1], k)],
    };
  }

  // Two-bone IK: joint between root and target, bent to side `s`.
  function ik(ax, ay, tx, ty, l1, l2, s) {
    let dx = tx - ax, dy = ty - ay, d = Math.hypot(dx, dy);
    const maxD = (l1 + l2) * 0.999;
    if (d > maxD) { tx = ax + (dx / d) * maxD; ty = ay + (dy / d) * maxD; d = maxD; }
    const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    const th = Math.atan2(ty - ay, tx - ax) + s * a;
    return [ax + l1 * Math.cos(th), ay + l1 * Math.sin(th), tx, ty];
  }

  // Resolve a pose into world-space joints (px) plus its blade segment.
  function rig(p, face, t, seed) {
    const bob = Math.sin(t * 2.1 + seed) * 0.008;
    const hipX = CX + (p.x * 0.62 + face * p.hx) * U;
    const hipY = GY - (0.46 - p.hy - bob) * U;
    const X = (x) => hipX + face * x * U;
    const Y = (y) => hipY + y * U;
    const lean = p.lean * D2R;
    const shX = X(Math.sin(lean) * 0.32), shY = Y(-Math.cos(lean) * 0.32);
    const hdX = X(Math.sin(lean) * 0.47), hdY = Y(-Math.cos(lean) * 0.47);
    const hnX = X(p.hand[0]), hnY = Y(p.hand[1]);
    const ang = face > 0 ? p.blade * D2R : Math.PI - p.blade * D2R;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return {
      face, hipX, hipY, shX, shY, hdX, hdY, hnX, hnY, ca, sa,
      fF: [X(p.fF[0]), Y(p.fF[1])], fB: [X(p.fB[0]), Y(p.fB[1])],
      tip: [hnX + ca * 0.62 * U, hnY + sa * 0.62 * U],
      base: [hnX + ca * 0.05 * U, hnY + sa * 0.05 * U],
    };
  }

  // ---------- scene buffer ----------
  function line(x1, y1, x2, y2, w) {
    sx.lineWidth = w; sx.beginPath(); sx.moveTo(x1, y1); sx.lineTo(x2, y2); sx.stroke();
  }
  function poly(pts) {
    sx.beginPath(); sx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) sx.lineTo(pts[i], pts[i + 1]);
    sx.closePath(); sx.fill();
  }

  function drawFighter(r, t, seed) {
    const f = r.face, u = U;
    sx.strokeStyle = sx.fillStyle = "rgb(0,255,0)";
    sx.lineCap = "round"; sx.lineJoin = "round";
    // torso frame: n = hip->shoulder axis, (px, py) = its normal
    const nx = r.shX - r.hipX, ny = r.shY - r.hipY, nl = Math.hypot(nx, ny);
    const ux = nx / nl, uy = ny / nl, px = -uy, py = ux;
    const at = (k, w) => [r.hipX + ux * k * u + px * w * u, r.hipY + uy * k * u + py * w * u];

    // legs (knees bend toward the facing direction) in wide hakama
    const kF = ik(r.hipX, r.hipY, r.fF[0], r.fF[1], 0.25 * u, 0.25 * u, -f);
    const kB = ik(r.hipX, r.hipY, r.fB[0], r.fB[1], 0.25 * u, 0.25 * u, -f);
    for (const k of [kF, kB]) {
      line(r.hipX, r.hipY, k[0], k[1], 0.12 * u);
      line(k[0], k[1], k[2], k[3], 0.11 * u);
      line(k[2], k[3], k[2] + f * 0.06 * u, k[3], 0.035 * u); // foot
    }
    poly([ // pleated skirt between the legs, down to mid-shin
      ...at(0, -0.08), ...at(0, 0.08),
      lerp(kF[0], kF[2], 0.5), lerp(kF[1], kF[3], 0.5),
      lerp(kB[0], kB[2], 0.5), lerp(kB[1], kB[3], 0.5),
    ]);

    // torso (kimono) + kataginu shoulder wings
    poly([...at(0, -0.075), ...at(0, 0.075), ...at(0.3, 0.1), ...at(0.3, -0.1)]);
    poly([...at(0.33, -0.19), ...at(0.33, 0.19), ...at(0.25, 0.09), ...at(0.25, -0.09)]);

    // neck, head, topknot
    const [nkX, nkY] = at(0.36, 0);
    line(r.shX, r.shY, nkX, nkY, 0.05 * u);
    const [hdX, hdY] = at(0.43, 0);
    sx.beginPath(); sx.arc(hdX, hdY, 0.062 * u, 0, TAU); sx.fill();
    const [tkX, tkY] = at(0.5, -0.025 * f);
    line(hdX, hdY - 0.03 * u, tkX - f * 0.02 * u, tkY, 0.03 * u);

    // hachimaki tails from the back of the head, obi tails from the waist
    const wind = (k, i) => Math.sin(t * 8 + k * 6 + seed + i * 1.7) * 0.03 * u * k;
    for (const [[ox, oy], len, w] of [[at(0.44, -0.05 * f), 0.26, 0.018], [at(0.02, -0.08 * f), 0.2, 0.026]]) {
      for (let i = 0; i < 2; i++) {
        sx.lineWidth = w * u; sx.beginPath(); sx.moveTo(ox, oy);
        for (let k = 0.2; k <= 1.001; k += 0.2)
          sx.lineTo(ox - f * k * len * u * (1 - i * 0.2), oy + k * (0.03 + i * 0.04) * u + wind(k, i));
        sx.stroke();
      }
    }

    // arms with short hanging sleeves, both hands on the grip
    for (const [side, hOff] of [[0.1, 0], [-0.1, -0.06]]) {
      const [ax, ay] = at(0.3, side * f);
      const hx = r.hnX - r.ca * hOff * u, hy = r.hnY - r.sa * hOff * u;
      const e = ik(ax, ay, hx, hy, 0.17 * u, 0.16 * u, f);
      line(ax, ay, e[0], e[1], 0.06 * u); line(e[0], e[1], e[2], e[3], 0.045 * u);
      poly([ax, ay, e[0], e[1], lerp(ax, e[0], 0.55), lerp(ay, e[1], 0.55) + 0.09 * u]);
    }
    // tsuka (grip) + tsuba (guard)
    line(r.hnX - r.ca * 0.11 * u, r.hnY - r.sa * 0.11 * u, r.hnX, r.hnY, 0.03 * u);
    line(r.base[0] - r.sa * 0.035 * u, r.base[1] + r.ca * 0.035 * u, r.base[0] + r.sa * 0.035 * u, r.base[1] - r.ca * 0.035 * u, 0.022 * u);
  }

  function drawScene(t, A, B) {
    const w = W, h = H;
    sx.setTransform(1, 0, 0, 1, 0, 0);
    sx.globalCompositeOperation = "source-over";
    sx.fillStyle = "#000"; sx.fillRect(0, 0, cols, rows);
    sx.setTransform(1 / CW, 0, 0, 1 / CH, 0, 0);

    // sun: banded vermilion disc behind the duel
    const sunR = 0.78 * U, sunX = CX, sunY = GY - 0.8 * U;
    const g = sx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR);
    g.addColorStop(0, "rgb(150,0,0)"); g.addColorStop(0.85, "rgb(215,0,0)"); g.addColorStop(1, "rgb(255,0,0)");
    sx.fillStyle = g; sx.beginPath(); sx.arc(sunX, sunY, sunR, 0, TAU); sx.fill();
    sx.fillStyle = "#000";
    for (let i = 0; i < 6; i++) { // horizon bands cut through the lower half
      const by = sunY + sunR * (0.15 + i * 0.15) + ((t * 10) % (sunR * 0.15));
      sx.fillRect(sunX - sunR, by, sunR * 2, sunR * 0.018 * (1 + i));
    }

    // far + near mountain ridges
    for (const [base, amp, shade, sp] of [[GY - 0.55 * U, 0.55 * U, 70, 0.0007], [GY - 0.18 * U, 0.32 * U, 120, 0.0016]]) {
      sx.fillStyle = `rgb(0,0,${shade})`;
      sx.beginPath(); sx.moveTo(0, h);
      for (let x = 0; x <= w + 20; x += 20) {
        const n = Math.sin(x * sp * 6.1 + shade) * 0.6 + Math.sin(x * sp * 13.7) * 0.3 + Math.abs(Math.sin(x * sp * 3.3 + 1)) * 0.5;
        sx.lineTo(x, base - n * amp);
      }
      sx.lineTo(w, h); sx.closePath(); sx.fill();
    }
    // drifting mist bands over sun and ridges
    for (let i = 0; i < 3; i++) {
      const my = GY - U * (0.3 + i * 0.42), off = (t * (14 + i * 9)) % w;
      sx.fillStyle = `rgba(0,0,90,${0.35 - i * 0.07})`;
      for (let k = -1; k < 2; k++) sx.fillRect(off + k * w * 0.7 - w * 0.2, my, w * 0.45, U * 0.05);
    }
    // ground
    sx.fillStyle = "rgb(0,0,95)"; sx.fillRect(0, GY, w, h - GY);

    drawFighter(A, t, 0);
    drawFighter(B, t, 2.3);

    // clash flash: brief vermilion bloom around the blades
    if (flash > 0.02) {
      const fx = (A.tip[0] + B.tip[0]) / 2, fy = (A.tip[1] + B.tip[1]) / 2;
      const fg = sx.createRadialGradient(fx, fy, 0, fx, fy, U * 1.4 * flash);
      fg.addColorStop(0, `rgba(255,0,0,${0.55 * flash})`); fg.addColorStop(1, "rgba(255,0,0,0)");
      sx.globalCompositeOperation = "lighter"; sx.fillStyle = fg;
      sx.fillRect(fx - U * 2, fy - U * 2, U * 4, U * 4);
      sx.globalCompositeOperation = "source-over";
    }
  }

  // ---------- character grid ----------
  let grid, gcol, galpha; // overlay buffers (char, colour family, alpha)
  function put(x, y, ch, fam, a) {
    const c = Math.floor(x / CW), r = Math.floor(y / CH);
    if (c < 0 || r < 0 || c >= cols || r >= rows) return;
    const i = r * cols + c;
    if (a < galpha[i]) return;
    grid[i] = ch; gcol[i] = fam; galpha[i] = a;
  }
  function bladeChar(ang) {
    let d = ((ang / D2R) % 180 + 180) % 180;
    return d < 22.5 || d >= 157.5 ? "-" : d < 67.5 ? "\\" : d < 112.5 ? "|" : "/";
  }
  function drawBlade(r, t) {
    const ang = Math.atan2(r.sa, r.ca), ch = bladeChar(ang);
    const len = Math.hypot(r.tip[0] - r.base[0], r.tip[1] - r.base[1]);
    const step = Math.min(CW, CH) * 0.5, glint = (t * 1.6) % 1.6;
    for (let s = 0; s <= len; s += step) {
      const k = s / len;
      const x = r.base[0] + r.ca * s, y = r.base[1] + r.sa * s;
      const o = Math.min(CW, CH) * 0.6, c2 = Math.abs(k - glint) < 0.06 ? "*" : ch;
      put(x, y, c2, 5, 1); put(x - r.sa * o, y + r.ca * o, ch, 5, 0.75);
    }
  }

  // closest point between the two blades (where sparks fly)
  function bladeContact(A, B) {
    let best = 1e9, bx = 0, by = 0;
    for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) {
      const ax = lerp(A.base[0], A.tip[0], i / 12), ay = lerp(A.base[1], A.tip[1], i / 12);
      const qx = lerp(B.base[0], B.tip[0], j / 12), qy = lerp(B.base[1], B.tip[1], j / 12);
      const d = (ax - qx) ** 2 + (ay - qy) ** 2;
      if (d < best) { best = d; bx = (ax + qx) / 2; by = (ay + qy) / 2; }
    }
    return [bx, by];
  }

  function burst(x, y, n, power) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = (0.3 + Math.random()) * power * U;
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * U * 0.4, life: 1, decay: 0.9 + Math.random() * 1.4 });
    }
  }

  function seedAmbient() {
    petals.length = 0; gusts.length = 0;
    const n = Math.round((W * H) / 26000);
    for (let i = 0; i < n; i++) petals.push({ x: Math.random() * W, y: Math.random() * H, s: 0.4 + Math.random(), p: Math.random() * TAU });
    for (let i = 0; i < 14; i++) gusts.push({ x: Math.random() * W, y: Math.random() * H * 0.95, len: 3 + Math.random() * 8, v: 0.5 + Math.random() });
  }

  // ---------- frame ----------
  const FAM = [
    (a) => `rgba(242,238,230,${a})`, // fighters + blades
    (a) => `rgba(226,72,52,${a})`, // sun / vermilion
    (a) => `rgba(130,142,160,${a})`, // landscape
    (a) => `rgba(255,190,110,${a})`, // sparks
    (a) => `rgba(240,150,150,${a})`, // petals
    (a) => `rgba(255,255,255,${a})`, // steel
  ];
  const LEVELS = 6;

  function frame(dt, still) {
    // timeline with slow motion through the final bind
    const slow = tl > 6.7 && tl < 7.25 ? 0.3 : 1;
    prevTl = tl;
    tl = still ? 7.0 : (tl + dt * slow) % LOOP;
    const t = performance.now() / 1000;

    const A = rig(sample(TRACK_A, tl), 1, t, 0);
    const B = rig(sample(TRACK_B, tl), -1, t, 2.3);

    if (!still) for (const c of CLASHES) {
      const crossed = prevTl < tl ? prevTl < c && tl >= c : prevTl < c || tl >= c;
      if (crossed && prevTl !== tl) {
        const big = c === CLASHES[2];
        const [bx, by] = bladeContact(A, B);
        burst(bx, by, big ? 70 : 32, big ? 1.5 : 1);
        shake = big ? 1 : 0.5; flash = big ? 1 : 0.6;
      }
    }
    shake *= Math.pow(0.02, dt); flash *= Math.pow(0.05, dt);

    drawScene(t, A, B);
    const img = sx.getImageData(0, 0, cols, rows).data;

    grid.fill(" "); gcol.fill(0); galpha.fill(0);

    // scene buffer -> characters
    const n = RAMP.length - 1, SUN = " .:-=+*#", sn = SUN.length - 1;
    const fig = (c, r) => (c >= 0 && r >= 0 && c < cols && r < rows && img[(r * cols + c) * 4 + 1] > 110 ? 1 : 0);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c, p = i * 4;
      const R = img[p] / 255, G = img[p + 1] / 255, Bc = img[p + 2] / 255;
      if (G > 0.08) {
        // fighters are black cut-outs with a crisp outline (edge chars follow the contour)
        if (G <= 0.43 || (fig(c - 1, r) && fig(c + 1, r) && fig(c, r - 1) && fig(c, r + 1))) continue;
        const gx = fig(c + 1, r - 1) + 2 * fig(c + 1, r) + fig(c + 1, r + 1) - fig(c - 1, r - 1) - 2 * fig(c - 1, r) - fig(c - 1, r + 1);
        const gy = fig(c - 1, r + 1) + 2 * fig(c, r + 1) + fig(c + 1, r + 1) - fig(c - 1, r - 1) - 2 * fig(c, r - 1) - fig(c + 1, r - 1);
        grid[i] = gx || gy ? bladeChar(Math.atan2(gy / CH, gx / CW) + Math.PI / 2) : "#";
        gcol[i] = 0; galpha[i] = 0.95;
      } else if (R > Bc && R > 0.06) {
        // sun: calm horizontal scanlines, denser toward the rim
        const k = clamp((R - 0.35) / 0.65, 0, 1);
        grid[i] = r % 2 ? (k > 0.8 ? "=" : "-") : k > 0.9 ? ":" : " ";
        if (grid[i] === " ") continue;
        gcol[i] = 1; galpha[i] = 0.3 + k * 0.55;
      } else if (Bc > 0.06) {
        grid[i] = RAMP[clamp(Math.round(Bc * n), 1, n)]; gcol[i] = 2; galpha[i] = 0.08 + Bc * 0.4;
      }
    }

    // crisp overlays
    for (const [r, hist] of [[A, trailA], [B, trailB]]) {
      if (!still) { hist.push([r.tip[0], r.tip[1]]); if (hist.length > 7) hist.shift(); }
      for (let k = 1; k < hist.length; k++) {
        const [x0, y0] = hist[k - 1], [x1, y1] = hist[k];
        const d = Math.hypot(x1 - x0, y1 - y0);
        if (d < U * 0.06) continue; // only fast swings leave a trail
        const ch = bladeChar(Math.atan2(y1 - y0, x1 - x0));
        for (let s2 = 0; s2 <= d; s2 += CW * 0.6) put(lerp(x0, x1, s2 / d), lerp(y0, y1, s2 / d), ch, 0, 0.2 + 0.5 * (k / hist.length));
      }
    }
    drawBlade(A, t); drawBlade(B, t);
    for (const g of gusts) {
      if (!still) { g.x -= g.v * dt * W * 0.9; if (g.x < -g.len * CW) { g.x = W + Math.random() * W * 0.3; g.y = Math.random() * H * 0.95; } }
      for (let k = 0; k < g.len; k++) put(g.x + k * CW, g.y, k === 0 ? "~" : "-", 2, 0.22);
    }
    for (const p of petals) {
      if (!still) {
        p.x -= (40 + 30 * p.s) * dt; p.y += (18 + 14 * p.s) * dt + Math.sin(t * 2 + p.p) * 0.4;
        if (p.x < -10 || p.y > H + 10) { p.x = W + Math.random() * 60; p.y = Math.random() * H * 0.8; }
      }
      put(p.x, p.y, Math.sin(t * 3 + p.p) > 0 ? "," : "'", 4, 0.25 + p.s * 0.2);
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx * dt; s.y += s.vy * dt; s.vy += U * 2.2 * dt; s.vx *= 0.985; s.life -= s.decay * dt;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      put(s.x, s.y, s.life > 0.66 ? "*" : s.life > 0.33 ? "+" : ".", 3, 0.4 + s.life * 0.6);
    }

    // print: batch each row per colour bucket into one fillText call
    const dim = (W < 1024 ? 0.6 : 1) * (1 - 0.62 * clamp(window.scrollY / (H * 0.8), 0, 1));
    const ox = (Math.random() - 0.5) * shake * 6, oy = (Math.random() - 0.5) * shake * 6;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
    ctx.font = `${FONT}px ${MONO}`; ctx.textBaseline = "top";
    const buckets = new Map();
    for (let r = 0; r < rows; r++) {
      buckets.clear();
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        if (grid[i] === " ") continue;
        const lv = clamp(Math.round(galpha[i] * dim * LEVELS), 1, LEVELS);
        const key = gcol[i] * 10 + lv;
        let row = buckets.get(key);
        if (!row) { row = new Array(cols).fill(" "); buckets.set(key, row); }
        row[c] = grid[i];
      }
      for (const [key, row] of buckets) {
        ctx.fillStyle = FAM[Math.floor(key / 10)]((key % 10) / LEVELS);
        ctx.fillText(row.join(""), ox, r * CH + oy);
      }
    }
  }

  const MONO = `"Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace`;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    FONT = W < 640 ? 9 : W < 1100 ? 10 : 10;
    ctx.font = `${FONT}px ${MONO}`;
    CW = ctx.measureText("M").width; // exact advance so row strings align
    CH = Math.round(FONT * 1.18);
    cols = Math.ceil(W / CW); rows = Math.ceil(H / CH);
    sc.width = cols; sc.height = rows;
    grid = new Array(cols * rows); gcol = new Uint8Array(cols * rows); galpha = new Float32Array(cols * rows);
    // Wide screens: hero copy sits left, the duel takes the right side.
    // Narrow screens: duel centred low behind the copy.
    if (W >= 1024) { U = Math.min(H * 0.42, W * 0.22); CX = W * 0.71; GY = H * 0.9; }
    else { U = Math.min(H * 0.3, W * 0.33); CX = W * 0.5; GY = H * 0.95; }
    seedAmbient();
    frame(0, motion.matches);
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - lastNow) / 1000 || 0);
    if (now - lastNow < 1000 / 32) return;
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
