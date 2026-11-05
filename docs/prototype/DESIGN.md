# Design system

## Direction

Read mode: a calm editorial learning workspace with restrained PKMS chrome. The first viewport must immediately show the package identity, review state, canonical learning content, and its structural context rather than a marketing header.

## Structure

- Desktop: Daftar Konten at far left; other navigation groups centered on the viewport. The panel shows current-Materi Header/Header 2 links, then a distinct Daftar Materi group. Source and provenance have a separate support view.
- Mobile: reading column first; navigation becomes a labeled drawer and source context follows the note.
- Reading measure: 65–72 characters; one document scroll.
- Graph and outline are peer views of one source, never competing navigation systems.
- A Header page contains its nested Header 2. Tampilan offers one single/all-Header switch; previous/next controls complement the optional Header tab bar. Content before the first Header and generated footnotes have supplementary pages. Only the active page mounts by default; demos require explicit start.

## Tokens

Three token layers are used: neutral primitives, semantic host tokens, and the package bridge (`--note-*`). Light and dark mappings are authored separately. Materi use blue, green, and orange accent/wash pairs, with separate dark mappings. Active Header buttons use a solid material accent; status never relies on color alone.

## Typography

Self-hosted or system-readable sans for prose and headings; mono only for code and identifiers. Body starts at 16px with 1.65–1.75 line height. Headings use restrained scale and strong spacing rather than decorative labels.

## Components

Annotation refinement: Daftar Konten shares the Materi row, at its far left; balanced side columns keep the middle tabs centered. The topbar places Horus (20px) and muted course/material context (12px) left, aligned on their shared text baseline, search and actions right. Mobile uses two compact topbar rows and horizontally scrollable tabs. Reader metadata moves to Sumber. Frontmatter and Markdown use independent native details/summary controls (44px minimum target); direct links open their ancestor disclosure and retain native keyboard focus. The reading-width slider is removed, not disabled.

Navigation, status label, diagnostic summary, source record, callout, formula block, graph, outline, diagram fallback, demo frame, raw-Markdown fallback, loading skeleton, and empty/error states share semantic tokens and focus behavior.

## Motion

Motion is limited to navigation disclosure and state replacement, respects reduced motion, and never hides initially readable content.

## Anti-goals

No gradient text, glass decoration, nested card grids, hover-only actions, artificial dashboards, decorative graphs, or branding that competes with learning content.
