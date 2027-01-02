#!/usr/bin/env python3
"""Build the bilingual blog of efeyigit.me as plain static pages.

Posts live in blog/content/<YYYY-MM-DD>-<slug>/ with one Markdown file per
language (en.md, tr.md) and an optional cover image. Run from the repo root:

    python3 tools/build_blog.py

It writes blog/en/..., blog/tr/..., RSS feeds and the site-wide sitemap.xml.
Only the Python standard library is needed. If Pillow is installed, posts
without a cover image get a generated one; otherwise they use /og.png.
"""
import html
import json
import os
import re
import shutil
import subprocess
import sys
from datetime import datetime, timezone

SITE = "https://efeyigit.me"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BLOG = os.path.join(ROOT, "blog")
CONTENT = os.path.join(BLOG, "content")
MEDIA = os.path.join(BLOG, "media")
PER_PAGE = 12
LANGS = ("en", "tr")
AUTHOR = "Efe Yiğit Kaya"
SAME_AS = ["https://github.com/YigitEfe-DEV", "https://www.linkedin.com/in/efe-yigit-kaya-250392271/"]
PERSON = {"@type": "Person", "@id": SITE + "/#person", "name": AUTHOR, "url": SITE + "/", "sameAs": SAME_AS}
SUFFIX = " · efeyigit.me"
TITLE_MAX = 60      # longer <title> text gets cut in search results
DESC_RANGE = (70, 160)
WARNINGS = []

T = {
    "en": {
        "locale": "en_US", "blog": "Blog", "title": "Blog: daily tech news, explained",
        "desc": "Short daily posts on developer tools, AI, open source and Stellar, with sources.",
        "home": "Home", "projects": "Projects", "newer": "Newer posts", "older": "Older posts",
        "page": "Page", "empty": "The first posts are on their way.", "read": "Read",
        "sources": "Sources", "tag": "Tag", "all": "All posts", "other": "Türkçe",
        "back": "Back to the blog", "published": "Published", "updated": "Updated",
        "minutes": "min read", "eyebrow": "Daily notes", "rss": "RSS",
        "lead": "Four short posts a day on what is happening in developer tools, AI and open source, with links to the sources.",
        "months": ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    },
    "tr": {
        "locale": "tr_TR", "blog": "Blog", "title": "Blog: günlük teknoloji haberleri, sade anlatımla",
        "desc": "Geliştirici araçları, yapay zekâ, açık kaynak ve Stellar üzerine kaynaklı kısa günlük yazılar.",
        "home": "Ana sayfa", "projects": "Projeler", "newer": "Daha yeni yazılar", "older": "Daha eski yazılar",
        "page": "Sayfa", "empty": "İlk yazılar yolda.", "read": "Oku",
        "sources": "Kaynaklar", "tag": "Etiket", "all": "Tüm yazılar", "other": "English",
        "back": "Bloga dön", "published": "Yayın", "updated": "Güncelleme",
        "minutes": "dk okuma", "eyebrow": "Günlük notlar", "rss": "RSS",
        "lead": "Geliştirici araçları, yapay zekâ ve açık kaynak dünyasında olanlar üzerine günde dört kısa yazı, kaynak linkleriyle.",
        "months": ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"],
    },
}

esc = lambda s: html.escape(str(s), quote=True)


# ---------- front matter and Markdown ----------

def parse_front_matter(text):
    meta, body = {}, text
    if text.startswith("---"):
        end = text.find("\n---", 3)
        if end != -1:
            head, body = text[3:end], text[end + 4:]
            key = None
            for line in head.splitlines():
                if not line.strip():
                    continue
                if line.lstrip().startswith("- ") and key:
                    meta.setdefault(key, [])
                    if isinstance(meta[key], list):
                        meta[key].append(line.strip()[2:].strip())
                    continue
                if ":" in line:
                    key, val = line.split(":", 1)
                    key, val = key.strip(), val.strip()
                    if val.startswith("[") and val.endswith("]"):
                        meta[key] = [v.strip().strip("'\"") for v in val[1:-1].split(",") if v.strip()]
                    elif val == "":
                        meta[key] = []
                    else:
                        meta[key] = val.strip("'\"")
    return meta, body.lstrip("\n")


