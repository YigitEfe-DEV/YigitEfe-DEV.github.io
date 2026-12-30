// Shows Turkish to Turkish browsers and English to everyone else, once.
// A click on the language switch is remembered and wins from then on.
(function () {
  var KEY = "blogLang";
  var page = document.body.getAttribute("data-lang");
  var alt = document.body.getAttribute("data-alt");
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}

  document.querySelectorAll("[data-set-lang]").forEach(function (a) {
    a.addEventListener("click", function () {
      try { localStorage.setItem(KEY, a.getAttribute("data-set-lang")); } catch (e) {}
    });
  });

  var langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
  var wanted = saved || (String(langs[0]).toLowerCase().indexOf("tr") === 0 ? "tr" : "en");
  if (!saved) { try { localStorage.setItem(KEY, wanted); } catch (e) {} }
  if (wanted !== page && alt && !/bot|crawl|spider|slurp/i.test(navigator.userAgent)) {
    location.replace(alt);
  }

  // Cards rise in as they scroll into view.
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && "IntersectionObserver" in window) {
    document.documentElement.classList.add("motion");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    document.querySelectorAll(".card").forEach(function (c, i) {
      c.style.setProperty("--i", String(i % 3));
      io.observe(c);
    });
  }
})();
