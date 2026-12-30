(function () {
  // Nav background on scroll
  var nav = document.querySelector("nav");
  if (nav) {
    var onScroll = function () { nav.classList.toggle("scrolled", window.scrollY > 40); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Hero video sound toggle
  var hvVideo = document.querySelector(".hero-video video");
  var hvBtn = document.getElementById("hvPlay");
  var hvOverlay = document.getElementById("hvOverlay");
  var hvWrap = document.querySelector(".hero-video");
  if (hvVideo && hvBtn) {
    hvBtn.classList.add("muted");
    hvBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      hvVideo.muted = !hvVideo.muted;
      hvBtn.classList.toggle("muted", hvVideo.muted);
      hvBtn.setAttribute("aria-label", hvVideo.muted ? "Ton einschalten" : "Ton ausschalten");
    });
  }
  if (hvVideo && hvWrap) {
    var syncPlay = function () { hvWrap.classList.toggle("paused", hvVideo.paused); };
    hvVideo.addEventListener("click", function () {
      if (hvVideo.paused) hvVideo.play(); else hvVideo.pause();
    });
    hvVideo.addEventListener("play", syncPlay);
    hvVideo.addEventListener("pause", syncPlay);
    syncPlay();
  }
  if (hvOverlay && hvVideo) {
    hvOverlay.addEventListener("click", function () { hvVideo.play(); });
  }

  // Mobile nav toggle
  var navToggle = document.querySelector(".nav-toggle");
  var navLinks = document.querySelector(".nav-links");
  if (navToggle && navLinks) {
    var navEl = document.querySelector("nav");
    navToggle.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open);
      if (navEl) navEl.classList.toggle("menu-open", open);
    });
    navLinks.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        navLinks.classList.remove("open");
        if (navEl) navEl.classList.remove("menu-open");
      }
    });
  }

  // Hero: floating light motes
  var motes = document.getElementById("motes");
  if (motes && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    for (var i = 0; i < 16; i++) {
      var m = document.createElement("i");
      var size = 2 + Math.random() * 4;
      m.style.width = m.style.height = size + "px";
      m.style.left = Math.random() * 100 + "%";
      m.style.top = 30 + Math.random() * 70 + "%";
      m.style.animationDelay = (Math.random() * 9) + "s";
      m.style.animationDuration = (7 + Math.random() * 8) + "s";
      if (Math.random() > 0.6) m.style.background = "#B08D5F";
      motes.appendChild(m);
    }
  }

  // Hero photo: gentle parallax (deactivated — GSAP handles this when loaded)
  if (!window.gsap) {
    var heroPhoto = document.querySelector(".hero-photo-wrap");
    var heroSection = document.querySelector(".hero");
    if (heroPhoto && heroSection && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      var ticking = false;
      window.addEventListener("scroll", function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          var r = heroSection.getBoundingClientRect();
          if (r.bottom > 0 && r.top < window.innerHeight) {
            var p = Math.min(Math.max(-r.top / r.height, 0), 1);
            heroPhoto.style.transform = "translateY(" + (p * -18) + "px)";
          }
          ticking = false;
        });
      }, { passive: true });
    }
  }

  // Scroll reveal
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  // Animated counters
  var counters = document.querySelectorAll(".count");
  var cio = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target, target = parseInt(el.dataset.target, 10), start = null;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / 1200, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
      cio.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(function (c) { cio.observe(c); });

  // Contact form
  // Horizontal portfolio scroll — native swipe/drag + arrow buttons
  var hsVp = document.getElementById("hsViewport");
  var hsTrack = document.getElementById("hsTrack");
  if (hsVp && hsTrack) {
    var firstCard = hsTrack.querySelector(".video-card");
    var hsStep = function () { return firstCard ? firstCard.offsetWidth + 22 : hsVp.clientWidth * 0.8; };
    var hsPrev = document.getElementById("hsPrev");
    var hsNext = document.getElementById("hsNext");

    function hsScrollBy(dir) {
      hsVp.scrollBy({ left: dir * hsStep(), behavior: "smooth" });
    }
    if (hsPrev) hsPrev.addEventListener("click", function () { hsScrollBy(-1); });
    if (hsNext) hsNext.addEventListener("click", function () { hsScrollBy(1); });

    // Mouse drag-to-scroll for pointer devices (touch uses native swipe)
    var hsDragging = false, hsStartX = 0, hsStartScroll = 0, hsMoved = false;
    hsVp.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "touch") return;
      if (e.target.closest("video, a, button, input, textarea, select")) return;
      hsDragging = true; hsMoved = false;
      hsStartX = e.clientX; hsStartScroll = hsVp.scrollLeft;
      hsVp.classList.add("hs-dragging");
    });
    window.addEventListener("pointermove", function (e) {
      if (!hsDragging) return;
      var dx = e.clientX - hsStartX;
      if (Math.abs(dx) > 6) hsMoved = true;
      hsVp.scrollLeft = hsStartScroll - dx;
    });
    window.addEventListener("pointerup", function () {
      hsDragging = false;
      hsVp.classList.remove("hs-dragging");
    });
    hsVp.addEventListener("click", function (e) {
      if (hsMoved) { e.preventDefault(); e.stopPropagation(); hsMoved = false; }
    }, true);

    // Disable arrows at the edges
    function hsUpdateArrows() {
      if (!hsPrev || !hsNext) return;
      var max = hsVp.scrollWidth - hsVp.clientWidth;
      hsPrev.classList.toggle("is-disabled", hsVp.scrollLeft <= 8);
      hsNext.classList.toggle("is-disabled", hsVp.scrollLeft >= max - 8);
    }
    hsVp.addEventListener("scroll", hsUpdateArrows, { passive: true });
    window.addEventListener("resize", hsUpdateArrows);
    hsUpdateArrows();
  }

  var form = document.getElementById("contactForm");
  var btn = document.getElementById("submitBtn");
  var err = document.getElementById("formError");
  var success = document.getElementById("formSuccess");
  if (!form) return;

  // Paket-Vorauswahl über ?paket= (von den Paketkarten auf leistungen.html)
  var paketMap = {
    "single":       { label: "Single Video (109 €)",            chips: ["UGC Videos (Reels/TikTok)"] },
    "ads":          { label: "Ads-Paket (93 € pro Video)",       chips: ["UGC Videos (Reels/TikTok)", "Ads / Performance Content"] },
    "abo-starter":  { label: "Content-Abo Starter (80 € pro Video, 160 €/Monat)", chips: ["On-Going Abo"] },
    "abo":          { label: "Content-Abo (75 € pro Video, 300 €/Monat)",        chips: ["On-Going Abo"] }
  };
  var paketKey = new URLSearchParams(window.location.search).get("paket");
  var paketEl = document.getElementById("selectedPackage");
  if (paketKey && paketMap[paketKey]) {
    var p = paketMap[paketKey];
    if (paketEl) paketEl.value = p.label;
    p.chips.forEach(function (v) {
      var cb = form.querySelector('input[name="interest"][value="' + v + '"]');
      if (cb) cb.checked = true;
    });
    var msgEl = document.getElementById("message");
    if (msgEl && !msgEl.value.trim()) {
      msgEl.value = "Ich interessiere mich für: " + p.label;
    }
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    err.style.display = "none";

    var nameEl = document.getElementById("fname");
    var companyEl = document.getElementById("company");
    var emailEl = document.getElementById("email");
    var msgEl = document.getElementById("message");
    var name = nameEl.value.trim();
    var email = emailEl.value.trim();
    var message = msgEl.value.trim();
    var interests = Array.prototype.slice
      .call(form.querySelectorAll('input[name="interest"]:checked'))
      .map(function (c) { return c.value; });

    if (!name || !email || interests.length === 0) {
      err.textContent = "Bitte Name, E-Mail und mindestens eine Auswahl angeben.";
      err.style.display = "block";
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      err.textContent = "Bitte geben Sie eine gültige E-Mail-Adresse ein.";
      err.style.display = "block";
      return;
    }

    var payload = {
      _subject: "Neue UGC-Anfrage: " + name + (companyEl.value ? " (" + companyEl.value + ")" : ""),
      _template: "table",
      _captcha: "false",
      "Name": name,
      "Firma / Brand": companyEl.value || "—",
      "E-Mail": email,
      "Gewünschte Inhalte": interests.join(", "),
      "Gewähltes Paket": (paketEl && paketEl.value) ? paketEl.value : "—",
      "Nachricht": message || "—"
    };

    btn.disabled = true;
    btn.textContent = "Wird gesendet …";

    fetch("https://formsubmit.co/ajax/info@miabosshammer.de", {
      method: "POST",
      headers: { "Accept": "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(function () {
      form.style.display = "none";
      success.style.display = "block";
    })
    .catch(function () {
      btn.disabled = false;
      btn.textContent = "Anfrage senden →";
      err.innerHTML = 'Senden fehlgeschlagen — bitte schreiben Sie direkt an <a href="mailto:info@miabosshammer.de">info@miabosshammer.de</a>';
      err.style.display = "block";
    });
  });
})();
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  gsap.registerPlugin(ScrollTrigger);

  // Scroll progress bar
  var bar = document.getElementById("scrollProgress");
  if (bar) {
    gsap.to(bar, {
      scaleX: 1, ease: "none",
      scrollTrigger: { start: 0, end: "max", scrub: 0.3 }
    });
  }

  // Hero: cinematic exit on scroll
  gsap.fromTo(".hero-copy",
    { yPercent: 0, opacity: 1 },
    {
      yPercent: -18, opacity: 0, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "+=550", scrub: true }
    }
  );
  gsap.to(".hero-video", {
    yPercent: -14, opacity: 0, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "+=550", scrub: true }
  });
  gsap.to(".hero-photo-wrap", {
    y: 100, scale: 1.05, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
  });
  gsap.to(".aurora-1", {
    y: 160, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
  });
  gsap.to(".aurora-2", {
    y: -120, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
  });

  // Big cinematic type — scrub scale/focus
  var bt = document.getElementById("bigtype");
  if (bt) {
    gsap.fromTo(bt,
      { scale: 0.82, opacity: 0.12, y: 60 },
      {
        scale: 1, opacity: 1, y: 0, ease: "none",
        scrollTrigger: { trigger: ".bigtype-section", start: "top 90%", end: "top 30%", scrub: true }
      });
  }

  // Section titles: subtle scrub rise
  gsap.utils.toArray(".section-head").forEach(function (head) {
    var t = head.querySelector(".section-title");
    if (!t) return;
    gsap.from(t, {
      y: 46, ease: "none",
      scrollTrigger: { trigger: head, start: "top 92%", end: "top 60%", scrub: true }
    });
  });

  // 3D tilt on package cards (pointer devices only)
  if (window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
    document.querySelectorAll("[data-tilt]").forEach(function (card) {
      var rx = gsap.quickTo(card, "rotationX", { duration: 0.5, ease: "power3" });
      var ry = gsap.quickTo(card, "rotationY", { duration: 0.5, ease: "power3" });
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        ry(px * 9);
        rx(-py * 9);
      });
      card.addEventListener("mouseleave", function () { rx(0); ry(0); });
    });
  }

  ScrollTrigger.refresh();
})();
