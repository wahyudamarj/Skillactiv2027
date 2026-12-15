// Scroll motion: content rises out of a soft blur as it enters, photos drift inside their frames,
// a thin reading-progress line runs along the header, and the experience figures count up once.
(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var GROUPS = [
    ".sh", ".svc > h3, .svc > p, .svc > ul", ".tp-grid > div > h3, .tp-grid > div > ul",
    ".xp-item", ".sub-h", ".sample", ".close-in > *"
  ];

  // 1 · rise and sharpen, staggered among siblings
  function mark() {
    GROUPS.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        if (el.classList.contains("rv")) return;
        el.classList.add("rv");
        var sib = el.parentElement ? [].indexOf.call(el.parentElement.children, el) : 0;
        var col = el.closest(".svc, .tp-grid > div, .sample");
        var colIndex = col && col.parentElement ? [].indexOf.call(col.parentElement.querySelectorAll(":scope > .svc, :scope > div, :scope > .sample"), col) : 0;
        el.style.setProperty("--i", Math.max(0, colIndex) * 2 + Math.min(sib, 3));
      });
    });
    if (reduce || !("IntersectionObserver" in window)) { document.querySelectorAll(".rv").forEach(function (el) { el.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -10% 0px" });
    document.querySelectorAll(".rv:not(.in)").forEach(function (el) { io.observe(el); });
  }

  // 2 · count the figures up the first time they are seen
  function counts() {
    document.querySelectorAll(".fig b").forEach(function (b) {
      var m = b.textContent.match(/^(\d+)(.*)$/); if (!m) return;
      var to = +m[1], tail = m[2];
      if (reduce) return;
      b.textContent = "0" + tail;
      new IntersectionObserver(function (es, o) {
        if (!es[0].isIntersecting) return; o.disconnect();
        var t0 = performance.now(), dur = 1400;
        (function step(now) {
          var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 4);
          b.textContent = Math.round(to * e) + tail;
          if (p < 1) requestAnimationFrame(step);
        })(t0);
      }, { threshold: 0.6 }).observe(b);
    });
  }

  // 3 · photos drift a little inside their frames; 4 · reading progress
  var bar = document.querySelector(".progress"), ticking = false;
  function frame() {
    ticking = false;
    var vh = innerHeight, doc = document.documentElement;
    if (bar) bar.style.transform = "scaleX(" + Math.min(1, scrollY / Math.max(1, doc.scrollHeight - vh)) + ")";
    if (reduce) return;
    document.querySelectorAll(".sample .photo img").forEach(function (img) {
      var r = img.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var p = (r.top + r.height / 2 - vh / 2) / vh; // -1 … 1 across the screen
      img.style.transform = "translate3d(0," + (p * -3.5).toFixed(2) + "%,0) scale(1.08)";
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }

  mark(); counts(); frame();
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  // the wall and the programs are re-rendered when the language changes
  document.querySelectorAll(".lang button").forEach(function (b) { b.addEventListener("click", function () { setTimeout(function () { mark(); frame(); }, 0); }); });
})();
