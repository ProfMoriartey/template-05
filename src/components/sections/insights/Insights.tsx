"use client";

import { useState } from "react";
import { site } from "@/content/site";
import { Halftone } from "@/components/media/Halftone";
import { LineReveal } from "@/components/motion/LineReveal";
import { Arrow } from "@/components/ui/Arrow";
import { Roll } from "@/components/ui/Roll";
import styles from "./Insights.module.css";

/**
 * Article list with one large print. Hovering or focusing a row opens its summary and swaps the print
 * (a wipe from below). The print shows its colours wherever the pointer passes.
 */
export function Insights() {
  const s = site.insights;
  const [active, setActive] = useState(0);

  return (
    <section id="insights" className={styles.section} data-tone="light">
      <div className={styles.head}>
        <LineReveal as="h2" className={`type-display ${styles.title}`}>{s.title}</LineReveal>
      </div>
      <div className={styles.grid}>
        <ol className={styles.list}>
          {s.items.map((it, i) => (
            <li key={it.title} data-on={i === active ? "" : undefined}>
              <a href={s.cta.href} data-roll="" onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)}>
                <span className={`type-mono ${styles.num}`}>{String(i + 1).padStart(2, "0")}</span>
                <span className={styles.meta}>
                  <span className="type-mono">{it.date} · {it.tag}</span>
                  <span className={styles.itemTitle}><Roll>{it.title}</Roll></span>
                  <span className={styles.summary}><span>{it.body}</span></span>
                </span>
                <span className={styles.go} aria-hidden="true"><Arrow /></span>
              </a>
            </li>
          ))}
        </ol>
        <div className={styles.side}>
          <div className={styles.frame}>
            {s.items.map((it, i) => (
              <div key={it.title} className={styles.print} data-on={i === active ? "" : undefined} data-past={i < active ? "" : undefined}>
                <Halftone media={it.media} className={styles.fill} cell={5} seed={i + 21} />
              </div>
            ))}
          </div>
          <div className={styles.caption}>
            <span className="type-mono tnum">{String(active + 1).padStart(2, "0")} / {String(s.items.length).padStart(2, "0")}</span>
            <span className={styles.hint}>{s.hint}</span>
            <a href={s.cta.href} className="type-mono" data-roll=""><Roll>{s.cta.label}</Roll> <Arrow /></a>
          </div>
        </div>
      </div>
    </section>
  );
}
