#!/usr/bin/env node
// Puts a static copy of the rendered home page into index.html, so search engines and link
// previews that don't run JavaScript still see the headings, text and links.
// React replaces this copy when the page loads; until then it stays invisible, so nothing changes
// for visitors. Run it again after any change to the bundle or index.html:
//
//   npm install --no-save jsdom   (once; node_modules/ is ignored by git)
//   node tools/prerender_home.mjs
import { JSDOM } from "jsdom";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const indexPath = path.join(root, "index.html");
const START = "<!--prerender:start-->", END = "<!--prerender:end-->";
let page = fs.readFileSync(indexPath, "utf8");
const m = page.match(/<script type="module"[^>]*src="([^"]+)"/);
if (!m) throw new Error("no module script in index.html");
const bundle = fs.readFileSync(path.join(root, m[1].replace(/^\//, "")), "utf8");

const clean = page.replace(new RegExp(START + "[\\s\\S]*?" + END), "").replace(/<script\b[^>]*src=[^>]*><\/script>/g, "");
const dom = new JSDOM(clean, { url: "https://efeyigit.me/", pretendToBeVisual: true, runScripts: "outside-only" });
const w = dom.window;
w.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
w.fetch = () => new Promise(() => {});
w.HTMLMediaElement.prototype.play = () => Promise.resolve();
w.HTMLMediaElement.prototype.load = () => {};
w.HTMLMediaElement.prototype.pause = () => {};
w.scrollTo = () => {};
w.eval(bundle);

setTimeout(() => {
  const r = w.document.getElementById("root");
  // The copy must not download or play anything.
  r.querySelectorAll("video").forEach((v) => {
    v.removeAttribute("autoplay");
    v.removeAttribute("data-lazy-play");
    v.setAttribute("preload", "none");
    v.setAttribute("muted", "");
  });
  const html = r.innerHTML;
  if (!/<h1[\s>]/.test(html)) throw new Error("render produced no h1");
  const block = START + '<div data-prerender>' + html + "</div>" + END;
  page = page.replace(new RegExp(START + "[\\s\\S]*?" + END), "");
  page = page.replace(/<div id="root">\s*<\/div>/, '<div id="root">' + block + "</div>");
  if (!page.includes(START)) throw new Error('index.html has no <div id="root"></div>');
  fs.writeFileSync(indexPath, page);
  console.log("prerendered home: %d characters", html.length);
  process.exit(0);
}, 1500);
