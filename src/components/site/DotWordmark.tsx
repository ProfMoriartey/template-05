"use client";

import { useEffect, useRef } from "react";

/**
 * A word drawn in dots (Canvas 2D). Each dot springs away from the pointer and grows near it,
 * then settles back. It only animates while something is moving and the canvas is on screen.
 */
export function DotWordmark({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    type Dot = { x: number; y: number; ox: number; oy: number; vx: number; vy: number; s: number; r: number };
    let dots: Dot[] = [], W = 0, H = 0, dpr = 1, raf = 0, onScreen = false, step = 5;
    const ptr = { x: -1e4, y: -1e4, on: false };
    const colour = () => getComputedStyle(cv).color || "#fff";

    const build = () => {
      W = cv.clientWidth;
      if (!W) return;
      const family = getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim() || "sans-serif";
      step = W < 640 ? 3.4 : Math.max(4.5, W / 270);
      // measure the word so it spans the full width
      const m = document.createElement("canvas").getContext("2d")!;
      m.font = `800 100px ${family}`;
      const tw = m.measureText(text).width;
      const size = (100 * W) / tw;
      H = Math.round(size * 0.86);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = W * dpr; cv.height = H * dpr; cv.style.height = `${H}px`;
      const cols = Math.ceil(W / step), rows = Math.ceil(H / step);
      const off = document.createElement("canvas");
      off.width = cols; off.height = rows;
      const o = off.getContext("2d", { willReadFrequently: true })!;
      o.font = `800 ${size / step}px ${family}`;
      o.textBaseline = "alphabetic";
      o.fillStyle = "#000";
      o.fillText(text, 0, rows * 0.78);
      const data = o.getImageData(0, 0, cols, rows).data;
      dots = [];
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const a = data[(y * cols + x) * 4 + 3] / 255;
        if (a < 0.2) continue;
        const px = (x + 0.5 + (y % 2) * 0.5) * step, py = (y + 0.5) * step;
        dots.push({ x: px, y: py, ox: px, oy: py, vx: 0, vy: 0, s: 0, r: step * 0.42 * Math.min(1, a * 1.15) });
      }
      paint();
    };

    const paint = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = colour();
      ctx.beginPath();
      for (const d of dots) {
        const r = Math.min(d.r * (1 + d.s * 0.45), step * 0.55); // these dots start near full size, so they swell less than the hero's
        ctx.moveTo(d.x + r, d.y);
        ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
      }
      ctx.fill();
    };

    const tick = () => {
      raf = 0;
      // the hero's push, scaled to letters that are only ~45 dots tall: a small hole, swollen dots around it
      const sigma = step * 8, max = step * 2.2;
      let moving = false;
      for (const d of dots) {
        const dx = d.ox - ptr.x, dy = d.oy - ptr.y, dist = Math.hypot(dx, dy);
        const f = ptr.on ? Math.exp(-(dist * dist) / (2 * sigma * sigma)) : 0;
        const push = f * max;
        const tx = d.ox + (dist ? (dx / dist) * push : 0), ty = d.oy + (dist ? (dy / dist) * push : 0);
        d.vx = (d.vx + (tx - d.x) * 0.14) * 0.72;
        d.vy = (d.vy + (ty - d.y) * 0.14) * 0.72;
        d.x += d.vx; d.y += d.vy;
        d.s += (f - d.s) * 0.18;
        if (Math.abs(d.vx) + Math.abs(d.vy) > 0.02 || Math.abs(f - d.s) > 0.005) moving = true;
      }
      paint();
      if (moving && onScreen) raf = requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const move = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.on = true;
      kick();
    };
    const leave = () => { ptr.on = false; kick(); };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce) {
      cv.addEventListener("pointermove", move);
      cv.addEventListener("pointerleave", leave);
    }
    const ro = new ResizeObserver(() => { if (Math.abs(cv.clientWidth - W) > 2) build(); });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting));
    io.observe(cv);
    document.fonts?.ready.then(build);
    build();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerleave", leave);
    };
  }, [text]);

  return <canvas ref={ref} className={className} role="img" aria-label={text} />;
}