def safe_url(url):
    url = url.strip()
    if re.match(r"^(https?://|/|#|mailto:)", url) or not re.match(r"^[a-zA-Z][a-zA-Z0-9+.-]*:", url):
        return url
    return "#"


def inline(text):
    codes = []

    def keep_code(m):
        codes.append("<code>" + esc(m.group(1)) + "</code>")
        return "\x00%d\x00" % (len(codes) - 1)

    text = re.sub(r"`([^`]+)`", keep_code, text)
    text = esc(text)
    text = re.sub(r"!\[([^\]]*)\]\(([^)\s]+)\)",
                  lambda m: '<img src="%s" alt="%s" loading="lazy" decoding="async">' % (esc(safe_url(html.unescape(m.group(2)))), m.group(1)), text)

    def link(m):
        href = safe_url(html.unescape(m.group(2)))
        ext = href.startswith("http") and not href.startswith(SITE)
        rel = ' rel="noopener" target="_blank"' if ext else ""
        return '<a href="%s"%s>%s</a>' % (esc(href), rel, m.group(1))

    text = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", link, text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", text)
    return re.sub(r"\x00(\d+)\x00", lambda m: codes[int(m.group(1))], text)


def markdown(md):
    out, para, lst, quote = [], [], None, []
    lines = md.replace("\r\n", "\n").split("\n")
    i = 0

    def flush():
        nonlocal para, lst, quote
        if para:
            out.append("<p>" + inline(" ".join(para)) + "</p>")
            para = []
        if lst:
            tag, items = lst[0], lst[1]
            start = lst[2] if len(lst) > 2 else 1
            attr = ' start="%d"' % start if tag == "ol" and start != 1 else ""
            out.append("<%s%s>%s</%s>" % (tag, attr, "".join("<li>" + inline(x) + "</li>" for x in items), tag))
            lst = None
        if quote:
            out.append("<blockquote><p>" + inline(" ".join(quote)) + "</p></blockquote>")
            quote = []

    while i < len(lines):
        line = lines[i]
        s = line.strip()
        if s.startswith("```"):
            flush()
            j = i + 1
            code = []
            while j < len(lines) and not lines[j].strip().startswith("```"):
                code.append(lines[j])
                j += 1
            out.append("<pre><code>" + esc("\n".join(code)) + "</code></pre>")
            i = j + 1
            continue
        if not s:
            flush()
        elif re.match(r"^#{2,4} ", s):
            flush()
            level = len(s.split(" ")[0])
            text = s[level + 1:]
            anchor = re.sub(r"[^a-z0-9ğüşıöç]+", "-", text.lower()).strip("-")
            out.append('<h%d id="%s">%s</h%d>' % (level, esc(anchor), inline(text), level))
        elif s.startswith("> "):
            if para or lst:
                flush()
            quote.append(s[2:])
        elif re.match(r"^[-*] ", s) or re.match(r"^\d+\. ", s):
            tag = "ol" if s[0].isdigit() else "ul"
            if para or quote or (lst and lst[0] != tag):
                flush()
            if not lst:
                lst = (tag, [], int(s.split(".")[0]) if tag == "ol" else 1)
            lst[1].append(re.sub(r"^([-*]|\d+\.) ", "", s))
        elif s in ("---", "***"):
            flush()
            out.append("<hr>")
        else:
            if lst or quote:
                flush()
            para.append(s)
        i += 1
    flush()
    return "\n".join(out)


def plain(md):
    t = re.sub(r"```.*?```", " ", md, flags=re.S)
    t = re.sub(r"!\[[^\]]*\]\([^)]*\)", " ", t)
    t = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", t)
    t = re.sub(r"[#>*`_-]", " ", t)
    return re.sub(r"\s+", " ", t).strip()


