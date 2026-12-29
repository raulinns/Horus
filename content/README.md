# Content directories

`knowledge/` is a symlink to `A003_Learning`, the Horus-Content repository (see ADR 0001). Horus only reads it. Layout, publish rules, and writing rules are in `docs/content-format.md`. The path is in `.gitignore`; CI clones Horus-Content into it.
