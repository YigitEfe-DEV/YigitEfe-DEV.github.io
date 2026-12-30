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
## Changes made directly in this repo (2026-12-30)

These were made on the built files, not in `portfolio-work/site/`. Copy them into the
source before the next `pnpm build`, or the build will undo them:

- `assets/index-2026-12-30.js` (renamed from `index-BWscx2HG.js`): Blog nav item, nine newer
  projects, updated star and repo counts, private cards no longer linked, GuessThePrice links to
  its live game, contact links (blog, LinkedIn).
- `assets/tidy.css`: spacing and alignment fixes layered on the original CSS.
- `index.html`: share image, large Twitter card, RSS links, Person JSON-LD.
- New: `blog/`, `tools/build_blog.py`, `robots.txt`, `sitemap.xml`, `404.html`, `og.png`,
  `apple-touch-icon.png`, new `favicon.svg`.

## Blog

See `blog/README.md`. Add a post folder under `blog/content/`, run
`python3 tools/build_blog.py`, commit and push.
