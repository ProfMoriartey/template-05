"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { introDone } from "@/lib/intro";
import { Logo } from "./Logo";
import styles from "./Preloader.module.css";

export const KEY = "vk-visited";

/**
 * A cobalt panel with the logo and a 000–100 counter that closes from the middle.
 * Shown once per browser session, capped at about 1.6s, skipped for reduced motion.
 */
export function Preloader() {
  const ref = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    // repeat visits are hidden before paint by the inline script in layout.tsx
    if (document.documentElement.hasAttribute("data-visited") || prefersReducedMotion()) {
      introDone();
      return;
    }
    try { sessionStorage.setItem(KEY, "1"); } catch {}
    const n = { v: 0 };
    const tl = gsap.timeline({ onComplete: () => setGone(true) });
    tl.to(n, {
      v: 100, duration: 1.1, ease: "power2.inOut",
      onUpdate: () => { if (count.current) count.current.textContent = String(Math.round(n.v)).padStart(3, "0"); },
    })
      .to(ref.current, { clipPath: "inset(50% 0% 50% 0%)", duration: 0.9, ease: "expo.inOut" }, "+=0.05")
      .call(introDone, [], "-=0.5");
    return () => { tl.kill(); };
  }, []);

  if (gone) return null;
  return (
    <div ref={ref} className={styles.panel} aria-hidden="true">
      <Logo />
      <div className={styles.foot}>
        <span className="type-mono">{site.preloader.word}</span>
        <span ref={count} className={`${styles.count} tnum`}>000</span>
      </div>
    </div>
  );
}
