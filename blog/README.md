# Blog

Static, bilingual (English and Turkish) blog for efeyigit.me. No build tools beyond Python 3.

## Add a post

1. Make a folder `blog/content/YYYY-MM-DD-slug/` (slug in English, lowercase, hyphens).
2. Put `en.md` and `tr.md` in it. Copy them from `blog/content/_template/`.
3. Optionally add `cover.jpg` (or `.png`/`.webp`), 1200×630. Without one, a cover is
   generated from the title when Pillow is installed, otherwise `/og.png` is used.
4. Run `python3 tools/build_blog.py` from the repository root.
5. Commit everything (content, generated `blog/en/`, `blog/tr/`, `blog/media/`, `sitemap.xml`) and push to `main`.

A post may exist in only one language; it then appears only in that language's list.
Add `draft: true` to the front matter to keep a post out of the build.

## What the build makes

- `/blog/en/` and `/blog/tr/`: newest first, 12 posts per page (`/page/2/` …)
- `/blog/<lang>/<slug>/`: one page per post with title, description, canonical,
  hreflang (en, tr, x-default), Open Graph and Twitter cards with the cover,
  BlogPosting and Breadcrumb JSON-LD, and a sources list
- `/blog/<lang>/tag/<tag>/`: tag pages (noindex, follow)
- `/blog/<lang>/feed.xml`: RSS
- `/sitemap.xml`: home, demos, both blog lists and every post with hreflang pairs

`/blog/` sends Turkish browsers to `/blog/tr/` and everyone else to `/blog/en/`.
The language switch on every page is remembered in the browser.
