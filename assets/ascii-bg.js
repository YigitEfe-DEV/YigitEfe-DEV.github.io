// ASCII field background.
// A full-viewport canvas behind the page that renders a slow, drifting
// character field ( .:-=+*#%@ ). The cursor pushes a soft ripple through it.
// Honours prefers-reduced-motion (one static frame) and pauses when the tab
// is hidden, so it costs nothing while nobody is looking.
(() => {
  const RAMP = " .,:;-=+*#%@";
  const CELL = 14; // px per character cell (CSS pixels)
  const FPS = 30;

  const canvas = document.createElement("canvas");
  canvas.className = "ascii-bg";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);

  const ctx = canvas.getContext("2d", { alpha: false });
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let cols = 0, rows = 0, dpr = 1, raf = 0, last = 0, t0 = performance.now();
  const mouse = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4 };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth, h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    cols = Math.ceil(w / CELL) + 1;
    rows = Math.ceil(h / CELL) + 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = `${CELL - 2}px ui-monospace, SFMono-Regular, "JetBrains Mono", Menlo, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    draw(performance.now());
  }

  // Cheap layered-sine "noise": smooth, organic, no allocations per frame.
  function field(x, y, t) {
    let v = Math.sin(x * 0.09 + t * 0.35) * Math.cos(y * 0.11 - t * 0.27);
    v += 0.6 * Math.sin((x + y) * 0.05 + t * 0.21);
    v += 0.4 * Math.cos(Math.hypot(x - cols * 0.7, y - rows * 0.3) * 0.12 - t * 0.6);
    return v / 2; // ~[-1, 1]
  }

  function draw(now) {
    const t = (now - t0) / 1000;
    // Scroll drifts the field a little so the page feels layered.
    const sy = window.scrollY / CELL * 0.35;

    mouse.x += (mouse.tx - mouse.x) * 0.12;
    mouse.y += (mouse.ty - mouse.y) * 0.12;
    const mx = mouse.x / CELL, my = mouse.y / CELL;

    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width / dpr, canvas.height / dpr);

    const n = RAMP.length - 1;
    for (let y = 0; y < rows; y++) {
      // Vertical vignette: quieter near the top bar and bottom edge.
      const vy = Math.sin((y / rows) * Math.PI) * 0.55 + 0.45;
      for (let x = 0; x < cols; x++) {
        let v = field(x, y + sy, t);
        const d = Math.hypot(x - mx, y - my);
        if (d < 14) v += Math.cos(d * 0.9 - t * 6) * (1 - d / 14) * 0.9;
        const k = ((v + 1) / 2) * vy;
        if (k < 0.12) continue;
        const i = Math.min(n, Math.floor(k * n * 1.15));
        const ch = RAMP[i];
        if (ch === " ") continue;
        const a = 0.06 + k * 0.3;
        ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
        ctx.fillText(ch, x * CELL + CELL / 2, y * CELL + CELL / 2);
      }
    }
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (now - last < 1000 / FPS) return;
    last = now;
    draw(now);
  }

  function start() {
    cancelAnimationFrame(raf);
    if (motion.matches || document.hidden) { draw(performance.now()); return; }
    raf = requestAnimationFrame(loop);
  }

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pointermove", (e) => { mouse.tx = e.clientX; mouse.ty = e.clientY; }, { passive: true });
  window.addEventListener("pointerleave", () => { mouse.tx = mouse.ty = -1e4; });
  window.addEventListener("scroll", () => { if (motion.matches) draw(performance.now()); }, { passive: true });
  document.addEventListener("visibilitychange", start);
  motion.addEventListener?.("change", start);

  resize();
  start();
})();