# ---------- posts ----------

def parse_date(value):
    value = (value or "").strip()
    for fmt in ("%Y-%m-%dT%H:%M:%S%z", "%Y-%m-%dT%H:%M%z", "%Y-%m-%d %H:%M%z", "%Y-%m-%d"):
        try:
            d = datetime.strptime(value.replace("Z", "+0000").replace("+03:00", "+0300").replace("+00:00", "+0000"), fmt)
            return d if d.tzinfo else d.replace(hour=9, tzinfo=timezone.utc)
        except ValueError:
            pass
    raise ValueError("bad date: %r" % value)


def slugify(s):
    s = s.lower()
    for a, b in (("ç", "c"), ("ğ", "g"), ("ı", "i"), ("ö", "o"), ("ş", "s"), ("ü", "u")):
        s = s.replace(a, b)
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def load_posts():
    posts = []
    if not os.path.isdir(CONTENT):
        return posts
    for folder in sorted(os.listdir(CONTENT)):
        path = os.path.join(CONTENT, folder)
        if not os.path.isdir(path) or folder.startswith(("_", ".")):
            continue
        m = re.match(r"^(\d{4}-\d{2}-\d{2})-(.+)$", folder)
        if not m:
            print("skip (folder must be YYYY-MM-DD-slug):", folder, file=sys.stderr)
            continue
        cover = None
        for name in sorted(os.listdir(path)):
            if re.match(r"^cover\.(jpe?g|png|webp)$", name, re.I):
                cover = os.path.join(path, name)
        langs = {}
        for lang in LANGS:
            f = os.path.join(path, lang + ".md")
            if not os.path.exists(f):
                continue
            meta, body = parse_front_matter(open(f, encoding="utf-8").read())
            if str(meta.get("draft", "")).lower() == "true":
                continue
            if not meta.get("title"):
                print("skip (no title):", f, file=sys.stderr)
                continue
            date = parse_date(meta.get("date") or m.group(1))
            text = plain(body)
            tags = meta.get("tags") or []
            if isinstance(tags, str):
                tags = [t.strip() for t in tags.split(",") if t.strip()]
            sources = []
            for src in meta.get("sources") or []:
                name, _, url = src.partition("|")
                if url.strip().startswith("http"):
                    sources.append((name.strip() or url.strip(), url.strip()))
            desc = (meta.get("description") or "").strip()
            where = "%s/%s.md" % (folder, lang)
            seo_title = (meta.get("seo_title") or meta["title"]).strip()
            if len(seo_title) > TITLE_MAX:
                warn("%s: %s is %d characters; search results show about %d (add a shorter seo_title)"
                     % (where, "seo_title" if meta.get("seo_title") else "title", len(seo_title), TITLE_MAX))
            if not desc:
                warn("%s: no description; the first 155 characters of the text are used" % where)
            elif not DESC_RANGE[0] <= len(desc) <= DESC_RANGE[1]:
                warn("%s: description is %d characters; aim for %d-%d" % (where, len(desc), *DESC_RANGE))
            if not meta.get("cover_alt"):
                warn("%s: no cover_alt; the title is used as the cover's alt text" % where)
            if re.search(r"!\[\s*\]\(", body):
                warn("%s: an image has empty alt text" % where)
            if not (meta.get("tags") or []):
                warn("%s: no tags" % where)
            langs[lang] = {
                "lang": lang, "title": meta["title"], "seo_title": seo_title, "body": markdown(body), "text": text,
                "description": (meta.get("description") or text[:155]).strip(),
                "date": date, "updated": parse_date(meta["updated"]) if meta.get("updated") else date,
                "tags": [slugify(t) for t in tags if slugify(t)], "tag_names": tags,
                "cover_alt": meta.get("cover_alt") or meta["title"], "sources": sources,
                "minutes": max(1, round(len(text.split()) / 200)),
            }
        if langs:
            posts.append({"slug": m.group(2), "folder": path, "cover": cover, "langs": langs,
                          "date": max(p["date"] for p in langs.values())})
    posts.sort(key=lambda p: p["date"], reverse=True)
    return posts


