import { useEffect, useLayoutEffect, useRef, type ComponentProps, type MouseEventHandler, type ReactNode, type Ref } from "react";
import { CaretDown, Moon, Printer, SlidersHorizontal, Sun, X } from "@phosphor-icons/react";
import { Button, Switch, TextInput } from "./design-system";

interface ViewerChromeProps {
  /** Shown beside the brand when there is no brandControl. */
  contextTitle?: string;
  brandHref: string;
  brandLabel?: string;
  onBrandClick?: MouseEventHandler<HTMLAnchorElement>;
  brandControl?: ReactNode;
  search: ReactNode;
  actions: ReactNode;
  children: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

interface ViewerActionsProps {
  theme: "light" | "dark";
  onThemeToggle: () => void;
  settings: ReactNode;
  settingsLabel?: string;
  darkLabel?: string;
  lightLabel?: string;
  themeAriaLabel?: string;
  printLabel?: string;
  themeInDisplay?: boolean;
  showPrint?: boolean;
}

export function ViewerActions({ theme, onThemeToggle, settings, settingsLabel = "Display", darkLabel = "Dark theme", lightLabel = "Light theme", themeAriaLabel, printLabel = "Print", themeInDisplay = false, showPrint = true }: ViewerActionsProps) {
  return <div className="top-actions"><details className="reading-settings"><summary className="horus-button horus-button--toolbar" aria-label={settingsLabel}><SlidersHorizontal aria-hidden /><span className="tool-label">{settingsLabel}</span></summary><div className="reading-settings-panel">{themeInDisplay && <label className="page-mode"><span>{darkLabel}</span><Switch checked={theme === "dark"} onChange={onThemeToggle} /></label>}{settings}</div></details>{!themeInDisplay && <Button className="theme-toggle" onClick={onThemeToggle} aria-label={themeAriaLabel ?? `Switch to ${theme === "light" ? "dark" : "light"} theme`}>{theme === "light" ? <Moon aria-hidden /> : <Sun aria-hidden />}<span>{theme === "light" ? darkLabel : lightLabel}</span></Button>}{showPrint && <Button className="print-button" aria-label={printLabel} onClick={() => window.print()}><Printer aria-hidden /><span>{printLabel}</span></Button>}</div>;
}

interface ViewerSearchProps {
  id: string;
  label: string;
  inputProps: Omit<ComponentProps<typeof TextInput>, "id" | "type">;
  children?: ReactNode;
  onClear?: () => void;
  onBlur?: ComponentProps<"div">["onBlur"];
  ref?: Ref<HTMLDivElement>;
}

export function ViewerSearch({ id, label, inputProps, children, onClear, onBlur, ref }: ViewerSearchProps) {
  return <div className="top-search" ref={ref} onBlur={onBlur}><label className="visually-hidden" htmlFor={id}>{label}</label><TextInput {...inputProps} id={id} type="search" />{onClear ? <button type="button" className="viewer-search-clear" aria-label="Clear search" onClick={onClear}><X size={14} aria-hidden /></button> : <kbd className="search-shortcut" aria-hidden="true">/</kbd>}{children}</div>;
}

export function ViewerNavigation({ label, leading, trailing, children }: { label: string; leading: ReactNode; trailing: ReactNode; children: ReactNode }) {
  return <nav className="material-tabs" aria-label={label}>{leading}<div className="tab-scroll">{children}</div>{trailing}</nav>;
}

export function ViewerHeadingNavigation({ id, label, open, children }: { id?: string; label: string; open: boolean; children: ReactNode }) {
  return <nav id={id} className={open ? "heading-tabs" : undefined} hidden={!open} aria-label={label}><div>{children}</div></nav>;
}

export function ViewerPager({ label, previous, next, announce = false, children }: { label: string; previous: ComponentProps<typeof Button>; next: ComponentProps<typeof Button>; announce?: boolean; children: ReactNode }) {
  return <nav className="page-navigation" aria-label={label}><Button {...previous} variant="page" /><span aria-live={announce ? "polite" : undefined}>{children}</span><Button {...next} variant="page" /></nav>;
}

export function KnowledgeSwitcher() {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const dismiss = (event: PointerEvent) => { if (!ref.current?.contains(event.target as Node) && ref.current) ref.current.open = false; };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);
  return <details ref={ref} className="domain-switcher" onKeyDown={(event) => { if (event.key === "Escape" && ref.current?.open) { event.stopPropagation(); ref.current.open = false; ref.current.querySelector("summary")?.focus(); } }}><summary aria-label="Switch product"><span>Knowledge</span><CaretDown aria-hidden /></summary><div className="domain-menu"><p>WORKSPACE</p><a href="/knowledge" aria-current="page" onClick={() => { if (ref.current) ref.current.open = false; }}><span>Knowledge</span><small>Current</small></a><ul>{["Dashboard", "Tasks", "Projects", "Meetings", "Calendar", "Quick Capture", "Resources", "Admin"].map((label) => <li key={label}><span>{label}</span><small>Coming soon</small></li>)}</ul></div></details>;
}

export function ViewerChrome({ contextTitle, brandHref, brandLabel, onBrandClick, brandControl, search, actions, children, ref }: ViewerChromeProps) {
  const shellRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const shell = shellRef.current!;
    const updateHeight = () => shell.parentElement!.style.setProperty("--reader-nav-height", `${shell.getBoundingClientRect().height}px`);
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(shell);
    return () => observer.disconnect();
  }, []);
  return <div className="nav-shell" ref={(element) => { shellRef.current = element; if (typeof ref === "function") ref(element); else if (ref) ref.current = element; }}>
    <header className="topbar">
      {brandControl ? <div className="domain-brand"><a className="brand" href={brandHref} aria-label={brandLabel} onClick={onBrandClick}><span className="brand-name">Horus</span></a><span className="domain-divider" aria-hidden>|</span>{brandControl}</div> : <a className="brand" href={brandHref} aria-label={brandLabel} onClick={onBrandClick}><span className="brand-name">Horus</span><span className="brand-context" title={contextTitle}>| {contextTitle}</span></a>}
      {search}
      {actions}
    </header>
    {children}
  </div>;
}
