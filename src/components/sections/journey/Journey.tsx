"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { site, type Station } from "@/content/site";
import { LAND_PATH } from "@/content/land";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { cumulativeKm, toXY } from "@/lib/geo";
import { Halftone } from "@/components/media/Halftone";
import { Button } from "@/components/ui/Button";
import { scrollToTarget } from "@/components/motion/SmoothScroll";
import { Panel } from "./Panels";
import styles from "./Journey.module.css";

/** SVG pixels per map unit; the layer is drawn large and scaled down so zooming in stays sharp. */
const S = 6;

const j = site.journey;
const stations = j.stations;
const XY = j.route.map(toXY);
const CUM = cumulativeKm(j.route);
const TOTAL = CUM[CUM.length - 1];
const KM = stations.map((s) => CUM[s.at]);
const START: number[] = [];
const UNITS = stations.reduce((t, s) => (START.push(t), t + s.span), 0);

/** Point on the route after k km. */
function pointAt(k: number): [number, number] {
  k = Math.max(0, Math.min(TOTAL, k));
  for (let i = 1; i < CUM.length; i++) {
    if (k <= CUM[i]) {
      const t = (k - CUM[i - 1]) / (CUM[i] - CUM[i - 1] || 1);
      return [XY[i - 1][0] + (XY[i][0] - XY[i - 1][0]) * t, XY[i - 1][1] + (XY[i][1] - XY[i - 1][1]) * t];
    }
  }
  return XY[XY.length - 1];
}

/** SVG path of the route up to k km. */
function pathTo(k: number) {
  let d = `M${XY[0][0]} ${XY[0][1]}`;
  for (let i = 1; i < CUM.length; i++) {
    if (k >= CUM[i]) d += `L${XY[i][0]} ${XY[i][1]}`;
    else {
      const [x, y] = pointAt(k);
      d += `L${x} ${y}`;
      break;
    }
  }
  return d;
}

const FULL = pathTo(TOTAL);
const xs = XY.map((p) => p[0]), ys = XY.map((p) => p[1]);
const BOX = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };

/** Labels for the named stops on the map. */
const STOPS: { at: number; name: string }[] = [
  { at: 0, name: j.origin.name },
  { at: 5, name: "Singapore" },
  { at: 8, name: "Colombo" },
  { at: 14, name: "Suez" },
  { at: 19, name: "Gibraltar" },
  { at: j.route.length - 1, name: j.destination.name },
];