def make_cover(post, title):
    os.makedirs(MEDIA, exist_ok=True)
    if post["cover"]:
        ext = os.path.splitext(post["cover"])[1].lower()
        dest = os.path.join(MEDIA, post["slug"] + ext)
        shutil.copyfile(post["cover"], dest)
        return "/blog/media/" + post["slug"] + ext
    dest = os.path.join(MEDIA, post["slug"] + ".png")
    if os.path.exists(dest):
        return "/blog/media/" + post["slug"] + ".png"
    try:
        from PIL import Image, ImageDraw, ImageFont
    except ImportError:
        return "/og.png"
    serif = next((f for f in ("/usr/share/fonts/truetype/liberation/LiberationSerif-Italic.ttf",
                              "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf") if os.path.exists(f)), None)
    if not serif:
        return "/og.png"
    im = Image.new("RGB", (1200, 630), (0, 0, 0))
    d = ImageDraw.Draw(im)
    for r in range(380, 0, -20):
        g = int(26 * (1 - r / 380))
        d.ellipse([900 - r, 120 - r, 900 + r, 120 + r], fill=(g, g, g + 6))
    font = ImageFont.truetype(serif, 76)
    words, lines, cur = title.split(), [], ""
    for w in words:
        test = (cur + " " + w).strip()
        if d.textlength(test, font=font) > 1040 and cur:
            lines.append(cur)
            cur = w
        else:
            cur = test
    lines.append(cur)
    lines = lines[:4]
    y = 560 - len(lines) * 86
    for ln in lines:
        d.text((80, y), ln, font=font, fill=(255, 255, 255))
        y += 86
    small = ImageFont.truetype(serif, 34)
    d.text((80, 64), "efeyigit.me/blog", font=small, fill=(170, 170, 170))
    im.save(dest, optimize=True)
    return "/blog/media/" + post["slug"] + ".png"


# ---------- HTML ----------

def page_title(title):
    """Search result title: add the site name only when it still fits."""
    return title + SUFFIX if len(title + SUFFIX) <= TITLE_MAX else title


def warn(msg):
    WARNINGS.append(msg)


def fmt_date(d, lang):
    return "%d %s %d" % (d.day, T[lang]["months"][d.month - 1], d.year)


def iso(d):
    return d.isoformat()


def head(lang, title, desc, url, alt_urls, image, kind="website", extra="", og_title=None, image_alt=None):
    alts = "".join('<link rel="alternate" hreflang="%s" href="%s">' % (l, esc(SITE + u)) for l, u in alt_urls.items())
    if "en" in alt_urls:
        alts += '<link rel="alternate" hreflang="x-default" href="%s">' % esc(SITE + alt_urls["en"])
    img = image if image.startswith("http") else SITE + image
    other = "tr" if lang == "en" else "en"
    og_title = og_title or title
    img_alt = ('\n<meta property="og:image:alt" content="%s">\n<meta name="twitter:image:alt" content="%s">' % (esc(image_alt), esc(image_alt))) if image_alt else ""
    alt_locale = ('\n<meta property="og:locale:alternate" content="%s">' % T[other]["locale"]) if other in alt_urls else ""
    return f"""<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#000000">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="author" content="{AUTHOR}">
<link rel="canonical" href="{esc(SITE + url)}">
{alts}
<meta property="og:type" content="{kind}">
<meta property="og:site_name" content="efeyigit.me">
<meta property="og:title" content="{esc(og_title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{esc(SITE + url)}">
<meta property="og:image" content="{esc(img)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">{img_alt}
<meta property="og:locale" content="{T[lang]['locale']}">{alt_locale}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(og_title)}">
<meta name="twitter:description" content="{esc(desc)}">
<meta name="twitter:image" content="{esc(img)}">
<link rel="alternate" type="application/rss+xml" title="efeyigit.me blog ({lang})" href="{SITE}/blog/{lang}/feed.xml">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Barlow:ital,wght@0,300;0,400;0,500;0,600;1,300&display=swap">
<link rel="stylesheet" href="/blog/blog.css">
{extra}
<script>matchMedia("(prefers-reduced-motion: reduce)").matches||document.documentElement.classList.add("motion")</script>
<script src="/blog/lang.js" defer></script>
</head>
<body data-lang="{lang}" data-alt="{esc(alt_urls.get(other, '/blog/' + other + '/'))}">
<a class="skip" href="#main">{'Skip to content' if lang == 'en' else 'İçeriğe geç'}</a>
"""


