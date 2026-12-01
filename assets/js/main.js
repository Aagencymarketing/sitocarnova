(function () {
  "use strict";

  var C = window.CARNOVA || {};
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() {
    var y = window.scrollY;
    if (header && !header.classList.contains("solid")) header.classList.toggle("scrolled", y > 30);
    var mcta = document.querySelector(".mobile-cta");
    if (mcta) mcta.classList.toggle("show", y > 500);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Menu mobile ---------- */
  var toggle = document.querySelector(".nav-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.querySelectorAll(".nav a").forEach(function (a) {
      a.addEventListener("click", function () {
        document.body.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) {
        document.body.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  /* ---------- Reveal ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Scintille della brace ---------- */
  var sparks = document.querySelector(".sparks");
  if (sparks && !reduceMotion) {
    var n = window.innerWidth < 700 ? 14 : 26;
    for (var i = 0; i < n; i++) {
      var s = document.createElement("span");
      s.style.left = (Math.random() * 100).toFixed(1) + "%";
      s.style.setProperty("--dx", (Math.random() * 120 - 60).toFixed(0) + "px");
      s.style.animationDuration = (6 + Math.random() * 8).toFixed(1) + "s";
      s.style.animationDelay = (Math.random() * 10).toFixed(1) + "s";
      var size = (1.5 + Math.random() * 2.5).toFixed(1) + "px";
      s.style.width = size; s.style.height = size;
      sparks.appendChild(s);
    }
  }

  /* ---------- Dati dal config ---------- */
  var addr = C.address || {};
  var fullAddress = [addr.street, [addr.postalCode, addr.locality].filter(Boolean).join(" "), addr.city ? addr.city + (addr.province ? " (" + addr.province + ")" : "") : ""]
    .filter(Boolean).join(", ");
  var mapsUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(addr.mapsQuery || fullAddress);
  var telHref = C.phone ? "tel:" + C.phone.replace(/[^\d+]/g, "") : "";
  var waHref = C.whatsapp ? "https://wa.me/" + C.whatsapp.replace(/\D/g, "") : "";

  function pending(el, text) {
    el.textContent = text || "In arrivo";
    el.classList.add("pending");
  }

  document.querySelectorAll("[data-info]").forEach(function (el) {
    var key = el.getAttribute("data-info");
    switch (key) {
      case "address":
        el.textContent = fullAddress;
        break;
      case "address-short":
        el.textContent = (addr.street || "") + (addr.locality ? ", " + addr.locality : "");
        break;
      case "maps":
        el.setAttribute("href", mapsUrl);
        break;
      case "phone":
        if (C.phone) {
          el.textContent = C.phone;
          if (el.tagName === "A") el.setAttribute("href", telHref);
        } else pending(el);
        break;
      case "email":
        if (C.email) {
          el.textContent = C.email;
          if (el.tagName === "A") el.setAttribute("href", "mailto:" + C.email);
        } else pending(el);
        break;
      case "whatsapp":
        if (waHref) { if (el.tagName === "A") el.setAttribute("href", waHref); }
        else el.hidden = true;
        break;
      case "hours":
        if (C.hours && C.hours.length) {
          el.innerHTML = "";
          C.hours.forEach(function (h) {
            var row = document.createElement("span");
            row.style.display = "block";
            row.textContent = h.days + ": " + h.time;
            el.appendChild(row);
          });
        } else pending(el, "Orari in arrivo");
        break;
    }
  });

  // Pulsanti "Chiama": se manca il numero portano alla pagina contatti
  document.querySelectorAll("[data-call]").forEach(function (el) {
    if (telHref) el.setAttribute("href", telHref);
    else el.setAttribute("href", "contatti.html#prenota");
  });

  // Social
  document.querySelectorAll("[data-social]").forEach(function (el) {
    var url = C.social && C.social[el.getAttribute("data-social")];
    if (url) el.setAttribute("href", url);
    else el.hidden = true;
  });

  // Anno nel footer
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Mappa (caricata solo su consenso: niente cookie Google prima del click) ---------- */
  var mapBtn = document.querySelector("[data-load-map]");
  if (mapBtn) {
    mapBtn.addEventListener("click", function () {
      var wrap = mapBtn.closest(".map");
      var iframe = document.createElement("iframe");
      iframe.src = "https://maps.google.com/maps?q=" + encodeURIComponent(addr.mapsQuery || fullAddress) + "&z=15&output=embed";
      iframe.title = "Mappa: come raggiungere Carnova";
      iframe.loading = "lazy";
      iframe.referrerPolicy = "no-referrer-when-downgrade";
      wrap.innerHTML = "";
      wrap.appendChild(iframe);
    });
  }

  /* ---------- Modulo prenotazione ---------- */
  var form = document.getElementById("booking-form");
  if (!form) return;

  var booking = C.booking || {};
  var dateInput = form.querySelector("#b-date");
  var timeWrap = form.querySelector("[data-time-field]");
  var guestsInput = form.querySelector("#b-guests");
  var statusBox = form.querySelector(".form-status");
  var maxGuests = booking.maxGuests || 20;

  // Data minima = oggi
  if (dateInput) {
    var t = new Date();
    var iso = new Date(t.getTime() - t.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    dateInput.min = iso;
  }

  // Orario: select se ci sono fasce in config, altrimenti campo libero
  if (timeWrap) {
    var field;
    if (booking.slots && booking.slots.length) {
      field = document.createElement("select");
      var ph = document.createElement("option");
      ph.value = ""; ph.textContent = "Scegli l'orario"; ph.disabled = true; ph.selected = true;
      field.appendChild(ph);
      booking.slots.forEach(function (s) {
        var o = document.createElement("option"); o.value = s; o.textContent = s; field.appendChild(o);
      });
    } else {
      field = document.createElement("input");
      field.type = "time";
      field.step = 900;
    }
    field.id = "b-time"; field.name = "orario"; field.required = true;
    timeWrap.appendChild(field);
  }

  // Preselezione menù da URL (?menu=filetto)
  var params = new URLSearchParams(window.location.search);
  var menuSel = form.querySelector("#b-menu");
  if (menuSel && params.get("menu")) {
    var opt = menuSel.querySelector('option[value="' + params.get("menu") + '"]');
    if (opt) menuSel.value = opt.value;
  }

  // Stepper persone
  form.querySelectorAll("[data-step]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var v = parseInt(guestsInput.value, 10) || 2;
      v += parseInt(btn.getAttribute("data-step"), 10);
      guestsInput.value = Math.min(maxGuests, Math.max(1, v));
    });
  });
  guestsInput.max = maxGuests;

  function setError(input, msg) {
    var f = input.closest(".field");
    if (!f) return;
    f.classList.toggle("invalid", !!msg);
    var e = f.querySelector(".field-error");
    if (e) e.textContent = msg || "";
  }

  function showStatus(type, html) {
    statusBox.className = "form-status show " + type;
    statusBox.innerHTML = html;
    statusBox.setAttribute("tabindex", "-1");
    statusBox.focus({ preventScroll: false });
  }

  function validate() {
    var ok = true;
    form.querySelectorAll("input[required], select[required], textarea[required]").forEach(function (el) {
      var msg = "";
      if (el.type === "checkbox") {
        if (!el.checked) msg = "Necessario per inviare la richiesta.";
      } else if (!el.value.trim()) {
        msg = "Campo obbligatorio.";
      } else if (el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value)) {
        msg = "Email non valida.";
      } else if (el.type === "tel" && el.value.replace(/\D/g, "").length < 8) {
        msg = "Numero non valido.";
      } else if (el.id === "b-date" && el.min && el.value < el.min) {
        msg = "Scegli una data da oggi in poi.";
      }
      if (el.type === "checkbox") {
        var wrap = el.closest(".field");
        if (wrap) { wrap.classList.toggle("invalid", !!msg); var er = wrap.querySelector(".field-error"); if (er) er.textContent = msg; }
      } else setError(el, msg);
      if (msg && ok) { ok = false; el.focus(); }
    });
    return ok;
  }

  form.addEventListener("input", function (e) {
    if (e.target.closest(".field.invalid")) setError(e.target, "");
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (form.querySelector(".hp input").value) return; // honeypot anti-spam
    if (!validate()) return;

    var data = {};
    new FormData(form).forEach(function (v, k) { if (k !== "website") data[k] = v; });
    data.inviato_il = new Date().toISOString();
    data.pagina = window.location.href;

    if (!booking.endpoint) {
      var alt = C.phone
        ? 'Nel frattempo chiamaci al <a href="' + telHref + '">' + C.phone + "</a>."
        : "Nel frattempo contattaci telefonicamente.";
      showStatus("info", "<strong>Le prenotazioni online saranno attive a breve.</strong> " + alt);
      return;
    }

    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    var label = btn.innerHTML;
    btn.textContent = "Invio in corso…";

    fetch(booking.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(data)
    })
      .then(function (r) { if (!r.ok) throw new Error(r.status); })
      .then(function () {
        form.reset();
        guestsInput.value = 2;
        showStatus("ok", "<strong>Richiesta inviata, grazie " + (data.nome || "") + "!</strong> Ti ricontattiamo per confermare il tavolo. La prenotazione è valida solo dopo la nostra conferma.");
      })
      .catch(function () {
        showStatus("err", "Non siamo riusciti a inviare la richiesta. Riprova tra poco" + (C.phone ? ' o chiamaci al <a href="' + telHref + '">' + C.phone + "</a>." : "."));
      })
      .finally(function () {
        btn.disabled = false;
        btn.innerHTML = label;
      });
  });
})();
