# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Delegated: isolated React + TypeScript + Vite prototype, chosen to match the PRD frontend direction and remain independent of LearnHarness.

## Users

A single reader uses the viewer to inspect source-grounded learning packages on desktop or mobile without changing their canonical files.

## Product Purpose

Prove that a framework-neutral learning package can cross a confined, read-only importer boundary and remain understandable, traceable, and safely interactive in a browser.

## Positioning

The viewer treats canonical Markdown, provenance, graph structure, and standalone learning assets as one inspectable package while keeping derived rendering disposable and source status unchanged.

## Operating Context

The prototype consumes two local fixtures: the canonical package template and corrected k-NN package. Packages may contain metadata, references, formulas, graph structure, SVG diagrams, and standalone demos.

## Capabilities and Constraints

- Exact documented `/v1` schemas only.
- Read-only local fixtures; no generalized ingestion service.
- Raw Markdown fallback when enhanced rendering fails.
- Sandboxed demos, sanitized SVG, and package-relative path confinement.
- No authoring, authentication, collaboration, synchronization, analytics, AI chat, or production search.

## Evidence on Hand

Authoritative contracts, fixture hashes, PRD revision 2862, retained invalid forward-test evidence, corrected checker evidence, and a clean LearnHarness reference checkout are recorded in `ARCHITECTURE.md`.

## Product Principles

- Canonical bytes remain authoritative.
- Degrade locally and explain what remains trustworthy.
- Provenance and status stay visible.
- Reading quality outranks product chrome.
- Security and accessibility are properties to test, not visual claims.

## Accessibility & Inclusion

Keyboard-complete navigation, visible focus, semantic landmarks, responsive reading measure, reduced motion, light/dark contrast, accessible graph alternatives, and announced diagnostics are required.