def nav(lang, alt_url):
    t = T[lang]
    other = "tr" if lang == "en" else "en"
    return f"""<header class="nav"><div class="nav__capsule">
<a class="nav__brand" href="/" aria-label="Efe Yiğit Kaya">Efe</a>
<nav class="nav__links" aria-label="{t['blog']}">
<a href="/">{t['home']}</a><a href="/#projects">{t['projects']}</a><a href="/blog/{lang}/" aria-current="page">{t['blog']}</a>
</nav>
<a class="nav__lang" href="{esc(alt_url)}" hreflang="{other}" lang="{other}" data-set-lang="{other}">{t['other']}</a>
</div></header>
"""


def footer(lang):
    return f"""<footer class="foot"><p>© {datetime.now().year} {AUTHOR}. Built and shipped from Eskişehir.</p>
<nav aria-label="Footer"><a href="https://github.com/YigitEfe-DEV">GitHub</a><a href="/blog/{lang}/feed.xml">{T[lang]['rss']}</a><a href="/">efeyigit.me</a></nav></footer>
</body>
</html>
"""


def card(p, lang):
    v = p["langs"][lang]
    t = T[lang]
    tags = "".join('<a class="tag" href="/blog/%s/tag/%s/">%s</a>' % (lang, esc(s), esc(n)) for s, n in zip(v["tags"], v["tag_names"]))
    return f"""<li class="card glass">
<a class="card__cover" href="/blog/{lang}/{esc(p['slug'])}/" tabindex="-1" aria-hidden="true"><img src="{esc(p['cover_url'])}" alt="" width="1200" height="630" loading="lazy" decoding="async"></a>
<div class="card__body">
<p class="meta"><time datetime="{iso(v['date'])}">{fmt_date(v['date'], lang)}</time> · {v['minutes']} {t['minutes']}</p>
<h2 class="card__title"><a href="/blog/{lang}/{esc(p['slug'])}/">{esc(v['title'])}</a></h2>
<p class="card__desc">{esc(v['description'])}</p>
<div class="tags">{tags}</div>
</div></li>"""


