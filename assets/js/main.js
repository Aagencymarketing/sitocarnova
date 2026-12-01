(function () {
  "use strict";

  var C = window.CARNOVA || {};
  var root = document.documentElement;
  var RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FINE = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var MOBILE = window.matchMedia("(max-width: 860px)");
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  var euro = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 2 });

  /* =========================================================
     Testo che sale parola per parola
     ========================================================= */
  function splitWords(el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            var w = document.createElement("span"); w.className = "w";
            var s = document.createElement("span"); s.textContent = part; s.style.setProperty("--i", i++);
            w.appendChild(s); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    })(el);
  }
  $$(".split").forEach(splitWords);

  /* =========================================================
     Intro + comparsa elementi
     ========================================================= */
  var intro = $(".intro");
  var heroHold = !!(intro && !root.classList.contains("no-intro") && !RM && getComputedStyle(intro).display !== "none");
  var io = null;

  function show(el) { el.classList.add("in"); if (io) io.unobserve(el); }

  if (!RM && "IntersectionObserver" in window) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        if (heroHold && e.target.closest(".hero")) return;
        show(e.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    $$(".split, .fade").forEach(function (el) { io.observe(el); });
  } else {
    $$(".split, .fade").forEach(function (el) { el.classList.add("in"); });
  }

  if (heroHold) {
    document.body.style.overflow = "hidden";
    setTimeout(function () {
      intro.classList.add("out");
      document.body.style.overflow = "";
      try { sessionStorage.setItem("cn-intro", "1"); } catch (e) {}
      heroHold = false;
      setTimeout(function () { $$(".hero .split, .hero .fade").forEach(show); }, 350);
    }, 1750);
  }

  /* =========================================================
     Header: compare/scompare, barra mobile
     ========================================================= */
  var hdr = $("#hdr");
  var mcta = $(".mobile-cta");
  var lastY = window.scrollY;
  function onScrollHeader() {
    var y = window.scrollY;
    if (hdr) {
      hdr.classList.toggle("solid", y > 40);
      if (!document.body.classList.contains("nav-open")) hdr.classList.toggle("hide", y > lastY && y > 400);
    }
    if (mcta) mcta.classList.toggle("show", y > 500);
    lastY = y;
  }
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  var burger = $(".burger");
  if (burger) {
    var setNav = function (open) {
      document.body.classList.toggle("nav-open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "Chiudi il menu" : "Apri il menu");
      if (open && hdr) hdr.classList.remove("hide");
    };
    burger.addEventListener("click", function () { setNav(!document.body.classList.contains("nav-open")); });
    $$(".nav a").forEach(function (a) { a.addEventListener("click", function () { setNav(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setNav(false); });
  }

  /* =========================================================
     Bottoni magnetici
     ========================================================= */
  if (FINE && !RM) {
    $$(".magnetic").forEach(function (el) {
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        el.style.transform = "translate(" + (x * 0.22).toFixed(1) + "px," + (y * 0.32).toFixed(1) + "px)";
      });
      el.addEventListener("mouseleave", function () { el.style.transform = ""; });
    });
  }

  /* =========================================================
     Brace: braci che salgono, il mouse le ravviva
     ========================================================= */
  var cv = $("#embers");
  if (cv && !RM && cv.getContext) {
    var ctx = cv.getContext("2d");
    var hero = cv.closest(".hero");
    var glow = $(".hero-glow");
    var W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1);
    var parts = [], wind = 0, windT = 0, heat = 0, visible = true;
    var lastMX = null, lastMY = null;
    var MAX = window.innerWidth < 700 ? 110 : 240;

    var resize = function () {
      var r = hero.getBoundingClientRect();
      W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    var spawn = function (x, y, boost) {
      if (parts.length >= MAX) return;
      parts.push({
        x: x == null ? rand(0, W) : x + rand(-30, 30),
        y: y == null ? H + rand(0, 20) : y,
        vx: rand(-0.3, 0.3),
        vy: -rand(0.5, 1.6) * (boost || 1),
        life: 0, max: rand(140, 320),
        r: rand(0.7, 2.1),
        g: Math.floor(rand(90, 190)),
        f: rand(0, 6.28)
      });
    };

    var stir = function (x, y) {
      var r = hero.getBoundingClientRect();
      var lx = x - r.left, ly = y - r.top;
      if (lastMX !== null) {
        var dx = lx - lastMX, dy = ly - lastMY;
        var sp = Math.min(60, Math.sqrt(dx * dx + dy * dy));
        windT = clamp(windT + dx * 0.04, -3, 3);
        heat = Math.min(1, heat + sp * 0.004);
        var n = Math.floor(sp / 9);
        for (var i = 0; i < n; i++) spawn(lx, H - rand(0, 40), 1.4);
        if (sp > 14) spawn(lx, ly, 0.6);
      }
      lastMX = lx; lastMY = ly;
    };
    hero.addEventListener("mousemove", function (e) { stir(e.clientX, e.clientY); });
    hero.addEventListener("touchmove", function (e) { var t = e.touches[0]; if (t) stir(t.clientX, t.clientY); }, { passive: true });
    hero.addEventListener("mouseleave", function () { lastMX = null; });

    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(hero);

    var tick = function () {
      requestAnimationFrame(tick);
      if (!visible) return;
      windT *= 0.96; wind += (windT - wind) * 0.05; heat *= 0.985;
      if (glow) glow.style.opacity = (0.75 + heat * 0.6).toFixed(3);
      var base = (W < 700 ? 0.5 : 1.2) + heat * 3;
      for (var s = 0; s < base; s++) if (Math.random() < base - s) spawn();

      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.life++;
        p.vx += (wind * 0.6 - p.vx) * 0.02 + rand(-0.05, 0.05);
        p.x += p.vx; p.y += p.vy; p.vy *= 0.997;
        var t = p.life / p.max;
        if (t >= 1 || p.y < -20) { parts.splice(i, 1); continue; }
        var a = (1 - t) * (0.55 + 0.45 * Math.sin(p.f + p.life * 0.25));
        ctx.fillStyle = "rgba(255," + p.g + ",50," + (a * 0.12).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4.5, 0, 6.283); ctx.fill();
        ctx.fillStyle = "rgba(255," + (p.g + 50) + ",120," + a.toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    };
    tick();
  }

  /* =========================================================
     Marquee: accelera con lo scroll e cambia verso
     ========================================================= */
  var mq = $(".marquee-track");
  if (mq && !RM && mq.getAnimations) {
    var mAnim = null, rate = 1, rateT = 1, mLastY = window.scrollY;
    window.addEventListener("scroll", function () {
      var dy = window.scrollY - mLastY; mLastY = window.scrollY;
      rateT = clamp(Math.sign(dy || 1) * (1 + Math.abs(dy) * 0.12), -5, 5);
    }, { passive: true });
    (function loop() {
      requestAnimationFrame(loop);
      if (!mAnim) { mAnim = mq.getAnimations()[0]; if (!mAnim) return; }
      rateT += ((rateT > 0 ? 1 : -1) - rateT) * 0.04;
      rate += (rateT - rate) * 0.1;
      mAnim.playbackRate = rate;
    })();
  }

  /* =========================================================
     Tratti che si disegnano
     ========================================================= */
  var DRAWSEL = "path, line, circle, rect, polyline, ellipse";
  function prepDraw(svg) {
    $$(DRAWSEL, svg).forEach(function (el) {
      var len = el.getTotalLength ? el.getTotalLength() : 300;
      el._len = len;
      el.style.strokeDasharray = len;
      el.style.strokeDashoffset = RM ? 0 : len;
    });
  }
  function setDraw(svg, d) {
    $$(DRAWSEL, svg).forEach(function (el, i) {
      var k = clamp(d * 1.25 - i * 0.06, 0, 1);
      el.style.strokeDashoffset = el._len * (1 - k);
    });
  }
  function drawIn(svg) {
    $$(DRAWSEL, svg).forEach(function (el, i) {
      el.style.transition = "stroke-dashoffset 1.8s cubic-bezier(.6,.1,.2,1) " + (i * 0.12) + "s";
      el.style.strokeDashoffset = 0;
    });
  }
  $$(".draw").forEach(prepDraw);

  var drawIO = ("IntersectionObserver" in window) ? new IntersectionObserver(function (en) {
    en.forEach(function (e) { if (e.isIntersecting) { drawIn(e.target); drawIO.unobserve(e.target); } });
  }, { threshold: 0.4 }) : null;

  /* =========================================================
     Il rito: scorrimento orizzontale
     ========================================================= */
  var rito = $(".rito");
  if (rito) {
    var track = $(".rito-track", rito);
    var panels = $$(".rito-panel", rito);
    var prog = $(".rito-progress", rito);
    var arts = panels.map(function (p) { return $(".draw", p); });
    var n = panels.length;
    var mobileMode = null;

    var setupMode = function () {
      var m = MOBILE.matches || RM;
      if (m === mobileMode) return;
      mobileMode = m;
      if (m) {
        track.style.transform = "";
        arts.forEach(function (a) { if (!a) return; if (drawIO && !RM) drawIO.observe(a); else setDraw(a, 1); });
      } else {
        arts.forEach(function (a) { if (a && drawIO) drawIO.unobserve(a); });
      }
    };
    var updateRito = function () {
      if (mobileMode) return;
      var r = rito.getBoundingClientRect();
      var total = rito.offsetHeight - window.innerHeight;
      var p = clamp(-r.top / total, 0, 1);
      var maxX = track.scrollWidth - window.innerWidth;
      track.style.transform = "translate3d(" + (-p * maxX).toFixed(1) + "px,0,0)";
      if (prog) prog.style.setProperty("--p", p.toFixed(4));
      var pos = p * (n - 1);
      arts.forEach(function (a, i) {
        if (!a) return;
        var d = i === 0 ? clamp((window.innerHeight - r.top) / window.innerHeight, 0, 1) : clamp(pos - i + 1, 0, 1);
        setDraw(a, d);
      });
    };
    setupMode();
    MOBILE.addEventListener ? MOBILE.addEventListener("change", function () { setupMode(); updateRito(); }) : null;
    window.addEventListener("scroll", updateRito, { passive: true });
    window.addEventListener("resize", updateRito);
    updateRito();
  }
  // gli altri disegni (fuori dal rito)
  $$(".draw").forEach(function (svg) {
    if (svg.closest(".rito")) return;
    if (drawIO && !RM) drawIO.observe(svg); else setDraw(svg, 1);
  });

  /* =========================================================
     Menù: anteprima foto che segue il mouse
     ========================================================= */
  var prev = $(".cut-preview");
  if (prev && FINE) {
    var pImg = $("img", prev);
    var tx = 0, ty = 0, px = 0, py = 0, on = false;
    $$(".cut a[data-img]").forEach(function (a) {
      a.addEventListener("mouseenter", function (e) {
        pImg.src = a.getAttribute("data-img");
        if (!on) { px = tx = e.clientX; py = ty = e.clientY; }
        on = true; prev.classList.add("on");
      });
      a.addEventListener("mouseleave", function () { on = false; prev.classList.remove("on"); });
    });
    document.addEventListener("mousemove", function (e) { tx = e.clientX + 30; ty = e.clientY; }, { passive: true });
    (function follow() {
      requestAnimationFrame(follow);
      px += (tx - px) * 0.16; py += (ty - py) * 0.16;
      prev.style.left = px.toFixed(1) + "px"; prev.style.top = py.toFixed(1) + "px";
    })();
  }

  /* =========================================================
     Contatore 0 → 40
     ========================================================= */
  $$("[data-count]").forEach(function (el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (RM || !("IntersectionObserver" in window)) return;
    el.textContent = "0";
    var cio = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      cio.disconnect();
      var t0 = performance.now(), dur = 1800;
      (function step(now) {
        var k = clamp((now - t0) / dur, 0, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }, { threshold: 0.5 });
    cio.observe(el);
  });

  /* =========================================================
     Timeline che si accende
     ========================================================= */
  var tl = $(".timeline");
  if (tl) {
    var lis = $$("li", tl);
    var updTl = function () {
      var r = tl.getBoundingClientRect(), mark = window.innerHeight * 0.62;
      tl.style.setProperty("--tl", (clamp((mark - r.top) / r.height, 0, 1) * 100).toFixed(2) + "%");
      lis.forEach(function (li) { li.classList.toggle("lit", li.getBoundingClientRect().top < mark); });
    };
    window.addEventListener("scroll", updTl, { passive: true });
    updTl();
  }

  /* =========================================================
     Cartellini: dondolano quando li tocchi
     ========================================================= */
  $$(".tag").forEach(function (t) {
    var swing = function () { t.classList.remove("swing"); void t.offsetWidth; t.classList.add("swing"); };
    t.addEventListener("mouseenter", swing);
    t.addEventListener("touchstart", swing, { passive: true });
    t.addEventListener("animationend", function (e) { if (e.animationName === "swing") t.classList.remove("swing"); });
  });

  /* =========================================================
     Fatti il conto
     ========================================================= */
  var calc = $("#calc");
  if (calc) {
    var MENUS = {
      tagliata:   { name: "Tagliata & Entrecôte", base: 35, rate: 7, g: "250 g", form: "tagliata" },
      filetto:    { name: "Filetto",              base: 39, rate: 9, g: "200 g", form: "filetto" },
      costata:    { name: "Costata",              base: 42, rate: 6, g: "500 g", form: "costata" },
      fiorentina: { name: "Fiorentina in due",    base: 42, rate: 6, g: "1 kg ogni 2", form: "costata" }
    };
    var pax = 2, shown = 70;
    var paxOut = $("#c-pax"), extra = $("#c-extra"), extraOut = $("#c-extra-out"), rateOut = $("#c-rate");
    var lines = $("#c-lines"), totEl = $("#c-tot"), ppEl = $("#c-pp"), book = $("#c-book"), paxNote = $("#c-pax-note");

    var cur = function () { var r = $('input[name="m"]:checked', calc); return r ? r.value : "tagliata"; };
    var fmt = function (v) { return euro.format(v) + "€"; };
    var row = function (a, b) { return '<div class="r-row"><span>' + a + "</span><span>" + b + "</span></div>"; };

    var animateTotal = function (to) {
      if (RM) { totEl.textContent = fmt(to); shown = to; return; }
      var from = shown, t0 = performance.now();
      (function step(now) {
        var k = clamp((now - t0) / 450, 0, 1), v = from + (to - from) * (1 - Math.pow(1 - k, 3));
        totEl.textContent = fmt(Math.round(v * 100) / 100);
        if (k < 1) requestAnimationFrame(step); else shown = to;
      })(t0);
    };

    var render = function () {
      var key = cur(), m = MENUS[key], ex = parseInt(extra.value, 10) || 0;
      var baseTot = pax * m.base, exTot = pax * (ex / 100) * m.rate, tot = baseTot + exTot;
      paxOut.textContent = pax;
      extraOut.textContent = ex + " g";
      extra.style.setProperty("--fill", (ex / extra.max * 100) + "%");
      rateOut.textContent = "+" + m.rate + "€ ogni 100 g in più";
      paxNote.hidden = key !== "fiorentina";
      var html = row(pax + " × " + m.name + " <small>(" + m.g + ")</small>", fmt(baseTot));
      html += row("Giro di antipasti, contorno, acqua", "compresi");
      if (ex) html += row("Carne in più: " + pax + " × " + ex + " g", fmt(exTot));
      lines.innerHTML = html;
      animateTotal(tot);
      ppEl.textContent = fmt(Math.round(tot / pax * 100) / 100) + " a persona";
      book.setAttribute("href", "contatti.html?menu=" + m.form + "&persone=" + pax + "#prenota");
    };

    calc.addEventListener("change", render);
    extra.addEventListener("input", render);
    $$("[data-c]", calc).forEach(function (b) {
      b.addEventListener("click", function () { pax = clamp(pax + parseInt(b.getAttribute("data-c"), 10), 1, 30); render(); });
    });
    $$("[data-pick]").forEach(function (b) {
      b.addEventListener("click", function () {
        var r = $('input[name="m"][value="' + b.getAttribute("data-pick") + '"]', calc);
        if (r) { r.checked = true; render(); }
        $("#conto").scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "start" });
      });
    });
    render();
  }

  /* =========================================================
     Dati del locale da config.js
     ========================================================= */
  var addr = C.address || {};
  var fullAddress = [addr.street, [addr.postalCode, addr.locality].filter(Boolean).join(" "), addr.city ? addr.city + (addr.province ? " (" + addr.province + ")" : "") : ""].filter(Boolean).join(", ");
  var mapsUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(addr.mapsQuery || fullAddress);
  var telHref = C.phone ? "tel:" + C.phone.replace(/[^\d+]/g, "") : "";

  function pending(el, text) { el.textContent = text || "In arrivo"; el.classList.add("pending"); if (el.tagName === "A") el.removeAttribute("href"); }

  $$("[data-info]").forEach(function (el) {
    switch (el.getAttribute("data-info")) {
      case "address": el.textContent = fullAddress; break;
      case "address-short": el.textContent = (addr.street || "") + (addr.locality ? ", " + addr.locality : ""); break;
      case "maps": el.setAttribute("href", mapsUrl); break;
      case "phone":
        if (C.phone) { el.textContent = C.phone; if (el.tagName === "A") el.setAttribute("href", telHref); } else pending(el);
        break;
      case "email":
        if (C.email) { el.textContent = C.email; if (el.tagName === "A") el.setAttribute("href", "mailto:" + C.email); } else pending(el);
        break;
      case "hours":
        if (C.hours && C.hours.length) {
          el.innerHTML = "";
          C.hours.forEach(function (h) { var s = document.createElement("span"); s.style.display = "block"; s.textContent = h.days + ": " + h.time; el.appendChild(s); });
        } else pending(el, "Orari in arrivo");
        break;
    }
  });
  $$("[data-call]").forEach(function (el) { el.setAttribute("href", telHref || "contatti.html#prenota"); });
  $$("[data-social]").forEach(function (el) {
    var url = C.social && C.social[el.getAttribute("data-social")];
    if (url) el.setAttribute("href", url); else el.hidden = true;
  });
  $$("[data-social-col]").forEach(function (col) { if (!$$("[data-social]:not([hidden])", col).length) col.hidden = true; });
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Mappa solo su consenso ---------- */
  var mapBtn = $("[data-load-map]");
  if (mapBtn) {
    mapBtn.addEventListener("click", function () {
      var wrap = mapBtn.closest(".map");
      var f = document.createElement("iframe");
      f.src = "https://maps.google.com/maps?q=" + encodeURIComponent(addr.mapsQuery || fullAddress) + "&z=15&output=embed";
      f.title = "Mappa: come raggiungere Carnova"; f.loading = "lazy"; f.referrerPolicy = "no-referrer-when-downgrade";
      wrap.innerHTML = ""; wrap.appendChild(f);
    });
  }

  /* =========================================================
     La comanda (modulo prenotazione)
     ========================================================= */
  var form = $("#booking-form");
  if (!form) return;

  var booking = C.booking || {};
  var dateInput = $("#b-date", form);
  var timeWrap = $("[data-time-field]", form);
  var guestsInput = $("#b-guests", form);
  var statusBox = $(".form-status", form);
  var stamp = $(".stamp");
  var paxMirror = $("#comanda-pax");
  var maxGuests = booking.maxGuests || 20;

  if (dateInput) {
    var t = new Date();
    dateInput.min = new Date(t.getTime() - t.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }
  if (timeWrap) {
    var field;
    if (booking.slots && booking.slots.length) {
      field = document.createElement("select");
      var ph = document.createElement("option"); ph.value = ""; ph.textContent = "Scegli l'ora"; ph.disabled = true; ph.selected = true; field.appendChild(ph);
      booking.slots.forEach(function (s) { var o = document.createElement("option"); o.value = s; o.textContent = s; field.appendChild(o); });
    } else { field = document.createElement("input"); field.type = "time"; field.step = 900; }
    field.id = "b-time"; field.name = "orario"; field.required = true;
    timeWrap.appendChild(field);
  }

  var params = new URLSearchParams(window.location.search);
  var menuSel = $("#b-menu", form);
  if (menuSel && params.get("menu")) {
    var opt = menuSel.querySelector('option[value="' + params.get("menu").replace(/[^a-z]/g, "") + '"]');
    if (opt) menuSel.value = opt.value;
  }
  if (params.get("persone")) guestsInput.value = clamp(parseInt(params.get("persone"), 10) || 2, 1, maxGuests);

  var syncPax = function () { if (paxMirror) paxMirror.textContent = guestsInput.value || "–"; };
  guestsInput.max = maxGuests;
  guestsInput.addEventListener("input", syncPax);
  $$("[data-step]", form).forEach(function (btn) {
    btn.addEventListener("click", function () {
      guestsInput.value = clamp((parseInt(guestsInput.value, 10) || 2) + parseInt(btn.getAttribute("data-step"), 10), 1, maxGuests);
      syncPax();
    });
  });
  syncPax();

  function setError(input, msg) {
    var f = input.closest(".field"); if (!f) return;
    f.classList.toggle("invalid", !!msg);
    var e = $(".field-error", f); if (e) e.textContent = msg || "";
  }
  function showStatus(type, html) {
    statusBox.className = "form-status show " + type;
    statusBox.innerHTML = html;
    statusBox.setAttribute("tabindex", "-1");
    statusBox.focus({ preventScroll: true });
    statusBox.scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "center" });
  }
  function validate() {
    var ok = true;
    $$("input[required], select[required], textarea[required]", form).forEach(function (el) {
      var msg = "";
      if (el.type === "checkbox") { if (!el.checked) msg = "Serve il tuo consenso per inviare."; }
      else if (!String(el.value).trim()) msg = "Manca questo.";
      else if (el.type === "tel" && el.value.replace(/\D/g, "").length < 8) msg = "Numero non valido.";
      else if (el.id === "b-date" && el.min && el.value < el.min) msg = "Scegli un giorno da oggi in poi.";
      setError(el, msg);
      if (msg && ok) { ok = false; el.focus(); }
    });
    var em = $("#b-email", form);
    if (em && em.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value)) { setError(em, "Email non valida."); if (ok) em.focus(); ok = false; }
    return ok;
  }
  form.addEventListener("input", function (e) { if (e.target.closest(".field.invalid")) setError(e.target, ""); });
  form.addEventListener("change", function (e) { if (e.target.type === "checkbox") setError(e.target, ""); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if ($(".hp input", form).value) return;
    if (!validate()) return;

    var data = {};
    new FormData(form).forEach(function (v, k) { if (k !== "website") data[k] = v; });
    data.inviato_il = new Date().toISOString();
    data.pagina = window.location.href;

    if (!booking.endpoint) {
      showStatus("info", "<strong>Le prenotazioni online partono a breve.</strong> " + (C.phone ? 'Intanto chiamaci al <a href="' + telHref + '">' + C.phone + "</a>." : "Intanto contattaci per telefono."));
      return;
    }

    var btn = $('button[type="submit"]', form), label = btn.innerHTML;
    btn.disabled = true; btn.textContent = "Invio…";
    fetch(booking.endpoint, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(data) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); })
      .then(function () {
        form.reset(); guestsInput.value = 2; syncPax();
        if (stamp) stamp.classList.add("on");
        showStatus("ok", "<strong>Comanda ricevuta, grazie " + (data.nome || "").split(" ")[0] + "!</strong> Ti richiamiamo per confermare il tavolo.");
      })
      .catch(function () {
        showStatus("err", "Non siamo riusciti a inviarla. Riprova tra poco" + (C.phone ? ' o chiamaci al <a href="' + telHref + '">' + C.phone + "</a>." : "."));
      })
      .finally(function () { btn.disabled = false; btn.innerHTML = label; });
  });
})();
