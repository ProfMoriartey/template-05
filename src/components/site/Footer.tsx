"use client";

import { useState } from "react";
import { useClientValue } from "./useClock";
import { site } from "@/content/site";
import { Roll } from "@/components/ui/Roll";
import { DotWordmark } from "./DotWordmark";
import styles from "./Footer.module.css";

const services = site.journey.stations.find((s) => s.panel?.kind === "services")?.panel;

export function Footer() {
  const f = site.footer;
  const [sent, setSent] = useState(false);
  const year = useClientValue(() => new Date().getFullYear(), null);

  return (
    <footer className={styles.footer} data-tone="dark">
      <div className={styles.grid}>
        <div className={styles.news}>
          <h2>{f.newsletter.title}</h2>
          <p>{f.newsletter.body}</p>
          {sent ? (
            <p className={styles.sent} role="status">Thanks. The next issue is on its way to you.</p>
          ) : (
            <form className={styles.form} onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
              <input id="newsletter-email" type="email" required placeholder={f.newsletter.placeholder} aria-label={f.newsletter.placeholder} />
              <button type="submit">{f.newsletter.button}</button>
            </form>
          )}
          <small>{f.newsletter.fine}</small>
        </div>
        <nav className={styles.col} aria-label={f.servicesTitle}>
          <h2>{f.servicesTitle}</h2>
          <ul>
            {services?.kind === "services" && services.items.map((s) => (
              <li key={s}><a href="#contact" data-roll=""><Roll>{s}</Roll></a></li>
            ))}
          </ul>
        </nav>
        <nav className={styles.col} aria-label={f.navTitle}>
          <h2>{f.navTitle}</h2>
          <ul>
            {f.company.map((s) => (
              <li key={s}><a href="#" data-roll=""><Roll>{s}</Roll></a></li>
            ))}
          </ul>
        </nav>
        <div className={styles.col}>
          <h2>Address</h2>
          <p>{site.address}</p>
          <h2>Contact</h2>
          <p><a href={`mailto:${site.email}`}>{site.email}</a><br />{site.phone}</p>
          <ul className={styles.social}>
            {f.social.map((s) => <li key={s.label}><a href={s.href} data-roll=""><Roll>{s.label}</Roll></a></li>)}
          </ul>
        </div>
      </div>
      <DotWordmark text={f.wordmark} className={styles.wordmark} />
      <div className={styles.legal}>
        <span>©{year ? ` ${year}` : ""} {site.name}</span>
        <ul>{f.legal.map((l) => <li key={l}><a href="#">{l}</a></li>)}</ul>
        <span>A VidaKai Studio template</span>
      </div>
    </footer>
  );
}