def list_page(lang, posts, page, pages, base, heading, lead, alt_base, alternates=True):
    t = T[lang]
    url = base if page == 1 else "%spage/%d/" % (base, page)
    alt = alt_base if page == 1 else "%spage/%d/" % (alt_base, page)
    title = heading if page == 1 else "%s · %s %d" % (heading, t["page"], page)
    extra = ""
    if page > 1:
        extra += '<link rel="prev" href="%s">' % esc(SITE + (base if page == 2 else "%spage/%d/" % (base, page - 1)))
    if page < pages:
        extra += '<link rel="next" href="%s">' % esc(SITE + "%spage/%d/" % (base, page + 1))
    ld = {"@context": "https://schema.org", "@type": "Blog", "@id": SITE + "/blog/%s/#blog" % lang, "name": heading,
          "description": t["desc"], "url": SITE + url, "inLanguage": lang, "author": PERSON, "publisher": PERSON,
          "blogPost": [{"@type": "BlogPosting", "headline": p["langs"][lang]["title"][:110],
                        "url": SITE + "/blog/%s/%s/" % (lang, p["slug"]),
                        "datePublished": iso(p["langs"][lang]["date"]),
                        "dateModified": iso(p["langs"][lang]["updated"])} for p in posts]}
    extra += '<script type="application/ld+json">%s</script>' % json.dumps(ld, ensure_ascii=False)
    # Tag pages are noindex and have no matching page in the other language, so they get no hreflang.
    alts = {lang: url, ("tr" if lang == "en" else "en"): alt} if alternates else {}
    out = head(lang, page_title(title), t["desc"], url, alts, "/og.png", extra=extra, og_title=title)
    out += nav(lang, alt)
    out += f"""<main id="main" class="wrap">
<section class="intro"><p class="eyebrow">{t['eyebrow']}</p><h1>{esc(heading)}</h1><p class="lead">{esc(lead)}</p></section>
"""
    if posts:
        out += '<ul class="grid" role="list">' + "".join(card(p, lang) for p in posts) + "</ul>"
    else:
        out += '<p class="empty glass">%s</p>' % t["empty"]
    if pages > 1:
        out += '<nav class="pager" aria-label="%s">' % t["page"]
        if page > 1:
            out += '<a class="btn" href="%s">← %s</a>' % (base if page == 2 else "%spage/%d/" % (base, page - 1), t["newer"])
        out += '<span>%s %d / %d</span>' % (t["page"], page, pages)
        if page < pages:
            out += '<a class="btn" href="%spage/%d/">%s →</a>' % (base, page + 1, t["older"])
        out += "</nav>"
    out += "</main>" + footer(lang)
    return url, out


def post_page(p, lang):
    v = p["langs"][lang]
    t = T[lang]
    url = "/blog/%s/%s/" % (lang, p["slug"])
    alts = {l: "/blog/%s/%s/" % (l, p["slug"]) for l in p["langs"]}
    other = "tr" if lang == "en" else "en"
    alt_url = alts.get(other, "/blog/%s/" % other)
    ld = {
        "@context": "https://schema.org", "@type": "BlogPosting", "headline": v["title"][:110],
        "description": v["description"], "image": [SITE + p["cover_url"] if p["cover_url"].startswith("/") else p["cover_url"]],
        "datePublished": iso(v["date"]), "dateModified": iso(v["updated"]), "inLanguage": lang,
        "author": PERSON, "publisher": PERSON, "url": SITE + url,
        "mainEntityOfPage": {"@type": "WebPage", "@id": SITE + url},
        "isPartOf": {"@type": "Blog", "@id": SITE + "/blog/%s/#blog" % lang, "name": t["title"], "url": SITE + "/blog/%s/" % lang},
        "keywords": ", ".join(v["tag_names"]), "wordCount": len(v["text"].split()),
    }
    if lang != "en" and "en" in alts:
        ld["translationOfWork"] = {"@type": "BlogPosting", "url": SITE + alts["en"], "inLanguage": "en"}
    elif lang == "en" and other in alts:
        ld["workTranslation"] = {"@type": "BlogPosting", "url": SITE + alts[other], "inLanguage": other}
    if v["sources"]:
        ld["citation"] = [u for _, u in v["sources"]]
    crumbs = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "efeyigit.me", "item": SITE + "/"},
        {"@type": "ListItem", "position": 2, "name": t["blog"], "item": SITE + "/blog/%s/" % lang},
        {"@type": "ListItem", "position": 3, "name": v["title"], "item": SITE + url}]}
    extra = (f'<meta property="article:published_time" content="{iso(v["date"])}">'
             f'<meta property="article:modified_time" content="{iso(v["updated"])}">'
             + "".join('<meta property="article:tag" content="%s">' % esc(n) for n in v["tag_names"])
             + '<script type="application/ld+json">%s</script>' % json.dumps(ld, ensure_ascii=False)
             + '<script type="application/ld+json">%s</script>' % json.dumps(crumbs, ensure_ascii=False))
    out = head(lang, page_title(v["seo_title"]), v["description"], url, alts, p["cover_url"], "article", extra,
               og_title=v["title"], image_alt=v["cover_alt"])
    out += nav(lang, alt_url)
    tags = "".join('<a class="tag" href="/blog/%s/tag/%s/">%s</a>' % (lang, esc(s), esc(n)) for s, n in zip(v["tags"], v["tag_names"]))
    sources = ""
    if v["sources"]:
        sources = '<section class="sources glass"><h2>%s</h2><ul>%s</ul></section>' % (
            t["sources"], "".join('<li><a href="%s" rel="noopener" target="_blank">%s</a></li>' % (esc(u), esc(n)) for n, u in v["sources"]))
    updated = ""
    if v["updated"].date() != v["date"].date():
        updated = ' · %s <time datetime="%s">%s</time>' % (t["updated"], iso(v["updated"]), fmt_date(v["updated"], lang))
    out += f"""<main id="main" class="wrap narrow">
<nav class="crumbs" aria-label="Breadcrumb"><a href="/blog/{lang}/">← {t['back']}</a></nav>
<article class="post">
<header>
<p class="meta"><time datetime="{iso(v['date'])}">{fmt_date(v['date'], lang)}</time>{updated} · {v['minutes']} {t['minutes']}</p>
<h1>{esc(v['title'])}</h1>
<p class="lead">{esc(v['description'])}</p>
<div class="tags">{tags}</div>
</header>
<figure class="cover glass"><img src="{esc(p['cover_url'])}" alt="{esc(v['cover_alt'])}" width="1200" height="630" fetchpriority="high" decoding="async"></figure>
<div class="prose">
{v['body']}
</div>
{sources}
</article>
</main>
"""
    out += footer(lang)
    return url, out


