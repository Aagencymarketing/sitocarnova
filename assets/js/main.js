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
     I passi: su mobile scorrono di lato, i pallini seguono la scheda
     ========================================================= */
  var steps = $(".steps");
  if (steps) {
    var stepItems = $$(".step", steps);
    var stepDots = $$(".steps-dots i");
    var updDots = function () {
      var c = steps.scrollLeft + steps.clientWidth / 2, best = 0, bd = Infinity;
      stepItems.forEach(function (it, i) {
        var d = Math.abs(it.offsetLeft + it.offsetWidth / 2 - c);
        if (d < bd) { bd = d; best = i; }
      });
      stepDots.forEach(function (d, i) { d.classList.toggle("on", i === best); });
    };
    steps.addEventListener("scroll", updDots, { passive: true });
    window.addEventListener("resize", updDots);
    stepDots.forEach(function (d, i) {
      d.addEventListener("click", function () {
        steps.scrollTo({ left: stepItems[i].offsetLeft - (steps.clientWidth - stepItems[i].offsetWidth) / 2, behavior: RM ? "auto" : "smooth" });
      });
    });
    updDots();
  }
  // gli altri disegni (fuori dal rito)
  $$(".draw").forEach(function (svg) {
    if (svg.closest(".rito")) return;
    if (drawIO && !RM) drawIO.observe(svg); else setDraw(svg, 1);
  });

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
     Cartellini: dondolano; su mobile/tablet miniature che si aprono
     ========================================================= */
  $$(".tag").forEach(function (t) {
    var swing = function () { if (t.closest(".tags.mini")) return; t.classList.remove("swing"); void t.offsetWidth; t.classList.add("swing"); };
    t.addEventListener("mouseenter", swing);
    t.addEventListener("animationend", function (e) { if (e.animationName === "swing") t.classList.remove("swing"); });
  });

  var tagsBox = $(".tags");
  if (tagsBox) {
    var SMALL = window.matchMedia("(max-width: 960px)");
    var BASE_W = 320;
    var hasZoom = !!(window.CSS && CSS.supports && CSS.supports("zoom", "0.5"));
    var tagEls = $$(".tag", tagsBox);
    var lastFocus = null, modal = null, slot = null, openTag = null;

    var fit = function () {
      var mini = SMALL.matches;
      tagsBox.classList.toggle("mini", mini);
      tagEls.forEach(function (t) {
        var wrap = t.parentNode;
        if (!mini) {
          t.style.zoom = ""; t.style.transform = ""; t.style.transformOrigin = ""; t.style.animation = ""; wrap.style.height = "";
          t.removeAttribute("role"); t.removeAttribute("tabindex"); t.removeAttribute("aria-label");
          return;
        }
        var k = Math.min(1, wrap.clientWidth / BASE_W);
        if (hasZoom) {
          t.style.zoom = k.toFixed(4);
        } else {
          t.style.animation = "none"; t.style.transformOrigin = "0 0"; t.style.transform = "scale(" + k + ")";
          wrap.style.height = (t.offsetHeight * k) + "px";
        }
        t.setAttribute("role", "button");
        t.setAttribute("tabindex", "0");
        var h = $("h3", t);
        t.setAttribute("aria-label", "Apri il menù " + (h ? h.textContent : ""));
      });
    };

    var closeModal = function (fromHistory) {
      if (!openTag) return;
      openTag = null;
      modal.classList.remove("open");
      document.body.classList.remove("modal-open");
      setTimeout(function () { modal.hidden = true; slot.innerHTML = ""; }, 250);
      if (!fromHistory) { try { if (history.state && history.state.tag) history.back(); } catch (e) {} }
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    };

    var buildModal = function () {
      modal = document.createElement("div");
      modal.className = "tag-modal";
      modal.hidden = true;
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.setAttribute("aria-label", "Menù");
      modal.innerHTML = '<button class="tag-back" type="button"><svg aria-hidden="true"><use href="#i-arrow"/></svg>Torna ai menù</button><div class="tag-modal-slot"></div>';
      slot = $(".tag-modal-slot", modal);
      document.body.appendChild(modal);
      $(".tag-back", modal).addEventListener("click", function () { closeModal(false); });
      modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(false); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && openTag) closeModal(false); });
      window.addEventListener("popstate", function () { if (openTag) closeModal(true); });
    };

    var openModal = function (t) {
      if (!modal) buildModal();
      lastFocus = t;
      openTag = t;
      var clone = t.cloneNode(true);
      clone.removeAttribute("role"); clone.removeAttribute("tabindex"); clone.removeAttribute("aria-label");
      clone.removeAttribute("style"); clone.classList.remove("swing");
      slot.innerHTML = "";
      slot.appendChild(clone);
      modal.hidden = false;
      modal.scrollTop = 0;
      document.body.classList.add("modal-open");
      requestAnimationFrame(function () { modal.classList.add("open"); });
      try { history.pushState({ tag: 1 }, ""); } catch (e) {}
      $(".tag-back", modal).focus();
    };

    tagEls.forEach(function (t) {
      t.addEventListener("click", function (e) {
        if (!tagsBox.classList.contains("mini")) return;
        e.preventDefault();
        e.stopPropagation();
        openModal(t);
      }, true);
      t.addEventListener("keydown", function (e) {
        if (!tagsBox.classList.contains("mini")) return;
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModal(t); }
      });
    });

    fit();
    if (window.ResizeObserver) new ResizeObserver(fit).observe(tagsBox);
    else window.addEventListener("resize", fit);
  }

  /* =========================================================
     Dati del locale da config.js
     ========================================================= */
  var addr = C.address || {};
  var fullAddress = [addr.street, [addr.postalCode, addr.locality].filter(Boolean).join(" "), addr.city ? addr.city + (addr.province ? " (" + addr.province + ")" : "") : ""].filter(Boolean).join(", ");
  var mapsUrl = C.mapsUrl || ("https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(addr.mapsQuery || fullAddress));
  var telHref = C.phone ? "tel:" + C.phone.replace(/[^\d+]/g, "") : "";

  function pending(el) { var row = el.closest("li") || el; row.hidden = true; }

  $$("[data-info]").forEach(function (el) {
    switch (el.getAttribute("data-info")) {
      case "address":
        // riga 1: via; riga 2: CAP, frazione (se c'è), comune e provincia
        el.textContent = (addr.street || "") + ",";
        var line2 = [addr.postalCode, addr.locality, addr.city ? addr.city + (addr.province ? " (" + addr.province + ")" : "") : ""].filter(Boolean).join(" ");
        if (line2) { el.appendChild(document.createElement("br")); el.appendChild(document.createTextNode(line2)); }
        break;
      case "address-short": el.textContent = [addr.street, addr.locality || addr.city].filter(Boolean).join(", "); break;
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
          C.hours.forEach(function (h) {
            var row = document.createElement("span"); row.className = "hrow";
            var d = document.createElement("b"); d.textContent = h.days;
            var t = document.createElement("span"); t.textContent = h.time;
            row.appendChild(d); row.appendChild(t); el.appendChild(row);
          });
        } else pending(el);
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
  if (params.get("persone") && parseInt(params.get("persone"), 10)) guestsInput.value = clamp(parseInt(params.get("persone"), 10), 1, maxGuests);

  var syncPax = function () { if (paxMirror) paxMirror.textContent = guestsInput.value ? guestsInput.value : ""; };
  guestsInput.max = maxGuests;
  guestsInput.addEventListener("input", syncPax);
  $$("[data-step]", form).forEach(function (btn) {
    btn.addEventListener("click", function () {
      guestsInput.value = clamp((parseInt(guestsInput.value, 10) || 0) + parseInt(btn.getAttribute("data-step"), 10), 1, maxGuests);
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
      else if (el.id === "b-date" && C.openings) {
        var dd = new Date(el.value + "T12:00:00").getDay();
        if (!(C.openings[dd] || []).length) msg = "Quel giorno siamo chiusi.";
      }
      else if (el.id === "b-time" && C.openings) {
        var dv = $("#b-date", form).value;
        if (dv) {
          var ranges = C.openings[new Date(dv + "T12:00:00").getDay()] || [];
          var ok2 = ranges.some(function (r) { return el.value >= r[0] && el.value < r[1]; });
          if (ranges.length && !ok2) msg = "A quell'ora siamo chiusi: " + ranges.map(function (r) { return r[0] + "-" + r[1]; }).join(" e ") + ".";
        }
      }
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

    // Prenotazione su WhatsApp: apre la chat col messaggio già scritto, il cliente preme invia
    if (booking.whatsapp) {
      var giorni = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
      var mesi = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
      var dt = data.data ? new Date(data.data + "T12:00:00") : null;
      var quando = dt ? giorni[dt.getDay()] + " " + dt.getDate() + " " + mesi[dt.getMonth()] : "";
      var menuSel = $("#b-menu", form);
      var menuTxt = menuSel && menuSel.selectedIndex >= 0 ? menuSel.options[menuSel.selectedIndex].text : "";
      var righe = [
        "Ciao Carnova, vorrei prenotare un tavolo.",
        "",
        "Nome: " + data.nome,
        "Telefono: " + data.telefono,
        data.email ? "Email: " + data.email : "",
        "Giorno: " + quando,
        "Ora: " + (data.orario || ""),
        "Persone: " + data.persone,
        menuTxt ? "Menù: " + menuTxt : "",
        data.note ? "Note: " + data.note : ""
      ].filter(function (r, i) { return r !== "" || i === 1; });
      var waUrl = "https://wa.me/" + booking.whatsapp + "?text=" + encodeURIComponent(righe.join("\n"));
      var win = window.open(waUrl, "_blank", "noopener");
      if (!win) window.location.href = waUrl;
      showStatus("ok", "<strong>Ti abbiamo aperto WhatsApp con la comanda già scritta.</strong> Premi invia e ti confermiamo il tavolo. Non si è aperto? <a href=\"" + waUrl + "\" target=\"_blank\" rel=\"noopener\">Tocca qui</a>.");
      return;
    }

    if (!booking.endpoint) {
      showStatus("info", "<strong>Le prenotazioni online partono a breve.</strong> " + (C.phone ? 'Intanto chiamaci al <a href="' + telHref + '">' + C.phone + "</a>." : "Intanto contattaci per telefono."));
      return;
    }

    var btn = $('button[type="submit"]', form), label = btn.innerHTML;
    btn.disabled = true; btn.textContent = "Invio in corso";
    fetch(booking.endpoint, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(data) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); })
      .then(function () {
        form.reset(); guestsInput.value = ""; syncPax();
        if (stamp) stamp.classList.add("on");
        showStatus("ok", "<strong>Comanda ricevuta, grazie " + (data.nome || "").split(" ")[0] + "!</strong> Ti richiamiamo per confermare il tavolo.");
      })
      .catch(function () {
        showStatus("err", "Non siamo riusciti a inviarla. Riprova tra poco" + (C.phone ? ' o chiamaci al <a href="' + telHref + '">' + C.phone + "</a>." : "."));
      })
      .finally(function () { btn.disabled = false; btn.innerHTML = label; });
  });
})();
