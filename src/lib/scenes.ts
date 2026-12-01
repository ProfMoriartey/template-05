/**
 * Built-in illustrations for media slots: simple colour drawings of port and freight scenes.
 * They are printed as halftones on the page, so they only need clear light and shade.
 * Swap any slot for a real photo in src/content/site.ts ({ type: "image", src }).
 */
import type { SceneName } from "@/content/site";

type Ctx = CanvasRenderingContext2D;

const BOX = ["#b5452f", "#2f5fa8", "#3d7a4f", "#d9822b", "#8a8f99", "#2f7f86", "#d8b13a", "#6b3f7a", "#c9c3b8"];

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sky(c: Ctx, w: number, h: number, stops: [number, string][]) {
  const g = c.createLinearGradient(0, 0, 0, h);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}

function sun(c: Ctx, x: number, y: number, r: number, col = "rgba(255,236,200,0.9)") {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, "rgba(255,236,200,0)");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

/** A container seen from the side, with ribs and a little shading. */
function container(c: Ctx, x: number, y: number, w: number, h: number, col: string, ribs = true) {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, "rgba(255,255,255,0.18)");
  g.addColorStop(1, "rgba(0,0,0,0.28)");
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  if (ribs) {
    c.fillStyle = "rgba(0,0,0,0.18)";
    const step = Math.max(2, w / 18);
    for (let i = x + step; i < x + w - 1; i += step) c.fillRect(i, y + h * 0.06, Math.max(0.6, step * 0.22), h * 0.88);
  }
  c.strokeStyle = "rgba(0,0,0,0.35)";
  c.lineWidth = Math.max(0.5, h * 0.03);
  c.strokeRect(x, y, w, h);
}

function stackRow(c: Ctx, r: () => number, x0: number, x1: number, base: number, bw: number, bh: number, rows: number) {
  for (let x = x0; x < x1 - bw * 0.5; x += bw) {
    const n = Math.max(1, Math.round(rows * (0.6 + r() * 0.5)));
    for (let k = 0; k < n; k++) container(c, x, base - (k + 1) * bh, bw - 1, bh - 1, BOX[Math.floor(r() * BOX.length)]);
  }
}

function truss(c: Ctx, x0: number, y0: number, x1: number, y1: number, n: number, thick: number) {
  // a lattice beam between two points, drawn as two chords and diagonals
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
  const nx = (-dy / len) * thick, ny = (dx / len) * thick;
  c.beginPath();
  c.moveTo(x0, y0); c.lineTo(x1, y1);
  c.moveTo(x0 + nx, y0 + ny); c.lineTo(x1 + nx, y1 + ny);
  for (let i = 0; i < n; i++) {
    const a = i / n, b = (i + 1) / n;
    c.moveTo(x0 + dx * a, y0 + dy * a);
    c.lineTo(x0 + dx * b + nx, y0 + dy * b + ny);
    c.lineTo(x0 + dx * b, y0 + dy * b);
  }
  c.stroke();
}

/** Ship-to-shore crane: two legs, a high frame and a long boom reaching out to the left. */
function stsCrane(c: Ctx, x: number, base: number, s: number, col: string | CanvasGradient) {
  c.strokeStyle = col;
  c.fillStyle = col;
  c.lineWidth = s * 0.045;
  const legW = s * 0.5, top = base - s * 1.25, boomY = base - s * 0.95;
  c.fillRect(x, top, s * 0.06, base - top);
  c.fillRect(x + legW, top, s * 0.06, base - top);
  c.fillRect(x - s * 0.02, base - s * 0.45, legW + s * 0.1, s * 0.05);
  c.beginPath(); c.moveTo(x, base - s * 0.45); c.lineTo(x + legW, boomY); c.moveTo(x + legW, base - s * 0.45); c.lineTo(x, boomY); c.stroke();
  c.lineWidth = s * 0.02;
  truss(c, x - s * 1.25, boomY, x + legW + s * 0.55, boomY, 18, s * 0.07);
  c.fillRect(x, top - s * 0.25, s * 0.06, s * 0.27); // the legs run straight up past the frame
  c.fillRect(x + legW, top - s * 0.25, s * 0.06, s * 0.27);
  c.lineWidth = s * 0.012;
  c.beginPath();
  c.moveTo(x + s * 0.03, top - s * 0.25); c.lineTo(x - s * 1.2, boomY);
  c.moveTo(x + s * 0.03, top - s * 0.25); c.lineTo(x - s * 0.6, boomY);
  c.moveTo(x + legW + s * 0.03, top - s * 0.25); c.lineTo(x + legW + s * 0.55, boomY);
  c.stroke();
  c.fillRect(x - s * 0.42, boomY + s * 0.05, s * 0.14, s * 0.09); // cabin, out on the boom so the leg stays clean
  c.fillRect(x - s * 0.7, boomY + s * 0.04, s * 0.12, s * 0.06); // trolley
  c.beginPath(); c.moveTo(x - s * 0.64, boomY + s * 0.1); c.lineTo(x - s * 0.64, boomY + s * 0.5); c.stroke();
}

