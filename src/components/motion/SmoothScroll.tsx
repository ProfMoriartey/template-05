"use client";

import Lenis from "lenis";
import { useEffect, type ReactNode } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

let current: Lenis | null = null;

/** The active smooth-scroll instance, or null (reduced motion, or not mounted yet). Read it in handlers, not during render. */
export const getLenis = () => current;

/** Scrolls to a y position or an element, smoothly when Lenis runs. */
export function scrollToTarget(target: number | HTMLElement, offset = 0) {
  if (current) {
    current.scrollTo(target, { offset, duration: 1.6 });
    return;
  }
  const y = typeof target === "number" ? target : target.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: y + offset, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

/**
 * Smooth scrolling driven by GSAP's ticker, so Lenis and ScrollTrigger
 * read the same scroll position on the same frame. Also handles in-page #links.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element).closest?.("a[href^='#']") as HTMLAnchorElement | null;
      if (!a) return;
      const id = a.getAttribute("href")!.slice(1);
      const el = id ? document.getElementById(id) : null;
      if (!el && id) return;
      e.preventDefault();
      scrollToTarget(el ?? 0);
      if (el) history.replaceState(null, "", `#${id}`);
    };
    document.addEventListener("click", onClick);

    if (prefersReducedMotion()) return () => document.removeEventListener("click", onClick);

    const instance = new Lenis({ lerp: 0.1, wheelMultiplier: 1, autoRaf: false });
    const tick = (time: number) => instance.raf(time * 1000);

    instance.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    current = instance;

    return () => {
      document.removeEventListener("click", onClick);
      gsap.ticker.remove(tick);
      instance.destroy();
      if (current === instance) current = null;
    };
  }, []);

  return <>{children}</>;
}
