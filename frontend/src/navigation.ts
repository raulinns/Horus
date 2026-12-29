import type { MouseEvent } from "react";

/** A fragment as text; a malformed percent sign stays as it is written. */
export const decodeFragment = (value: string) => { try { return decodeURIComponent(value); } catch { return value; } };

/** Opens the folds around the target, scrolls to it and moves the focus there. A link keeps its place in the Tab order. */
export function revealTarget(target: HTMLElement) {
  for (let ancestor: HTMLElement | null = target; ancestor; ancestor = ancestor.parentElement) {
    if (ancestor instanceof HTMLDetailsElement) ancestor.open = true;
  }
  target.scrollIntoView({ block: "start", behavior: "instant" });
  if (!target.matches("a[href], button, input, select, textarea, summary, [tabindex]")) target.tabIndex = -1;
  target.focus({ preventScroll: true });
}

/** A click that should navigate inside the page: no modifier key and not another mouse button. */
export const plainClick = (event: MouseEvent) => event.button === 0 && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey;
