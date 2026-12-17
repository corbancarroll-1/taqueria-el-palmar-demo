/* Shared site behaviour. No dependencies, no inline handlers (CSP-safe).
   Hours live in data/hours.json (owner edits that one file). */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  document.addEventListener("DOMContentLoaded", function () {
    initLang();
    initHeader();
    initNav();
    initReveals();
    initCounters();
    initTabs();
    initForms();
    initHours();
    initTickers();
    document.querySelectorAll("[data-year]").forEach(function (y) { y.textContent = String(new Date().getFullYear()); });
  });

  /* ---------- Language toggle (bilingual sites) ---------- */
  function lang() { return root.getAttribute("data-lang") || "en"; }
  function initLang() {
    var btns = document.querySelectorAll("[data-lang-toggle]");
    if (!btns.length) return;
    var saved = null;
    try { saved = localStorage.getItem("lang"); } catch (e) { /* private mode */ }
    if (saved === "es" || saved === "en") setLang(saved);
    btns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var next = lang() === "es" ? "en" : "es";
        setLang(next);
        try { localStorage.setItem("lang", next); } catch (e) { /* ignore */ }
      });
    });
  }
  function setLang(l) {
    root.setAttribute("data-lang", l);
    root.setAttribute("lang", l);
    document.querySelectorAll("[data-lang-toggle]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(l === "es"));
    });
    if (lastHours) updateHours(lastHours);
  }

  function initHeader() {
    var header = document.querySelector("[data-header]");
    if (!header) return;
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 12); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function initNav() {
    var toggle = document.querySelector("[data-nav-toggle]");
    var nav = document.querySelector("[data-nav]");
    if (!toggle || !nav) return;
    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
    };
    toggle.addEventListener("click", function () { setOpen(toggle.getAttribute("aria-expanded") !== "true"); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { setOpen(false); toggle.focus(); }
    });
  }

  /* ---------- Scroll reveals, staggered 100ms within each parent ---------- */
  function initReveals() {
    var items = document.querySelectorAll(".reveal");
    var groups = new Map();
    items.forEach(function (el) {
      var p = el.parentElement;
      var n = groups.get(p) || 0;
      el.style.setProperty("--i", String(n));
      groups.set(p, n + 1);
    });
    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.1 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Count-ups: 0 -> data-count when scrolled into view ---------- */
  function initCounters() {
    var els = document.querySelectorAll("[data-count]");
    if (!els.length) return;
    var format = function (el, v) {
      var d = parseInt(el.dataset.decimals || "0", 10);
      return (el.dataset.prefix || "") + v.toFixed(d) + (el.dataset.suffix || "");
    };
    if (reduceMotion.matches || !("IntersectionObserver" in window)) return;
    var run = function (el) {
      var target = parseFloat(el.dataset.count);
      var duration = 1800, start = null;
      var step = function (t) {
        if (start === null) start = t;
        var p = Math.min((t - start) / duration, 1);
        el.textContent = format(el, target * (1 - Math.pow(1 - p, 4)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    els.forEach(function (el) {
      var sr = document.createElement("span");
      sr.className = "visually-hidden";
      sr.textContent = format(el, parseFloat(el.dataset.count));
      el.after(sr);
      el.setAttribute("aria-hidden", "true");
      el.textContent = format(el, 0);
      io.observe(el);
    });
  }

  /* ---------- Pausable tickers (WCAG 2.2.2) ---------- */
  function initTickers() {
    document.querySelectorAll("[data-ticker-toggle]").forEach(function (btn) {
      var wrap = btn.closest("[data-ticker]");
      btn.addEventListener("click", function () {
        var paused = wrap.classList.toggle("is-paused");
        btn.setAttribute("aria-pressed", String(paused));
      });
    });
  }

  /* ---------- Accessible tabs (menu sections) ---------- */
  function initTabs() {
    document.querySelectorAll("[role=tablist]").forEach(function (list) {
      var tabs = Array.prototype.slice.call(list.querySelectorAll("[role=tab]"));
      var select = function (tab, focus) {
        tabs.forEach(function (t) {
          var on = t === tab;
          t.setAttribute("aria-selected", String(on));
          t.tabIndex = on ? 0 : -1;
          var panel = document.getElementById(t.getAttribute("aria-controls"));
          if (panel) panel.hidden = !on;
        });
        if (focus) tab.focus();
      };
      tabs.forEach(function (tab, i) {
        tab.addEventListener("click", function () { select(tab, false); });
        tab.addEventListener("keydown", function (e) {
          var n = null;
          if (e.key === "ArrowRight" || e.key === "ArrowDown") n = tabs[(i + 1) % tabs.length];
          if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = tabs[(i - 1 + tabs.length) % tabs.length];
          if (e.key === "Home") n = tabs[0];
          if (e.key === "End") n = tabs[tabs.length - 1];
          if (n) { e.preventDefault(); select(n, true); }
        });
      });
      select(tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0] || tabs[0], false);
    });
  }

  /* ---------- Demo forms: client-side checks only, nothing is sent ---------- */
  var PHONE_RE = /^[0-9()+\-.\s]{7,20}$/;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function initForms() {
    document.querySelectorAll("form[data-demo-form]").forEach(function (form) {
      form.setAttribute("novalidate", "");
      var status = form.querySelector("[data-form-status]");
      var minDate = form.querySelector("input[type=date][data-min-today]");
      if (minDate) {
        var t = new Date();
        minDate.min = t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
      }
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var firstBad = null;
        form.querySelectorAll("input, select, textarea").forEach(function (f) {
          if (f.name === "website") return; /* honeypot */
          var err = form.querySelector("#" + f.id + "-error");
          var v = (f.value || "").trim();
          var msg = "";
          if (f.required && !v) msg = f.dataset.msgRequired || "This field is required.";
          else if (v && f.type === "tel" && !PHONE_RE.test(v)) msg = f.dataset.msgInvalid || "Enter a valid phone number.";
          else if (v && f.type === "email" && !EMAIL_RE.test(v)) msg = f.dataset.msgInvalid || "Enter a valid email.";
          else if (v && f.maxLength > 0 && v.length > f.maxLength) msg = "Too long.";
          else if (v && f.type === "date" && f.min && v < f.min) msg = f.dataset.msgInvalid || "Pick a date from today on.";
          f.setAttribute("aria-invalid", msg ? "true" : "false");
          if (err) err.textContent = msg;
          if (msg && !firstBad) firstBad = f;
        });
        var hp = form.querySelector("[name=website]");
        if (firstBad) {
          if (status) status.textContent = status.dataset.msgFix || "Please fix the highlighted fields.";
          firstBad.focus();
          return;
        }
        if (hp && hp.value) return; /* bot */
        if (status) status.textContent = status.dataset.msgOk || "Thanks! This is a demo, so nothing was sent yet.";
        form.reset();
      });
    });
  }

  /* ---------- Live hours in Central Time ---------- */
  var DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  var TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
  var lastHours = null;

  function initHours() {
    var fallbackEl = document.getElementById("hours-fallback");
    if (!fallbackEl && !document.querySelector("[data-status]")) return;
    var fallback = null;
    try { fallback = fallbackEl ? JSON.parse(fallbackEl.textContent) : null; } catch (e) { fallback = null; }
    var go = function (cfg) {
      lastHours = sanitize(cfg) || sanitize(fallback);
      if (!lastHours) return;
      updateHours(lastHours);
      setInterval(function () { updateHours(lastHours); }, 30000);
    };
    if (!window.fetch) { go(fallback); return; }
    fetch("data/hours.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error("hours"); return r.json(); })
      .then(go)
      .catch(function () { go(fallback); });
  }

  function sanitize(cfg) {
    if (!cfg || typeof cfg !== "object" || !cfg.weekly) return null;
    var out = { weekly: {}, closedDates: [], notice: {} };
    DAYS.forEach(function (d) {
      var ranges = Array.isArray(cfg.weekly[d]) ? cfg.weekly[d] : [];
      out.weekly[d] = ranges.filter(function (r) {
        return Array.isArray(r) && TIME_RE.test(r[0]) && TIME_RE.test(r[1]) && r[0] < r[1];
      });
    });
    if (Array.isArray(cfg.closedDates)) out.closedDates = cfg.closedDates.filter(function (s) { return /^\d{4}-\d{2}-\d{2}$/.test(s); });
    if (cfg.notice && typeof cfg.notice === "object") {
      ["en", "es"].forEach(function (l) { if (typeof cfg.notice[l] === "string") out.notice[l] = cfg.notice[l].slice(0, 200); });
    }
    return out;
  }

  function centralNow() {
    var parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Chicago", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false,
      year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts(new Date());
    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });
    var h = o.hour === "24" ? "00" : o.hour;
    return { day: o.weekday.slice(0, 3).toLowerCase(), time: h + ":" + o.minute, date: o.year + "-" + o.month + "-" + o.day };
  }

  function fmt(t, l) {
    var h = parseInt(t.slice(0, 2), 10), m = t.slice(3);
    if (l === "es") return h + ":" + m;
    var ap = h >= 12 ? "PM" : "AM";
    var h12 = h % 12 || 12;
    return h12 + (m === "00" ? "" : ":" + m) + " " + ap;
  }

  var WORDS = {
    en: { open: "Open now", closes: "closes", closed: "Closed now", opens: "opens", today: "today", tomorrow: "tomorrow", holiday: "Closed today" },
    es: { open: "Abierto", closes: "cierra a las", closed: "Cerrado", opens: "abre", today: "hoy", tomorrow: "mañana", holiday: "Cerrado hoy" }
  };
  var DAY_LABEL = {
    en: { sun: "Sunday", mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday" },
    es: { sun: "domingo", mon: "lunes", tue: "martes", wed: "miércoles", thu: "jueves", fri: "viernes", sat: "sábado" }
  };

  function updateHours(cfg) {
    var l = document.querySelector("[data-lang-toggle]") ? lang() : "en";
    var w = WORDS[l];
    var now = centralNow();
    var todayIdx = DAYS.indexOf(now.day);
    var closedToday = cfg.closedDates.indexOf(now.date) !== -1;
    var ranges = closedToday ? [] : cfg.weekly[now.day];
    var text, open = false;
    var current = ranges.filter(function (r) { return now.time >= r[0] && now.time < r[1]; })[0];
    if (current) {
      open = true;
      text = w.open + " · " + w.closes + " " + fmt(current[1], l);
    } else {
      var later = ranges.filter(function (r) { return r[0] > now.time; })[0];
      if (later) text = (closedToday ? w.holiday : w.closed) + " · " + w.opens + " " + w.today + " " + fmt(later[0], l);
      else {
        for (var i = 1; i <= 7; i++) {
          var d = DAYS[(todayIdx + i) % 7];
          if (cfg.weekly[d].length) {
            var when = i === 1 ? w.tomorrow : DAY_LABEL[l][d];
            text = (closedToday ? w.holiday : w.closed) + " · " + w.opens + " " + when + " " + fmt(cfg.weekly[d][0][0], l);
            break;
          }
        }
      }
    }
    document.querySelectorAll("[data-status]").forEach(function (el) {
      el.classList.toggle("is-open", open);
      el.classList.toggle("is-closed", !open);
      var t = el.querySelector("[data-status-text]");
      if (t && text) t.textContent = text;
    });
    document.querySelectorAll("[data-day]").forEach(function (row) {
      var isToday = row.getAttribute("data-day") === now.day;
      row.classList.toggle("is-today", isToday);
      if (isToday) row.setAttribute("aria-current", "date"); else row.removeAttribute("aria-current");
    });
    var notice = document.querySelector("[data-notice]");
    if (notice) {
      var msg = cfg.notice[l] || cfg.notice.en || "";
      notice.textContent = msg;
      notice.hidden = !msg;
    }
  }
})();
