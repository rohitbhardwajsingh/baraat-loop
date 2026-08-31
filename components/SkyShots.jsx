"use client";

import { useEffect, useRef } from "react";

const PALETTES = [
  ["#ffffff", "#fff8e0", "#ffd978", "#ffb347"],
  ["#ffffff", "#fff1c2", "#ffd56a", "#ff8c42"],
  ["#ffffff", "#ffe7a8", "#f2c66a", "#e89530"],
  ["#ffffff", "#ffe0ea", "#ffb4a2", "#ff9f43"],
];

const MAX_PARTICLES = 520;
const MAX_ROCKETS = 3;

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function pick(arr) {
  return arr[(Math.random() * arr.length) | 0];
}

/** Mix hex colors toward white as life is high (hot core → cool ember) */
function emberColor(hex, life) {
  // life 1 = white-hot, life 0 = palette color
  const t = Math.min(1, Math.max(0, life));
  const hot = 0.55 + t * 0.45;
  return hot > 0.85 ? "#ffffff" : hex;
}

function makeRocket(sky) {
  const palette = pick(PALETTES);
  const targetX = rand(sky.left, sky.right);
  const peakY = rand(sky.top, sky.bottom);
  const startY = Math.min(sky.fadeY - 10, peakY + rand(36, 70));
  const startX = targetX + rand(-14, 14);
  const rise = Math.max(24, startY - peakY);
  const g = 0.072;
  const vy = -Math.sqrt(rise * 2 * g) * rand(0.96, 1.1);
  const frames = Math.max(14, rise / Math.max(0.25, -vy * 0.52));

  return {
    kind: "rocket",
    x: startX,
    y: startY,
    vx: (targetX - startX) / frames,
    vy,
    peakY,
    hue: palette[1],
    palette,
    trail: [],
    age: 0,
    scale: rand(0.78, 1.05),
    shell: pick(["peony", "chrys", "willow"]),
  };
}

function spawnShell(x, y, palette, scale, fadeY, shell) {
  const out = [];
  const s = scale;
  const mode = shell || (Math.random() > 0.55 ? "chrys" : "peony");

  const count =
    mode === "willow" ? 42 : mode === "chrys" ? 70 : 64;
  const speedMax =
    mode === "willow" ? 2.4 * s : mode === "chrys" ? 3.2 * s : 3.5 * s;

  // Two rings for peony depth (inner + outer)
  const rings = mode === "peony" ? 2 : 1;

  for (let ring = 0; ring < rings; ring++) {
    const n = ring === 0 ? count : Math.floor(count * 0.55);
    const ringSpeed = ring === 0 ? speedMax : speedMax * 0.55;

    for (let i = 0; i < n; i++) {
      const angle = (Math.PI * 2 * i) / n + rand(-0.08, 0.08);
      // Speed falloff — denser near mid-radius, not a filled disc at center
      const t = 0.55 + Math.pow(Math.random(), 0.55) * 0.55;
      const speed = ringSpeed * t;
      const dist = rand(8, 14) * s;

      out.push({
        kind: "spark",
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        ox: x,
        oy: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay:
          mode === "willow"
            ? rand(0.007, 0.012)
            : mode === "chrys"
              ? rand(0.01, 0.016)
              : rand(0.012, 0.019),
        size: rand(0.5, 1.05) * s,
        color: Math.random() > 0.25 ? pick(palette) : palette[0],
        gravity: mode === "willow" ? rand(0.055, 0.075) : rand(0.032, 0.05),
        drag: mode === "willow" ? rand(0.984, 0.992) : rand(0.976, 0.986),
        trail: [],
        trailLen: mode === "willow" ? 22 : mode === "chrys" ? 16 : 12,
        twinkle: rand(0, Math.PI * 2),
        twinkleSpeed: rand(3, 7),
        sparkle: mode === "chrys" || Math.random() > 0.55,
        fadeY,
        mode,
      });
    }
  }

  // Delayed crackle glitter (realistic secondary pop)
  const glitterN = mode === "chrys" ? 40 : 22;
  for (let i = 0; i < glitterN; i++) {
    const a = rand(0, Math.PI * 2);
    const sp = rand(0.4, 1.8) * s;
    const dist = rand(12, 26) * s;
    out.push({
      kind: "glitter",
      x: x + Math.cos(a) * dist,
      y: y + Math.sin(a) * dist,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: rand(0.5, 1.05),
      decay: rand(0.012, 0.022),
      size: rand(0.35, 0.8) * s,
      color: Math.random() > 0.4 ? "#fff" : pick(palette),
      gravity: 0.02,
      delay: rand(10, 40),
      twinkle: rand(0, Math.PI * 2),
      twinkleSpeed: rand(7, 14),
      fadeY,
    });
  }

  return out;
}

