"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { Logo } from "./Logo";
import { Roll } from "@/components/ui/Roll";
import { Button } from "@/components/ui/Button";
import { getLenis } from "@/components/motion/SmoothScroll";
import { onIntro } from "@/lib/intro";
import styles from "./Header.module.css";

/**
 * Fixed header. Its colour follows the section underneath (`data-tone="dark"` sections get light text),
 * it slides away while scrolling down and returns on the way up. The menu is a full-screen panel.
 */
export function Header() {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const el = ref.current!;
    let last = window.scrollY, raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const under = document
        .elementsFromPoint(window.innerWidth / 2, 30)
        .map((n) => (el.contains(n) ? null : (n.closest("[data-tone]") as HTMLElement | null)))
        .find(Boolean);
      const tone = under?.dataset.tone ?? "light";
      el.dataset.tone = tone;
      el.toggleAttribute("data-solid", y > 40 && tone === "light");
      const hidden = y > last + 4 && y > 400;
      const shown = y < last - 4;
      if (hidden) el.setAttribute("data-hidden", "");
      else if (shown) el.removeAttribute("data-hidden");
      last = y;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    const offIntro = onIntro(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      offIntro();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const lenis = getLenis();
    if (open) lenis?.stop(); else lenis?.start();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header ref={ref} className={styles.header} data-tone="dark" data-open={open ? "" : undefined}>
        <button type="button" className={styles.menuBtn} data-roll="" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen((o) => !o)}>
          <span className={styles.burger} aria-hidden="true"><i /><i /></span>
          <Roll>{open ? "Close" : "Menu"}</Roll>
        </button>
        <a href="#top" className={styles.logo} aria-label={`${site.name}, back to top`} onClick={() => setOpen(false)}>
          <Logo />
        </a>
        <div className={styles.right}>
          <a href="#contact" className={styles.track} data-roll=""><Roll>Track a shipment</Roll></a>
          <Button href={site.primaryCta.href} variant="light" className={styles.cta}>{site.primaryCta.label}</Button>
        </div>
      </header>

      <nav id="site-menu" className={styles.menu} data-open={open ? "" : undefined} aria-hidden={!open} inert={!open}>
        <ol className={styles.menuList}>
          {site.nav.map((n, i) => (
            <li key={n.href}>
              <a href={n.href} data-roll="" onClick={() => setOpen(false)}>
                <span className="type-mono">{String(i + 1).padStart(2, "0")}</span>
                <Roll>{n.label}</Roll>
              </a>
            </li>
          ))}
        </ol>
        <div className={styles.menuFoot}>
          <p>{site.address}</p>
          <p>{site.email}</p>
        </div>
      </nav>
    </>
  );
}
