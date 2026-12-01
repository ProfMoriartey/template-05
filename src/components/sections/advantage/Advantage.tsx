"use client";

import { useEffect, useRef } from "react";
import { site } from "@/content/site";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { Halftone } from "@/components/media/Halftone";
import { LineReveal } from "@/components/motion/LineReveal";
import styles from "./Advantage.module.css";

/** Where the five tiles sit around each word: left %, top %, width vw, parallax speed */
const TILES: [number, number, number, number][] = [
  [4, 6, 11, 0.6],
  [18, 30, 9, 1.3],
  [70, 4, 12, 0.9],
  [80, 46, 14, 1.5],
  [34, 70, 10, 0.75],
];

/**
 * The blue "why us" section. Each argument is one giant word that holds in the middle of the screen
 * while printed tiles drift past at different speeds, then lands on one oversized figure.
 */
export function Advantage() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(`.${styles.block}`).forEach((block) => {
        block.querySelectorAll<HTMLElement>(`.${styles.tile}`).forEach((tile) => {
          const speed = Number(tile.dataset.speed);
          gsap.fromTo(tile, { y: () => window.innerHeight * 0.5 * speed }, {
            y: () => -window.innerHeight * 0.6 * speed,
            ease: "none",
            scrollTrigger: { trigger: block, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true },
          });
          gsap.fromTo(tile, { clipPath: "inset(100% 0% 0% 0%)" }, {
            clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.out",
            scrollTrigger: { trigger: tile, start: "top 95%" },
          });
        });
        const word = block.querySelector(`.${styles.word}`);
        gsap.fromTo(word, { scale: 0.86, autoAlpha: 0.2 }, {
          scale: 1, autoAlpha: 1, ease: "none",
          scrollTrigger: { trigger: block, start: "top 80%", end: "top 10%", scrub: true },
        });
        const fig = block.querySelector(`.${styles.figure}`);
        gsap.from(fig, { yPercent: 40, autoAlpha: 0, duration: 1.6, scrollTrigger: { trigger: fig, start: "top 90%" } });
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="advantage" className={styles.section} data-tone="dark">
      {site.advantage.blocks.map((b, i) => (
        <div key={b.word} className={styles.block}>
          <div className={styles.stage}>
            <div className={styles.tiles} aria-hidden="true">
              {b.tiles.map((scene, k) => {
                const [x, y, w, sp] = TILES[k % TILES.length];
                return (
                  <div key={k} className={styles.tile} data-speed={sp} style={{ left: `${x}%`, top: `${y}%`, width: `${w}vw` }}>
                    <Halftone media={{ type: "scene", scene, alt: "" }} className={styles.tilePrint} cell={4} seed={i * 7 + k} />
                  </div>
                );
              })}
            </div>
            <h2 className={styles.word}>{b.word}</h2>
          </div>
          <div className={styles.row}>
            <div className={styles.figureWrap}>
              <span className={`${styles.figure} tnum`}>{b.figure}</span>
              <p className={styles.caption}>{b.caption}</p>
            </div>
            <div className={styles.copy}>
              <span className="type-mono">{String(i + 1).padStart(2, "0")} · {b.label}</span>
              <LineReveal as="p" className={styles.body}>{b.body}</LineReveal>
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
