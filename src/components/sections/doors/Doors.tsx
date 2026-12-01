import { site } from "@/content/site";
import { Arrow } from "@/components/ui/Arrow";
import { Roll } from "@/components/ui/Roll";
import styles from "./Doors.module.css";

/** Three ways in, as columns. A fill rises behind the hovered column. */
export function Doors() {
  const d = site.doors;
  return (
    <section className={styles.section} data-tone="light" aria-labelledby="doors-title">
      <h2 id="doors-title" className={`type-mono ${styles.label}`}>{d.title}</h2>
      <div className={styles.row}>
        {d.items.map((it, i) => (
          <a key={it.name} href={it.href} className={styles.door} data-roll="">
            <span className="type-mono">{String(i + 1).padStart(2, "0")}</span>
            <h3><Roll>{it.name}</Roll></h3>
            <p>{it.body}</p>
            <span className={styles.arrow} aria-hidden="true"><Arrow /></span>
          </a>
        ))}
      </div>
    </section>
  );
}
