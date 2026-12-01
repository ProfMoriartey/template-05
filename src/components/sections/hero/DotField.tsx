"use client";

import { useEffect, useRef } from "react";
import type { Media } from "@/content/site";
import { renderScene } from "@/lib/scenes";
import { gsap, isTouch, prefersReducedMotion } from "@/lib/gsap";
import { onIntro } from "@/lib/intro";

type Props = {
  media: Media;
  className?: string;
  /** Dot spacing in CSS pixels */
  cell?: number;
  /** Where the picture sits, as fractions of the free space */
  align?: [number, number];
  /** How much of the height the picture fills */
  fill?: number;
};

const VERT = `#version 300 es
in vec3 aDot; // x, y in CSS px, size 0..1
uniform vec2 uSize;
uniform float uPress, uCell, uDpr, uTime;
uniform vec3 uPointer; // x, y, strength
out float vAlpha;
void main() {
  float row = aDot.y / uSize.y;
  float size = aDot.z * smoothstep(row - 0.12, row + 0.02, uPress * 1.15);
  vec2 p = aDot.xy;
  vec2 away = p - uPointer.xy;
  float d = length(away);
  // a wide, soft falloff: dots ease aside a little instead of being shoved into a ring
  float push = uPointer.z * exp(-d * d / (2.0 * 130.0 * 130.0));
  // a faint ripple travelling outward from the pointer
  float ripple = sin(d * 0.06 - uTime * 4.0) * push;
  p += (away / max(d, 1.0)) * (push * 7.0 + ripple * 2.5);
  // swell a little, but never past the cell, so neighbours never merge
  size = min(size * (1.0 + push * 0.35 + ripple * 0.12), 0.94);
  vAlpha = size > 0.06 ? 1.0 : 0.0;
  vec2 clip = (p / uSize) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  gl_PointSize = size * uCell * uDpr;
}`;

const FRAG = `#version 300 es
precision mediump float;
uniform vec3 uColor;
in float vAlpha;
out vec4 outColor;
void main() {
  float r = length(gl_PointCoord - 0.5);
  float a = (1.0 - smoothstep(0.4, 0.5, r)) * vAlpha;
  if (a <= 0.0) discard;
  outColor = vec4(uColor * a, a);
}`;

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/**
 * A picture resampled into a staggered grid of dots (darker pixel, bigger dot), drawn as WebGL2 points.
 * The dots print in from the top after the preloader, and the pointer pushes them aside.
 * Dot colour comes from the CSS variable --dot on this element (or a parent).
 */
export function DotField({ media, className, cell = 6, align = [0.3, 0.6], fill = 0.95 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl) return;
    const reduce = prefersReducedMotion();

    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uTime = u("uTime"), uSize = u("uSize"), uPress = u("uPress"), uCell = u("uCell"), uDpr = u("uDpr"), uPointer = u("uPointer"), uColor = u("uColor");
    const buf = gl.createBuffer();
    const loc = gl.getAttribLocation(prog, "aDot");
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    let count = 0, W = 0, H = 0, visible = true, raf = 0;
    const state = { press: reduce ? 1 : 0 };
    const ptr = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4, on: 0, s: 0 };
    let img: HTMLImageElement | null = null;

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      W = Math.round(rect.width); H = Math.round(rect.height);
      if (!W || !H) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr; canvas.height = H * dpr;
      gl.viewport(0, 0, canvas.width, canvas.height);
      const step = W < 600 ? cell - 1 : cell;
      const cols = Math.ceil(W / step), rows = Math.ceil(H / step);
      const off = document.createElement("canvas");
      off.width = cols; off.height = rows;
      const c = off.getContext("2d", { willReadFrequently: true })!;
      c.fillStyle = "#fff";
      c.fillRect(0, 0, cols, rows);
      const src: CanvasImageSource & { width: number; height: number } =
        media.type === "scene" ? renderScene(media.scene, 900, 900) : (img as HTMLImageElement);
      if (!src) return;
      const s = (rows / src.height) * fill;
      const dw = src.width * s, dh = src.height * s;
      const dx = (cols - dw) * align[0] + (W < 768 ? cols * 0.12 : 0);
      const dy = (rows - dh) * align[1] + rows * 0.02;
      c.drawImage(src, dx, dy, dw, dh);
      const data = c.getImageData(0, 0, cols, rows).data;
      const out: number[] = [];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          let dark = 1 - (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
          dark = Math.max(0, (dark - 0.06) / 0.94); // the palest sky prints nothing
          dark = Math.pow(dark, 1.1); // mid tones stay small, so big dots only land in the shadows
          // fade out under the headline (bottom-left) so the type stays readable
          const fy = Math.min(1, Math.max(0, (y / rows - 0.66) / 0.16));
          const fx = Math.min(1, Math.max(0, (0.55 - x / cols) / 0.25));
          dark *= 1 - 0.85 * fy * fy * (3 - 2 * fy) * fx * fx * (3 - 2 * fx);
          if (dark > 0.07) out.push((x + 0.5 + (y % 2) * 0.5) * step, (y + 0.5) * step, Math.min(0.9, dark));
        }
      }
      count = out.length / 3;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
      gl.uniform2f(uSize, W, H);
      gl.uniform1f(uCell, step * 1.05);
      gl.uniform1f(uDpr, dpr);
      gl.uniform3fv(uColor, hexToRgb(getComputedStyle(canvas).getPropertyValue("--dot").trim() || "#ffffff"));
    };

    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible || !count) return;
      ptr.s += (ptr.on - ptr.s) * 0.08;
      const snap = ptr.x < -1000;
      ptr.x += (ptr.tx - ptr.x) * (snap ? 1 : 0.18);
      ptr.y += (ptr.ty - ptr.y) * (snap ? 1 : 0.18);
      gl.uniform3f(uPointer, ptr.x, ptr.y, ptr.s);
      gl.uniform1f(uPress, state.press);
      gl.uniform1f(uTime, performance.now() / 1000);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, count);
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      ptr.tx = e.clientX - r.left; ptr.ty = e.clientY - r.top; ptr.on = 1;
    };
    const onLeave = () => { ptr.on = 0; };
    const host = canvas.parentElement!;
    if (!isTouch() && !reduce) {
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerleave", onLeave);
    }

    let lastW = 0, lastH = 0;
    const ro = new ResizeObserver(() => {
      const r = canvas.getBoundingClientRect();
      if (Math.abs(r.width - lastW) < 2 && Math.abs(r.height - lastH) < 80) return; // ignore mobile toolbar jitter
      lastW = r.width; lastH = r.height;
      build();
    });
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    let tween: gsap.core.Tween | null = null;
    const start = () => {
      ro.observe(canvas);
      build();
      raf = requestAnimationFrame(loop);
    };
    const offIntro = onIntro(() => {
      if (!reduce) tween = gsap.to(state, { press: 1, duration: 2.4, ease: "power2.inOut", delay: 0.1 });
    });
    if (media.type === "image") {
      img = new Image();
      img.onload = start;
      img.src = media.src;
    } else start();

    return () => {
      cancelAnimationFrame(raf);
      tween?.kill();
      offIntro();
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, [media, cell, align, fill]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
