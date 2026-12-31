// Background videos below the first screen load and start only when they come near the viewport,
// so the first visit downloads one video instead of four. The poster image shows until then.
(function () {
  function start(v) {
    if (v.dataset.started) return;
    v.dataset.started = "1";
    v.muted = true;
    v.preload = "auto";
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  }
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); start(e.target); } });
  }, { rootMargin: "600px 0px" }) : null;
  function scan() {
    document.querySelectorAll("video[data-lazy-play]:not([data-watched])").forEach(function (v) {
      v.dataset.watched = "1";
      if (io) io.observe(v); else start(v);
    });
  }
  var queued = false;
  new MutationObserver(function () {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; scan(); });
  }).observe(document.documentElement, { childList: true, subtree: true });
  scan();
})();
