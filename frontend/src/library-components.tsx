import type { ReactNode } from "react";
import { ArrowRight, PlusCircle } from "@phosphor-icons/react";

interface LibraryCardProps {
  href: string;
  title: string;
  metadata: string;
  icon: ReactNode;
  footer: ReactNode;
}

export function LibraryCard({ href, title, metadata, icon, footer }: LibraryCardProps) {
  return <a className="library-card" href={href}><small>{metadata}</small><h3>{title}</h3><div className="library-card-icon">{icon}</div><div className="library-card-footer"><span>{footer}</span><ArrowRight size={20} aria-hidden /></div></a>;
}

export function LibraryUploadCard({ href, destinationLabel = "without a folder" }: { href: string; destinationLabel?: string }) {
  return <a className="library-card library-card-upload" href={href}><PlusCircle size={48} weight="light" aria-hidden /><strong>Upload Markdown</strong><small>Add a local note {destinationLabel}</small></a>;
}

export function LibrarySection({ title, subtitle, count, more, children }: { title: string; subtitle?: string; count?: number; more?: string; children: ReactNode }) {
  return <section id={`library-${title.toLowerCase().replace(/\s+/g, "-")}`} className="library-section" aria-label={title}><div className="library-section-heading"><div><div><h2>{title}</h2>{subtitle && <p className="library-section-subtitle">{subtitle}</p>}</div>{count !== undefined && <span>{count}</span>}</div>{more && <a href={more} aria-label={`Show more ${title.toLowerCase()}`}>Show more <span aria-hidden>→</span></a>}</div>{children}</section>;
}
