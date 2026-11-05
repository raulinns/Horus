import type { ComponentProps, ReactNode } from "react";

type ButtonProps = ComponentProps<"button"> & { variant?: "toolbar" | "page" };

export function Button({ variant = "toolbar", type = "button", className = "", ...props }: ButtonProps) {
  return <button {...props} type={type} className={`horus-button horus-button--${variant} ${className}`.trim()} />;
}

export function TextInput({ className = "", ...props }: ComponentProps<"input">) {
  return <input {...props} className={`horus-input ${className}`.trim()} />;
}

export function Switch({ className = "", ...props }: Omit<ComponentProps<"input">, "type" | "role">) {
  return <input {...props} type="checkbox" role="switch" className={`horus-switch ${className}`.trim()} />;
}

type DisclosureProps = ComponentProps<"details"> & {
  summary: ReactNode;
  summaryId?: string;
  summaryClassName?: string;
  summaryLabel?: string;
};

export function Disclosure({ summary, summaryId, summaryClassName, summaryLabel, children, className = "", ...props }: DisclosureProps) {
  return <details {...props} className={`horus-disclosure ${className}`.trim()}>
    <summary id={summaryId} className={summaryClassName} aria-label={summaryLabel}>{summary}</summary>
    {children}
  </details>;
}

type TabLinkProps = ComponentProps<"a"> & { tone?: "neutral" | "blue" };

export function TabLink({ tone = "neutral", className = "", ...props }: TabLinkProps) {
  return <a {...props} className={`horus-tab horus-tab--${tone} ${className}`.trim()} />;
}
