"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";
import { gsap, motion, prefersReducedMotion, SplitText } from "@/lib/gsap";

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  id?: string;
  /** ScrollTrigger start, e.g. "top 85%". Pass false to play on mount. */
  start?: string | false;
  delay?: number;
};

/** Text whose lines rise out of a mask with a slight tilt when it scrolls into view. */
export function LineReveal({ as: Tag = "div", children, className, id, start = "top 88%", delay = 0 }: Props) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = ref.current!;
    const ctx = gsap.context(() => {
      SplitText.create(el, {
        type: "lines",
        mask: "lines",
        linesClass: "tl-line",
        autoSplit: true,
        onSplit(self) {
          self.masks.forEach((m) => m.classList.add("tl-mask"));
          return gsap.from(self.lines, {
            ...motion.line,
            delay,
            scrollTrigger: start ? { trigger: el, start, once: true } : undefined,
          });
        },
      });
    }, el);
    return () => ctx.revert();
  }, [start, delay]);
  return (
    <Tag ref={ref} className={className} id={id}>
      {children}
    </Tag>
  );
}
