"use client";

import { useEffect, useRef } from "react";

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function makePetal(w, h) {
  return {
    x: rand(0, w),
    y: rand(-40, h * 0.7),
    r: rand(2.2, 4.8),
    vx: rand(-0.25, 0.15),
    vy: rand(0.18, 0.45),
    rot: rand(0, Math.PI * 2),
    vr: rand(-0.02, 0.02),
    a: rand(0.35, 0.75),
    color: Math.random() > 0.5 ? "#f2a93b" : "#ffd56a",
  };
}

function makeDancer(w, h, i) {
  const cx = w * (0.62 + (i % 5) * 0.045);
  const cy = h * (0.58 + (i % 3) * 0.035);
  return {
    cx,
    cy,
    phase: rand(0, Math.PI * 2),
    speed: rand(1.6, 2.6),
    radius: rand(10, 22),
    h: rand(16, 26),
    hue: pick(["#c45c26", "#d4a017", "#8b1e3f", "#2f5d50", "#fff1c2"]),
  };
}

function makeRoamer(w, h, i) {
  return {
    x: rand(w * 0.05, w * 0.95),
    y: h * (0.62 + (i % 4) * 0.04),
    vx: rand(0.12, 0.28) * (Math.random() > 0.5 ? 1 : -1),
    h: rand(14, 22),
    phase: rand(0, Math.PI * 2),
    hue: pick(["#1a1410", "#3d2b1f", "#5c3a21", "#7a2e1f", "#2c3e50"]),
  };
}

function makeLamp(w, h) {
  return {
    x: rand(w * 0.1, w * 0.9),
    y: rand(h * 0.18, h * 0.45),
    base: rand(0.35, 0.7),
    speed: rand(2.2, 4.5),
    phase: rand(0, Math.PI * 2),
    r: rand(1.2, 2.4),
  };
}

function pick(arr) {
  return arr[(Math.random() * arr.length) | 0];
}

export default function AnimatedShaadiBg() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let dpr = 1;
    let w = 0;
    let h = 0;
    let raf = 0;
    let petals = [];
    let dancers = [];
    let roamers = [];
    let lamps = [];
    let t0 = performance.now();

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      petals = Array.from({ length: 28 }, () => makePetal(w, h));
      dancers = Array.from({ length: 7 }, (_, i) => makeDancer(w, h, i));
      roamers = Array.from({ length: 6 }, (_, i) => makeRoamer(w, h, i));
      lamps = Array.from({ length: 40 }, () => makeLamp(w, h));
    };

    const drawPerson = (x, y, hh, color, sway) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(sway);
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.22;
      // body
      ctx.beginPath();
      ctx.ellipse(0, -hh * 0.35, hh * 0.22, hh * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      // head
      ctx.beginPath();
      ctx.arc(0, -hh * 0.78, hh * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const tick = (now) => {
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, w, h);

      // Fairy light twinkle over trees/mandap
      for (const L of lamps) {
        const pulse = L.base + Math.sin(t * L.speed + L.phase) * 0.35;
        const a = Math.max(0.05, pulse * 0.55);
        ctx.globalAlpha = a;
        ctx.fillStyle = "#ffe29a";
        ctx.beginPath();
        ctx.arc(L.x, L.y, L.r * (0.8 + a), 0, Math.PI * 2);
        ctx.fill();
        if (a > 0.45) {
          ctx.globalAlpha = a * 0.25;
          ctx.beginPath();
          ctx.arc(L.x, L.y, L.r * 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Havan / diya warmth near mandap center
      const hx = w * 0.5;
      const hy = h * 0.52;
      const flicker = 0.12 + Math.abs(Math.sin(t * 5.5)) * 0.1;
      ctx.globalAlpha = flicker;
      ctx.fillStyle = "#ff9f43";
      ctx.beginPath();
      ctx.ellipse(hx, hy, 28 + Math.sin(t * 3) * 4, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      // Soft rising embers from ritual fire
      for (let i = 0; i < 8; i++) {
        const eph = t * 0.7 + i * 0.9;
        const ey = hy - ((eph * 18) % 70);
        const ex = hx + Math.sin(eph * 2 + i) * 10;
        ctx.globalAlpha = 0.25 * (1 - ((eph * 18) % 70) / 70);
        ctx.fillStyle = i % 2 ? "#fff2c2" : "#ffb347";
        ctx.beginPath();
        ctx.arc(ex, ey, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Dancing circle (right courtyard)
      for (const d of dancers) {
        const ang = t * d.speed + d.phase;
        const x = d.cx + Math.cos(ang) * d.radius;
        const y = d.cy + Math.sin(ang * 2) * 4 + Math.sin(ang) * d.radius * 0.25;
        const sway = Math.sin(ang * 2) * 0.12;
        drawPerson(x, y, d.h, d.hue, sway);
        // raised arm hint
        ctx.globalAlpha = 0.18;
        ctx.strokeStyle = d.hue;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, y - d.h * 0.55);
        ctx.lineTo(x + Math.cos(ang) * 8, y - d.h * 0.9);
        ctx.stroke();
      }

      // Guests roaming
      for (const r of roamers) {
        r.x += r.vx;
        if (r.x < -20) r.x = w + 20;
        if (r.x > w + 20) r.x = -20;
        const bob = Math.sin(t * 3 + r.phase) * 1.5;
        drawPerson(r.x, r.y + bob, r.h, r.hue, Math.sin(t * 2 + r.phase) * 0.05);
      }

      // Falling marigold petals
      for (const p of petals) {
        p.x += p.vx + Math.sin(t + p.rot) * 0.15;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y > h + 20) {
          p.y = -20;
          p.x = rand(0, w);
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.a;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener("resize", resize);
    if (!reduced) raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("resize", resize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="shaadi-bg" aria-hidden="true">
      <div className="shaadi-bg__plate" />
      <div className="shaadi-bg__breathe" />
      <canvas ref={canvasRef} className="shaadi-bg__fx" />
      <div className="shaadi-bg__veil" />
      <div className="shaadi-bg__grain" />
    </div>
  );
}