def rss(lang, posts):
    t = T[lang]
    items = ""
    for p in posts[:30]:
        v = p["langs"][lang]
        link = "%s/blog/%s/%s/" % (SITE, lang, p["slug"])
        cats = "".join("<category>%s</category>" % esc(n) for n in v["tag_names"])
        items += ("<item><title>%s</title><link>%s</link><guid isPermaLink=\"true\">%s</guid><pubDate>%s</pubDate><description>%s</description>%s</item>"
                  % (esc(v["title"]), link, link, rfc822(v["date"]), esc(v["description"]), cats))
    built = rfc822(max((p["langs"][lang]["updated"] for p in posts), default=datetime.now(timezone.utc)))
    return ('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>efeyigit.me · %s</title><link>%s/blog/%s/</link>'
            '<atom:link href="%s/blog/%s/feed.xml" rel="self" type="application/rss+xml"/>'
            '<description>%s</description><language>%s</language><lastBuildDate>%s</lastBuildDate>%s</channel></rss>\n'
            % (t["blog"], SITE, lang, SITE, lang, esc(t["desc"]), lang, built, items))


def rfc822(d):
    return d.strftime("%a, %d %b %Y %H:%M:%S %z")


def git_date(*paths):
    """Date of the last commit that touched any of these paths (YYYY-MM-DD), or None."""
    try:
        out = subprocess.run(["git", "-C", ROOT, "log", "-1", "--format=%cs", "--"] + list(paths),
                             capture_output=True, text=True, timeout=20).stdout.strip()
        return out or None
    except (OSError, subprocess.SubprocessError):
        return None


def write(path, text):
    full = os.path.join(ROOT, path.lstrip("/"))
    if full.endswith("/"):
        full = os.path.join(full, "index.html")
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f:
        f.write(text)


