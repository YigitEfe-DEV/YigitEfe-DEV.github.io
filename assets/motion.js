// Plays each section's entrance animation when it scrolls into view.
// The page is rendered by React after load, so new nodes are picked up as they appear.
(function () {
  if (!window.matchMedia || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    document.documentElement.classList.remove("motion");
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

  function scan(root) {
    (root.querySelectorAll ? root : document).querySelectorAll(".rise:not(.is-in), .rise-still:not(.is-in)").forEach(function (el) {
      if (el.closest(".hero")) { el.classList.add("is-in"); return; }
      if (el.dataset.motion) return;
      el.dataset.motion = "1";
      io.observe(el);
    });
    document.querySelectorAll(".projects__grid > li").forEach(function (li, i) {
      var card = li.firstElementChild;
      if (card) card.style.setProperty("--i", String(i % 3));
    });
  }

  var queued = false;
  new MutationObserver(function () {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; scan(document); });
  }).observe(document.documentElement, { childList: true, subtree: true });
  scan(document);

  // Selected work: sticky stack where each project slides over the one before it.
  var work = null, cards = [], ticking = false;
  function px(v) { return parseFloat(v) || 0; }
  function setupStack() {
    work = document.getElementById("work");
    if (!work) return false;
    cards = Array.prototype.slice.call(work.querySelectorAll(".feature"));
    if (cards.length < 2) return false;
    cards.forEach(function (c, i) {
      c.style.setProperty("--k", String(i));
      var text = c.querySelector(".feature__text");
      if (text && !text.querySelector(".stack-count")) {
        var n = document.createElement("span");
        n.className = "stack-count";
        n.setAttribute("aria-hidden", "true");
        n.textContent = String(i + 1).padStart(2, "0") + " / " + String(cards.length).padStart(2, "0");
        text.insertBefore(n, text.firstChild);
      }
    });
    fitStack();
    return true;
  }
  function fitStack() {
    if (!work) return;
    work.classList.add("stack-on");
    var top = px(getComputedStyle(cards[0]).top);
    var fits = innerWidth >= 900 && cards.every(function (c) { return c.offsetHeight + top + 24 <= innerHeight; });
    work.classList.toggle("stack-on", fits);
    if (!fits) cards.forEach(function (c) { c.style.transform = ""; c.style.filter = ""; });
    update();
  }
  function update() {
    ticking = false;
    if (!work || !work.classList.contains("stack-on")) return;
    for (var i = 0; i < cards.length - 1; i++) {
      var c = cards[i], next = cards[i + 1];
      var stuck = px(getComputedStyle(c).top);
      var h = c.offsetHeight;
      var covered = (stuck + h - next.getBoundingClientRect().top) / h;
      covered = Math.max(0, Math.min(1, covered));
      c.style.transform = covered ? "scale(" + (1 - covered * 0.06).toFixed(4) + ")" : "";
      c.style.filter = covered ? "brightness(" + (1 - covered * 0.5).toFixed(3) + ")" : "";
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  var tries = 0;
  (function waitForWork() {
    if (setupStack()) {
      addEventListener("scroll", onScroll, { passive: true });
      addEventListener("resize", function () { requestAnimationFrame(fitStack); });
      setTimeout(fitStack, 1200);
    } else if (tries++ < 40) {
      setTimeout(waitForWork, 100);
    }
  })();

  // Never leave anything hidden: show all after a few seconds whatever happens.
  setTimeout(function () {
    document.querySelectorAll(".rise:not(.is-in), .rise-still:not(.is-in)").forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < innerHeight) el.classList.add("is-in");
    });
  }, 2500);
})();
