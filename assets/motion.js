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

  // Never leave anything hidden: show all after a few seconds whatever happens.
  setTimeout(function () {
    document.querySelectorAll(".rise:not(.is-in), .rise-still:not(.is-in)").forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < innerHeight) el.classList.add("is-in");
    });
  }, 2500);
})();
