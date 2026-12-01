"use client";

import { useEffect, useRef } from "react";
import { LAND_PATH } from "@/content/land";
import { prefersReducedMotion } from "@/lib/gsap";
import styles from "./Contact.module.css";

type Place = { lat: number; lon: number; label: string };

type Props = { from: Place; to: Place };

const rad = (d: number) => (d * Math.PI) / 180;
const toVec = (lat: number, lon: number, r = 1): [number, number, number] => [
  r * Math.cos(rad(lat)) * Math.sin(rad(lon)),
  r * Math.sin(rad(lat)),
  r * Math.cos(rad(lat)) * Math.cos(rad(lon)),
];

// --- tiny matrix helpers (column-major, like WebGL expects) ---
type M = Float32Array;
const mul = (a: M, b: M) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    let s = 0;
    for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
    o[c * 4 + r] = s;
  }
  return o;
};
const rotX = (t: number) => new Float32Array([1, 0, 0, 0, 0, Math.cos(t), Math.sin(t), 0, 0, -Math.sin(t), Math.cos(t), 0, 0, 0, 0, 1]);
const rotY = (t: number) => new Float32Array([Math.cos(t), 0, -Math.sin(t), 0, 0, 1, 0, 0, Math.sin(t), 0, Math.cos(t), 0, 0, 0, 0, 1]);
const translateZ = (z: number) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, z, 1]);
const perspective = (fov: number, aspect: number, n: number, f: number) => {
  const t = 1 / Math.tan(fov / 2);
  return new Float32Array([t / aspect, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]);
};
const apply = (m: M, [x, y, z]: number[]) => [
  m[0] * x + m[4] * y + m[8] * z + m[12],
  m[1] * x + m[5] * y + m[9] * z + m[13],
  m[2] * x + m[6] * y + m[10] * z + m[14],
  m[3] * x + m[7] * y + m[11] * z + m[15],
];

/** Points spread evenly over the sphere (Fibonacci), kept where the land mask is solid. Built once. */
let landPoints: Float32Array | null = null;
function buildLand() {
  if (landPoints) return landPoints;
  const W = 1440, H = 720;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.scale(2, 2);
  ctx.fillStyle = "#000";
  ctx.fill(new Path2D(LAND_PATH));
  const data = ctx.getImageData(0, 0, W, H).data;
  const out: number[] = [];
  const N = 60000, g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = g * i;
    const x = Math.sin(th) * r, z = Math.cos(th) * r;
    const lat = (Math.asin(y) * 180) / Math.PI, lon = (Math.atan2(x, z) * 180) / Math.PI;
    const px = Math.min(W - 1, Math.floor(((lon + 180) / 360) * W)), py = Math.min(H - 1, Math.floor(((90 - lat) / 180) * H));
    if (data[(py * W + px) * 4 + 3] > 128) out.push(x, y, z);
  }
  landPoints = new Float32Array(out);
  return landPoints;
}

const VERT = `#version 300 es
in vec3 aPos;
uniform mat4 uMVP, uModel;
uniform float uSize, uDpr;
out float vFace;
void main() {
  vec3 n = normalize(mat3(uModel) * aPos);
  vFace = n.z;
  gl_Position = uMVP * vec4(aPos, 1.0);
  gl_PointSize = uSize * uDpr * (0.55 + 0.45 * max(n.z, 0.0));
}`;
const FRAG = `#version 300 es
precision mediump float;
uniform vec3 uColor;
uniform float uRound, uBack;
in float vFace;
out vec4 o;
void main() {
  if (uRound > 0.5 && length(gl_PointCoord - 0.5) > 0.5) discard;
  float a = vFace > 0.0 ? 0.35 + 0.65 * vFace : uBack;
  o = vec4(uColor * a, a);
}`;

/**
 * A dotted globe (WebGL2, no 3D library). Turns to frame the arc from the chosen origin to the destination,
 * draws the arc in, and can be dragged. Labels are HTML placed over the projected points.
 */
