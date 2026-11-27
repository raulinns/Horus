# Demos

Store each interactive demo as an ES-module plugin (`export const meta`, `export function mount(root, ctx)`). Horus bundles every `.js` file in this directory. Start from `learning-workflow/assets/demo/demo-template.js` and follow `references/demo-standard.md`.

Name each file with a lowercase slug and no sequence number, for example `bplus-tree.js`. Declare the display order in `folder.json` under `order.demos` (file names without extension). Each demo file must appear exactly once, and `laboratory.md` keeps one `##` per demo in that same order.
