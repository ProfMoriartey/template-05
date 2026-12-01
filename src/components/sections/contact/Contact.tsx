"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { site } from "@/content/site";
import { haversine, transitEstimate } from "@/lib/geo";
import { useClock, useClientValue, tzOffsetHours } from "@/components/site/useClock";
import { LineReveal } from "@/components/motion/LineReveal";
import { Button } from "@/components/ui/Button";
import { Globe } from "./Globe";
import styles from "./Contact.module.css";

const c = site.contact;
const origins = c.origins.map(([country, city, lat, lon, tz]) => ({ country, city, lat, lon, tz }));
const hq = site.hq;

/**
 * "Where are you shipping from?": pick a country (featured chips or a searchable list of all of them)
 * and the globe draws the arc to the hub while the readout shows distance, rough transit times and clocks.
 */
export function Contact() {
  const [sel, setSel] = useState(0);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const pop = useRef<HTMLDivElement>(null);
  const o = origins[sel];

  const km = Math.round(haversine([o.lat, o.lon], [hq.lat, hq.lon]));
  const est = transitEstimate(km);
  const tA = useClock(o.tz), tB = useClock(hq.tz);
  const diff = useClientValue(() => tzOffsetHours(o.tz, hq.tz), null);

  const from = useMemo(() => ({ lat: o.lat, lon: o.lon, label: o.country }), [o]);
  const to = useMemo(() => ({ lat: hq.lat, lon: hq.lon, label: `${hq.city} · ${site.shortName}` }), []);

  const featured = c.featured.map((name) => origins.findIndex((x) => x.country === name)).filter((i) => i >= 0);
  const list = origins
    .map((x, i) => ({ ...x, i }))
    .filter((x) => !query || `${x.country} ${x.city}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => a.country.localeCompare(b.country));

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => { if (!pop.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", esc);
    pop.current?.querySelector("input")?.focus();
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", esc); };
  }, [open]);

  const pick = (i: number) => { setSel(i); setOpen(false); setQuery(""); };
  const extra = !featured.includes(sel);

  return (
    <section id="contact" className={styles.section} data-tone="dark" aria-labelledby="contact-title">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <LineReveal as="h2" id="contact-title" className={`type-display ${styles.title}`}>
            {c.title.map((t) => <span key={t} style={{ display: "block" }}>{t}</span>)}
          </LineReveal>

          <div className={styles.chips} role="group" aria-label="Shipping from">
            {featured.map((i) => (
              <button key={i} type="button" aria-pressed={sel === i} onClick={() => pick(i)}>{origins[i].country}</button>
            ))}
            {extra && <button type="button" aria-pressed>{o.country}</button>}
            <div className={styles.popWrap} ref={pop}>
              <button type="button" className={styles.more} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
                All {origins.length} countries <span aria-hidden="true">▾</span>
              </button>
              {open && (
                <div className={styles.pop}>
                  <input type="search" id="origin-search" placeholder="Search a country or port" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search a country or port" />
                  <ul data-lenis-prevent="">
                    {list.map((x) => (
                      <li key={x.i}>
                        <button type="button" onClick={() => pick(x.i)} aria-pressed={x.i === sel}>
                          <b>{x.country}</b><span>{x.city}</span>
                        </button>
                      </li>
                    ))}
                    {!list.length && <li className={styles.empty}>No match. Write to us and we will quote it.</li>}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div className={styles.readout} aria-live="polite">
            <div className={styles.legs}>
              <strong>{o.country}</strong><span>{o.city}</span>
              <i aria-hidden="true" />
              <strong>{hq.city}</strong>
            </div>
            <dl>
              <div><dt>Distance, great circle</dt><dd className="tnum">{km.toLocaleString("en-US")} km</dd></div>
              <div><dt>Ocean, port to port</dt><dd className="tnum">~{est.sea} days</dd></div>
              <div><dt>Air, door to door</dt><dd className="tnum">{est.air}–{est.air + 2} days</dd></div>
              <div><dt>{o.city} · {hq.city}</dt><dd className="tnum">{tA || "--:--"} · {tB || "--:--"}{diff !== null && diff !== 0 ? <small> ({diff > 0 ? "+" : ""}{diff}h)</small> : null}</dd></div>
            </dl>
          </div>
          <Button href={`mailto:${site.email}?subject=${encodeURIComponent(`Shipment from ${o.country}`)}`} className={styles.cta}>{`${c.ctaPrefix} ${o.country}`}</Button>
          <p className={styles.note}>{c.note} Or write to <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
        </div>
        <Globe from={from} to={to} />
      </div>
    </section>
  );
}
