(function () {
  var C = CONFIG, $ = function (s, r) { return (r || document).querySelector(s); };

  document.querySelectorAll("[data-link]").forEach(function (a) {
    var url = C[a.dataset.link];
    if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
  });

  document.querySelectorAll("[data-project]").forEach(function (el) {
    var p = C.projects[el.dataset.project] || {}, box = $(".actions", el), html = "";
    if (p.demo) html += '<a href="' + p.demo + '" target="_blank" rel="noopener">Live demo</a>';
    html += '<a href="' + (p.source || C.github) + '" target="_blank" rel="noopener">Source code</a>';
    box.innerHTML = html;
  });

  $("#year").textContent = new Date().getFullYear();

  var copy = $("#copy"), status = $("#status");
  copy.textContent = C.email;
  copy.addEventListener("click", function () {
    var done = function (ok) { status.textContent = ok ? "Email address copied." : "Copy failed. Select the address and copy it manually."; };
    if (navigator.clipboard) navigator.clipboard.writeText(C.email).then(function () { done(true); }, function () { done(false); });
    else done(false);
  });

  var form = $("#form");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = 0, f = form.elements;
    ["name", "email", "message"].forEach(function (n) {
      var ok = f[n].value.trim() && (n !== "email" || /^\S+@\S+\.\S+$/.test(f[n].value));
      f[n].setAttribute("aria-invalid", ok ? "false" : "true");
      if (!ok) bad++;
    });
    if (bad) { status.textContent = "Fill in your name, a valid email and a message."; return; }

    if (C.formspreeId) {
      status.textContent = "Sending…";
      fetch("https://formspree.io/f/" + C.formspreeId, {
        method: "POST", headers: { Accept: "application/json" }, body: new FormData(form)
      }).then(function (r) {
        if (r.ok) { form.reset(); status.textContent = "Message sent. I’ll reply by email."; }
        else status.textContent = "Message not sent. Email me directly instead.";
      }).catch(function () { status.textContent = "No connection. Try again or email me directly."; });
    } else {
      var body = f.message.value + "\n\n" + f.name.value + " (" + f.email.value + ")";
      location.href = "mailto:" + C.email + "?subject=" + encodeURIComponent("Portfolio message from " + f.name.value) + "&body=" + encodeURIComponent(body);
      status.textContent = "Opening your email app…";
    }
  });

  var links = document.querySelectorAll("nav a");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) links.forEach(function (a) {
          a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id);
        });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll("main section").forEach(function (s) { io.observe(s); });
  }
})();
