(() => {
  const intro = document.getElementById("cinematicIntro");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let broken = false;

  const shatter = () => {
    if (broken) return;
    broken = true;
    const cols = 4, rows = 3;
    // Shared, jittered corner points so the pieces fit together like real glass
    const pt = Array.from({ length: rows + 1 }, (_, r) =>
      Array.from({ length: cols + 1 }, (_, c) => {
        const j = (i, max) => i === 0 || i === max ? 0 : (Math.random() - 0.5) * 14;
        return [c * 100 / cols + j(c, cols), r * 100 / rows + j(r, rows)];
      }));
    const content = intro.querySelector(".intro-content");
    const layer = document.createElement("div");
    layer.className = "shatter";
    layer.setAttribute("aria-hidden", "true");

    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const A = pt[r][c], B = pt[r][c + 1], C = pt[r + 1][c + 1], D = pt[r + 1][c];
      for (const tri of [[A, B, C], [A, C, D]]) {
        const x = (tri[0][0] + tri[1][0] + tri[2][0]) / 3;
        const y = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
        const piece = document.createElement("div");
        piece.className = "shard";
        piece.style.clipPath = `polygon(${tri.map(p => `${p[0]}% ${p[1]}%`).join(",")})`;
        piece.style.transformOrigin = `${x}% ${y}%`;
        piece.append(content.cloneNode(true));
        layer.append(piece);
        const spin = () => (Math.random() - 0.5) * 220;
        piece.animate([
          { transform: "none", opacity: 1 },
          { transform: `translate3d(${(x - 50) * 0.15}px, ${(y - 50) * 0.15}px, 0)`, opacity: 1, offset: 0.25 },
          { transform: `translate3d(${(x - 50) * 1.4}vw, ${(y - 50) * 1.4 + 25}vh, 300px) rotateX(${spin()}deg) rotateY(${spin()}deg)`, opacity: 0 }
        ], { duration: 1500, delay: Math.hypot(x - 50, y - 50) * 3, easing: "cubic-bezier(.5,0,.8,.6)", fill: "forwards" });
      }
    }
    document.body.append(layer);
    intro.classList.add("done");
    setTimeout(() => layer.remove(), 1900);
  };

  if (!calm) {
    intro.style.animation = "none"; // the shatter replaces the CSS fade
    intro.addEventListener("click", shatter);
    setTimeout(shatter, 2400);
  }

  const canvas = document.getElementById("ambientParticles");
  const ctx = canvas.getContext("2d");
  if (!ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let w, h, mx = 0, my = 0;
  const resize = () => {
    const d = 1;
    w = innerWidth; h = innerHeight;
    canvas.width = w * d; canvas.height = h * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  };
  resize();
  addEventListener("resize", resize);

  // Evenly spaced points on a sphere
  const colors = ["#00c8ff", "#39ffb0", "#ff3fb4"];
  // Glow is drawn once per colour, then stamped: far cheaper than shadowBlur
  const sprites = colors.map(color => {
    const s = document.createElement("canvas");
    s.width = s.height = 32;
    const g = s.getContext("2d");
    const glow = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    glow.addColorStop(0, "#fff");
    glow.addColorStop(0.2, color);
    glow.addColorStop(1, "transparent");
    g.fillStyle = glow;
    g.fillRect(0, 0, 32, 32);
    return s;
  });

  const n = innerWidth < 600 ? 140 : 320;
  const pts = Array.from({ length: n }, (_, i) => {
    const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    return [Math.cos(a) * r, y, Math.sin(a) * r, i % 3];
  });

  const bar = document.createElement("div");
  bar.className = "scroll-bar";
  document.body.append(bar);
  addEventListener("scroll", () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max ? scrollY / max : 0})`;
  }, { passive: true });

  const cards = document.querySelectorAll(".floating-card");
  addEventListener("pointermove", e => {
    mx = e.clientX / w - 0.5; my = e.clientY / h - 0.5;
    cards.forEach((c, i) => c.style.translate = `${mx * (i ? -40 : 40)}px ${my * (i ? -30 : 30)}px`);
  }, { passive: true });

  let last = 0;
  const draw = t => {
    requestAnimationFrame(draw);
    if (t - last < 32) return; // about 30 frames a second
    last = t;
    ctx.clearRect(0, 0, w, h);
    const ry = t * 0.00015 + mx * 1.5, rx = my + scrollY * 0.0006;
    const size = Math.min(w, h) * 0.48;
    const cx = w > 850 ? w * 0.72 : w / 2, cy = h / 2;
    const cy1 = Math.cos(ry), sy1 = Math.sin(ry), cx1 = Math.cos(rx), sx1 = Math.sin(rx);
    for (const [x, y, z, c] of pts) {
      const x1 = x * cy1 - z * sy1, z1 = x * sy1 + z * cy1;
      const y1 = y * cx1 - z1 * sx1, z2 = y * sx1 + z1 * cx1;
      const p = 2.6 / (2.6 + z2), d = 11 * p;
      ctx.globalAlpha = 0.25 + (1 - z2) * 0.35;
      ctx.drawImage(sprites[c], cx + x1 * size * p - d / 2, cy + y1 * size * p - d / 2, d, d);
    }
  };
  requestAnimationFrame(draw);
})();