function sea(c: Ctx, w: number, y: number, h: number, top: string, bottom: string, r: () => number) {
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  c.fillStyle = g;
  c.fillRect(0, y, w, h);
  c.strokeStyle = "rgba(255,255,255,0.25)";
  c.lineWidth = 1;
  for (let i = 0; i < 60; i++) {
    const yy = y + Math.pow(r(), 1.6) * h, xx = r() * w, l = 6 + ((yy - y) / h) * 40;
    c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + l, yy); c.stroke();
  }
}

function ship(c: Ctx, r: () => number, x: number, water: number, len: number, hullCol = "#1f2b3a") {
  const hh = len * 0.09;
  // containers
  const bw = len * 0.055, bh = len * 0.026;
  const startX = x + len * 0.14, endX = x + len * 0.78;
  for (let bx = startX; bx < endX; bx += bw) {
    if (bx > x + len * 0.62 && bx < x + len * 0.68) continue; // gap at the bridge
    const n = 3 + Math.floor(r() * 4);
    for (let k = 0; k < n; k++) container(c, bx, water - hh * 0.7 - (k + 1) * bh, bw - 1, bh - 0.8, BOX[Math.floor(r() * BOX.length)], false);
  }
  // bridge
  c.fillStyle = "#e8e6e1";
  c.fillRect(x + len * 0.62, water - hh * 0.7 - bh * 8, len * 0.06, bh * 8);
  c.fillStyle = "#3a4250";
  for (let k = 1; k < 8; k++) c.fillRect(x + len * 0.625, water - hh * 0.7 - bh * k, len * 0.05, bh * 0.25);
  c.fillStyle = "#1a1f27";
  c.fillRect(x + len * 0.61, water - hh * 0.7 - bh * 8.4, len * 0.08, bh * 0.5);
  // hull
  c.fillStyle = hullCol;
  c.beginPath();
  c.moveTo(x, water - hh);
  c.lineTo(x + len, water - hh * 1.15);
  c.lineTo(x + len * 0.95, water);
  c.lineTo(x + len * 0.04, water);
  c.closePath();
  c.fill();
  c.fillStyle = "#8c2a20";
  c.fillRect(x + len * 0.04, water - hh * 0.22, len * 0.91, hh * 0.22);
  c.fillStyle = "rgba(255,255,255,0.8)";
  c.font = `700 ${hh * 0.32}px sans-serif`;
  c.fillText("VIDAKAI", x + len * 0.78, water - hh * 0.5);
}

