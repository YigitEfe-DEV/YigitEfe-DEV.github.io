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

- `assets/ascii-bg.js` + `assets/ascii.css`: animated ASCII background. Linked from `index.html`. Replaces the section videos (`/media/*` removed).
- Google Fonts loads non-blocking (`media="print"` + `onload`), so the page still renders if the font CDN is slow or blocked.
- Private repositories render as non-link cards. Repo stats were refreshed from the GitHub API (27 Nov 2026).
