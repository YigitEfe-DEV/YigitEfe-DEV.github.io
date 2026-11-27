# efeyigit.me

Personal portfolio source for [efeyigit.me](https://efeyigit.me), served via GitHub Pages.

Source builds at [`portfolio-work/site/`](https://github.com/YigitEfe-DEV) — Vite + React + TypeScript. This repository carries the built artifact only.

## Updating

```bash
cd /path/to/portfolio-work/site
pnpm build       # → dist/
# then sync dist/* into this repo's root, commit, and push to main.
```

GitHub Pages automatically publishes `main` to `efeyigit.me` thanks to the `CNAME` file at the repo root.
## Post-build additions (Nov 2026)

These live outside the Vite build. Re-apply them after the next `dist/` sync:

- `assets/battle.js`: ASCII samurai duel rendered on a fixed canvas behind the page (vector scene converted to characters each frame). Honours `prefers-reduced-motion`, pauses in hidden tabs, and dims on scroll.
- `assets/theme.css`: self-hosted Geist / Geist Mono (`assets/fonts/`, SIL OFL), typography overrides, hero layout (copy left, duel right on wide screens), private-repo card fixes.
- `index.html` links both files and preloads the fonts. Google Fonts is no longer used.
- Section videos (`/media/*`) were removed. Private repositories render as non-link cards. Repo stats were refreshed from the GitHub API (27 Nov 2026).
