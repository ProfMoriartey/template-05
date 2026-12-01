"use client";

import { useEffect, useRef } from "react";
import { site } from "@/content/site";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { onIntro } from "@/lib/intro";
import { useClock } from "@/components/site/useClock";
import { Button } from "@/components/ui/Button";
import { Arrow } from "@/components/ui/Arrow";
import { Roll } from "@/components/ui/Roll";
import { DotField } from "./DotField";
import styles from "./Hero.module.css";

function Clock({ label, tz }: { label: string; tz: string }) {
  const t = useClock(tz);
  return (
    <span className="tnum">
      {label} {t || "--:--"}
    </span>
  );
}

function Today() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.textContent = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
  }, []);
  return <span ref={ref} />;
}

/**
 * The opening screen: a crane printed in dots that the pointer pushes aside, the headline,
 * and a card with the pitch, a call to action, three ways in and three numbers.
 * The next section slides up over it (the hero is sticky).
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const h = site.hero;

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = ref.current!;
    const ctx = gsap.context(() => {
      gsap.set(`.${styles.card}`, { clipPath: "inset(100% 0% 0% 0%)" });
      gsap.set(`.${styles.card} > *`, { y: 18, autoAlpha: 0 });
      gsap.set(`.${styles.line} > span`, { yPercent: 110, rotation: 2 });
      gsap.set(`.${styles.mast}`, { autoAlpha: 0 });
    }, el);
    const off = onIntro(() => {
      ctx.add(() => {
        gsap.timeline({ delay: 0.15 })
          .to(`.${styles.card}`, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "expo.inOut" }, 0.2)
          .to(`.${styles.card} > *`, { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.06 }, 0.7)
          .to(`.${styles.line} > span`, { yPercent: 0, rotation: 0, duration: 1.4, stagger: 0.12 }, 0.6)
          .to(`.${styles.mast}`, { autoAlpha: 1, duration: 0.8 }, 0.9);
      });
    });
    return () => { off(); ctx.revert(); };
  }, []);

  return (
    <section ref={ref} id="top" className={styles.hero} data-tone="dark">
      <div className={styles.stage}>
        <DotField media={h.art} className={styles.dots} />
        <div className={styles.mast} aria-hidden="true">
          <Today />
          <div className={styles.ticker}>
            <div className={styles.tickerTrack}>
              {[0, 1].map((k) => (
                <span key={k}>{site.ticker.map((t) => <span key={t}>{t}</span>)}</span>
              ))}
            </div>
          </div>
          <span className={styles.clocks}>
            {site.clocks.map(([l, tz], i) => (
              <span key={tz}>{i > 0 && " / "}<Clock label={l} tz={tz} /></span>
            ))}
          </span>
        </div>

        <h1 className={styles.headline}>
          {h.headline.map((line) => (
            <span key={line} className={styles.line}>
              <span dangerouslySetInnerHTML={{ __html: line }} />
            </span>
          ))}
        </h1>

        <aside className={styles.card}>
          <div className={styles.cardTop}>
            <span className="type-mono">{h.label}</span>
            <span className={`type-mono ${styles.live}`}><i aria-hidden="true" />{h.status}</span>
          </div>
          <p className={styles.body}>{h.body}</p>
          <Button href={h.cta.href} className={styles.cta}>{h.cta.label}</Button>
          <ul className={styles.links}>
            {h.links.map((l, i) => (
              <li key={l.label}>
                <a href={l.href} data-roll="">
                  <span className="type-mono">{String(i + 1).padStart(2, "0")}</span>
                  <Roll>{l.label}</Roll>
                  <Arrow />
                </a>
              </li>
            ))}
          </ul>
          <dl className={styles.stats}>
            {h.stats.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd className="tnum">{s.value}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </section>
  );
}
