"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { Flip, gsap } from "@/lib/gsap";
import { Halftone } from "@/components/media/Halftone";
import { Button } from "@/components/ui/Button";
import { LineReveal } from "@/components/motion/LineReveal";
import styles from "./Audiences.module.css";

/**
 * A statement, then a pinned stage. Four prints start as a row of columns across the screen,
 * fold into one tall panel (GSAP Flip), then wipe away one by one while the list and counter follow.
 * Phones and reduced motion get a simple stacked list.
 */
export function Audiences() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const a = site.audiences;
  const n = a.items.length;

  useEffect(() => {
    const el = ref.current!;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      const stage = el.querySelector<HTMLElement>(`.${styles.stage}`)!;
      const prints = gsap.utils.toArray<HTMLElement>(`.${styles.print}`, el);
      const slots = gsap.utils.toArray<HTMLElement>(`.${styles.slot}`, el);
      const copy = el.querySelectorAll(`.${styles.side} > *, .${styles.list}, .${styles.body}`);
      const counter = { v: 0 };
      const steps = 10;

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: `+=${steps * 100}%`,
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
      // 1. columns fold into the panel
      prints.forEach((p, i) => {
        tl.from(p, { ...Flip.fit(p, slots[i], { getVars: true, scale: false }), duration: 1, ease: "power1.inOut" } as gsap.TweenVars, 0.3);
      });
      tl.from(copy, { autoAlpha: 0, y: 24, duration: 0.5, stagger: 0.08, ease: "power2.out" }, 1.1);
      // 2. wipe through the audiences
      tl.addLabel("list", 1.9);
      tl.fromTo(counter, { v: 0 }, {
        v: n - 0.001, duration: n * 1.25, onUpdate: () => setActive(Math.floor(counter.v)),
      }, "list");
      prints.slice(0, -1).forEach((p, i) => {
        tl.to(p, { clipPath: "inset(0% 0% 100% 0%)", scale: 1.06, duration: 1.25 }, `list+=${i * 1.25 + 0.2}`);
      });
      tl.to({}, { duration: 0.6 });
      return () => setActive(0);
    });
    return () => mm.revert();
  }, [n]);

  return (
    <section ref={ref} id="audiences" className={styles.section} data-tone="light">
      <LineReveal as="p" className={styles.trusted}>{site.trusted}</LineReveal>

      <div className={styles.stage}>
        <div className={styles.slots} aria-hidden="true">
          {a.items.map((it) => <span key={it.name} className={styles.slot} />)}
        </div>

        <div className={styles.side}>
          <h2 className={`type-display ${styles.title}`}>
            {a.title.map((t) => <span key={t}>{t}</span>)}
          </h2>
          <Button href={a.cta.href} variant="outline" className={styles.cta}>{a.cta.label}</Button>
        </div>

        <div className={styles.listWrap}>
          <span className={`type-mono tnum ${styles.count}`}>{active + 1} / {n}</span>
          <ol className={styles.list}>
            {a.items.map((it, i) => (
              <li key={it.name} data-on={i === active ? "" : undefined}>{it.name}</li>
            ))}
          </ol>
        </div>
        <p className={styles.body} aria-live="polite">{a.items[active].body}</p>

        <div className={styles.panel}>
          {a.items.map((it, i) => (
            <div key={it.name} className={styles.print} style={{ zIndex: n - i }}>
              <Halftone media={it.media} className={styles.fill} seed={i + 3} cell={6} />
            </div>
          ))}
        </div>
      </div>

      {/* phones and reduced motion */}
      <ol className={styles.stack}>
        {a.items.map((it, i) => (
          <li key={it.name}>
            <Halftone media={it.media} className={styles.stackPrint} seed={i + 3} />
            <span className="type-mono">{String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span>
            <h3>{it.name}</h3>
            <p>{it.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
