# Blog

Static, bilingual (English and Turkish) blog for efeyigit.me. No build tools beyond Python 3.

## Add a post

1. Make a folder `blog/content/YYYY-MM-DD-slug/` (slug in English, lowercase, hyphens).
2. Put `en.md` and `tr.md` in it. Copy them from `blog/content/_template/`.
3. Optionally add `cover.jpg` (or `.png`/`.webp`), 1200×630. Without one, a cover is
   generated from the title when Pillow is installed, otherwise `/og.png` is used.
4. Run `python3 tools/build_blog.py` from the repository root.
5. Commit everything (content, generated `blog/en/`, `blog/tr/`, `blog/media/`, `sitemap.xml`) and push to `main`.

## Search checklist for each post

The build prints `SEO warning:` lines for anything below that is missing. Fix them before pushing.

- `title`: the headline on the page. If it is longer than 60 characters, add
  `seo_title:` with a shorter version (60 characters at most). It is used only in the
  browser tab and Google results; the page headline stays `title`.
- `description`: 70 to 160 characters. Google shows it under the title.
- `cover_alt`: what the cover image shows, in that post's language.
- `tags`: at least one.
- Every Markdown image needs alt text: `![what it shows](/blog/media/x.png)`.

Everything else (canonical, hreflang, Open Graph and Twitter cards, BlogPosting and
Breadcrumb JSON-LD, RSS, sitemap with images and lastmod) is generated.

A post may exist in only one language; it then appears only in that language's list.
Add `draft: true` to the front matter to keep a post out of the build.

## What the build makes

- `/blog/en/` and `/blog/tr/`: newest first, 12 posts per page (`/page/2/` …)
- `/blog/<lang>/<slug>/`: one page per post with title, description, canonical,
  hreflang (en, tr, x-default), Open Graph and Twitter cards with the cover,
  BlogPosting and Breadcrumb JSON-LD, and a sources list
- `/blog/<lang>/tag/<tag>/`: tag pages (noindex, follow)
- `/blog/<lang>/feed.xml`: RSS
- `/sitemap.xml`: home, demos, both blog lists and every post with hreflang pairs,
  cover images and the date each page last changed

`/blog/` sends Turkish browsers to `/blog/tr/` and everyone else to `/blog/en/`.
The language switch on every page is remembered in the browser.
