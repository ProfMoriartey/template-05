import { Arrow } from "./Arrow";
import { Roll } from "./Roll";
import styles from "./ui.module.css";

type Props = {
  href: string;
  children: string;
  variant?: "solid" | "light" | "outline";
  className?: string;
};

/** A link styled as a button: a fill rises from below on hover while the label and arrow roll. */
export function Button({ href, children, variant = "solid", className }: Props) {
  return (
    <a href={href} data-roll="" className={`${styles.button} ${styles[variant]} ${className ?? ""}`}>
      <Roll>{children}</Roll>
      <span className={styles.icon}>
        <Roll><Arrow /></Roll>
      </span>
    </a>
  );
}