const scenes: Record<SceneName, (c: Ctx, w: number, h: number, r: () => number) => void> = {
  port(c, w, h, r) {
    sky(c, w, h, [[0, "#9cb7d8"], [0.55, "#f2c9a0"], [0.7, "#f7e2c8"], [1, "#f7e2c8"]]);
    sun(c, w * 0.72, h * 0.55, h * 0.35);
    const water = h * 0.78;
    sea(c, w, water, h - water, "#5d7f9e", "#2a3d52", r);
    ship(c, r, w * 0.02, water + h * 0.02, w * 0.62);
    stsCrane(c, w * 0.18, water, h * 0.42, "#1b2433");
    stsCrane(c, w * 0.48, water, h * 0.46, "#222c3c");
    stsCrane(c, w * 0.8, water, h * 0.4, "#1b2433");
    c.fillStyle = "#2b3441";
    c.fillRect(w * 0.62, water - h * 0.02, w * 0.4, h * 0.04);
    stackRow(c, r, w * 0.64, w, water - h * 0.02, w * 0.045, h * 0.035, 3);
  },
  ship(c, w, h, r) {
    sky(c, w, h, [[0, "#6f95c4"], [0.6, "#cfe0ee"], [1, "#e8f0f6"]]);
    sun(c, w * 0.2, h * 0.3, h * 0.4, "rgba(255,255,255,0.7)");
    const water = h * 0.66;
    sea(c, w, water, h - water, "#3f6a92", "#13263b", r);
    ship(c, r, w * 0.06, water + h * 0.07, w * 0.95);
    c.fillStyle = "rgba(255,255,255,0.35)";
    c.beginPath(); c.ellipse(w * 0.95, water + h * 0.08, w * 0.1, h * 0.012, 0, 0, Math.PI * 2); c.fill();
  },
  stacks(c, w, h, r) {
    sky(c, w, h, [[0, "#d7e3ee"], [1, "#f2f2ee"]]);
    const bh = h / 6.4, bw = bh * 2.6;
    for (let row = 0; row < 7; row++) {
      const y = h - (row + 1) * bh + (row % 2) * 2;
      const off = (r() - 0.5) * bw * 0.3;
      for (let x = -bw + off; x < w + bw; x += bw) {
        container(c, x, y, bw - 2, bh - 2, BOX[Math.floor(r() * BOX.length)]);
        if (r() > 0.75) {
          c.fillStyle = "rgba(0,0,0,0.35)";
          c.fillRect(x + bw * 0.45, y + bh * 0.1, bw * 0.015, bh * 0.8);
          c.fillRect(x + bw * 0.55, y + bh * 0.1, bw * 0.015, bh * 0.8);
        }
      }
    }
    const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, "rgba(255,255,255,0.25)"); g.addColorStop(0.5, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.25)");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  },
  plane(c, w, h) {
    sky(c, w, h, [[0, "#58789e"], [0.65, "#d9c3ae"], [1, "#9a9a96"]]);
    const ground = h * 0.74;
    c.fillStyle = "#7d7f80"; c.fillRect(0, ground, w, h - ground);
    c.strokeStyle = "rgba(255,240,180,0.7)"; c.lineWidth = h * 0.008;
    c.beginPath(); c.moveTo(0, h * 0.9); c.lineTo(w, h * 0.84); c.stroke();
    const L = w * 0.82, x = w * 0.08, y = ground - h * 0.17, fh = h * 0.13;
    c.fillStyle = "#eceef0";
    c.beginPath();
    c.moveTo(x + L * 0.08, y); c.lineTo(x + L * 0.86, y); c.quadraticCurveTo(x + L, y + fh * 0.1, x + L, y + fh * 0.55);
    c.quadraticCurveTo(x + L * 0.98, y + fh, x + L * 0.88, y + fh); c.lineTo(x + L * 0.12, y + fh);
    c.lineTo(x, y - fh * 0.15); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(x + L * 0.02, y - fh * 0.05); c.lineTo(x + L * 0.08, y - fh * 1.6); c.lineTo(x + L * 0.17, y - fh * 1.6); c.lineTo(x + L * 0.2, y); c.fill();
    c.fillStyle = "#2340d0"; c.fillRect(x + L * 0.09, y - fh * 1.2, L * 0.07, fh * 0.6);
    c.fillStyle = "#c9cdd2";
    c.beginPath(); c.moveTo(x + L * 0.35, y + fh * 0.6); c.lineTo(x + L * 0.62, y + fh * 0.6); c.lineTo(x + L * 0.42, y + fh * 1.25); c.lineTo(x + L * 0.3, y + fh * 1.25); c.fill();
    c.fillStyle = "#9aa0a8";
    c.beginPath(); c.ellipse(x + L * 0.44, y + fh * 1.35, L * 0.05, fh * 0.2, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#3a4250";
    for (let i = 0; i < 18; i++) c.fillRect(x + L * (0.25 + i * 0.033), y + fh * 0.32, L * 0.008, fh * 0.12);
    c.fillStyle = "#1e2530";
    c.fillRect(x + L * 0.88, y + fh * 0.25, L * 0.05, fh * 0.2);
    for (const gx of [0.18, 0.47, 0.84]) { c.beginPath(); c.arc(x + L * gx, ground - h * 0.02, h * 0.02, 0, Math.PI * 2); c.fill(); }
    for (let i = 0; i < 5; i++) container(c, w * (0.06 + i * 0.11), ground + h * 0.06, w * 0.09, h * 0.08, i % 2 ? "#b9bec6" : "#8a8f99", false);
  },
  truck(c, w, h) {
    sky(c, w, h, [[0, "#3d5f8f"], [0.55, "#f0a36c"], [0.62, "#f6d2a6"], [1, "#f6d2a6"]]);
    sun(c, w * 0.3, h * 0.6, h * 0.3);
    const hor = h * 0.62;
    c.fillStyle = "#4b5a48"; c.fillRect(0, hor, w, h - hor);
    c.fillStyle = "#2d3036";
    c.beginPath(); c.moveTo(w * 0.42, hor); c.lineTo(w * 0.5, hor); c.lineTo(w * 1.2, h); c.lineTo(-w * 0.1, h); c.fill();
    c.fillStyle = "rgba(255,255,255,0.8)";
    for (let i = 0; i < 6; i++) { const t = i / 6, t2 = t + 0.06; c.beginPath(); c.moveTo(w * (0.46 + t * 0.1), hor + (h - hor) * t * t); c.lineTo(w * (0.46 + t2 * 0.1), hor + (h - hor) * t2 * t2); c.lineWidth = 2 + t * 6; c.strokeStyle = "rgba(255,255,255,0.75)"; c.stroke(); }
    // truck, three-quarter
    const bx = w * 0.18, by = h * 0.46, bw = w * 0.5, bh = h * 0.26;
    container(c, bx, by, bw, bh, "#2f5fa8");
    c.fillStyle = "#1a5"; c.fillStyle = "#d9d9d6";
    c.beginPath(); c.moveTo(bx + bw + w * 0.01, by + bh * 0.25); c.lineTo(bx + bw + w * 0.13, by + bh * 0.3); c.lineTo(bx + bw + w * 0.15, by + bh * 1.05); c.lineTo(bx + bw + w * 0.01, by + bh * 1.05); c.fill();
    c.fillStyle = "#1d2633"; c.fillRect(bx + bw + w * 0.04, by + bh * 0.38, w * 0.08, bh * 0.25);
    c.fillStyle = "#111";
    for (const wx of [0.12, 0.22, 0.85, 1.08]) { c.beginPath(); c.arc(bx + bw * wx, by + bh * 1.12, bh * 0.14, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "rgba(255,240,200,0.95)"; c.beginPath(); c.arc(bx + bw + w * 0.14, by + bh * 0.9, bh * 0.05, 0, Math.PI * 2); c.fill();
  },
  warehouse(c, w, h) {
    sky(c, w, h, [[0, "#2a2f38"], [0.5, "#4a5160"], [1, "#a9a39a"]]);
    const vx = w * 0.5, vy = h * 0.45;
    c.fillStyle = "#c7c1b6";
    c.beginPath(); c.moveTo(0, h); c.lineTo(vx - w * 0.04, vy); c.lineTo(vx + w * 0.04, vy); c.lineTo(w, h); c.fill();
    c.strokeStyle = "rgba(230,190,60,0.85)"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(w * 0.32, h); c.lineTo(vx - w * 0.01, vy); c.moveTo(w * 0.68, h); c.lineTo(vx + w * 0.01, vy); c.stroke();
    for (const side of [-1, 1]) {
      for (let i = 0; i < 14; i++) {
        const t0 = Math.pow(i / 14, 1.8), t1 = Math.pow((i + 1) / 14, 1.8);
        const x0 = vx + side * (w * 0.55) * (1 - t0) + side * w * 0.05 * t0, x1 = vx + side * (w * 0.55) * (1 - t1) + side * w * 0.05 * t1;
        const top0 = vy - (vy + h * 0.1) * (1 - t0), top1 = vy - (vy + h * 0.1) * (1 - t1);
        const bot0 = vy + (h - vy) * (1 - t0) * 0.98, bot1 = vy + (h - vy) * (1 - t1) * 0.98;
        for (let k = 0; k < 4; k++) {
          const a = k / 4, b = (k + 1) / 4;
          c.fillStyle = BOX[(i * 3 + k + (side > 0 ? 2 : 0)) % BOX.length];
          c.globalAlpha = 0.85;
          c.beginPath();
          c.moveTo(x0, top0 + (bot0 - top0) * (a + 0.03)); c.lineTo(x1, top1 + (bot1 - top1) * (a + 0.03));
          c.lineTo(x1, top1 + (bot1 - top1) * (b - 0.04)); c.lineTo(x0, top0 + (bot0 - top0) * (b - 0.04)); c.fill();
          c.globalAlpha = 1;
          c.strokeStyle = "#d9822b"; c.lineWidth = 1 + (1 - t0) * 3;
          c.beginPath(); c.moveTo(x0, top0 + (bot0 - top0) * b); c.lineTo(x1, top1 + (bot1 - top1) * b); c.stroke();
        }
        c.fillStyle = "#2f5fa8"; c.fillRect(Math.min(x0, x1), top0, Math.max(1.5, (1 - t0) * 8), bot0 - top0);
      }
    }
    for (let i = 0; i < 8; i++) { const t = Math.pow(i / 8, 1.6); sun(c, vx, vy - (vy - h * 0.02) * (1 - t), 10 + (1 - t) * 50, "rgba(255,250,235,0.85)"); }
  },
  skyline(c, w, h, r) {
    sky(c, w, h, [[0, "#1b2a4a"], [0.55, "#c46d55"], [0.72, "#f3b07a"], [1, "#f3b07a"]]);
    const water = h * 0.72;
    for (let layer = 0; layer < 2; layer++) {
      c.fillStyle = layer ? "#1a1f2c" : "#3b3f52";
      let x = -10;
      while (x < w) {
        const bw = w * (0.03 + r() * 0.06), bh = h * (0.12 + r() * (layer ? 0.42 : 0.3));
        c.fillRect(x, water - bh, bw, bh);
        if (layer) {
          c.fillStyle = "rgba(255,214,140,0.85)";
          for (let yy = water - bh + 6; yy < water - 6; yy += 7) for (let xx = x + 3; xx < x + bw - 3; xx += 6) if (r() > 0.6) c.fillRect(xx, yy, 2, 3);
          c.fillStyle = "#1a1f2c";
        }
        x += bw + (layer ? 3 : -2);
      }
    }
    stsCrane(c, w * 0.78, water, h * 0.3, "#151a24");
    sea(c, w, water, h - water, "#6b4a52", "#1b2232", r);
    c.fillStyle = "rgba(255,200,140,0.35)";
    for (let i = 0; i < 40; i++) c.fillRect(r() * w, water + r() * (h - water), 8 + r() * 30, 1.5);
  },
  crane(c, w, h, r) {
    // a graded sky so it prints as fine dots, with a sun that clears them
    // fades to white at the edges, so the printed sky has no hard border when the scene sits on a bigger canvas
    c.fillStyle = "#fff";
    c.fillRect(0, 0, w, h);
    const haze = c.createRadialGradient(w * 0.5, h * 0.62, 0, w * 0.5, h * 0.62, w * 0.56);
    haze.addColorStop(0, "#6f82a0");
    haze.addColorStop(0.6, "#a3b0c4");
    haze.addColorStop(1, "rgba(255,255,255,1)");
    c.fillStyle = haze;
    c.fillRect(0, 0, w, h);
    sun(c, w * 0.78, h * 0.2, h * 0.55, "rgba(255,255,255,1)");
    // steel lit from the upper right: lighter high up, darkest at the feet
    const steel = c.createLinearGradient(w, 0, w * 0.2, h);
    steel.addColorStop(0, "#5d6a80");
    steel.addColorStop(0.55, "#2a3346");
    steel.addColorStop(1, "#0b0f18");
    stsCrane(c, w * 0.55, h * 1.02, Math.min(h * 0.78, w * 0.52), steel);
    stackRow(c, r, w * 0.02, w * 0.4, h, w * 0.06, h * 0.045, 4);
    // haze: the sun washes out whatever sits in front of it
    sun(c, w * 0.78, h * 0.2, h * 0.32, "rgba(255,255,255,0.55)");
  },
  rail(c, w, h, r) {
    sky(c, w, h, [[0, "#86a3c4"], [0.6, "#e3e6dc"], [1, "#e3e6dc"]]);
    c.fillStyle = "#7f8d6a"; c.beginPath(); c.moveTo(0, h * 0.62);
    for (let x = 0; x <= w; x += w / 10) c.lineTo(x, h * (0.55 + r() * 0.06));
    c.lineTo(w, h); c.lineTo(0, h); c.fill();
    c.fillStyle = "#9b8f7c"; c.fillRect(0, h * 0.78, w, h * 0.22);
    c.fillStyle = "#3a3a3a"; c.fillRect(0, h * 0.8, w, h * 0.015);
    const bh = h * 0.14, bw = w * 0.2;
    for (let i = -1; i < 6; i++) {
      const x = i * (bw + w * 0.02) + w * 0.05;
      c.fillStyle = "#30343c"; c.fillRect(x - w * 0.005, h * 0.77, bw + w * 0.02, h * 0.02);
      container(c, x, h * 0.77 - bh, bw, bh, BOX[(i + 9) % BOX.length]);
      c.fillStyle = "#151515";
      for (const wx of [0.12, 0.25, 0.75, 0.88]) { c.beginPath(); c.arc(x + bw * wx, h * 0.8, h * 0.012, 0, Math.PI * 2); c.fill(); }
    }
    c.strokeStyle = "#3b3f47"; c.lineWidth = 2;
    for (let x = w * 0.08; x < w; x += w * 0.28) { c.beginPath(); c.moveTo(x, h * 0.78); c.lineTo(x, h * 0.35); c.lineTo(x + w * 0.05, h * 0.35); c.stroke(); }
    c.lineWidth = 1; c.beginPath(); c.moveTo(0, h * 0.4); c.lineTo(w, h * 0.4); c.stroke();
  },
  office(c, w, h, r) {
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#8a6a4c"); g.addColorStop(1, "#5a4232");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    const doc = (x: number, y: number, dw: number, dh: number, rot: number) => {
      c.save(); c.translate(x, y); c.rotate(rot);
      c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(-dw / 2 + 6, -dh / 2 + 8, dw, dh);
      c.fillStyle = "#f6f4ee"; c.fillRect(-dw / 2, -dh / 2, dw, dh);
      c.fillStyle = "#2b2f38"; c.fillRect(-dw * 0.4, -dh * 0.42, dw * 0.45, dh * 0.05);
      c.fillStyle = "#9aa0aa";
      for (let i = 0; i < 12; i++) c.fillRect(-dw * 0.4, -dh * 0.3 + i * dh * 0.055, dw * (0.5 + r() * 0.3), dh * 0.018);
      c.strokeStyle = "#9aa0aa"; c.lineWidth = 1; c.strokeRect(-dw * 0.4, dh * 0.22, dw * 0.8, dh * 0.15);
      c.restore();
    };
    doc(w * 0.32, h * 0.55, w * 0.34, h * 0.7, -0.12);
    doc(w * 0.55, h * 0.48, w * 0.32, h * 0.66, 0.08);
    c.save(); c.translate(w * 0.62, h * 0.66); c.rotate(-0.25);
    c.strokeStyle = "rgba(190,40,40,0.85)"; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, h * 0.09, 0, Math.PI * 2); c.stroke();
    c.fillStyle = "rgba(190,40,40,0.85)"; c.font = `700 ${h * 0.04}px sans-serif`; c.textAlign = "center"; c.fillText("CLEARED", 0, h * 0.014);
    c.restore();
    c.fillStyle = "#e9e5dc"; c.beginPath(); c.arc(w * 0.86, h * 0.22, h * 0.1, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#3a2618"; c.beginPath(); c.arc(w * 0.86, h * 0.22, h * 0.075, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#23262d"; c.fillRect(w * 0.02, h * 0.04, w * 0.2, h * 0.3);
    c.fillStyle = "#3c6fb0"; c.fillRect(w * 0.03, h * 0.06, w * 0.18, h * 0.24);
  },
};

const cache = new Map<string, HTMLCanvasElement>();

/** Draws a scene into a canvas of the given size (cached per scene, size and seed). */
export function renderScene(name: SceneName, w: number, h: number, seed = 1): HTMLCanvasElement {
  const W = Math.max(8, Math.round(w)), H = Math.max(8, Math.round(h));
  const key = `${name}:${W}x${H}:${seed}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const c = cv.getContext("2d")!;
  (scenes[name] ?? scenes.port)(c, W, H, rng(seed * 9973 + name.length * 131));
  cache.set(key, cv);
  return cv;
}
