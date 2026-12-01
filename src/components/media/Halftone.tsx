"use client";

import { useEffect, useRef } from "react";
import type { Media } from "@/content/site";
import { renderScene } from "@/lib/scenes";
import { isTouch, prefersReducedMotion } from "@/lib/gsap";
import styles from "./Halftone.module.css";

type Props = {
  media: Media;
  className?: string;
  /** Dot spacing in CSS pixels */
  cell?: number;
  /** Screen angle in degrees */
  angle?: number;
  /** Show the full-colour image where the pointer has just been */
  reveal?: boolean;
  /** Seed for built-in scenes, so repeats of one scene differ a little */
  seed?: number;
};

const images = new Map<string, Promise<HTMLImageElement>>();
function loadImage(src: string) {
  let p = images.get(src);
  if (!p) {
    p = new Promise((res, rej) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => res(img);
      img.onerror = rej;
      img.src = src;
    });
    images.set(src, p);
  }
  return p;
}

/**
 * A photo or built-in scene printed as a single-ink halftone.
 * Ink and paper come from the CSS variables --ht-ink and --ht-paper on this element or a parent.
 * Drawn with Canvas 2D (no WebGL context limit), only once it is near the screen.
 */
export function Halftone({ media, className, cell = 5, angle = 45, reveal = true, seed = 1 }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = wrap.current!, canvas = cv.current!;
    const ctx = canvas.getContext("2d")!;
    let W = 0, H = 0, dpr = 1, alive = true, near = false, built = "";
    let colour: HTMLCanvasElement | null = null;
    let print: HTMLCanvasElement | null = null;
    const trail = document.createElement("canvas");
    const tctx = trail.getContext("2d")!;
    const scratch = document.createElement("canvas");
    const sctx = scratch.getContext("2d")!;
    let energy = 0, raf = 0;
    const ptr = { x: 0, y: 0, lx: 0, ly: 0, on: false };

    const source = async (w: number, h: number): Promise<CanvasImageSource & { width: number; height: number }> => {
      if (media.type === "scene") {
        const k = Math.min(1, 900 / Math.max(w, h));
        return renderScene(media.scene, w * k, h * k, seed);
      }
      return loadImage(media.src);
    };

    const build = async () => {
      const w = el.offsetWidth, h = el.offsetHeight; // layout size, ignores transforms
      if (!w || !h) return;
      // keep the current print while it still covers the box and isn't far too big
      if (W && w <= W + 2 && h <= H + 2 && w > W * 0.6 && h > H * 0.6) return;
      const key = `${w}x${h}`;
      if (key === built) return;
      built = key;
      W = w; H = h;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const src = await source(w, h);
      if (!alive || built !== key) return;
      const cs = getComputedStyle(el);
      const ink = cs.getPropertyValue("--ht-ink").trim() || "#13238a";
      const paper = cs.getPropertyValue("--ht-paper").trim() || "#ffffff";

      // colour layer, cover-cropped
      colour = document.createElement("canvas");
      colour.width = Math.round(W * dpr); colour.height = Math.round(H * dpr);
      const cc = colour.getContext("2d", { willReadFrequently: true })!;
      const sw = src.width, sh = src.height;
      const s = Math.max(colour.width / sw, colour.height / sh);
      cc.drawImage(src, (colour.width - sw * s) / 2, (colour.height - sh * s) / 2, sw * s, sh * s);

      // print layer
      print = document.createElement("canvas");
      print.width = colour.width; print.height = colour.height;
      const pc = print.getContext("2d")!;
      pc.fillStyle = paper;
      pc.fillRect(0, 0, print.width, print.height);
      const step = cell * dpr;
      const data = cc.getImageData(0, 0, colour.width, colour.height).data;
      const a = (angle * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
      const cxm = print.width / 2, cym = print.height / 2;
      const R = Math.hypot(print.width, print.height) / 2 + step;
      pc.fillStyle = ink;
      pc.beginPath();
      for (let v = -R; v <= R; v += step) {
        for (let u = -R; u <= R; u += step) {
          const x = cxm + u * ca - v * sa, y = cym + u * sa + v * ca;
          if (x < -step || y < -step || x > print.width + step || y > print.height + step) continue;
          const ix = Math.min(colour.width - 1, Math.max(0, x | 0)), iy = Math.min(colour.height - 1, Math.max(0, y | 0));
          const i = (iy * colour.width + ix) * 4;
          const lum = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
          const r = step * 0.5 * Math.pow(Math.max(0, 1 - lum), 0.7) * 1.1;
          if (r < 0.35 * dpr) continue;
          pc.moveTo(x + r, y);
          pc.arc(x, y, r, 0, Math.PI * 2);
        }
      }
      pc.fill();

      canvas.width = colour.width; canvas.height = colour.height;
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      trail.width = Math.max(1, Math.round(W / 4)); trail.height = Math.max(1, Math.round(H / 4));
      scratch.width = canvas.width; scratch.height = canvas.height;
      el.dataset.ready = "";
      paint();
    };

    const paint = () => {
      if (!print || !colour) return;
      if (energy <= 0.001) {
        ctx.globalCompositeOperation = "source-over";
        ctx.drawImage(print, 0, 0);
        return;
      }
      // colour underneath, print on top with the trail cut out of it
      sctx.globalCompositeOperation = "source-over";
      sctx.clearRect(0, 0, scratch.width, scratch.height);
      sctx.drawImage(print, 0, 0);
      sctx.globalCompositeOperation = "destination-out";
      sctx.imageSmoothingEnabled = true;
      sctx.drawImage(trail, 0, 0, scratch.width, scratch.height);
      ctx.globalCompositeOperation = "source-over";
      ctx.drawImage(colour, 0, 0);
      ctx.drawImage(scratch, 0, 0);
    };

    const frame = () => {
      raf = 0;
      // fade the trail
      tctx.globalCompositeOperation = "destination-out";
      tctx.fillStyle = "rgba(0,0,0,0.06)";
      tctx.fillRect(0, 0, trail.width, trail.height);
      if (ptr.on) {
        tctx.globalCompositeOperation = "source-over";
        const sx = trail.width / W, sy = trail.height / H;
        const speed = Math.hypot(ptr.x - ptr.lx, ptr.y - ptr.ly);
        tctx.strokeStyle = "rgba(0,0,0,0.9)";
        tctx.lineCap = "round";
        tctx.lineWidth = Math.min(36, 14 + speed * 0.4) * sx;
        tctx.beginPath();
        tctx.moveTo(ptr.lx * sx, ptr.ly * sy);
        tctx.lineTo(ptr.x * sx, ptr.y * sy);
        tctx.stroke();
        ptr.lx = ptr.x; ptr.ly = ptr.y;
        energy = 1;
      } else energy *= 0.96;
      paint();
      if (energy > 0.001) raf = requestAnimationFrame(frame);
      else { tctx.clearRect(0, 0, trail.width, trail.height); paint(); }
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

    const canReveal = reveal && !isTouch() && !prefersReducedMotion();
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * W, y = ((e.clientY - r.top) / r.height) * H;
      if (!ptr.on) { ptr.lx = x; ptr.ly = y; }
      ptr.x = x; ptr.y = y; ptr.on = true;
      kick();
    };
    const onLeave = () => { ptr.on = false; kick(); };
    if (canReveal) {
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);
    }

    const io = new IntersectionObserver(([e]) => {
      near = e.isIntersecting;
      if (near) build();
    }, { rootMargin: "60% 0px 60% 0px" });
    io.observe(el);
    let t = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(t);
      t = window.setTimeout(() => near && build(), 180);
    });
    ro.observe(el);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(t);
      io.disconnect();
      ro.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [media, cell, angle, reveal, seed]);

  return (
    <div ref={wrap} className={`${styles.wrap} ${className ?? ""}`} role="img" aria-label={media.alt || undefined} aria-hidden={media.alt ? undefined : true}>
      <canvas ref={cv} className={styles.canvas} />
    </div>
  );
}