function Word({ text }: { text: string }) {
  return (
    <span className={styles.word} aria-hidden="true">
      {text.split(" ").map((w, i) => (
        <span key={i} className={styles.wordPart}>
          {[...w].map((ch, k) => (
            <span key={k} className={styles.charMask}>
              <span className="j-char">{ch}</span>
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}

/**
 * The route story. The section is tall (--units × 40svh) with a sticky stage inside; one GSAP timeline,
 * scrubbed by scroll, moves a camera along the route over a dotted map, counts the kilometres and plays each
 * station's words, narration, data panel and drifting prints. The rail at the bottom marks every station.
 */
export function Journey() {
  const ref = useRef<HTMLElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  const grid = useMemo(() => {
    let d = "";
    for (let x = 0; x <= 720; x += 20) d += `M${x} 0V360`;
    for (let y = 0; y <= 360; y += 20) d += `M0 ${y}H720`;
    return d;
  }, []);

  useEffect(() => {
    const el = ref.current!;
    const view = el.querySelector<HTMLElement>(`.${styles.view}`)!;
    const svg = el.querySelector<SVGSVGElement>(`.${styles.map}`)!;
    const travelled = el.querySelector<SVGPathElement>(`.${styles.travelled}`)!;
    const marker = el.querySelector<HTMLElement>(`.${styles.marker}`)!;
    const kmLabel = marker.querySelector("span")!;
    const fill = el.querySelector<HTMLElement>(`.${styles.railFill}`)!;
    const ticks = el.querySelectorAll<HTMLElement>(`.${styles.tick}`);
    const cam = { k: 0, zoom: stations[0].zoom, whole: 0 };
    let lastKm = -1;

    const render = () => {
      const w = view.clientWidth, h = view.clientHeight;
      if (!w || !h || !layer.current) return;
      const mobile = w < 768;
      const fit = Math.min((w * (mobile ? 0.95 : 0.62)) / (BOX.x1 - BOX.x0), (h * 0.62) / (BOX.y1 - BOX.y0));
      const r = fit * cam.zoom * (mobile ? 1.25 : 1);
      const p = pointAt(cam.k);
      const cx = (BOX.x0 + BOX.x1) / 2, cy = (BOX.y0 + BOX.y1) / 2;
      const fx = p[0] + (cx - p[0]) * cam.whole, fy = p[1] + (cy - p[1]) * cam.whole;
      const sx = w * (mobile ? 0.5 : 0.4), sy = h * (mobile ? 0.34 : 0.5);
      const tx = sx - fx * r, ty = sy - fy * r;
      layer.current!.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${r / S})`;
      svg.style.setProperty("--u", String(1 / r));
      marker.style.transform = `translate3d(${tx + p[0] * r}px, ${ty + p[1] * r}px, 0)`;
      travelled.setAttribute("d", pathTo(cam.k));
      const rounded = Math.round(cam.k);
      if (rounded !== lastKm) {
        lastKm = rounded;
        kmLabel.textContent = `${rounded.toLocaleString("en-US")} km`;
      }
    };

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el);
      gsap.set(q(".j-char"), { yPercent: 150 });
      gsap.set(q("[data-say], [data-panel], [data-photo]"), { autoAlpha: 0 });
      gsap.set(q("[data-office]"), { autoAlpha: 0 });

      const tl = gsap.timeline({ defaults: { ease: "none" } });
      stations.forEach((s, n) => {
        const r = START[n];
        const box = q(`[data-station="${s.key}"]`)[0] as HTMLElement;
        const panel = q(`[data-panel="${s.key}"]`)[0] as HTMLElement | undefined;

        tl.to(cam, { zoom: s.zoom, whole: s.whole ?? 0, duration: Math.min(2, s.span * 0.45), ease: "power2.inOut", onUpdate: render }, r);
        const next = stations[n + 1];
        if (next) tl.fromTo(cam, { k: KM[n] }, { k: KM[n + 1], duration: s.span, immediateRender: false, onUpdate: render }, r);
        tl.call(() => setCurrent(n), [], r + 0.2);

        // giant words: letters rise in, then leave upward
        const words = gsap.utils.toArray<HTMLElement>(`.${styles.word}`, box);
        const per = s.span / words.length;
        words.forEach((wEl, o) => {
          const chars = wEl.querySelectorAll(".j-char");
          const at = r + o * per;
          const l = Math.max(1, chars.length - 1);
          tl.to(chars, { yPercent: 0, duration: Math.min(0.7, per * 0.42), stagger: Math.min(0.03, (per * 0.2) / l), ease: "expo.out" }, at + Math.min(0.1, per * 0.05));
          const last = n === stations.length - 1 && o === words.length - 1;
          if (!last) tl.to(chars, { yPercent: -150, duration: Math.min(0.4, per * 0.16), stagger: Math.min(0.015, (per * 0.1) / l), ease: "expo.in" }, at + per * 0.72);
        });

        // narration
        const says = q(`[data-says="${s.key}"] [data-say]`);
        says.forEach((line, i) => {
          const a = (s.span - 0.5) / says.length;
          const at = r + 0.15 + i * a;
          tl.fromTo(line, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "expo.out" }, at);
          tl.to(line, { autoAlpha: 0, y: -10, duration: 0.35, ease: "power2.in" }, at + a - 0.2);
        });

        // panel
        if (panel) {
          tl.fromTo(panel, { autoAlpha: 0, clipPath: "inset(0% 0% 100% 0%)" }, { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 0.6, ease: "expo.out" }, r + 0.05);
          const rows = panel.querySelectorAll("[data-row]");
          if (rows.length) tl.fromTo(rows, { autoAlpha: 0, x: 14 }, { autoAlpha: 1, x: 0, duration: 0.4, stagger: Math.min(0.12, (s.span - 2) / rows.length), ease: "expo.out" }, r + 0.3);
          const ticks = panel.querySelectorAll("[data-tick]");
          if (ticks.length) tl.fromTo(ticks, { scale: 0 }, { scale: 1, duration: 0.25, stagger: 0.32, ease: "back.out(2)" }, r + 0.7);
          const held = panel.querySelectorAll("[data-held]");
          if (held.length) tl.fromTo(held, { scale: 0 }, { scale: 1, duration: 0.35, stagger: 0.18, ease: "back.out(2)" }, r + 0.7);
          const gaps = panel.querySelectorAll("[data-gap], caption");
          if (gaps.length) tl.fromTo(gaps, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, stagger: 0.08 }, r + 1.6);
          panel.querySelectorAll(`.${styles.link}`).forEach((lk, i, all) => {
            tl.to(lk, { "--on": 1, duration: 0.25 }, r + 0.3 + i * 0.9);
            if (i < all.length - 1) tl.to(lk, { "--on": 0.35, duration: 0.25 }, r + 1.2 + i * 0.9);
          });
          if (n < stations.length - 1) tl.to(panel, { autoAlpha: 0, clipPath: "inset(100% 0% 0% 0%)", duration: 0.4, ease: "expo.in" }, r + s.span - 0.3);
        }

        // prints drifting up past the map
        q(`[data-photos="${s.key}"] [data-photo]`).forEach((ph, i) => {
          const def = s.photos![i];
          const at = r - 0.3 + (def.at ?? 0);
          const dur = (s.span + 1.4) / (def.speed ?? 1);
          tl.set(ph, { autoAlpha: 1 }, at);
          tl.fromTo(ph, { y: () => view.clientHeight * 1.05 }, { y: () => -(ph as HTMLElement).offsetHeight - view.clientHeight * 0.1, duration: dur }, at);
          tl.set(ph, { autoAlpha: 0 }, at + dur);
        });
      });

      // arrival: the hub opens from the centre
      const lastStart = START[stations.length - 1];
      const office = q("[data-office]")[0];
      tl.set(office, { autoAlpha: 1 }, lastStart);
      tl.fromTo(office, { clipPath: "inset(50% 50% 50% 50%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "expo.out" }, lastStart);
      tl.fromTo(q("[data-office-card]"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.5 }, lastStart + 0.8);
      tl.to({}, { duration: 0.6 }, UNITS - 0.6);

      // the map fades and settles in while the section arrives
      gsap.timeline({ scrollTrigger: { trigger: el, start: "top bottom", end: "top top", scrub: 0.6 } })
        .fromTo(q(`.${styles.atlas}`), { autoAlpha: 0, scale: 1.12, transformOrigin: "70% 30%" }, { autoAlpha: 1, scale: 1, ease: "none" });

      ScrollTrigger.create({
        id: "journey",
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.7,
        animation: tl,
        invalidateOnRefresh: true,
        onRefresh: render,
        onUpdate: (self) => {
          const at = self.progress * UNITS;
          fill.style.transform = `scaleX(${self.progress})`;
          ticks.forEach((t, i) => t.toggleAttribute("data-passed", at >= START[i]));
        },
      });
      render();
    }, el);

    const ro = new ResizeObserver(render);
    ro.observe(view);
    return () => {
      ro.disconnect();
      ctx.revert();
    };
  }, []);

  const goTo = (i: number) => {
    const st = ScrollTrigger.getById("journey");
    if (!st) return;
    scrollToTarget(st.start + ((START[i] + stations[i].span * 0.6) / UNITS) * (st.end - st.start));
  };

  const last = stations[stations.length - 1];

  return (
    <section ref={ref} id="journey" className={styles.journey} style={{ "--units": UNITS } as React.CSSProperties} data-tone="light" aria-labelledby="journey-title">
      <h2 id="journey-title" className="sr-only">{j.title}</h2>
      <div className={styles.sticky}>
        <div className={styles.view}>
          <div className={styles.atlas}>
            <div ref={layer} className={styles.layer}>
              <svg className={styles.map} viewBox="0 0 720 360" width={720 * S} height={360 * S} aria-hidden="true">
                <defs>
                  <pattern id="j-dots" width="1" height="1" patternUnits="userSpaceOnUse">
                    <circle cx="0.5" cy="0.5" r="0.27" className={styles.dot} />
                  </pattern>
                </defs>
                <path d={grid} className={styles.grid} />
                <path d={LAND_PATH} fill="url(#j-dots)" />
                <path d={FULL} className={styles.ahead} />
                <path d={FULL} className={styles.travelled} />
                {STOPS.map((s) => {
                  const [x, y] = XY[s.at];
                  return (
                    <g key={s.name} className={styles.stop}>
                      <circle cx={x} cy={y} r="1" />
                      <text x={x} y={y}>{s.name}</text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className={styles.marker} aria-hidden="true">
            <i />
            <span className="tnum">0 km</span>
          </div>

          {stations.map((s: Station) => (
            <div key={s.key} data-photos={s.key}>
              {s.photos?.map((ph, i) => (
                <div key={i} data-photo="" className={styles.photo} style={{ left: `${ph.x}%`, width: `${ph.w}vw` }}>
                  <Halftone media={ph.media} className={styles.photoPrint} seed={i + s.key.length} cell={4} />
                </div>
              ))}
            </div>
          ))}

          <div className={styles.office} data-office="" data-tone="dark">
            <Halftone media={j.arrival.media} className={styles.officePrint} cell={6} seed={9} reveal={false} />
            <div className={styles.officeCard} data-office-card="">
              <strong>{j.arrival.title}</strong>
              <p>{j.arrival.address}</p>
              <Button href={j.arrival.cta.href}>{j.arrival.cta.label}</Button>
            </div>
          </div>

          <div className={styles.words}>
            {stations.map((s) => (
              <div key={s.key} data-station={s.key} className={styles.station} data-arrival={s === last ? "" : undefined}>
                {s.words.map((w) => <Word key={w} text={w} />)}
              </div>
            ))}
            <p className="sr-only">{stations.map((s) => s.words.join(" ")).join(". ")}</p>
          </div>

          <div className={styles.says}>
            {stations.map((s) => (
              <div key={s.key} data-says={s.key}>
                {s.say.map((line) => <p key={line} data-say="">{line}</p>)}
              </div>
            ))}
          </div>

          <div className={styles.panels}>
            {stations.map((s) =>
              s.panel ? (
                <div key={s.key} data-panel={s.key} className={styles.panel} data-lenis-prevent="">
                  <h3>{s.panel.title}</h3>
                  <Panel panel={s.panel} totalKm={Math.round(TOTAL)} />
                </div>
              ) : null,
            )}
          </div>

          <nav className={styles.rail} aria-label="Route stations">
            <span className={styles.railLine} />
            <span className={styles.railFill} />
            {stations.map((s, i) => (
              <button
                key={s.key}
                type="button"
                className={styles.tick}
                style={{ left: `${(START[i] / UNITS) * 100}%` }}
                data-current={current === i ? "" : undefined}
                onClick={() => goTo(i)}
              >
                <span>{s.rail}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
