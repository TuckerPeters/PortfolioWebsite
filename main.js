(function () {
  "use strict";

  var root = document.documentElement;
  var body = document.body;
  var reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  var menuOpen = false;
  var drawerOpen = false;
  function syncLock() { body.classList.toggle("locked", menuOpen || drawerOpen); }

  /* ---------- Nav. One light bar, which marks the chapter under it. ---------- */
  var nav = $("#nav");
  var hero = $(".hero");
  var sections = $$("[data-section]");
  var navLinks = $$(".nav-links a");

  function updateNav() {
    var probe = (nav.offsetHeight || 52) / 2;
    var current = "";
    for (var i = 0; i < sections.length; i++) {
      var r = sections[i].getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe) current = sections[i].id || "";
    }

    var y = window.pageYOffset || root.scrollTop || 0;
    nav.classList.toggle("is-scrolled", y > 8);

    navLinks.forEach(function (a) {
      var on = !!current && a.getAttribute("href") === "#" + current;
      a.classList.toggle("is-current", on);
      if (on) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });

    /* The hero eases away as the page moves on. */
    if (hero && !reduce) {
      var h = hero.offsetHeight || 1;
      if (y <= h) hero.style.setProperty("--hs", Math.min(1, y / h).toFixed(3));
    }
  }

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () { updateNav(); ticking = false; });
  }, { passive: true });
  window.addEventListener("resize", updateNav);

  /* ---------- Mobile menu ---------- */
  var toggle = $("#navToggle");
  var menu = $("#mobileMenu");

  function setMenu(open) {
    menuOpen = open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    nav.classList.toggle("is-menu-open", open);
    syncLock();
    updateNav();
    if (open) {
      var firstLink = $("a", menu);
      if (firstLink) firstLink.focus({ preventScroll: true });
    } else if (!drawerOpen && menu.contains(document.activeElement)) {
      toggle.focus({ preventScroll: true });
    }
  }
  toggle.addEventListener("click", function () { setMenu(!menuOpen); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });

  if (window.matchMedia) {
    var small = window.matchMedia("(max-width: 734px)");
    var onSmall = function () { if (!small.matches && menuOpen) setMenu(false); };
    if (small.addEventListener) small.addEventListener("change", onSmall);
    else if (small.addListener) small.addListener(onSmall);
  }

  /* ---------- Scroll reveals ---------- */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- Research selector ---------- */
  var seg = $(".seg");
  var thumb = $("#segThumb");
  var tabs = $$(".seg-btn");
  var panelsBox = $("#panels");
  var heightTimer = 0;

  function moveThumb() {
    if (!seg || !thumb) return;
    var active = $(".seg-btn.is-active", seg);
    if (!active) return;
    thumb.style.width = active.offsetWidth + "px";
    thumb.style.height = active.offsetHeight + "px";
    thumb.style.transform = "translate(" + active.offsetLeft + "px, " + active.offsetTop + "px)";
  }

  function selectTab(btn, focus) {
    if (btn.classList.contains("is-active")) { if (focus) btn.focus(); return; }
    var from = panelsBox ? panelsBox.offsetHeight : 0;

    tabs.forEach(function (t) {
      var on = t === btn;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.classList.toggle("is-active", on);
    });
    moveThumb();

    /* The panel area eases to the height of the new content. */
    if (panelsBox && !reduce) {
      window.clearTimeout(heightTimer);
      panelsBox.style.transition = "none";
      panelsBox.style.height = "";
      var to = panelsBox.offsetHeight;
      if (from && from !== to) {
        panelsBox.style.height = from + "px";
        void panelsBox.offsetHeight;
        panelsBox.style.transition = "height .6s cubic-bezier(.16, 1, .3, 1)";
        panelsBox.style.height = to + "px";
        heightTimer = window.setTimeout(function () {
          panelsBox.style.transition = "";
          panelsBox.style.height = "";
        }, 660);
      } else {
        panelsBox.style.transition = "";
      }
    }
    if (focus) btn.focus();
  }

  tabs.forEach(function (t, idx) {
    t.addEventListener("click", function () { selectTab(t, false); });
    t.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = tabs[(idx + 1) % tabs.length];
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = tabs[(idx - 1 + tabs.length) % tabs.length];
      else if (e.key === "Home") next = tabs[0];
      else if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); selectTab(next, true); }
    });
  });

  moveThumb();
  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () { if (seg) seg.classList.add("is-ready"); });
  });
  window.addEventListener("resize", moveThumb);
  window.addEventListener("load", moveThumb);
  if (document.fonts && document.fonts.ready && document.fonts.ready.then) document.fonts.ready.then(moveThumb);

  /* ---------- Work drawers ---------- */
  var DATA = {
    niska: {
      role: "Co-Founder", title: "Niska", period: "2025 to present",
      media: { src: "assets/finland-dusk.jpg", kind: "niska", alt: "A lakeside cabin at dusk in Finland" },
      lead: "Niska builds production AI systems that turn messy, unstructured operational work into reliable end-to-end execution.",
      points: [
        "A shared AI backbone routes multi-step work across tools and specialized agents, so teams get finished outcomes instead of disconnected answers.",
        "Human oversight, verification, and auditability are built into the workflow, so teams move faster without losing control.",
        "One modular platform serves defense, financial services, real estate, and politics, replacing one-off builds with reusable infrastructure.",
        "As supporting evidence, cited search across libraries of 300,000+ pages now takes seconds instead of hours, and 281,857 documents moved to the first production tenant with none missing."
      ],
      link: { href: "https://www.niska.ai", label: "Visit niska.ai" }
    },
    i4d: {
      role: "Co-Creator and Research Lead", title: "DIU and Team Niska, Innovating for Defense",
      lead: "Decentralized command and control that lets a swarm of aircraft coordinate, verify targets together, and keep flying the mission even when communications are degraded or denied.",
      points: [
        "Aircraft confirm a target only when several independently agree, so no single aircraft becomes a single point of failure.",
        "The swarm keeps executing the mission as individual aircraft drop out, because coordination is shared across the swarm instead of held by one node.",
        "An insect-inspired edge AI design is built to let the swarm grow stronger with scale, including when communications are denied.",
        "As supporting evidence, the approach was validated across 54,000 simulated missions, with 97% mission completion at 32 aircraft, and the research draws on 100+ interviews with US and Finnish operators and leaders.",
        "The work supports DIU\u2019s Massed Modular Aircraft area under designation ACC-626 for sponsor HQ ACC."
      ]
    },
    wgs: {
      role: "Digital Strategy and AI Infrastructure Intern", title: "WGS Systems", period: "Spring 2026",
      lead: "At WGS Systems, a government contracting firm, I worked on AI strategy and deployment for federal business development.",
      points: [
        "Built a cloud, on-premise, and hybrid deployment analysis that shaped AI strategy across the firm\u2019s $500M+ federal contract portfolio.",
        "Helped deploy an on-prem business development platform that scores SAM.gov opportunities and drafts 10 to 15 page proposals in about 5 minutes.",
        "Built opportunity tracking across SAM.gov, GovWin, and EBI, and redesigned the company website."
      ]
    },
    aiclub: {
      role: "Founder and President", title: "William & Mary AI Club", period: "2025 to present",
      media: { src: "assets/aiclub.png", kind: "aiclub", alt: "The William & Mary AI Club website" },
      lead: "I founded the university\u2019s first AI Club to build a technical community that ships applied AI systems.",
      points: [
        "Built 5 applied AI tools spanning transfer credit, pre-major advising, research discovery, Athletics cost planning, and syllabus analysis for the STLI program.",
        "Raised $35,000+ in sponsorships and ran hands-on technical workshops, speaker sessions, and a weekly newsletter.",
        "Grew the club to 150+ members in one semester and recruited faculty advisors, including the Dean of Computer Science, Data Science, and Applied Physics.",
        "Organized the 2026 AI Case-a-thon, sponsored by Air Combat Command, with 30 students competing for $10,000 in prizes."
      ],
      link: { href: "https://aiclubwm.com", label: "Visit aiclubwm.com" }
    },
    genedu: {
      role: "Founder and CEO", title: "GenEdu", period: "2024 to Spring 2026",
      media: { src: "assets/genedu.png", kind: "genedu", alt: "The GenEdu website" },
      lead: "GenEdu is the software and product studio I founded. It shipped AI-assisted products for institutes, businesses, and students.",
      points: [
        "Shipped 5+ client products across learning and professional services.",
        "Built an AI reading assistant for students with learning differences on OCR and NLP pipelines.",
        "Delivered custom AI web platforms and white-label integrations across education, professional services, and small businesses."
      ],
      link: { href: "https://genedu.co", label: "Visit genedu.co" }
    }
  };

  var drawer = $("#drawer");
  var backdrop = $("#drawerBackdrop");
  var content = $("#drawerContent");
  var closeBtn = $("#drawerClose");
  var lastFocus = null;
  var hideTimer = 0;

  function make(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function renderDrawer(key) {
    var d = DATA[key];
    if (!d) return false;
    while (content.firstChild) content.removeChild(content.firstChild);

    content.appendChild(make("p", "d-role d-in", d.role));
    var title = make("h2", "d-title d-in", d.title);
    title.id = "drawerTitle";
    content.appendChild(title);
    if (d.period) content.appendChild(make("p", "d-period d-in", d.period));

    if (d.media) {
      var fig = make("figure", "d-media d-media-" + d.media.kind + " d-in");
      var img = document.createElement("img");
      img.src = d.media.src;
      img.alt = d.media.alt;
      fig.appendChild(img);
      content.appendChild(fig);
    }

    content.appendChild(make("p", "d-lead d-in", d.lead));
    var list = make("ul", "d-list");
    d.points.forEach(function (p) { list.appendChild(make("li", "d-in", p)); });
    content.appendChild(list);

    if (d.link) {
      var a = make("a", "btn btn-dark d-link d-in", d.link.label);
      a.href = d.link.href;
      a.target = "_blank";
      a.rel = "noopener";
      content.appendChild(a);
    }

    /* Each line of the drawer arrives a beat after the one before it. */
    $$(".d-in", content).forEach(function (el, i) { el.style.setProperty("--i", String(i)); });
    content.scrollTop = 0;
    return true;
  }

  /* While the sheet is open, the page behind it takes no focus and no input. */
  var behind = [$("main"), nav];
  function setBehindInert(on) {
    behind.forEach(function (el) {
      if (!el) return;
      if (on) el.setAttribute("inert", "");
      else el.removeAttribute("inert");
    });
  }

  function openDrawer(key, trigger) {
    if (!renderDrawer(key)) return;
    window.clearTimeout(hideTimer);
    lastFocus = trigger || document.activeElement;
    backdrop.hidden = false;
    drawer.setAttribute("aria-hidden", "false");
    drawerOpen = true;
    syncLock();
    setBehindInert(true);
    /* The sheet opens on the frame after it renders, and focus moves to it as soon as it shows. */
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        if (!drawerOpen) return;
        backdrop.classList.add("is-open");
        drawer.classList.add("is-open");
        closeBtn.focus({ preventScroll: true });
      });
    });
    /* A second try, for a browser that holds back the first frames. */
    window.setTimeout(function () {
      if (drawerOpen && !drawer.contains(document.activeElement)) closeBtn.focus({ preventScroll: true });
    }, 120);
  }

  function closeDrawer() {
    if (!drawerOpen) return;
    drawerOpen = false;
    backdrop.classList.remove("is-open");
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    syncLock();
    setBehindInert(false);
    hideTimer = window.setTimeout(function () { if (!drawerOpen) backdrop.hidden = true; }, 560);
    var back = lastFocus;
    if (back && back.focus) {
      back.focus({ preventScroll: true });
      /* A second try, for a browser that releases the page behind a moment late. */
      window.setTimeout(function () {
        if (!drawerOpen && document.activeElement === body) back.focus({ preventScroll: true });
      }, 0);
    }
  }

  $$("[data-drawer]").forEach(function (el) {
    el.addEventListener("click", function () { openDrawer(el.getAttribute("data-drawer"), el); });
  });
  closeBtn.addEventListener("click", closeDrawer);
  backdrop.addEventListener("click", closeDrawer);

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" || e.key === "Esc") {
      if (drawerOpen) closeDrawer();
      else if (menuOpen) setMenu(false);
      return;
    }
    if (e.key === "Tab" && menuOpen && !drawerOpen) {
      var mf = [toggle].concat($$("a[href]", menu));
      var mFirst = mf[0];
      var mLast = mf[mf.length - 1];
      if (mf.indexOf(document.activeElement) === -1) { e.preventDefault(); (e.shiftKey ? mLast : mFirst).focus(); }
      else if (e.shiftKey && document.activeElement === mFirst) { e.preventDefault(); mLast.focus(); }
      else if (!e.shiftKey && document.activeElement === mLast) { e.preventDefault(); mFirst.focus(); }
      return;
    }
    if (e.key === "Tab" && drawerOpen) {
      var f = $$("button, a[href]", drawer);
      if (!f.length) return;
      var first = f[0];
      var last = f[f.length - 1];
      if (!drawer.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Hero depth. The portrait and the daylight drift against the pointer. ---------- */
  if (hero && !reduce && window.matchMedia && window.matchMedia("(pointer: fine)").matches) {
    var mx = 0, my = 0, tx = 0, ty = 0, raf = 0;
    var step = function () {
      mx += (tx - mx) * 0.06;
      my += (ty - my) * 0.06;
      hero.style.setProperty("--mx", mx.toFixed(4));
      hero.style.setProperty("--my", my.toFixed(4));
      if (Math.abs(tx - mx) > 0.001 || Math.abs(ty - my) > 0.001) raf = window.requestAnimationFrame(step);
      else raf = 0;
    };
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!raf) raf = window.requestAnimationFrame(step);
    }, { passive: true });
    hero.addEventListener("pointerleave", function () {
      tx = 0; ty = 0;
      if (!raf) raf = window.requestAnimationFrame(step);
    });
  }

    /* ---------- Contact form. Netlify Forms on the live site, a preview confirmation on localhost. ---------- */
  var contactForm = $("#contactForm");
  if (contactForm && window.fetch) {
    var cfFields = $("#contactFields");
    var cfDone = $("#contactDone");
    var cfDoneTitle = $("#contactDoneTitle");
    var cfDoneSub = $("#contactDoneSub");
    var cfError = $("#contactError");
    var cfBtn = $(".cf-submit", contactForm);
    var cfInputs = $$("input[required], textarea[required]", contactForm);
    var isLocalPreview = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])$/.test(window.location.hostname) || window.location.protocol === "file:";

    /* A field that fails shows a red edge and a line of text under it. The text is also its description for a screen reader. */
    var setFieldState = function (el, ok) {
      var msg = document.getElementById(el.id + "Msg");
      el.classList.toggle("is-invalid", !ok);
      if (ok) {
        el.removeAttribute("aria-invalid");
        el.removeAttribute("aria-describedby");
      } else {
        el.setAttribute("aria-invalid", "true");
        if (msg) el.setAttribute("aria-describedby", msg.id);
      }
      if (msg) msg.hidden = ok;
    };

    cfInputs.forEach(function (el) {
      el.addEventListener("input", function () { setFieldState(el, true); });
    });

    var showDone = function (preview) {
      cfFields.hidden = true;
      cfError.hidden = true;
      cfDoneTitle.textContent = "Message sent. I will get back to you soon.";
      cfDoneSub.hidden = !preview;
      cfDone.hidden = false;
      contactForm.reset();
      /* Focus was on the send control, which is now hidden. It moves to the confirmation. */
      if (cfDone.focus) cfDone.focus({ preventScroll: true });
    };

    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstBad = null;
      cfInputs.forEach(function (el) {
        var ok = el.value.trim() !== "" && el.checkValidity();
        setFieldState(el, ok);
        if (!ok && !firstBad) firstBad = el;
      });
      if (firstBad) { firstBad.focus(); return; }
      cfError.hidden = true;

      if (isLocalPreview) { showDone(true); return; }

      var data = new URLSearchParams();
      new FormData(contactForm).forEach(function (v, k) { data.append(k, v.toString()); });
      cfBtn.disabled = true;
      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: data.toString()
      }).then(function (res) {
        if (!res.ok) throw new Error("bad status");
        showDone(false);
      }).catch(function () {
        cfError.hidden = false;
      }).then(function () {
        cfBtn.disabled = false;
      });
    });
  }

  updateNav();
})();