def main():
    posts = load_posts()
    for p in posts:
        first = p["langs"].get("en") or p["langs"].get("tr")
        p["cover_url"] = make_cover(p, first["title"])

    for lang in LANGS:
        out_dir = os.path.join(BLOG, lang)
        if os.path.isdir(out_dir):
            shutil.rmtree(out_dir)

    urls = []  # (url, lastmod, {lang: url})
    for lang in LANGS:
        t = T[lang]
        other = "tr" if lang == "en" else "en"
        mine = [p for p in posts if lang in p["langs"]]
        pages = max(1, -(-len(mine) // PER_PAGE))
        for n in range(1, pages + 1):
            u, text = list_page(lang, mine[(n - 1) * PER_PAGE:n * PER_PAGE], n, pages, "/blog/%s/" % lang, t["title"], t["lead"], "/blog/%s/" % other)
            write(u, text)
            if n == 1:
                urls.append((u, max(p["langs"][lang]["updated"] for p in mine) if mine else None, {"en": "/blog/en/", "tr": "/blog/tr/"}, None))
        tags = {}
        for p in mine:
            v = p["langs"][lang]
            for s, name in zip(v["tags"], v["tag_names"]):
                tags.setdefault(s, (name, []))[1].append(p)
        for s, (name, tagged) in tags.items():
            tp = max(1, -(-len(tagged) // PER_PAGE))
            for n in range(1, tp + 1):
                base = "/blog/%s/tag/%s/" % (lang, s)
                u, text = list_page(lang, tagged[(n - 1) * PER_PAGE:n * PER_PAGE], n, tp, base, "%s: %s" % (t["tag"], name), t["lead"], "/blog/%s/" % other, alternates=False)
                write(u, text.replace('<meta name="author"', '<meta name="robots" content="noindex, follow">\n<meta name="author"', 1))
        for p in mine:
            u, text = post_page(p, lang)
            write(u, text)
            urls.append((u, p["langs"][lang]["updated"], {l: "/blog/%s/%s/" % (l, p["slug"]) for l in p["langs"]}, p["cover_url"]))
        write("/blog/%s/feed.xml" % lang, rss(lang, mine))

    write("/blog/posts.json", json.dumps([{"slug": p["slug"], "date": iso(p["date"]), "langs": sorted(p["langs"]),
                                             "title": {l: v["title"] for l, v in p["langs"].items()}} for p in posts], ensure_ascii=False, indent=1) + "\n")

    # lastmod is when the page last changed, not the day of the build.
    home = git_date("index.html", "assets", "media") or datetime.now(timezone.utc).date().isoformat()
    sm = ['<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
          "<url><loc>%s/</loc><lastmod>%s</lastmod><image:image><image:loc>%s/og.png</image:loc></image:image></url>" % (SITE, home, SITE)]
    for demo in ("connectworld", "guesstheprice", "siko"):
        lm = git_date(demo)
        sm.append("<url><loc>%s/%s/</loc>%s</url>" % (SITE, demo, "<lastmod>%s</lastmod>" % lm if lm else ""))
    sm.append("<url><loc>%s/deadzones/</loc></url>" % SITE)  # served from the deadzones repository
    for u, lastmod, alts, image in urls:
        links = "".join('<xhtml:link rel="alternate" hreflang="%s" href="%s%s"/>' % (l, SITE, a) for l, a in sorted(alts.items()))
        if "en" in alts:
            links += '<xhtml:link rel="alternate" hreflang="x-default" href="%s%s"/>' % (SITE, alts["en"])
        lm = "<lastmod>%s</lastmod>" % lastmod.date().isoformat() if lastmod else ""
        img = "<image:image><image:loc>%s</image:loc></image:image>" % esc(SITE + image if image.startswith("/") else image) if image else ""
        sm.append("<url><loc>%s%s</loc>%s%s%s</url>" % (SITE, u, lm, links, img))
    sm.append("</urlset>")
    write("/sitemap.xml", "\n".join(sm) + "\n")
    for w in WARNINGS:
        print("SEO warning:", w, file=sys.stderr)
    print("built %d posts (%s)" % (len(posts), ", ".join("%s: %d" % (l, sum(1 for p in posts if l in p["langs"])) for l in LANGS)))


if __name__ == "__main__":
    main()
