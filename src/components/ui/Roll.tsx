import type { ReactNode } from "react";
import styles from "./ui.module.css";

/**
 * Text that rolls out upward and back in from below when its nearest
 * `[data-roll]` ancestor (or itself) is hovered or focused. Pure CSS.
 */
export function Roll({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={`${styles.roll} ${className ?? ""}`}>
      <span className={styles.rollA}>{children}</span>
      <span className={styles.rollB} aria-hidden="true">{children}</span>
    </span>
  );
}
