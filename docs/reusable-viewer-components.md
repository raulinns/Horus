# Reusable Horus viewer components

The original implemented note viewer is the visual authority. Reuse these
components rather than copying their JSX or recreating a similar navbar.
`App` and `KnowledgeApp` are working consumers of the same components.

## Viewer compositions

Import from `frontend/src/ViewerChrome.tsx`:

| Component | Responsibility | Supplied by the caller |
| --- | --- | --- |
| `ViewerChrome` | Original sticky shell, Horus/context brand and topbar; measures height for anchor offsets | Context title, brand URL, search, actions and navigation |
| `ViewerActions` | Native Display disclosure, theme action and optional Print | Theme, theme handler and reading-preference controls; `themeInDisplay` moves the theme switch into Display, `showPrint` controls Print visibility |
| `ViewerSearch` | Labelled native TextInput, / hint or clear action, result slot | Stable input ID, label, native input props/ref, results, optional clear/blur handlers |
| `ViewerNavigation` | Original centered material-navigation row | Accessible name, left/right controls and navigation links |
| `ViewerHeadingNavigation` | Original expandable heading strip | ID, accessible name, open state and links |
| `ViewerPager` | Original previous/status/next row | Accessible name, native button props, status content and optional live announcement |

Routing, fragment resolution, search filtering, preferences and persistence stay
with the caller. These components do not start fetches, mutate note data or
invent destinations. Navigation is composed from anchors/`TabLink`, not ARIA
tabs or action buttons. `ViewerSearch` forwards native input props through
`inputProps`, including `ref`, `disabled`, `readOnly` and ARIA descriptions.
Its clear button has `type="button"`, so reuse inside a form does not submit it.

The full viewer composition requires the existing `styles.css`,
`design-system/index.css` and `shell.css` entry imports. Render it under
`.app.horus-theme[data-theme]`, use `.toc-closed` when no rail is present, and
put the page inside `.viewer`. Reading content uses
`.reference-viewer.horus-reading`; do not override its typography/padding in
page CSS. Pure controls in `design-system/` remain usable without the shell.

```tsx
<ViewerChrome
  contextTitle={note.title}
  brandHref="/"
  search={<ViewerSearch
    id="note-search"
    label="Search notes"
    inputProps={{ value: query, onChange: onQueryChange }}
  >{searchResults}</ViewerSearch>}
  actions={<ViewerActions
    theme={theme}
    onThemeToggle={toggleTheme}
    settings={readingPreferences}
  />}
>
  <ViewerNavigation label="Note views" leading={contentsButton} trailing={expandButton}>
    <TabLink href={noteUrl} aria-current="page">{note.title}</TabLink>
    <TabLink href={sourceUrl}>Sources &amp; metadata</TabLink>
  </ViewerNavigation>
  <ViewerHeadingNavigation id="note-headings" label="Contents" open={contentsOpen}>
    {headingLinks}
  </ViewerHeadingNavigation>
</ViewerChrome>
```

The example assumes controlled state, handlers, URLs and rendered slots from
the consuming page. The original reader and library demonstrate real wiring.
English is the active library UI language; optional labels preserve the original
syntax fixture's text without copying component implementations.

## Library compositions

Import from `frontend/src/library-components.tsx` and load `library.css`:

- `LibraryCard`: one linked card with metadata, title, icon and footer; shared
  by note, folder and tag cards on overview and collection pages.
- `LibraryUploadCard`: dashed upload card with a circled plus; accepts the
  destination URL and destination description without knowing a router.
- `LibrarySection`: named section, count, optional Show more URL and children.

Continue using `Button`, `TextInput`, `Switch`, `Disclosure` and `TabLink` from
`design-system/` inside these compositions. No second token palette or new
global component stylesheet is required.

## Verification boundary

Unit contracts verify native semantics, labels, disabled paging, escaped card
content, clear-button behavior and caller-controlled composition. Browser tests
exercise actual flows and compare original-shell computed styles on 11 active
routes at desktop/mobile sizes. Original visual goldens are not regenerated.
Inherited small mobile targets and documented design-system accessibility gaps
are not silently changed or claimed as resolved by this refactor.
