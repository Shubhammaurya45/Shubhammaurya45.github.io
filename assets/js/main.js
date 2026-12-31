/* ==========================================================================
   SHUBHAM MAURYA — PORTFOLIO v2.0
   Hand-written vanilla JS: HUD, quest cards, dossier dialog, dev log
   (localStorage owner mode + export), DEV RUNNER mini-game, easter egg.
   ========================================================================== */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  var DATA = window.PORTFOLIO_DATA || { projects: [], devLog: [], logTypes: {} };
  DATA.projects = DATA.projects || [];
  DATA.devLog = DATA.devLog || [];
  DATA.logTypes = DATA.logTypes || {};

  /* ---------- tiny helpers ---------- */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function safeUrl(u) {
    if (!u) return "";
    try {
      var url = new URL(String(u), location.href);
      if (url.protocol === "http:" || url.protocol === "https:" || url.protocol === "mailto:") return url.href;
    } catch (e) {}
    return "";
  }
  function hostOf(u) {
    try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return "link"; }
  }

  var reducedMotion = false;
  try { reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  var store = {
    get: function (k, fallback) {
      try { var v = window.localStorage.getItem(k); return v === null ? fallback : v; } catch (e) { return fallback; }
    },
    set: function (k, v) {
      try { window.localStorage.setItem(k, v); return true; } catch (e) { return false; }
    }
  };

  /* ---------- dates (always local time, so "Today" matches the visitor) ---------- */
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function parseISO(iso) {
    var p = String(iso || "").split("-");
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  function toISO(d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
  function todayISO() { return toISO(new Date()); }
  function isISODate(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(parseISO(s).getTime()); }
  function daysBetween(fromISO, toISOStr) {
    var a = parseISO(fromISO), b = parseISO(toISOStr);
    return Math.round((a.getTime() - b.getTime()) / 86400000);
  }
  function fmtLong(iso) { var d = parseISO(iso); return MONTHS[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear(); }
  function relTime(iso) {
    var diff = daysBetween(todayISO(), iso);
    if (diff === 0) return "Today";
    if (diff === 1) return "Yesterday";
    if (diff > 1 && diff < 7) return diff + " days ago";
    return fmtLong(iso);
  }

  /* ---------- toasts ---------- */
  var toastBox = $("#toasts");
  function toast(message, kind) {
    if (!toastBox) return;
    while (toastBox.children.length >= 3) toastBox.removeChild(toastBox.firstElementChild);
    var el = document.createElement("div");
    el.className = "toast";
    if (kind) el.setAttribute("data-kind", kind);
    el.textContent = message;
    toastBox.appendChild(el);
    window.setTimeout(function () {
      el.classList.add("is-out");
      window.setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 280);
    }, 3200);
  }

  /* ---------- copy to clipboard (works on file:// too) ---------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      // If the Clipboard API stalls (some permission settings), fall back instead of hanging silently.
      return new Promise(function (resolve) {
        var settled = false;
        function finish(ok) { if (!settled) { settled = true; resolve(ok); } }
        var timer = window.setTimeout(function () { finish(legacyCopy(text)); }, 800);
        navigator.clipboard.writeText(text).then(function () {
          window.clearTimeout(timer); finish(true);
        }, function () {
          window.clearTimeout(timer); finish(legacyCopy(text));
        });
      });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  document.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest("[data-copy]") : null;
    if (!btn) return;
    copyText(btn.getAttribute("data-copy")).then(function (ok) {
      toast(ok ? (btn.getAttribute("data-copy-label") || "Copied to clipboard") : "Copy failed — please select and copy manually.", ok ? "info" : "warn");
    });
  });

  /* ---------- footer year ---------- */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- HUD: mobile nav, scroll XP bar, active link ---------- */
  var nav = $("#primaryNav");
  var navToggle = $("#navToggle");
  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open menu");
  }
  if (nav && navToggle) {
    navToggle.addEventListener("click", function () {
      var open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) closeNav(); });
    window.addEventListener("resize", function () { if (window.innerWidth > 900) closeNav(); });
  }

  var progressEl = $("#scrollProgress");
  var scrollQueued = false;
  function paintProgress() {
    scrollQueued = false;
    if (!progressEl) return;
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progressEl.style.width = (p * 100).toFixed(2) + "%";
  }
  window.addEventListener("scroll", function () {
    if (!scrollQueued) { scrollQueued = true; window.requestAnimationFrame(paintProgress); }
  }, { passive: true });
  window.addEventListener("resize", paintProgress);
  paintProgress();

  var navLinks = $$(".nav a[data-nav]");
  if ("IntersectionObserver" in window && navLinks.length) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.id;
        navLinks.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("data-nav") === id); });
      });
    }, { rootMargin: "-42% 0px -52% 0px", threshold: 0 });
    ["loadout", "quests", "devlog", "gameplay", "contact"].forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) sectionObserver.observe(sec);
    });
  }

  /* ---------- scroll reveal ---------- */
  var revealEls = $$(".reveal");
  if (!("IntersectionObserver" in window) || reducedMotion) {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); revealObserver.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }


  /* ============================================================
     QUESTS — cards, filters, dossier dialog
     ============================================================ */
  var questGrid = $("#questGrid");
  var questCount = $("#questCount");
  var questFilter = "all";

  function projectMatches(p, filter) {
    return filter === "all" || (p.filters || []).indexOf(filter) !== -1;
  }

  function questCardHTML(p, i, hidden) {
    var accent = p.accent || "#c8ff3d";
    var tags = (p.tags || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
    var ext = p.primaryLink && safeUrl(p.primaryLink.url)
      ? '<a class="quest-card__ext" href="' + esc(safeUrl(p.primaryLink.url)) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(p.title + " — " + p.primaryLink.label + " (opens in a new tab)") + '">↗</a>'
      : "";
    return (
      '<article class="quest-card' + (hidden ? " is-filtered" : "") + '" style="--accent:' + esc(accent) + ';--i:' + i + '" data-id="' + esc(p.id) + '"' + (hidden ? " hidden" : "") + ">" +
        '<div class="quest-card__cover">' +
          '<img src="' + esc(p.cover) + '" alt="' + esc(p.coverAlt || p.title) + '" loading="lazy" decoding="async">' +
          '<div class="quest-card__badges">' +
            '<span class="badge badge--state" data-state="' + esc(p.state) + '"><i></i>' + esc(p.stateLabel || p.state) + "</span>" +
            '<span class="badge">' + esc(p.platform) + "</span>" +
          "</div>" +
        "</div>" +
        '<div class="quest-card__body">' +
          '<p class="quest-card__meta"><span class="quest-card__num">QUEST ' + esc(p.num) + '</span><span>' + esc(p.year || "2026") + "</span></p>" +
          '<h3 class="quest-card__title">' + esc(p.title) + "</h3>" +
          '<p class="quest-card__tagline">' + esc(p.blurb) + "</p>" +
          '<ul class="quest-card__tags" aria-label="Technologies">' + tags + "</ul>" +
          '<div class="quest-card__foot">' +
            '<button type="button" class="quest-card__open" data-open="' + esc(p.id) + '" aria-haspopup="dialog"><span>Open dossier</span><span class="arw" aria-hidden="true">→</span></button>' +
            ext +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function renderQuests() {
    if (!questGrid) return;
    var shown = 0;
    var html = DATA.projects.map(function (p, i) {
      var match = projectMatches(p, questFilter);
      if (match) shown++;
      return questCardHTML(p, i, !match);
    }).join("");
    if (!DATA.projects.length) {
      html = '<p class="timeline-empty">No quests loaded yet — add a project to <code>assets/js/data.js</code>.</p>';
    } else if (shown === 0) {
      html += '<p class="timeline-empty" style="grid-column:1/-1">No quests match this filter yet.</p>';
    }
    questGrid.innerHTML = html;
    if (questCount) {
      var total = DATA.projects.length;
      questCount.textContent = shown === total ? total + (total === 1 ? " quest" : " quests") : shown + " of " + total + " quests";
    }
  }

  var questFilters = $("#questFilters");
  if (questFilters) {
    questFilters.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-filter]");
      if (!btn) return;
      questFilter = btn.getAttribute("data-filter") || "all";
      $$("button[data-filter]", questFilters).forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      renderQuests();
    });
  }

  if (questGrid) {
    questGrid.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-open]");
      if (btn) openDossier(btn.getAttribute("data-open"));
    });
  }

  /* ---------- Dossier dialog ---------- */
  var dossier = $("#dossier");
  var dossierBody = $("#dossierBody");
  var dossierCard = $("#dossierCard");
  var dossierClose = $("#dossierClose");
  var dossierIndex = 0;
  var dossierTrigger = null;

  function dossierHTML(p, idx) {
    var d = p.details || {};
    var total = DATA.projects.length;
    var prev = DATA.projects[(idx - 1 + total) % total];
    var next = DATA.projects[(idx + 1) % total];
    var h = "";

    h += '<div class="ds-hero">' +
      '<img src="' + esc(d.cover || p.cover) + '" alt="' + esc(p.coverAlt || p.title) + '">' +
      '<div class="ds-hero__badges">' +
        '<span class="badge badge--state" data-state="' + esc(p.state) + '"><i></i>' + esc(p.stateLabel || p.state) + "</span>" +
        '<span class="badge">' + esc(p.platform) + "</span>" +
      "</div>" +
    "</div>";

    h += '<header class="ds-head">' +
      '<p class="ds-kicker">QUEST ' + esc(p.num) + " <span>//</span> DOSSIER</p>" +
      '<h2 class="ds-title" id="dossierTitle">' + esc(p.title) + "</h2>" +
      '<p class="ds-tagline">' + esc(p.tagline) + "</p>" +
    "</header>";

    h += '<dl class="ds-meta">' +
      "<div><dt>Role</dt><dd>" + esc(d.role || "Solo") + "</dd></div>" +
      "<div><dt>Platform</dt><dd>" + esc(d.platform || p.platform) + "</dd></div>" +
      "<div><dt>Engine</dt><dd>" + esc(d.engine || "Unity") + "</dd></div>" +
      "<div><dt>Status</dt><dd>" + esc(d.status || p.stateLabel) + "</dd></div>" +
    "</dl>";

    if (d.overview && d.overview.length) {
      h += '<section class="ds-section"><h3>The game</h3><div class="ds-overview">' +
        d.overview.map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("") +
      "</div></section>";
    }

    if (d.built && d.built.length) {
      h += '<section class="ds-section"><h3>What I built</h3><div class="ds-built">' +
        d.built.map(function (b, i) {
          return '<div class="ds-built__item"><span class="ds-built__n" aria-hidden="true">' + pad2(i + 1) + "</span>" +
            "<div><h4>" + esc(b.title) + "</h4><p>" + esc(b.text) + "</p></div></div>";
        }).join("") +
      "</div></section>";
    }

    if (d.gallery && d.gallery.length) {
      h += '<section class="ds-section"><h3>' + (d.diagramNote ? "System diagrams" : "Screenshots") + '</h3><div class="ds-gallery">' +
        d.gallery.map(function (g) {
          return '<figure' + (g.wide ? ' class="is-wide"' : "") + ">" +
            '<img src="' + esc(g.src) + '" alt="' + esc(g.alt || g.caption || p.title) + '" loading="lazy" decoding="async">' +
            "<figcaption>" + esc(g.caption || "") + "</figcaption></figure>";
        }).join("") +
        "</div>";
      if (d.diagramNote) h += '<p class="ds-note">' + esc(d.diagramNote) + "</p>";
      if (d.coverNote) h += '<p class="ds-note">' + esc(d.coverNote) + "</p>";
      h += "</section>";
    } else if (d.coverNote) {
      h += '<section class="ds-section"><p class="ds-note">' + esc(d.coverNote) + "</p></section>";
    }

    if (d.controls && d.controls.length) {
      h += '<section class="ds-section"><h3>Controls</h3><div class="ds-controls">' +
        d.controls.map(function (c) {
          return "<div><kbd>" + esc(c.key) + "</kbd><span>" + esc(c.action) + "</span></div>";
        }).join("") +
      "</div></section>";
    }

    if (d.tech && d.tech.length) {
      h += '<section class="ds-section"><h3>Tech stack</h3><div class="ds-tech">' +
        d.tech.map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("") +
      "</div></section>";
    }

    if (d.links && d.links.length) {
      h += '<section class="ds-section"><h3>Take it for a spin</h3><div class="ds-links">' +
        d.links.map(function (l) {
          var u = safeUrl(l.url);
          if (!u) return "";
          return '<a class="btn ' + (l.primary ? "btn--primary" : "btn--ghost") + '" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' +
            esc(l.label) + ' <span aria-hidden="true">↗</span></a>';
        }).join("") +
      "</div></section>";
    }

    if (total > 1) {
      h += '<nav class="ds-nav" aria-label="More quests">' +
        '<button type="button" data-goto="' + esc(prev.id) + '"><span aria-hidden="true">←</span> <span>Prev</span> ' + esc(prev.title) + "</button>" +
        '<span class="ds-nav__spacer"></span>' +
        '<button type="button" data-goto="' + esc(next.id) + '"><span>Next</span> ' + esc(next.title) + ' <span aria-hidden="true">→</span></button>' +
      "</nav>";
    }
    return h;
  }

  function renderDossier(idx) {
    if (!dossier || !dossierBody) return;
    var p = DATA.projects[idx];
    if (!p) return;
    dossierIndex = idx;
    dossierBody.innerHTML = dossierHTML(p, idx);
    if (dossierCard) dossierCard.style.setProperty("--accent", p.accent || "#c8ff3d");
    dossierBody.scrollTop = 0;
    dossierTrigger = questGrid ? questGrid.querySelector('[data-open="' + String(p.id).replace(/"/g, '\\"') + '"]') : null;
  }

  function openDossier(id) {
    if (!dossier || typeof dossier.showModal !== "function") return;
    var idx = -1;
    DATA.projects.forEach(function (p, i) { if (p.id === id) idx = i; });
    if (idx < 0) return;
    renderDossier(idx);
    if (!dossier.open) dossier.showModal();
    document.documentElement.classList.add("no-scroll");
    if (dossierClose) dossierClose.focus({ preventScroll: true });
  }

  function closeDossier() {
    if (dossier && dossier.open) dossier.close();
  }

  if (dossier && dossierBody) {
    if (dossierClose) dossierClose.addEventListener("click", closeDossier);
    dossier.addEventListener("close", function () {
      document.documentElement.classList.remove("no-scroll");
      // Put keyboard focus back on the quest card that opened the dossier (the native dialog
      // only restores focus when the trigger was focused at showModal() time).
      if (dossierTrigger && document.contains(dossierTrigger) && !dossier.contains(document.activeElement)) {
        try { dossierTrigger.focus({ preventScroll: true }); } catch (e) {}
      }
      dossierTrigger = null;
    });
    dossier.addEventListener("click", function (e) {
      if (e.target === dossier) closeDossier();
    });
    dossierBody.addEventListener("click", function (e) {
      var go = e.target.closest("[data-goto]");
      if (!go) return;
      var id = go.getAttribute("data-goto");
      var idx = -1;
      DATA.projects.forEach(function (p, i) { if (p.id === id) idx = i; });
      if (idx < 0) return;
      renderDossier(idx);
      dossierBody.scrollTop = 0;
      if (dossierClose) dossierClose.focus({ preventScroll: true });
    });
  }

  renderQuests();


  /* ============================================================
     DEV LOG — stats, heatmap, timeline, owner mode (localStorage)
     ============================================================ */
  var LOG_KEY = "sm_portfolio_devlog_v1";
  var LOG_TYPES = DATA.logTypes || {};
  var logList = $("#logList");
  var logFilters = $("#logFilters");
  var logEmpty = $("#logEmpty");
  var logCount = $("#logCount");
  var logFilter = "all";
  var lastAddedId = null;
  var localEntries = loadLocalEntries();

  function typeMeta(type) {
    return LOG_TYPES[type] || { label: String(type || "Update"), glyph: "•" };
  }
  function loadLocalEntries() {
    var raw = store.get(LOG_KEY, "[]");
    var arr;
    try { arr = JSON.parse(raw); } catch (e) { arr = []; }
    if (!Array.isArray(arr)) return [];
    return arr.filter(function (e) {
      return e && typeof e === "object" && typeof e.title === "string" && isISODate(String(e.date));
    }).map(function (e) {
      return {
        id: String(e.id || "local-" + Math.random().toString(36).slice(2, 9)),
        date: String(e.date),
        type: LOG_TYPES[e.type] ? e.type : "feature",
        project: String(e.project || "General").slice(0, 40),
        title: String(e.title).slice(0, 80),
        body: String(e.body || "").slice(0, 460),
        refs: Array.isArray(e.refs) ? e.refs.filter(function (r) { return r && r.url; }).map(function (r) {
          return { label: String(r.label || hostOf(r.url)), url: String(r.url) };
        }) : [],
        local: true,
        createdAt: Number(e.createdAt) || 0
      };
    });
  }
  function saveLocalEntries() {
    var slim = localEntries.map(function (e) {
      return { id: e.id, date: e.date, type: e.type, project: e.project, title: e.title, body: e.body, refs: e.refs, createdAt: e.createdAt };
    });
    var ok = store.set(LOG_KEY, JSON.stringify(slim));
    if (!ok) toast("Browser storage is blocked, so this entry will disappear on reload. Use Export to keep it.", "warn");
    return ok;
  }
  function allEntries() {
    var seen = {};
    var merged = DATA.devLog.map(function (e) {
      seen[e.id] = true;
      return {
        id: e.id, date: e.date, type: LOG_TYPES[e.type] ? e.type : "feature", project: e.project || "General",
        title: e.title, body: e.body || "", refs: e.refs || [], local: false, createdAt: 0
      };
    });
    // Once a local entry has been exported and data.js replaced, the same id is in DATA.devLog.
    // Skip the stale browser copy so the entry never shows up twice.
    localEntries.forEach(function (e) { if (!seen[e.id]) merged.push(e); });
    merged.sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
    return merged;
  }

  /* ---------- stats ---------- */
  function computeStreaks(entries) {
    var days = {};
    entries.forEach(function (e) { days[e.date] = true; });
    var today = todayISO();
    var d = parseISO(today);
    var cur = 0;
    if (!days[today]) d.setDate(d.getDate() - 1);
    while (days[toISO(d)]) { cur++; d.setDate(d.getDate() - 1); }
    // longest streak
    var keys = Object.keys(days).sort();
    var best = 0, run = 0, prev = null;
    keys.forEach(function (k) {
      if (prev && daysBetween(k, prev) === 1) run++; else run = 1;
      if (run > best) best = run;
      prev = k;
    });
    return { current: cur, longest: best, activeDays: keys.length };
  }

  function renderStats() {
    var box = $("#logStats");
    if (!box) return;
    var entries = allEntries();
    var total = entries.length;
    var streak = computeStreaks(entries);
    var latest = entries[0];
    var earliest = entries[total - 1];
    var html = "";

    html += '<div class="stat reveal is-in" style="--stat-c:var(--lime)">' +
      '<p class="stat__k">Total entries</p>' +
      '<p class="stat__v">' + total + "</p>" +
      '<p class="stat__note">' + (earliest ? "Logged since " + esc(fmtLong(earliest.date)) : "No entries yet — add the first one") + "</p></div>";

    html += '<div class="stat reveal is-in" style="--stat-c:var(--cyan)">' +
      '<p class="stat__k">Active days</p>' +
      '<p class="stat__v">' + streak.activeDays + "</p>" +
      '<p class="stat__note">Days with at least one logged update</p></div>';

    html += '<div class="stat reveal is-in" style="--stat-c:var(--orange)">' +
      '<p class="stat__k">Current streak</p>' +
      '<p class="stat__v">' + streak.current + " <small>" + (streak.current === 1 ? "day" : "days") + "</small></p>" +
      '<p class="stat__note">' + (streak.current > 0 ? "Longest run so far: " + streak.longest + (streak.longest === 1 ? " day" : " days") : "Log today to start a new streak") + "</p></div>";

    html += '<div class="stat reveal is-in" style="--stat-c:var(--pink)">' +
      '<p class="stat__k">Latest update</p>' +
      '<p class="stat__v">' + (latest ? esc(relTime(latest.date)) : "—") + "</p>" +
      '<p class="stat__note">' + (latest ? esc(latest.title) : "Waiting for the first log") + "</p></div>";

    box.innerHTML = html;
  }

  /* ---------- heatmap ---------- */
  function renderHeatmap() {
    var host = $("#heatmap");
    if (!host) return;
    var entries = allEntries();
    var today = todayISO();
    var counts = {};
    var earliestISO = null;
    entries.forEach(function (e) {
      counts[e.date] = (counts[e.date] || 0) + 1;
      if (!earliestISO || e.date < earliestISO) earliestISO = e.date;
    });
    var todayDate = parseISO(today);
    var start;
    if (earliestISO) {
      start = parseISO(earliestISO);
      var minStart = new Date(todayDate.getTime());
      minStart.setDate(minStart.getDate() - 26);
      if (start > minStart) start = minStart;
    } else {
      start = new Date(todayDate.getTime());
      start.setDate(start.getDate() - 27);
    }
    start.setDate(start.getDate() - start.getDay()); // back up to Sunday

    var weeks = [];
    var cursor = new Date(start.getTime());
    var guard = 0;
    while (cursor <= todayDate && guard < 80) {
      var week = [];
      for (var i = 0; i < 7; i++) {
        var d = new Date(cursor.getTime());
        d.setDate(cursor.getDate() + i);
        week.push(toISO(d));
      }
      weeks.push(week);
      cursor.setDate(cursor.getDate() + 7);
      guard++;
    }

    // month labels
    var monthLabels = [];
    weeks.forEach(function (week) {
      var m = parseISO(week[0]).getMonth();
      var last = monthLabels[monthLabels.length - 1];
      if (!last || last.m !== m) monthLabels.push({ m: m, span: 1 });
      else last.span++;
    });
    var monthsHTML = monthLabels.map(function (l) {
      return '<span style="grid-column:span ' + l.span + '">' + MONTHS[l.m].toUpperCase() + "</span>";
    }).join("");

    var cellsHTML = "";
    weeks.forEach(function (week) {
      week.forEach(function (iso) {
        var n = counts[iso] || 0;
        var level = n === 0 ? 0 : n === 1 ? 2 : n === 2 ? 3 : 4;
        var future = iso > today;
        var label = n ? n + (n === 1 ? " entry" : " entries") + " on " + fmtLong(iso) : "No entries on " + fmtLong(iso);
        cellsHTML += '<i class="heat-cell' + (iso === today ? " is-today" : "") + (future ? " is-future" : "") + (n ? "" : " is-empty") +
          '" data-level="' + level + '" title="' + esc(label) + '"></i>';
      });
    });

    var dayLabels = ["", "Mon", "", "Wed", "", "Fri", ""].map(function (t) { return "<span>" + t + "</span>"; }).join("");
    host.innerHTML =
      '<div class="heat-months" aria-hidden="true">' + monthsHTML + "</div>" +
      '<div class="heat-body">' +
        '<div class="heat-days" aria-hidden="true">' + dayLabels + "</div>" +
        '<div class="heat-cells">' + cellsHTML + "</div>" +
      "</div>";

    // On narrow screens the map scrolls sideways — start at the most recent weeks, not 30 weeks ago.
    var scroller = host.closest ? host.closest(".heatmap-scroll") : null;
    if (scroller) scroller.scrollLeft = scroller.scrollWidth;

    var firstISO = weeks.length ? weeks[0][0] : today;
    var days = computeStreaks(entries).activeDays;
    host.setAttribute("aria-label", "Dev log activity heatmap from " + fmtLong(firstISO) + " to " + fmtLong(today) + ": " + entries.length + " entries on " + days + " active days.");
    var summary = $("#heatSummary");
    if (summary) summary.textContent = entries.length + (entries.length === 1 ? " entry" : " entries") + " · " + weeks.length + " weeks · " + days + " active days";
  }

  /* ---------- timeline ---------- */
  function renderLog() {
    if (!logList) return;
    var entries = allEntries();
    var filtered = entries.filter(function (e) { return logFilter === "all" || e.type === logFilter; });
    logList.innerHTML = filtered.map(function (e, i) {
      var meta = typeMeta(e.type);
      var refs = (e.refs || []).map(function (r) {
        var u = safeUrl(r.url);
        if (!u) return "";
        return '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(r.label || hostOf(u)) + ' <span aria-hidden="true">↗</span></a>';
      }).join("");
      var dateLabel = relTime(e.date) + " · " + fmtLong(e.date);
      return '<li class="log-entry' + (lastAddedId && e.id === lastAddedId ? " log-entry--new" : "") + '" data-type="' + esc(e.type) + '" style="--i:' + Math.min(i, 8) + '">' +
        '<span class="log-entry__dot" aria-hidden="true"></span>' +
        '<article class="log-entry__card">' +
          '<div class="log-entry__top">' +
            '<time class="log-entry__date" datetime="' + esc(e.date) + '">' + esc(dateLabel) + "</time>" +
            '<span class="log-type" data-type="' + esc(e.type) + '"><span aria-hidden="true">' + esc(meta.glyph) + "</span> " + esc(meta.label) + "</span>" +
            '<span class="log-proj">◆ ' + esc(e.project) + "</span>" +
            (e.local ? '<span class="log-local" title="Saved in this browser">LOCAL</span>' : "") +
            (e.local ? '<button type="button" class="log-del" data-del="' + esc(e.id) + '" aria-label="' + esc("Delete local entry: " + e.title) + '">Delete</button>' : "") +
          "</div>" +
          '<h3 class="log-entry__title">' + esc(e.title) + "</h3>" +
          '<p class="log-entry__body">' + esc(e.body) + "</p>" +
          (refs ? '<div class="log-entry__refs">' + refs + "</div>" : "") +
        "</article>" +
      "</li>";
    }).join("");
    lastAddedId = null;
    if (logEmpty) logEmpty.hidden = filtered.length > 0;
    if (logCount) {
      logCount.textContent = filtered.length === entries.length
        ? entries.length + (entries.length === 1 ? " entry" : " entries")
        : filtered.length + " of " + entries.length + " entries";
    }
  }

  function refreshDevLog() {
    renderStats();
    renderHeatmap();
    renderLog();
  }

  if (logFilters) {
    logFilters.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-logfilter]");
      if (!btn) return;
      logFilter = btn.getAttribute("data-logfilter") || "all";
      $$("button[data-logfilter]", logFilters).forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      renderLog();
    });
  }

  if (logList) {
    logList.addEventListener("click", function (e) {
      var del = e.target.closest("[data-del]");
      if (!del) return;
      var id = del.getAttribute("data-del");
      localEntries = localEntries.filter(function (x) { return x.id !== id; });
      saveLocalEntries();
      refreshDevLog();
      toast("Local entry deleted.", "info");
    });
  }

  /* ---------- owner mode: add entry + export ---------- */
  var btnOwner = $("#btnOwner");
  var logFormWrap = $("#logFormWrap");
  var logForm = $("#logForm");
  var btnOwnerClose = $("#btnOwnerClose");
  var lfDate = $("#lfDate");
  var lfType = $("#lfType");
  var lfProject = $("#lfProject");
  var lfTitle = $("#lfTitle");
  var lfBody = $("#lfBody");
  var lfLink = $("#lfLink");
  var lfCounter = $("#lfCounter");
  var lfError = $("#lfError");
  var btnResetLog = $("#btnResetLog");
  var btnExportData = $("#btnExportData");
  var ownerOpen = false;

  if (lfDate) {
    lfDate.value = todayISO();
    lfDate.max = todayISO();
  }

  function setOwnerOpen(open, focusField) {
    if (!logFormWrap || !btnOwner) return;
    ownerOpen = open;
    logFormWrap.hidden = !open;
    btnOwner.setAttribute("aria-expanded", open ? "true" : "false");
    btnOwner.innerHTML = open ? '<span aria-hidden="true">✕</span> Close' : '<span aria-hidden="true">＋</span> Log progress';
    if (open && focusField) {
      try { logFormWrap.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "nearest" }); } catch (e) {}
      window.setTimeout(function () { if (lfTitle) lfTitle.focus({ preventScroll: true }); }, 60);
    }
  }
  if (btnOwner) {
    btnOwner.addEventListener("click", function () { setOwnerOpen(!ownerOpen, true); });
  }
  if (btnOwnerClose) {
    btnOwnerClose.addEventListener("click", function () {
      setOwnerOpen(false);
      if (btnOwner) btnOwner.focus({ preventScroll: true });
    });
  }

  function showFormError(msg, field) {
    if (lfError) {
      lfError.textContent = msg;
      lfError.hidden = !msg;
    }
    if (field) {
      var wrap = field.closest(".field");
      if (wrap) wrap.classList.add("is-invalid");
      field.setAttribute("aria-invalid", "true");
      try { field.focus({ preventScroll: false }); } catch (e) {}
    }
  }
  function clearFormError() {
    if (lfError) { lfError.hidden = true; lfError.textContent = ""; }
    if (logForm) {
      $$(".field.is-invalid", logForm).forEach(function (f) { f.classList.remove("is-invalid"); });
      $$("[aria-invalid]", logForm).forEach(function (f) { f.removeAttribute("aria-invalid"); });
    }
  }
  if (logForm) {
    logForm.addEventListener("input", function (e) {
      var field = e.target.closest(".field");
      if (field) {
        field.classList.remove("is-invalid");
        if (e.target.removeAttribute) e.target.removeAttribute("aria-invalid");
      }
      if (lfError && !lfError.hidden) { lfError.hidden = true; lfError.textContent = ""; }
    });
  }
  function updateCounter() {
    if (!lfCounter || !lfBody) return;
    var len = lfBody.value.length;
    lfCounter.textContent = len + " / 420";
    lfCounter.classList.toggle("is-warn", len > 380);
  }
  if (lfBody) lfBody.addEventListener("input", updateCounter);
  updateCounter();

  if (btnResetLog) {
    btnResetLog.addEventListener("click", function () {
      if (!logForm) return;
      logForm.reset();
      if (lfDate) lfDate.value = todayISO();
      clearFormError();
      updateCounter();
      if (lfTitle) lfTitle.focus({ preventScroll: true });
    });
  }

  if (logForm) {
    logForm.addEventListener("submit", function (e) {
      e.preventDefault();
      clearFormError();
      var date = lfDate ? lfDate.value : "";
      var type = lfType ? lfType.value : "feature";
      var project = lfProject ? lfProject.value : "General";
      var title = lfTitle ? lfTitle.value.trim().replace(/\s+/g, " ") : "";
      var body = lfBody ? lfBody.value.trim() : "";
      var link = lfLink ? lfLink.value.trim() : "";
      var today = todayISO();

      if (!isISODate(date)) return showFormError("Pick a valid date for this entry.", lfDate);
      if (date > today) return showFormError("The date can’t be in the future — pick today or earlier.", lfDate);
      if (title.length < 3) return showFormError("Give the entry a headline of at least 3 characters.", lfTitle);
      if (title.length > 80) return showFormError("Keep the headline under 80 characters.", lfTitle);
      if (body.length < 10) return showFormError("Tell us a little more — at least 10 characters in “What happened?”.", lfBody);
      if (body.length > 420) return showFormError("Keep “What happened?” under 420 characters.", lfBody);
      if (link) {
        var valid = safeUrl(link);
        if (!valid || !/^https?:\/\//i.test(valid)) return showFormError("The link needs to be a full http(s) URL, or leave it empty.", lfLink);
        link = valid;
      }
      if (!LOG_TYPES[type]) type = "feature";

      var entry = {
        id: "local-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6),
        date: date,
        type: type,
        project: project || "General",
        title: title,
        body: body,
        refs: link ? [{ label: hostOf(link), url: link }] : [],
        local: true,
        createdAt: Date.now()
      };
      localEntries.push(entry);
      saveLocalEntries();
      lastAddedId = entry.id;
      if (logFilter !== "all" && logFilter !== type && logFilters) {
        logFilter = "all";
        $$("button[data-logfilter]", logFilters).forEach(function (b) {
          var on = b.getAttribute("data-logfilter") === "all";
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
      }
      logForm.reset();
      if (lfDate) lfDate.value = todayISO();
      updateCounter();
      refreshDevLog();
      var total = allEntries().length;
      toast("Progress logged — " + total + " entries in the dev log now.");
      if (lfTitle) lfTitle.focus({ preventScroll: true });
    });
  }

  /* ---------- export a ready-to-paste data.js ---------- */
  function downloadFile(filename, text, mime) {
    var blob = new Blob([text], { type: (mime || "text/plain") + ";charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    window.setTimeout(function () {
      if (a.parentNode) a.parentNode.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1200);
  }

  function buildDataFile() {
    var merged = {
      meta: DATA.meta || {},
      logTypes: DATA.logTypes || {},
      projects: DATA.projects || [],
      devLog: allEntries().map(function (e) {
        return { id: e.id, date: e.date, type: e.type, project: e.project, title: e.title, body: e.body, refs: e.refs || [] };
      })
    };
    var header = "/* ==========================================================================\n" +
      "   PORTFOLIO DATA — Shubham Maurya\n" +
      "   --------------------------------------------------------------------------\n" +
      "   Exported from the Dev Log owner mode on " + fmtLong(todayISO()) + ".\n" +
      "   Replace assets/js/data.js with this file to publish every entry below.\n" +
      "   ========================================================================== */\n";
    return header + "window.PORTFOLIO_DATA = " + JSON.stringify(merged, null, 2) + ";\n";
  }

  if (btnExportData) {
    btnExportData.addEventListener("click", function () {
      try {
        downloadFile("data.js", buildDataFile(), "text/javascript");
        var n = allEntries().length;
        toast("data.js exported with " + n + " entries — replace assets/js/data.js to publish.", "info");
      } catch (err) {
        toast("Export failed in this browser. Try a Chromium-based browser.", "warn");
      }
    });
  }

  refreshDevLog();


  /* ============================================================
     DEV RUNNER — a tiny playable canvas auto-runner
     Jump the bugs. Grab the XP. Don't get fired.
     ============================================================ */
  var canvas = $("#gameCanvas");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var W = canvas.width, H = canvas.height, GROUND = 452;
    var BEST_KEY = "sm_devrunner_best_v1", MUTE_KEY = "sm_devrunner_mute_v1";
    var overlayStart = $("#overlayStart"), overlayOver = $("#overlayOver");
    var btnStart = $("#btnStart"), btnRetry = $("#btnRetry"), btnMute = $("#btnMute");
    var overScore = $("#overScore"), overBest = $("#overBest"), overKicker = $("#overKicker"), overTitle = $("#overTitle");
    var cabinetBest = $("#cabinetBest");

    var COL = {
      lime: "#c8ff3d", limeDim: "#9fd62b", orange: "#ff8a3c", orangeDim: "#e0732a",
      cyan: "#5de4ff", pink: "#ff5c8a", cream: "#f5f2e8", skin: "#f4b183", skinDim: "#c9805a",
      ink: "#10121b", yellow: "#ffd76b"
    };
    var FONT_MONO = '"JetBrains Mono", Consolas, monospace';
    var FONT_DISPLAY = '"Space Grotesk", "Segoe UI", sans-serif';

    var PLAYER_X = 118, PLAYER_W = 46, PLAYER_H = 58;
    var GRAVITY = -2500, JUMP_V = 900;
    var SPEED_START = 400, SPEED_MAX = 780;

    var state = "idle";
    var lastFrame = 0, elapsed = 0;
    var distance = 0, speed = SPEED_START, score = 0, runTime = 0, gemsGot = 0;
    var player = { y: 0, vy: 0, onGround: true };
    var obstacles = [], gems = [], particles = [], popups = [];
    var nextObstacleIn = 1.6, nextGemIn = 2.4;
    var runPhase = 0, shake = 0, flash = 0, overAt = 0, jumpHeld = false, pointerJump = false;
    var best = Math.max(0, parseInt(store.get(BEST_KEY, "0"), 10) || 0);
    var muted = store.get(MUTE_KEY, "0") === "1";

    /* ---------- static scenery (seeded so it never flickers) ---------- */
    function makeRng(seed) {
      return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    }
    var rng = makeRng(20261231);
    var stars = [];
    for (var si = 0; si < 72; si++) stars.push({ x: rng() * W, y: 10 + rng() * 300, s: rng() < 0.82 ? 2 : 3, ph: rng() * 6.28, sp: 0.5 + rng() * 1.4 });
    var TILE = 920, buildings = [];
    for (var bi = 0; bi < 16; bi++) {
      buildings.push({ x: bi * 56 + Math.floor(rng() * 12), w: 36 + Math.floor(rng() * 30), h: 46 + Math.floor(rng() * 5) * 24, antenna: rng() < 0.32, win: rng() < 0.72 });
    }

    var skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND + 20);
    skyGrad.addColorStop(0, "#060a1a");
    skyGrad.addColorStop(0.42, "#0f1838");
    skyGrad.addColorStop(0.74, "#2a2350");
    skyGrad.addColorStop(1, "#4d2c45");
    var groundGrad = ctx.createLinearGradient(0, GROUND, 0, H);
    groundGrad.addColorStop(0, "#131e3c");
    groundGrad.addColorStop(0.35, "#0c1428");
    groundGrad.addColorStop(1, "#070b17");
    var horizonGrad = ctx.createRadialGradient(600, GROUND, 0, 600, GROUND, 430);
    horizonGrad.addColorStop(0, "rgba(255,138,60,0.26)");
    horizonGrad.addColorStop(0.55, "rgba(255,138,60,0.08)");
    horizonGrad.addColorStop(1, "rgba(255,138,60,0)");
    var moonGlow = ctx.createRadialGradient(792, 96, 24, 792, 96, 190);
    moonGlow.addColorStop(0, "rgba(255,205,130,0.42)");
    moonGlow.addColorStop(0.5, "rgba(255,170,95,0.14)");
    moonGlow.addColorStop(1, "rgba(255,170,95,0)");

    /* ---------- sound (tiny WebAudio blips, opt-out with the mute button) ---------- */
    var audioCtx = null;
    function ensureAudio() {
      if (muted) return null;
      try {
        if (!audioCtx) {
          var AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return null;
          audioCtx = new AC();
        }
        if (audioCtx.state === "suspended") audioCtx.resume();
        return audioCtx;
      } catch (e) { return null; }
    }
    function tone(freq, dur, type, vol, slideTo, delay) {
      var ac = ensureAudio();
      if (!ac) return;
      try {
        var t0 = ac.currentTime + (delay || 0);
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = type || "square";
        o.frequency.setValueAtTime(freq, t0);
        if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(vol || 0.035, t0 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.connect(g); g.connect(ac.destination);
        o.start(t0); o.stop(t0 + dur + 0.03);
      } catch (e) {}
    }
    function sfxJump() { tone(380, 0.14, "square", 0.035, 760); }
    function sfxGem() { tone(880, 0.07, "triangle", 0.05, 1320); tone(1320, 0.09, "triangle", 0.032, 1760, 0.05); }
    function sfxHit() { tone(220, 0.4, "sawtooth", 0.065, 55); tone(110, 0.35, "square", 0.04, 40, 0.02); }
    function sfxStart() { tone(523, 0.08, "square", 0.035, 523); tone(784, 0.1, "square", 0.035, 784, 0.09); }
    function sfxBest() { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.11, "square", 0.038, f, i * 0.09); }); }

    function applyMute() {
      if (!btnMute) return;
      btnMute.classList.toggle("is-muted", muted);
      btnMute.setAttribute("aria-pressed", muted ? "true" : "false");
      btnMute.setAttribute("aria-label", muted ? "Unmute game sound" : "Mute game sound");
    }
    applyMute();
    if (btnMute) {
      btnMute.addEventListener("click", function () {
        muted = !muted;
        store.set(MUTE_KEY, muted ? "1" : "0");
        applyMute();
        if (!muted) { ensureAudio(); tone(660, 0.09, "square", 0.03, 880); }
        toast(muted ? "Game sound muted." : "Game sound on.", "info");
      });
    }

    function updateBestLabels() { if (cabinetBest) cabinetBest.textContent = String(best); }

    /* ---------- particles & popups ---------- */
    function burst(x, y, n, colors, power, up) {
      for (var i = 0; i < n; i++) {
        var a = Math.random() * Math.PI * 2, v = power * (0.3 + Math.random() * 0.8);
        particles.push({
          x: x, y: y, vx: Math.cos(a) * v * 0.75, vy: Math.sin(a) * v - (up || 0),
          life: 0.4 + Math.random() * 0.35, max: 0.75, size: 3 + Math.random() * 4,
          color: colors[i % colors.length], g: 1500
        });
      }
    }
    function dust(n) {
      for (var i = 0; i < n; i++) {
        particles.push({
          x: PLAYER_X + 12 + Math.random() * 24, y: GROUND - 2, vx: -50 - Math.random() * 110, vy: -30 - Math.random() * 80,
          life: 0.25 + Math.random() * 0.2, max: 0.45, size: 2 + Math.random() * 3, color: "rgba(230,238,250,0.65)", g: 260
        });
      }
    }
    function updateFx(dt) {
      for (var i = particles.length - 1; i >= 0; i--) {
        var p = particles[i];
        p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
        if (p.life <= 0) particles.splice(i, 1);
      }
      for (var j = popups.length - 1; j >= 0; j--) {
        var q = popups[j]; q.y -= 40 * dt; q.life -= dt;
        if (q.life <= 0) popups.splice(j, 1);
      }
      if (shake > 0) shake = Math.max(0, shake - dt * 1.8);
      if (flash > 0) flash = Math.max(0, flash - dt * 1.5);
    }

    /* ---------- gameplay ---------- */
    function hitsPlayer(o) {
      var px = PLAYER_X + 9, pw = PLAYER_W - 18;
      var feet = GROUND - player.y;
      var pTop = feet - PLAYER_H + 6, pBottom = feet - 2;
      var ox = o.x + 4, oy = GROUND - o.h + 3, ow = o.w - 8, oh = o.h - 4;
      return px < ox + ow && px + pw > ox && pTop < oy + oh && pBottom > oy;
    }
    function gemTouches(g) {
      var feet = GROUND - player.y;
      var px = PLAYER_X + 2, pw = PLAYER_W - 4, pTop = feet - PLAYER_H - 10, pBottom = feet + 10;
      return g.x + 13 > px && g.x - 13 < px + pw && g.y + 13 > pTop && g.y - 13 < pBottom;
    }
    function spawnObstacle() {
      var r = Math.random(), type = "bug", ow, oh;
      if (runTime > 12) {
        if (r < 0.3) type = "spike";
        else if (r > 0.82) type = "tallbug";
      }
      if (type === "spike") { ow = 42; oh = 30; }
      else if (type === "tallbug") { ow = 38; oh = 62; }
      else { ow = 34 + Math.round(Math.random() * 10); oh = 34 + Math.round(Math.random() * 10); }
      obstacles.push({ x: W + 50, w: ow, h: oh, type: type, seed: Math.random() * 100 });
      var minGap = 215 + speed * 0.72;
      var gap = minGap + Math.random() * 240 + Math.min(170, runTime * 4);
      nextObstacleIn = gap / speed;
    }
    function spawnGems() {
      var n = 3 + Math.floor(Math.random() * 3);
      var startX = W + 64;
      var mode = Math.random();
      var i, t;
      if (mode < 0.58) {
        for (i = 0; i < n; i++) {
          t = n === 1 ? 0.5 : i / (n - 1);
          gems.push({ x: startX + i * 44, y: GROUND - 70 - Math.sin(t * Math.PI) * 118, phase: Math.random() * 6 });
        }
      } else {
        for (i = 0; i < n; i++) {
          gems.push({ x: startX + i * 48, y: GROUND - 48 - Math.sin(i * 1.1) * 5, phase: Math.random() * 6 });
        }
      }
      nextGemIn = 1.7 + Math.random() * 2.3;
    }

    function startGame() {
      state = "running";
      distance = 0; speed = SPEED_START; score = 0; runTime = 0; gemsGot = 0;
      player.y = 0; player.vy = 0; player.onGround = true;
      obstacles.length = 0; gems.length = 0; particles.length = 0; popups.length = 0;
      nextObstacleIn = 1.7; nextGemIn = 2.6;
      runPhase = 0; shake = 0; flash = 0; jumpHeld = false; pointerJump = false;
      lastFrame = performance.now();
      if (overlayStart) overlayStart.hidden = true;
      if (overlayOver) overlayOver.hidden = true;
      ensureAudio(); sfxStart();
      try { canvas.focus({ preventScroll: true }); } catch (e) {}
    }

    function endGame() {
      state = "over";
      overAt = performance.now();
      jumpHeld = false;
      shake = 0.5; flash = 0.6;
      sfxHit();
      burst(PLAYER_X + 23, GROUND - player.y - 30, 24, [COL.pink, COL.orange, COL.lime, COL.cream], 430, 220);
      var finalScore = Math.floor(score);
      var isBest = finalScore > best;
      if (isBest) { best = finalScore; store.set(BEST_KEY, String(best)); }
      updateBestLabels();
      if (overScore) overScore.textContent = String(finalScore);
      if (overBest) overBest.textContent = String(best);
      if (overKicker) overKicker.textContent = isBest ? "NEW PERSONAL BEST" : "BUILD FAILED";
      if (overTitle) overTitle.textContent = isBest ? "NEW BEST!" : "GAME OVER";
      if (overlayOver) {
        overlayOver.classList.toggle("is-newbest", isBest);
        overlayOver.hidden = false;
      }
      if (overlayStart) overlayStart.hidden = true;
      if (isBest) window.setTimeout(function () { if (state === "over") sfxBest(); }, 150);
      window.setTimeout(function () {
        if (state === "over" && btnRetry) { try { btnRetry.focus({ preventScroll: true }); } catch (e) {} }
      }, 90);
    }

    function update(dt) {
      runTime += dt;
      speed = SPEED_START + Math.min(1, runTime / 48) * (SPEED_MAX - SPEED_START);
      var move = speed * dt;
      distance += move;
      score += move * 0.055;

      if (!player.onGround) {
        if (!jumpHeld && player.vy > 560) player.vy = 560; // short hop on a quick key tap, never smaller than a normal bug
        player.vy += GRAVITY * dt;
        player.y += player.vy * dt;
        if (player.y <= 0) {
          player.y = 0; player.vy = 0; player.onGround = true;
          dust(5);
        }
      } else {
        runPhase += move * 0.05;
      }

      var i, o, g;
      for (i = obstacles.length - 1; i >= 0; i--) {
        o = obstacles[i];
        o.x -= move;
        if (o.x + o.w < -40) { obstacles.splice(i, 1); continue; }
        if (hitsPlayer(o)) { endGame(); return; }
      }
      for (i = gems.length - 1; i >= 0; i--) {
        g = gems[i];
        g.x -= move;
        if (g.x < -30) { gems.splice(i, 1); continue; }
        if (gemTouches(g)) {
          gems.splice(i, 1);
          gemsGot++;
          score += 25;
          popups.push({ x: g.x + 10, y: g.y - 16, text: "+25", color: COL.cyan, life: 0.7 });
          burst(g.x, g.y, 9, [COL.cyan, "#c8f6ff", COL.lime, COL.cream], 250, 90);
          sfxGem();
        }
      }

      nextObstacleIn -= dt;
      if (nextObstacleIn <= 0) spawnObstacle();
      nextGemIn -= dt;
      if (nextGemIn <= 0) spawnGems();
    }

    function pressJump(fromPointer) {
      if (state === "idle") { startGame(); return; }
      if (state === "over") {
        if (performance.now() - overAt < 450) return;
        startGame(); return;
      }
      if (state === "running" && player.onGround) {
        player.vy = JUMP_V;
        player.onGround = false;
        jumpHeld = true;
        pointerJump = !!fromPointer;
        dust(6);
        sfxJump();
      }
    }
    /* Tap and touch always get a full jump. Only a keyboard key-up cuts it short
       (and even then it never drops below a normal-bug-clearing hop). */
    function releaseJump(fromPointer) {
      if (fromPointer) {
        if (pointerJump) { pointerJump = false; return; }
        return;
      }
      jumpHeld = false;
    }

    canvas.tabIndex = 0;
    canvas.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      try { canvas.focus({ preventScroll: true }); } catch (err) {}
      pressJump(true);
    });
    window.addEventListener("pointerup", function () { releaseJump(true); });
    window.addEventListener("pointercancel", function () { releaseJump(true); });

    window.addEventListener("keydown", function (e) {
      if (dossier && dossier.open) return;
      if (document.activeElement !== canvas) return;
      var k = e.key, c = e.code;
      var isJumpKey = k === " " || k === "Spacebar" || c === "Space" || k === "ArrowUp" || k === "w" || k === "W" || c === "KeyW";
      if (!isJumpKey) return;
      e.preventDefault();
      if (e.repeat) return;
      pressJump(false);
    });
    window.addEventListener("keyup", function (e) {
      var k = e.key, c = e.code;
      if (k === " " || k === "Spacebar" || c === "Space" || k === "ArrowUp" || k === "w" || k === "W" || c === "KeyW") releaseJump(false);
    });

    if (btnStart) btnStart.addEventListener("click", startGame);
    if (btnRetry) btnRetry.addEventListener("click", startGame);
    if (overlayOver) {
      overlayOver.addEventListener("pointerdown", function (e) {
        if (e.target.closest && e.target.closest("button")) return;
        if (performance.now() - overAt < 450) return;
        startGame();
      });
    }

    /* ---------- drawing ---------- */
    function roundRectPath(c, x, y, w, h, r) {
      r = Math.min(r, w / 2, h / 2);
      c.beginPath();
      c.moveTo(x + r, y);
      c.arcTo(x + w, y, x + w, y + h, r);
      c.arcTo(x + w, y + h, x, y + h, r);
      c.arcTo(x, y + h, x, y, r);
      c.arcTo(x, y, x + w, y, r);
      c.closePath();
    }

    function drawBackground(t) {
      var i, k, x;
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = horizonGrad;
      ctx.fillRect(0, 0, W, GROUND + 30);

      // stars
      for (i = 0; i < stars.length; i++) {
        var st = stars[i];
        x = ((st.x - distance * 0.02) % W + W) % W;
        var tw = 0.3 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.6 * st.sp + st.ph));
        ctx.fillStyle = "rgba(223,233,255," + tw.toFixed(2) + ")";
        ctx.fillRect(x, st.y, st.s, st.s);
      }
      // moon
      ctx.fillStyle = moonGlow;
      ctx.fillRect(560, 0, 470, 300);
      ctx.fillStyle = "#ffe2a6";
      ctx.beginPath(); ctx.arc(792, 96, 44, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(212,148,86,0.35)";
      ctx.beginPath(); ctx.arc(778, 82, 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(806, 108, 12, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(796, 72, 4, 0, Math.PI * 2); ctx.fill();

      // distant skyline (two tiles for seamless scroll)
      var off = (distance * 0.15) % TILE;
      for (k = 0; k < 2; k++) {
        var baseX = k * TILE - off;
        for (i = 0; i < buildings.length; i++) {
          var bd = buildings[i];
          var bx = baseX + bd.x;
          if (bx > W || bx + bd.w < 0) continue;
          var by = GROUND - 6 - bd.h;
          ctx.fillStyle = "#111c3b";
          ctx.fillRect(bx, by, bd.w, bd.h + 6);
          if (bd.antenna) ctx.fillRect(bx + bd.w / 2 - 1, by - 16, 2, 16);
          if (bd.win) {
            ctx.fillStyle = "rgba(255,180,90,0.55)";
            for (var wy = by + 10; wy < GROUND - 18; wy += 14) {
              for (var wx = bx + 8; wx < bx + bd.w - 6; wx += 12) {
                if (((wx + wy) % 3) === 0) ctx.fillRect(wx, wy, 4, 6);
              }
            }
          }
        }
      }

      // rolling hills
      drawHills(0.22, 30, GROUND - 22, "#0f1d3a", 0.6);
      drawHills(0.42, 22, GROUND - 8, "#0b1730", 2.1);

      // ground slab
      ctx.fillStyle = groundGrad;
      ctx.fillRect(0, GROUND, W, H - GROUND);

      // fanning perspective grid
      var spacing = 96, shift = distance % spacing;
      ctx.strokeStyle = "rgba(130,170,255,0.11)";
      ctx.lineWidth = 1.5;
      for (i = -2; i < 15; i++) {
        var wxBottom = i * spacing - shift;
        var wxTop = 430 + (wxBottom - 430) * 0.72;
        ctx.beginPath(); ctx.moveTo(wxTop, GROUND + 3); ctx.lineTo(wxBottom, H); ctx.stroke();
      }
      ctx.strokeStyle = "rgba(130,170,255,0.08)";
      [GROUND + 20, GROUND + 42, GROUND + 66].forEach(function (gy) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
      });

      // moving lane dashes
      var d1 = distance % 84;
      ctx.fillStyle = "rgba(200,255,61,0.5)";
      for (x = -84; x < W + 84; x += 84) ctx.fillRect(x - d1, GROUND + 26, 34, 4);
      var d2 = (distance * 1.35) % 120;
      ctx.fillStyle = "rgba(93,228,255,0.3)";
      for (x = -120; x < W + 120; x += 120) ctx.fillRect(x - d2, GROUND + 52, 22, 3);

      // glowing track edge
      ctx.fillStyle = COL.lime;
      ctx.fillRect(0, GROUND - 3, W, 3);
      ctx.fillStyle = "rgba(200,255,61,0.14)";
      ctx.fillRect(0, GROUND, W, 9);
    }

    function drawHills(par, amp, baseY, color, phase) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (var x = 0; x <= W + 16; x += 16) {
        var wx = distance * par + x;
        var y = baseY + Math.sin(wx * 0.0045 + phase) * amp + Math.sin(wx * 0.011 + phase * 2.3) * amp * 0.42;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W + 16, H);
      ctx.closePath();
      ctx.fill();
    }

    function drawGems(t) {
      for (var j = 0; j < gems.length; j++) {
        var g = gems[j];
        var gy = g.y + Math.sin(t * 3 + g.phase) * 3;
        var s = 11 + Math.sin(t * 5 + g.phase) * 1.2;
        ctx.save();
        ctx.translate(g.x, gy);
        ctx.rotate(Math.sin(t * 2.2 + g.phase) * 0.32);
        ctx.shadowColor = "rgba(93,228,255,0.9)";
        ctx.shadowBlur = 14;
        ctx.fillStyle = COL.cyan;
        ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.82, 0); ctx.lineTo(0, s); ctx.lineTo(-s * 0.82, 0); ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = "rgba(255,255,255,0.78)";
        ctx.beginPath(); ctx.moveTo(0, -s + 3); ctx.lineTo(s * 0.4, -1); ctx.lineTo(0, s * 0.3); ctx.lineTo(-s * 0.4, -1); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }

    function drawObstacles(t) {
      for (var oi = 0; oi < obstacles.length; oi++) {
        var o = obstacles[oi];
        var top = GROUND - o.h;
        ctx.fillStyle = "rgba(0,0,0,0.35)";
        ctx.beginPath(); ctx.ellipse(o.x + o.w / 2, GROUND + 3, o.w * 0.52, 5, 0, 0, Math.PI * 2); ctx.fill();
        if (o.type === "spike") {
          for (var k2 = 0; k2 < 3; k2++) {
            var sx = o.x + k2 * (o.w / 3);
            var peak = top + ((k2 === 1) ? 0 : 6);
            ctx.fillStyle = (k2 === 1) ? COL.orange : "#ffab68";
            ctx.beginPath(); ctx.moveTo(sx + 1, GROUND); ctx.lineTo(sx + o.w / 6, peak); ctx.lineTo(sx + o.w / 3 - 1, GROUND); ctx.closePath(); ctx.fill();
            ctx.fillStyle = "rgba(7,11,20,0.4)";
            ctx.fillRect(sx + o.w / 6 - 1, peak + 9, 2, o.h - 15);
          }
          continue;
        }
        var jx = ((Math.floor(t * 12 + o.seed) % 3) - 1) * 1.4;
        var bx = o.x + jx, bw = o.w, bh = o.h;
        // legs
        ctx.fillStyle = COL.ink;
        for (var li = 0; li < 3; li++) ctx.fillRect(bx + 6 + li * (bw - 18) / 2, GROUND - 6, 5, 7);
        // antennae
        ctx.fillStyle = COL.yellow;
        ctx.fillRect(bx + bw * 0.2 - 4, top - 8, 5, 10);
        ctx.fillRect(bx + bw * 0.8 - 1, top - 8, 5, 10);
        // shell
        ctx.fillStyle = (o.type === "tallbug") ? "#e0457a" : COL.pink;
        roundRectPath(ctx, bx, top, bw + jx * -0.4, bh, 10);
        ctx.fill();
        ctx.fillStyle = "rgba(7,11,20,0.22)";
        ctx.fillRect(bx + 5, top + bh - 9, bw - 10, 5);
        // belly
        ctx.fillStyle = "#ffd9e2";
        roundRectPath(ctx, bx + 6, top + bh * 0.4, bw - 12, bh * 0.44, 7);
        ctx.fill();
        // eyes + brows
        var ey = top + bh * 0.5;
        ctx.fillStyle = COL.ink;
        ctx.fillRect(bx + bw * 0.3 - 2, ey, 5, 6);
        ctx.fillRect(bx + bw * 0.7 - 3, ey, 5, 6);
        ctx.save(); ctx.translate(bx + bw * 0.3, ey - 2); ctx.rotate(0.35); ctx.fillRect(-5, -2, 9, 3); ctx.restore();
        ctx.save(); ctx.translate(bx + bw * 0.7, ey - 2); ctx.rotate(-0.35); ctx.fillRect(-4, -2, 9, 3); ctx.restore();
        // glitch pixels
        if ((Math.floor(t * 10 + o.seed) % 4) === 0) {
          ctx.fillStyle = "rgba(93,228,255,0.85)"; ctx.fillRect(bx + bw + 3, top + 8, 5, 3);
          ctx.fillStyle = "rgba(255,92,138,0.85)"; ctx.fillRect(bx - 8, top + bh - 10, 5, 3);
        }
      }
    }

    function drawPlayer(t) {
      var feet = GROUND - player.y;
      var py = feet - PLAYER_H;
      var dead = state === "over";
      var air = !player.onGround && !dead;
      var shrink = Math.max(0.45, 1 - player.y / 280);
      ctx.fillStyle = "rgba(0,0,0," + (0.38 * shrink).toFixed(2) + ")";
      ctx.beginPath(); ctx.ellipse(PLAYER_X + PLAYER_W / 2, GROUND + 3, 22 * shrink, 6 * shrink, 0, 0, Math.PI * 2); ctx.fill();

      var px = PLAYER_X;
      if (state === "idle") py += Math.sin(t * 2.4) * 1.5;
      // legs
      var lift = air ? 0 : Math.sin(runPhase) * 3.2;
      ctx.fillStyle = "#1c2c58";
      if (air) {
        ctx.fillRect(px + 13, py + 47, 8, 9);
        ctx.fillRect(px + 26, py + 45, 8, 9);
      } else {
        ctx.fillRect(px + 13, py + 48 - Math.max(0, lift), 8, 10 + Math.min(0, lift));
        ctx.fillRect(px + 26, py + 48 - Math.max(0, -lift), 8, 10 + Math.min(0, -lift));
      }
      // shoes
      ctx.fillStyle = COL.cream;
      var shoeY = py + 56 - (air ? 4 : 0);
      ctx.fillRect(px + 10, shoeY, 12, 3);
      ctx.fillRect(px + 25, shoeY, 12, 3);
      // hoodie
      ctx.fillStyle = COL.lime;
      roundRectPath(ctx, px + 8, py + 28, 30, 21, 6);
      ctx.fill();
      ctx.fillStyle = COL.limeDim;
      ctx.fillRect(px + 17, py + 39, 13, 6);
      ctx.fillStyle = COL.cream;
      ctx.fillRect(px + 19, py + 31, 2, 6);
      ctx.fillRect(px + 26, py + 31, 2, 6);
      // head
      ctx.fillStyle = COL.skin;
      roundRectPath(ctx, px + 11, py + 13, 25, 17, 5);
      ctx.fill();
      // beanie
      ctx.fillStyle = COL.orange;
      roundRectPath(ctx, px + 9, py, 29, 11, 5);
      ctx.fill();
      ctx.fillStyle = COL.orangeDim;
      ctx.fillRect(px + 8, py + 9, 31, 5);
      ctx.fillStyle = COL.cream;
      ctx.fillRect(px + 21, py - 5, 6, 6);
      // face
      ctx.fillStyle = COL.ink;
      if (dead) {
        ctx.fillRect(px + 17, py + 20, 5, 2);
        ctx.fillRect(px + 26, py + 20, 5, 2);
      } else {
        ctx.fillRect(px + 18, py + 19, 4, 5);
        ctx.fillRect(px + 27, py + 19, 4, 5);
      }
      ctx.fillStyle = COL.skinDim;
      ctx.fillRect(px + 22, py + 26, 5, 2);
      ctx.fillStyle = "rgba(255,138,60,0.35)";
      ctx.fillRect(px + 13, py + 24, 4, 3);
      ctx.fillRect(px + 31, py + 24, 4, 3);
    }

    function drawFx() {
      var i, a;
      for (i = 0; i < particles.length; i++) {
        var p = particles[i];
        a = Math.max(0, p.life / p.max);
        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      for (i = 0; i < popups.length; i++) {
        var q = popups[i];
        ctx.globalAlpha = Math.max(0, Math.min(1, q.life / 0.5));
        ctx.font = "700 16px " + FONT_MONO;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = COL.ink;
        ctx.fillText(q.text, q.x + 2, q.y + 2);
        ctx.fillStyle = q.color;
        ctx.fillText(q.text, q.x, q.y);
      }
      ctx.globalAlpha = 1;
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
    }

    function drawHud() {
      var scStr = String(Math.floor(score)).padStart(4, "0");
      var bestStr = String(Math.max(best, Math.floor(score))).padStart(4, "0");
      ctx.textBaseline = "top";
      ctx.textAlign = "left";
      ctx.font = "600 11px " + FONT_MONO;
      ctx.fillStyle = "#8fa4c8";
      ctx.fillText("S C O R E", 28, 22);
      ctx.font = "700 34px " + FONT_DISPLAY;
      ctx.fillStyle = COL.cream;
      ctx.fillText(scStr, 26, 38);
      ctx.textAlign = "right";
      ctx.font = "600 11px " + FONT_MONO;
      ctx.fillStyle = "#8fa4c8";
      ctx.fillText("B E S T", W - 28, 22);
      ctx.font = "700 26px " + FONT_DISPLAY;
      ctx.fillStyle = COL.lime;
      ctx.fillText(bestStr, W - 26, 42);
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
    }

    function draw(now) {
      var t = now / 1000;
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      if (shake > 0.01) {
        var sh = shake * 16;
        ctx.translate((Math.random() * 2 - 1) * sh, (Math.random() * 2 - 1) * sh);
      }
      drawBackground(t);
      drawGems(t);
      drawObstacles(t);
      drawPlayer(t);
      drawFx();
      ctx.restore();
      if (flash > 0.01) {
        ctx.fillStyle = "rgba(255,92,138," + (flash * 0.38).toFixed(3) + ")";
        ctx.fillRect(0, 0, W, H);
      }
      drawHud();
    }

    function frame(now) {
      var dt = lastFrame ? Math.min(0.034, Math.max(0, (now - lastFrame) / 1000)) : 0.016;
      lastFrame = now;
      elapsed += dt;
      if (state === "running") update(dt);
      updateFx(dt);
      draw(now);
      window.requestAnimationFrame(frame);
    }

    updateBestLabels();
    if (overlayStart) overlayStart.hidden = false;
    if (overlayOver) overlayOver.hidden = true;
    window.requestAnimationFrame(frame);
  }


  /* ============================================================
     EASTER EGG — the classic Konami code
     ============================================================ */
  var KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  var konamiPos = 0;
  var konamiColors = ["#c8ff3d", "#ff8a3c", "#5de4ff", "#ff5c8a", "#f5f2e8"];

  function runKonami() {
    document.body.classList.add("konami");
    window.setTimeout(function () { document.body.classList.remove("konami"); }, 2700);
    toast("CHEAT ACTIVATED: +30 lives. (Just kidding — thanks for playing.)", "info");
    if (reducedMotion) return;
    for (var i = 0; i < 48; i++) {
      (function (i) {
        var s = document.createElement("span");
        s.className = "confetti";
        s.style.left = (Math.random() * 100).toFixed(2) + "vw";
        s.style.background = konamiColors[i % konamiColors.length];
        s.style.setProperty("--dx", Math.round(Math.random() * 180 - 90) + "px");
        s.style.animationDuration = (1.5 + Math.random() * 1.6).toFixed(2) + "s";
        s.style.animationDelay = (Math.random() * 0.35).toFixed(2) + "s";
        s.style.transform = "rotate(" + Math.round(Math.random() * 180) + "deg)";
        document.body.appendChild(s);
        window.setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 3800);
      })(i);
    }
  }

  window.addEventListener("keydown", function (e) {
    var tgt = e.target;
    if (tgt && tgt.closest && tgt.closest("input, textarea, select, [contenteditable]")) return;
    var key = e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === KONAMI[konamiPos]) {
      konamiPos++;
      if (konamiPos === KONAMI.length) { konamiPos = 0; runKonami(); }
    } else {
      konamiPos = (key === KONAMI[0]) ? 1 : 0;
    }
  });
})();

/* ============================================================
   GAMEPLAY VIDEO � scrub bar sync
   ============================================================ */
(function () {
  var vid = document.getElementById("gameplayVideo");
  var scrub = document.getElementById("gameplayScrub");
  if (!vid || !scrub) return;
  vid.addEventListener("loadedmetadata", function () {
    if (isFinite(vid.duration)) scrub.max = vid.duration;
  });
  vid.addEventListener("timeupdate", function () {
    if (isFinite(vid.duration)) scrub.value = vid.currentTime;
  });
  scrub.addEventListener("input", function () {
    if (isFinite(vid.duration) && vid.currentTime !== scrub.value) vid.currentTime = scrub.value;
  });
})();
