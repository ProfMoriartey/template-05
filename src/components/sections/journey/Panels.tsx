"use client";

import type { JourneyPanel } from "@/content/site";
import { site } from "@/content/site";
import { useClock, useClientValue, tzOffsetHours } from "@/components/site/useClock";
import { Arrow } from "@/components/ui/Arrow";
import styles from "./Journey.module.css";

function RouteRows({ totalKm, transit }: { totalKm: number; transit: string }) {
  const j = site.journey;
  const a = useClock(j.origin.tz);
  const b = useClock(j.destination.tz);
  const diff = useClientValue(() => Math.abs(tzOffsetHours(j.origin.tz, j.destination.tz)), null);
  const rows: [string, string][] = [
    ["Distance", `${totalKm.toLocaleString("en-US")} km`],
    ["Transit, door to door", transit],
    ["Time difference", diff === null ? "–" : `${diff} hours`],
    [j.origin.name, a || "--:--"],
    [j.destination.name, b || "--:--"],
  ];
  return (
    <dl className={styles.kv}>
      {rows.map(([k, v]) => (
        <div key={k} data-row="">
          <dt>{k}</dt>
          <dd className="tnum">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The data sheet on the right for each station. Elements with data-row / data-tick / data-held are animated by Journey. */
export function Panel({ panel, totalKm }: { panel: JourneyPanel; totalKm: number }) {
  switch (panel.kind) {
    case "route":
      return <RouteRows totalKm={totalKm} transit={panel.transit} />;
    case "checklist":
      return (
        <ul className={styles.check}>
          {panel.items.map((t) => (
            <li key={t} data-row=""><i data-tick="" aria-hidden="true" />{t}</li>
          ))}
        </ul>
      );
    case "partners":
      return (
        <div className={styles.partners}>
          {panel.items.map((p) => (
            <div key={p.name} data-row="">
              <strong>{p.name}</strong>
              <span>{p.note}</span>
            </div>
          ))}
        </div>
      );
    case "matrix":
      return (
        <table className={styles.matrix}>
          <thead>
            <tr>
              <th />
              {panel.roles.map((r) => <th key={r} scope="col">{r}</th>)}
            </tr>
          </thead>
          <tbody>
            {panel.rows.map((r) => (
              <tr key={r.label} data-row="">
                <th scope="row">{r.label}</th>
                {panel.roles.map((role, i) => (
                  <td key={role}>{r.owner === i ? <i data-held="" aria-label="owns this" /> : <b data-gap="" aria-hidden="true" />}</td>
                ))}
              </tr>
            ))}
          </tbody>
          <caption>{panel.gap}</caption>
        </table>
      );
    case "chain":
      return (
        <ol className={styles.chain}>
          {panel.steps.map((s, i) => (
            <li key={s.name} className={styles.link} data-row="">
              <span className={styles.num}>{i + 1}</span>
              <strong>{s.name}</strong>
              <span>{s.owner}</span>
            </li>
          ))}
        </ol>
      );
    case "services":
      return (
        <ul className={styles.services}>
          {panel.items.map((t) => (
            <li key={t} data-row=""><a href="#contact">{t}<Arrow /></a></li>
          ))}
        </ul>
      );
    case "process":
      return (
        <ol className={styles.steps}>
          {panel.steps.map((s, i) => (
            <li key={s.title} data-row="">
              <span className={styles.big}>{i + 1}</span>
              <div>
                <strong>{s.title}</strong>
                <p>{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      );
    case "answered":
      return (
        <ul className={styles.answered}>
          {panel.items.map((it, i) => (
            <li key={it.ask} data-row="">
              <span className={styles.num} data-tick="">{i + 1}</span>
              <span>{it.ask}</span>
              <em data-out={it.out ? "" : undefined}>{it.where}</em>
            </li>
          ))}
        </ul>
      );
    case "figures":
      return (
        <dl className={styles.figures}>
          {panel.rows.map((r) => (
            <div key={r.label} data-row="">
              <dt>{r.label}</dt>
              <dd className="tnum">{r.value}</dd>
            </div>
          ))}
        </dl>
      );
  }
}
