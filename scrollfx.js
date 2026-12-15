// Scroll scenes for Sessions and Experience.
// Sessions: the section pins and the vertical scroll slides a row of sessions sideways; each slide turns a little
// in 3D as it travels and its photo drifts the other way. Phones and reduced motion get a plain swipe row.
// Experience: marks the entry nearest the middle of the screen (xp3d.js lifts its bar), and on a mouse,
// hovering a program shows its photo following the pointer.
(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var wide = matchMedia("(min-width: 861px)");
  var sec = document.getElementById("sessions");
  var pin = sec && sec.querySelector(".ses-pin"), sticky = sec && sec.querySelector(".ses-sticky");
  var track = document.getElementById("wall");
  var count = sec && sec.querySelector(".ses-count"), fill = sec && sec.querySelector(".ses-bar i");
  var pinned = false, maxX = 0, queued = false;

  function slides() { return track ? [].slice.call(track.querySelectorAll(".slide")) : []; }
  function pad(x) { return (x < 10 ? "0" : "") + x; }

  function layout() {
    if (!pin) return;
    pinned = wide.matches && !reduce;
    sec.classList.toggle("ses-native", !pinned);
    track.style.transform = "";
    maxX = Math.max(0, track.scrollWidth - innerWidth);
    pin.style.height = pinned ? (sticky.offsetHeight + maxX * 0.75) + "px" : ""; // a little less scrolling than distance travelled
    update();
  }

  // how far along the gallery is, 0 … 1
  function progress() {
    if (pinned) {
      var r = pin.getBoundingClientRect(), run = pin.offsetHeight - sticky.offsetHeight;
      return run > 0 ? Math.min(1, Math.max(0, -(r.top - 72) / run)) : 0;
    }
    var m = track.scrollWidth - track.clientWidth;
    return m > 0 ? track.scrollLeft / m : 0;
  }

  function update() {
    queued = false;
    if (!track) return;
    var p = progress(), list = slides();
    if (pinned) track.style.transform = "translate3d(" + (-p * maxX).toFixed(1) + "px,0,0)";
    if (fill) fill.style.transform = "scaleX(" + p.toFixed(4) + ")";
    var mid = innerWidth / 2, best = 0, bestD = 1e9;
    list.forEach(function (s, i) {
      var r = s.getBoundingClientRect(), c = r.left + r.width / 2;
      var d = (c - mid) / innerWidth; // 0 when centred, about ±1 a screen away
      if (Math.abs(d) < bestD) { bestD = Math.abs(d); best = i; }
      if (reduce) return;
      var k = Math.max(-1, Math.min(1, d));
      s.style.transform = "perspective(1400px) rotateY(" + (k * -16).toFixed(2) + "deg) scale(" + (1 - Math.abs(k) * 0.08).toFixed(4) + ")";
      var img = s.querySelector(".photo img");
      var txt = s.querySelector(".slide-txt");
      if (txt) txt.style.transform = "translate3d(" + (k * 90).toFixed(1) + "px,0,0)"; // the caption trails the photo, for depth
      if (img) img.style.transform = "translate3d(" + (k * -4.5).toFixed(2) + "%,0,0) scale(1.1)";
    });
    if (count && list.length) count.textContent = pad(best + 1) + " / " + pad(list.length);
  }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(update); } }

  // keyboard: bring a focused slide into the middle
  if (track) track.addEventListener("focusin", function (e) {
    if (!pinned) return;
    var s = e.target.closest(".slide"); if (!s) return;
    var x = s.offsetLeft + s.offsetWidth / 2 - innerWidth / 2;
    var p = Math.min(1, Math.max(0, x / maxX));
    var top = pin.getBoundingClientRect().top + scrollY - 72;
    scrollTo({ top: top + p * (pin.offsetHeight - sticky.offsetHeight), behavior: reduce ? "auto" : "smooth" });
  });
  if (track) track.addEventListener("scroll", ask, { passive: true });

  // experience: which entry is being read
  var items = [].slice.call(document.querySelectorAll(".xp-item"));
  function active() {
    var mid = innerHeight * 0.5, best = null, bestD = 1e9;
    items.forEach(function (it) {
      var r = it.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid);
      if (d < bestD) { bestD = d; best = it; }
    });
    items.forEach(function (it) { it.classList.toggle("on", it === best); });
  }

  // programs: a photo that follows the pointer
  var peek = document.querySelector(".pg-peek"), list = document.getElementById("programs");
  if (peek && list && matchMedia("(hover:hover) and (pointer:fine)").matches) {
    var img = peek.querySelector("img"), x = 0, y = 0, tx = 0, ty = 0, vx = 0, on = false, raf = 0;
    var loop = function () {
      var nx = x + (tx - x) * 0.16, ny = y + (ty - y) * 0.16;
      vx = vx * 0.8 + (nx - x) * 0.2; x = nx; y = ny;
      peek.style.transform = "translate3d(" + (x + 28) + "px," + (y - 90) + "px,0) rotate(" + Math.max(-8, Math.min(8, vx * 0.6)).toFixed(2) + "deg)";
      if (on || Math.abs(tx - x) > 0.5) raf = requestAnimationFrame(loop); else raf = 0;
    };
    list.addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY;
      if (!on) { x = tx; y = ty; }
      var li = e.target.closest("li[data-photo]");
      if (li && innerWidth > 1100) {
        if (img.getAttribute("src") !== li.dataset.photo) img.src = li.dataset.photo;
        on = true; peek.classList.add("on");
      }
      if (!raf && !reduce) raf = requestAnimationFrame(loop);
      if (reduce) peek.style.transform = "translate3d(" + (tx + 28) + "px," + (ty - 90) + "px,0)";
    });
    list.addEventListener("pointerleave", function () { on = false; peek.classList.remove("on"); });
  }

  function onScroll() { ask(); active(); }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", function () { layout(); active(); });
  wide.addEventListener("change", layout);
  document.addEventListener("wall:ready", function () { requestAnimationFrame(layout); });
  addEventListener("load", layout);
  layout(); active();
})();
