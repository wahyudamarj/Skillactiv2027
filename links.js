// Where "Book a call" and the footer links go, in one place for every page.
// Fill these in, then run build.py. While booking is empty, every booking button opens a ready-made email.
// An empty linkedin or whatsapp hides that footer link.
window.LINKS = {
  booking: "",  // Google Calendar appointment page or Calendly link
  email: "skillactiv@gmail.com",
  linkedin: "",
  whatsapp: "",  // e.g. https://wa.me/62812...
};

// Point every [data-go] link at its destination. T is the copy for the current language.
window.wireLinks = function (T) {
  var L = window.LINKS;
  var mail = "mailto:" + L.email + "?subject=" + encodeURIComponent(T["book.subject"]) + "&body=" + encodeURIComponent(T["book.body"]);
  document.querySelectorAll("[data-go]").forEach(function (a) {
    var go = a.dataset.go;
    if (go === "book") {
      a.href = L.booking || mail;
      if (L.booking) { a.target = "_blank"; a.rel = "noopener"; } else { a.removeAttribute("target"); a.removeAttribute("rel"); }
    } else if (go === "mail") {
      a.href = mail;
    } else {
      a.hidden = !L[go];
      if (L[go]) { a.href = L[go]; a.target = "_blank"; a.rel = "noopener"; }
    }
  });
};
