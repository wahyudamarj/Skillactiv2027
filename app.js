// Home v3: language, data-driven lists, highlighter timing, and scroll reveals.
(function () {
  var root = document.documentElement;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var T = function () { return window.COPY[root.lang] || window.COPY.en; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  function fill() {
    var t = T();
    document.querySelectorAll("[data-i18n]").forEach(function (el) { var v = t[el.dataset.i18n]; if (v != null) el.innerHTML = v; });
    document.querySelectorAll("[data-i18n-alt]").forEach(function (el) { el.alt = t[el.dataset.i18nAlt] || ""; });
    document.querySelectorAll("[data-list]").forEach(function (ul) {
      ul.innerHTML = (t[ul.dataset.list] || "").split("|").map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("");
    });
    document.querySelectorAll(".ring").forEach(function (r, i) { r.style.setProperty("--d", (i * 0.25) + "s"); });
    splitWords();
    renderWall();
    renderPrograms();
    document.querySelectorAll(".lang button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.l === root.lang)); });
    document.title = root.lang === "id" ? "Skillactiv · Pelatihan yang nggak buang waktu" : "Skillactiv · Training worth everyone's time";
    if (window.wireLinks) window.wireLinks(t);
    observe();
    words();
  }

  function splitWords() {
    document.querySelectorAll("[data-words]").forEach(function (el) {
      el.innerHTML = el.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w">' + esc(w) + "</span>"; }).join(" ");
    });
  }

  function renderWall() {
    var wall = document.getElementById("wall"), L = root.lang, list = window.TRAINING || [];
    var item = function (s, i) {
      var c = s[L] || s.en;
      var img, frame;
      if (s.video) {
        var url = "https://www.youtube.com/watch?v=" + s.video.id + (s.video.start ? "&t=" + s.video.start + "s" : "");
        img = '<img src="https://i.ytimg.com/vi/' + s.video.id + '/maxresdefault.jpg" alt="" loading="lazy">';
        frame = '<a class="photo" href="' + url + '" target="_blank" rel="noopener">' + img +
          '<span class="play"><span aria-hidden="true">▶</span>' + esc(T()["ses.watch"]) + "</span></a>";
      } else {
        frame = '<div class="photo"><img src="' + s.photo + '" alt="" loading="lazy" style="object-position:' + (s.pos || "50% 50%") + '"></div>';
      }
      return '<figure class="shot reveal' + (i === 0 ? " big" : "") + '">' + frame + "<figcaption>" +
        '<p class="meta">' + (s.year ? esc(s.year) + " · " : "") + esc(c.role) + "</p>" +
        '<p class="who">' + esc(c.name) + '</p><p class="org">' + esc(c.org) + '</p><p class="say">' + esc(c.note) + "</p></figcaption></figure>";
    };
    // left column: the featured video and every other session; right column: the rest
    var left = [], right = [];
    list.forEach(function (s, i) { (i === 0 || i === 3 ? left : right).push(item(s, i)); });
    wall.innerHTML = '<div class="col">' + left.join("") + '</div><div class="col">' + right.join("") + "</div>";
  }

  function renderPrograms() {
    var ul = document.getElementById("programs"), L = root.lang;
    ul.innerHTML = (window.PROGRAMS || []).map(function (p) {
      var c = p[L] || p.en;
      return '<li class="reveal"><img src="' + p.photo + '" alt="" loading="lazy"><div><b>' + esc(c.name) + '</b><span class="meta">' + esc(c.where) + "</span></div>" +
        "<p>" + esc(c.note) + '</p><span class="yr">' + esc(p.year) + "</span></li>";
    }).join("");
  }

  // reveal on scroll, and draw rings once they are in view
  var io;
  function observe() {
    if (io) io.disconnect();
    if (reduce || !("IntersectionObserver" in window)) {
      document.querySelectorAll(".reveal, .ring").forEach(function (el) { el.classList.add("seen", "in"); });
      return;
    }
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("seen", "in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -12% 0px" });
    document.querySelectorAll(".reveal:not(.seen), .ring:not(.in)").forEach(function (el) { io.observe(el); });
  }

  // the approach statement lights up word by word as it crosses the screen
  function words() {
    var el = document.querySelector(".statement");
    if (!el) return;
    var ws = el.querySelectorAll(".w");
    if (reduce) { ws.forEach(function (w) { w.classList.add("on"); }); return; }
    var r = el.getBoundingClientRect(), vh = innerHeight;
    var p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    var lit = Math.round(p * ws.length * 1.15);
    ws.forEach(function (w, i) { w.classList.toggle("on", i < lit); });
  }

  var top = document.getElementById("top");
  addEventListener("scroll", function () { top.classList.toggle("scrolled", scrollY > 8); words(); }, { passive: true });
  addEventListener("resize", words);

  document.querySelectorAll(".lang button").forEach(function (b) {
    b.addEventListener("click", function () {
      if (b.dataset.l === root.lang) return;
      root.lang = b.dataset.l; localStorage.setItem("sa-lang", root.lang); fill();
    });
  });

  fill();
})();
