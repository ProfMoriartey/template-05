"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, Flip);
  gsap.defaults({ ease: "expo.out" });
}

export { gsap, ScrollTrigger, SplitText, Flip };

/** Shared motion values, kept in one place so every section feels the same. */
export const motion = {
  /** Lines rising out of a mask */
  line: { yPercent: 150, rotation: 2, stagger: 0.1, duration: 1.5, ease: "expo.out" },
  /** Letters of the big journey words */
  char: { in: 0.7, out: 0.4 },
  /** Image wipes */
  wipe: { duration: 1.6, ease: "expo.out" },
} as const;

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const isTouch = () =>
  typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