export function Globe({ from, to }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const api = useRef<{ setRoute: (a: Place, b: Place) => void } | null>(null);

  useEffect(() => {
    const canvas = cv.current!, host = wrap.current!;
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) return;
    const reduce = prefersReducedMotion();
    const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    const uMVP = U("uMVP"), uModel = U("uModel"), uSize = U("uSize"), uDpr = U("uDpr"), uColor = U("uColor"), uRound = U("uRound"), uBack = U("uBack");
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const land = buildLand();
    const landBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, landBuf);
    gl.bufferData(gl.ARRAY_BUFFER, land, gl.STATIC_DRAW);
    const arcBuf = gl.createBuffer();
    const pinBuf = gl.createBuffer();
    let arc = new Float32Array(0);
    let pins = new Float32Array(0);

    const labels = host.querySelectorAll<HTMLElement>("[data-pin]");
    const rot = { lat: 20, lon: 40, tlat: 20, tlon: 40, drag: false, px: 0, py: 0, idle: 0 };
    const draw = { t: 1 };
    let dpr = 1, W = 0, H = 0, raf = 0, visible = true;

    const setRoute = (a: Place, b: Place) => {
      const va = toVec(a.lat, a.lon), vb = toVec(b.lat, b.lon);
      const ang = Math.acos(Math.min(1, Math.max(-1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2])));
      const pts: number[] = [];
      for (let i = 0; i <= 128; i++) {
        const t = i / 128;
        const s1 = ang ? Math.sin((1 - t) * ang) / Math.sin(ang) : 1 - t, s2 = ang ? Math.sin(t * ang) / Math.sin(ang) : t;
        const p = [va[0] * s1 + vb[0] * s2, va[1] * s1 + vb[1] * s2, va[2] * s1 + vb[2] * s2];
        const len = Math.hypot(p[0], p[1], p[2]) || 1, lift = 1 + Math.sin(t * Math.PI) * (0.03 + 0.06 * Math.min(ang, 1.6));
        pts.push((p[0] / len) * lift, (p[1] / len) * lift, (p[2] / len) * lift);
      }
      arc = new Float32Array(pts);
      pins = new Float32Array([...toVec(a.lat, a.lon, 1.006), ...toVec(b.lat, b.lon, 1.006)]);
      gl.bindBuffer(gl.ARRAY_BUFFER, arcBuf);
      gl.bufferData(gl.ARRAY_BUFFER, arc, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, pinBuf);
      gl.bufferData(gl.ARRAY_BUFFER, pins, gl.STATIC_DRAW);
      // face the middle of the arc
      const mid = [arc[192], arc[193], arc[194]];
      rot.tlat = Math.max(-50, Math.min(60, (Math.asin(mid[1] / Math.hypot(mid[0], mid[1], mid[2])) * 180) / Math.PI));
      let tl = (Math.atan2(mid[0], mid[2]) * 180) / Math.PI;
      while (tl - rot.lon > 180) tl -= 360;
      while (tl - rot.lon < -180) tl += 360;
      rot.tlon = tl;
      draw.t = reduce ? 1 : 0;
      labels.forEach((l, i) => (l.textContent = i ? b.label : a.label));
    };
    api.current = { setRoute };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const bind = (buf: WebGLBuffer | null) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);
    };

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible || !W) return;
      if (!rot.drag) {
        const k = reduce ? 1 : 0.06;
        rot.lat += (rot.tlat - rot.lat) * k;
        rot.lon += (rot.tlon - rot.lon) * k;
      }
      if (draw.t < 1) draw.t = Math.min(1, draw.t + 0.018);
      const model = mul(rotX(rad(rot.lat)), rotY(-rad(rot.lon)));
      const proj = perspective(rad(30), W / H, 0.1, 100);
      const mvp = mul(proj, mul(translateZ(-4.3), model));
      gl.uniformMatrix4fv(uMVP, false, mvp);
      gl.uniformMatrix4fv(uModel, false, model);
      gl.uniform1f(uDpr, dpr);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      bind(landBuf);
      gl.uniform1f(uSize, Math.max(1.6, W / 330));
      gl.uniform3f(uColor, 1, 1, 1);
      gl.uniform1f(uRound, 1);
      gl.uniform1f(uBack, 0.08);
      gl.drawArrays(gl.POINTS, 0, land.length / 3);

      if (arc.length) {
        bind(arcBuf);
        gl.uniform3f(uColor, 0.05, 0.07, 0.13);
        gl.uniform1f(uBack, 0.15);
        const n = Math.max(2, Math.round((arc.length / 3) * easeOut(draw.t)));
        gl.lineWidth(1);
        gl.drawArrays(gl.LINE_STRIP, 0, n);
        gl.uniform1f(uSize, 4);
        gl.drawArrays(gl.POINTS, 0, n); // thicken the line a little
        bind(pinBuf);
        gl.uniform1f(uSize, 11);
        gl.drawArrays(gl.POINTS, 0, 2);
      }

      // place the HTML labels
      for (let i = 0; i < 2 && pins.length; i++) {
        const p = [pins[i * 3], pins[i * 3 + 1], pins[i * 3 + 2]];
        const c = apply(mvp, p), face = apply(model, p)[2];
        const x = (c[0] / c[3] * 0.5 + 0.5) * W, y = (1 - (c[1] / c[3] * 0.5 + 0.5)) * H;
        const l = labels[i];
        l.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        l.style.opacity = face > 0.05 && (i === 1 || draw.t > 0.1) ? "1" : "0";
      }
    };
    const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

    const down = (e: PointerEvent) => {
      rot.drag = true; rot.px = e.clientX; rot.py = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!rot.drag) return;
      rot.lon -= (e.clientX - rot.px) * 0.3;
      rot.lat = Math.max(-60, Math.min(70, rot.lat + (e.clientY - rot.py) * 0.3));
      rot.px = e.clientX; rot.py = e.clientY;
    };
    const up = () => {
      if (!rot.drag) return;
      rot.drag = false;
      rot.tlat = rot.lat; rot.tlon = rot.lon; // stay where it was left
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    resize();
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      gl.deleteBuffer(landBuf); gl.deleteBuffer(arcBuf); gl.deleteBuffer(pinBuf); gl.deleteProgram(prog);
      api.current = null;
    };
  }, []);

  useEffect(() => {
    api.current?.setRoute(from, to);
  }, [from, to]);

  return (
    <div ref={wrap} className={styles.globe}>
      <canvas ref={cv} className={styles.globeCanvas} aria-hidden="true" />
      <span className={styles.pin} data-pin="" aria-hidden="true" />
      <span className={`${styles.pin} ${styles.pinHome}`} data-pin="" aria-hidden="true" />
    </div>
  );
}
