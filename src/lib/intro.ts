"use client";

/** The preloader calls introDone(); sections wait with onIntro() so their entrance plays after it. */
let done = false;
const waiting = new Set<() => void>();

export function introDone() {
  if (done) return;
  done = true;
  waiting.forEach((f) => f());
  waiting.clear();
}

export function onIntro(f: () => void) {
  if (done) {
    f();
    return () => {};
  }
  waiting.add(f);
  return () => waiting.delete(f);
}
