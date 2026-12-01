import { site } from "@/content/site";

/** Wordmark: a stacked-container mark and the name. Replace per client. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={className} style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <rect x="2" y="13" width="9" height="8" fill="currentColor" />
        <rect x="13" y="13" width="9" height="8" fill="currentColor" />
        <rect x="7.5" y="3" width="9" height="8" fill="currentColor" opacity="0.55" />
      </svg>
      <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, letterSpacing: "-0.03em", fontSize: 17 }}>{site.name}</span>
    </span>
  );
}