export default function SkyShots() {
  const canvasRef = useRef(null);
  const stateRef = useRef({
    active: false,
    particles: [],
    spawnAt: 0,
    raf: 0,
    last: 0,
    sky: { left: 0, right: 0, top: 0, bottom: 0, fadeY: 0 },
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    const state = stateRef.current;
    const brand = document.querySelector(".stage__brand");
    const stage = canvas.closest(".stage") || document.querySelector(".stage");
    let dpr = 1;
    let cssW = 0;
    let cssH = 0;

    const updateSky = () => {
      if (!stage) return;
      const s = stage.getBoundingClientRect();
      state.sky = {
        left: s.width * 0.08,
        right: s.width * 0.92,
        top: s.height * 0.035,
        bottom: s.height * 0.145,
        fadeY: s.height * 0.42,
      };
    };

    const resize = () => {
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cssW = rect.width;
      cssH = rect.height;
      canvas.width = Math.max(1, Math.floor(cssW * dpr));
      canvas.height = Math.max(1, Math.floor(cssH * dpr));
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      updateSky();
    };

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const countRockets = () =>
      state.particles.reduce((n, p) => n + (p.kind === "rocket" ? 1 : 0), 0);

    const fireVolley = (n) => {
      let left = n;
      while (left > 0 && countRockets() < MAX_ROCKETS) {
        if (state.particles.length > MAX_PARTICLES - 100) break;
        const r = makeRocket(state.sky);
        r.age = -(n - left) * 5;
        state.particles.push(r);
        left -= 1;
      }
    };

    const onEnter = () => {
      if (prefersReduced) return;
      updateSky();
      state.active = true;
      state.spawnAt = 0;
      state.last = 0;
      state.particles = [];
      fireVolley(2);
      if (!state.raf) state.raf = requestAnimationFrame(tick);
    };

    const onLeave = () => {
      state.active = false;
    };

    const belowSky = (p) => p.y > (p.fadeY ?? state.sky.fadeY);

    const tick = (now) => {
      const rawDt = state.last ? (now - state.last) / 16.6667 : 1;
      const dt = Math.min(2.2, Math.max(0.5, rawDt));
      state.last = now;

      ctx.clearRect(0, 0, cssW, cssH);
      ctx.globalCompositeOperation = "source-over";
      ctx.shadowBlur = 0;

      if (state.active && now >= state.spawnAt) {
        updateSky();
        if (countRockets() < MAX_ROCKETS && state.particles.length < MAX_PARTICLES * 0.72) {
          fireVolley(1);
        }
        state.spawnAt = now + rand(340, 500);
      }

      if (state.particles.length > MAX_PARTICLES) {
        state.particles = state.particles
          .filter((p) => p.kind === "rocket" || (p.life ?? 0) > 0.3)
          .slice(-MAX_PARTICLES);
      }

      const next = [];

      for (const p of state.particles) {
        if (p.kind === "rocket") {
          p.age += dt;
          if (p.age < 0) {
            next.push(p);
            continue;
          }

          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > 14) p.trail.shift();
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 0.072 * dt;

          // Rising ember trail
          if (p.trail.length > 1) {
            ctx.lineCap = "round";
            for (let i = 1; i < p.trail.length; i++) {
              const t = i / p.trail.length;
              ctx.globalAlpha = t * 0.35;
              ctx.strokeStyle = p.hue;
              ctx.lineWidth = 1.4 * t;
              ctx.beginPath();
              ctx.moveTo(p.trail[i - 1].x, p.trail[i - 1].y);
              ctx.lineTo(p.trail[i].x, p.trail[i].y);
              ctx.stroke();
              ctx.globalAlpha = t * 0.75;
              ctx.strokeStyle = "#fff";
              ctx.lineWidth = 0.55 * t;
              ctx.beginPath();
              ctx.moveTo(p.trail[i - 1].x, p.trail[i - 1].y);
              ctx.lineTo(p.trail[i].x, p.trail[i].y);
              ctx.stroke();
            }
          }

          ctx.globalAlpha = 1;
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.2, 0, Math.PI * 2);
          ctx.fill();

          if (p.vy >= -0.3 || p.y <= p.peakY) {
            if (state.particles.length + next.length < MAX_PARTICLES) {
              next.push(
                ...spawnShell(
                  p.x,
                  Math.max(p.y, p.peakY),
                  p.palette,
                  p.scale,
                  state.sky.fadeY,
                  p.shell
                )
              );
            }
          } else {
            next.push(p);
          }
          continue;
        }

        if (p.kind === "glitter") {
          if (p.delay > 0) {
            p.delay -= dt;
            next.push(p);
            continue;
          }
          p.twinkle += (p.twinkleSpeed || 10) * dt;
          p.vx *= Math.pow(0.982, dt);
          p.vy = p.vy * Math.pow(0.982, dt) + p.gravity * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= p.decay * dt;
          if (p.life <= 0 || belowSky(p)) continue;

          const pulse = Math.abs(Math.sin(p.twinkle));
          if (pulse < 0.28) {
            next.push(p);
            continue;
          }
          const bright = 0.5 + 0.5 * pulse;
          ctx.globalAlpha = p.life * bright;
          ctx.fillStyle = emberColor(p.color, p.life);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * bright, 0, Math.PI * 2);
          ctx.fill();
          if (pulse > 0.82) {
            ctx.globalAlpha = p.life * 0.7;
            ctx.fillStyle = "#fff";
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 0.35, 0, Math.PI * 2);
            ctx.fill();
          }
          next.push(p);
          continue;
        }

        // Main shell spark
        p.twinkle += (p.twinkleSpeed || 5) * dt;
        p.vx *= Math.pow(p.drag, dt);
        p.vy = p.vy * Math.pow(p.drag, dt) + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= p.decay * dt;
        if (p.life <= 0 || belowSky(p)) continue;

        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > p.trailLen) p.trail.shift();

        const fromCenter = Math.hypot(p.x - p.ox, p.y - p.oy);
        if (fromCenter < 10) {
          next.push(p);
          continue;
        }

        // Continuous ribbon trail (droops with gravity = realistic shell)
        if (p.trail.length > 1) {
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          for (let i = 1; i < p.trail.length; i++) {
            const a0 = p.trail[i - 1];
            const a1 = p.trail[i];
            const midDist = Math.hypot(
              (a0.x + a1.x) * 0.5 - p.ox,
              (a0.y + a1.y) * 0.5 - p.oy
            );
            if (midDist < 10) continue;

            const t = i / p.trail.length;
            const fade = t * p.life;
            const col = emberColor(p.color, fade);

            // Colored body
            ctx.globalAlpha = fade * (p.mode === "willow" ? 0.7 : 0.58);
            ctx.strokeStyle = col;
            ctx.lineWidth = Math.max(
              0.55,
              p.size * (p.mode === "willow" ? 0.75 : 0.85) * t
            );
            ctx.beginPath();
            ctx.moveTo(a0.x, a0.y);
            ctx.lineTo(a1.x, a1.y);
            ctx.stroke();

            // White-hot core (thinner)
            if (fade > 0.35) {
              ctx.globalAlpha = fade * 0.85;
              ctx.strokeStyle = "#fff";
              ctx.lineWidth = Math.max(0.25, p.size * 0.28 * t);
              ctx.beginPath();
              ctx.moveTo(a0.x, a0.y);
              ctx.lineTo(a1.x, a1.y);
              ctx.stroke();
            }
          }
        }

        // Tip ember — sparkles without forming a center disc
        if (fromCenter > 14) {
          const flash = 0.4 + 0.6 * Math.abs(Math.sin(p.twinkle));
          ctx.globalAlpha = p.life * flash;
          ctx.fillStyle = emberColor(p.color, p.life);
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.4, p.size * 0.42 * flash), 0, Math.PI * 2);
          ctx.fill();

          if (p.sparkle && flash > 0.78) {
            ctx.globalAlpha = p.life * 0.85;
            ctx.fillStyle = "#fff";
            ctx.beginPath();
            ctx.arc(p.x, p.y, Math.max(0.3, p.size * 0.22), 0, Math.PI * 2);
            ctx.fill();
          }
        }

        next.push(p);
      }

      ctx.globalAlpha = 1;
      state.particles = next;

      if (state.active || state.particles.length) {
        state.raf = requestAnimationFrame(tick);
      } else {
        state.raf = 0;
        state.last = 0;
        ctx.clearRect(0, 0, cssW, cssH);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    brand?.addEventListener("pointerenter", onEnter);
    brand?.addEventListener("pointerleave", onLeave);

    return () => {
      window.removeEventListener("resize", resize);
      brand?.removeEventListener("pointerenter", onEnter);
      brand?.removeEventListener("pointerleave", onLeave);
      if (state.raf) cancelAnimationFrame(state.raf);
      state.raf = 0;
      state.particles = [];
      state.active = false;
    };
  }, []);

  return (
    <div className="skyshots" aria-hidden="true">
      <canvas ref={canvasRef} className="skyshots__canvas" />
    </div>
  );
}
