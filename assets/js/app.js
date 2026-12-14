/* =============================================================================
 *  Comportement de la page : langue, contenus, carte, compteurs, effets.
 *  Les textes viennent de i18n.js ; rien n'est écrit en dur ici.
 * ========================================================================== */
(function () {
  "use strict";

  var doc = document, root = doc.documentElement;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var STATUSES = ["live", "beta", "alpha", "soon"];
  var lang = "en", selected = "live", filtering = false;

  /* ---------- Langue ---------- */
  function initialLang() {
    var q = /[?&]lang=(en|fr)\b/.exec(location.search);
    if (q) return q[1];
    try { var s = localStorage.getItem("padsc-lang"); if (s === "en" || s === "fr") return s; } catch (e) {}
    return "en"; // anglais par défaut
  }
  function t(key) { var d = window.I18N[lang]; return key in d ? d[key] : window.I18N.en[key]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function html(el, items, fn) { if (el) el.innerHTML = items.map(fn).join(""); }

  function setLang(l, save) {
    lang = l;
    root.lang = l;
    if (save) { try { localStorage.setItem("padsc-lang", l); } catch (e) {} }
    doc.title = t("meta.title");
    $('meta[name="description"]').setAttribute("content", t("meta.desc"));
    $$("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    $$("[data-i18n-alt]").forEach(function (el) { el.alt = t(el.getAttribute("data-i18n-alt")); });
    $$("[data-i18n-aria]").forEach(function (el) { el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria"))); });
    $$(".lang button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.lang === l)); });
    renderLists();
    renderStatus();
    setVideo();
    observe();
    window.dispatchEvent(new CustomEvent("padsc:lang", { detail: l }));
  }

  /* ---------- Listes générées ---------- */
  function renderLists() {
    var card = function (it, i) { return '<li class="card" style="--d:' + i + '"><span class="num">' + (i + 1) + "</span><h3>" + esc(it[0]) + "</h3><p>" + esc(it[1]) + "</p></li>"; };
    html($("#challengeCards"), t("challenge.cards"), card);
    html($("#partnerCards"), t("progress.partners"), card);
    html($("#catCards"), t("member.cats"), card);
    html($("#cycleSteps"), t("response.cycle"), function (s, i) { return '<li style="--i:' + i + '"><span>' + esc(s) + "</span></li>"; });
    html($("#kpis"), t("progress.kpis"), function (k, i) { return '<li class="reveal" style="--d:' + i + '"><b data-count="' + k[0] + '">' + k[0] + "</b><span>" + esc(k[1]) + "</span></li>"; });
    html($("#pillarCards"), t("pillars.items"), function (p, i) { return '<li class="card pillar" style="--d:' + i + '"><span class="big-num">' + (i + 1) + "</span><h3>" + esc(p[0]) + "</h3><p>" + esc(p[1]) + "</p></li>"; });
    html($("#aiItems"), t("ai.items"), function (s) { return "<li>" + esc(s) + "</li>"; });
    html($("#govCards"), t("gov.items"), function (g, i) { return '<li class="card" style="--d:' + i + '"><span class="role">' + esc(g[1]) + "</span><h3>" + esc(g[0]) + "</h3><p>" + esc(g[2]) + "</p></li>"; });
    html($("#teamCards"), t("gov.teams"), function (g) { return "<li><b>" + esc(g[0]) + "</b><span>" + esc(g[1]) + "</span></li>"; });
    html($("#rhythm"), t("gov.rhythm"), function (g) { return "<li><b>" + esc(g[0]) + "</b><span>" + esc(g[1]) + "</span></li>"; });
    html($("#steps"), t("member.steps"), function (s) { return "<li>" + esc(s) + "</li>"; });
    html($("#contrib"), t("member.contrib"), function (s) { return "<li>" + esc(s) + "</li>"; });
    counted = false;
    bindTilt();
  }

  /* ---------- Statuts de déploiement ---------- */
  function splitList(s) {
    // découpe sur les virgules hors parenthèses
    var out = [], depth = 0, cur = "";
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      if (c === "(") depth++; else if (c === ")") depth--;
      if (c === "," && depth === 0) { out.push(cur.trim()); cur = ""; } else cur += c;
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }
  function chips(s) { return '<ul class="chips">' + splitList(s).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>"; }

  function renderStatus() {
    var st = t("status"), lists = t("lists");
    html($("#tiles"), STATUSES, function (s) {
      return '<button class="tile" type="button" role="tab" data-status="' + s + '" aria-selected="' + (s === selected) + '" style="--c:var(--' + s + ')"><b>' +
        window.ODP_COUNTS[s] + "</b><span>" + esc(st[s][0]) + "</span></button>";
    });
    var p = '<h4 style="--c:var(--' + selected + ')"><i></i>' + esc(st[selected][0]) + '</h4><p class="def">' + esc(st[selected][1]) + "</p>" + chips(lists[selected]);
    if (lists[selected + "Reg"]) p += "<h5>" + esc(t("progress.regional")) + "</h5>" + chips(lists[selected + "Reg"]);
    if (lists[selected + "Other"]) p += "<h5>" + esc(t("progress.other")) + "</h5>" + chips(lists[selected + "Other"]);
    $("#statusPanel").innerHTML = p;
    // un clic sur une tuile ou un pays met en évidence les pays du même statut
    var map = $("#map");
    if (map) {
      map.classList.toggle("filter", filtering);
      $$(".c", map).forEach(function (el) { el.classList.toggle("on", el.dataset.status === selected); });
    }
  }
  doc.addEventListener("click", function (e) {
    var tile = e.target.closest && e.target.closest(".tile");
    if (tile) { filtering = !(filtering && selected === tile.dataset.status); selected = tile.dataset.status; renderStatus(); }
  });

  /* ---------- Carte de l'Afrique (SVG) ---------- */
  var statusOf = {};
  STATUSES.forEach(function (s) { window.ODP_STATUS[s].forEach(function (iso) { statusOf[iso] = s; }); });
  var geoByIso = {};
  Object.keys(window.AFRICA_GEO.countries).forEach(function (n) { var c = window.AFRICA_GEO.countries[n]; geoByIso[c.iso] = { en: n, fr: c.fr, lat: c.lat, lon: c.lon }; });
  window.PADSC = { statusOf: statusOf, geoByIso: geoByIso, STATUSES: STATUSES };

  function buildMap() {
    var svg = $("#map"); if (!svg) return;
    var W = 700, H = 760, lon0 = -19, lon1 = 58, lat0 = 39, lat1 = -36;
    var px = function (lon) { return (lon - lon0) / (lon1 - lon0) * W; };
    var py = function (lat) { return (lat0 - lat) / (lat0 - lat1) * H; };
    var out = [], seen = {};
    window.AFRICA_GEOJSON.features.forEach(function (f) {
      var iso = f.properties.iso;
      if (iso === "ATF") return;
      seen[iso] = 1;
      var polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
      var d = polys.map(function (p) { return p.map(function (ring) { return "M" + ring.map(function (c) { return px(c[0]).toFixed(1) + " " + py(c[1]).toFixed(1); }).join("L") + "Z"; }).join(""); }).join("");
      var s = statusOf[iso] || "none";
      out.push('<path class="c ' + s + '" data-iso="' + iso + '" data-status="' + s + '" data-name="' + esc(f.properties.name) + '" tabindex="0" d="' + d + '"/>');
    });
    // petits États insulaires absents du fond de carte : représentés par un point
    Object.keys(geoByIso).forEach(function (iso) {
      if (seen[iso]) return;
      var g = geoByIso[iso], s = statusOf[iso] || "none";
      out.push('<circle class="c ' + s + '" data-iso="' + iso + '" data-status="' + s + '" tabindex="0" r="6" cx="' + px(g.lon).toFixed(1) + '" cy="' + py(g.lat).toFixed(1) + '"/>');
    });
    svg.innerHTML = out.join("");
    var tip = $("#tip"), box = svg.parentNode;
    function show(el, x, y) {
      var g = geoByIso[el.dataset.iso], s = el.dataset.status;
      tip.innerHTML = "<b>" + esc(g ? g[lang] : el.dataset.name) + "</b>" + (s === "none" ? "" : esc(t("status")[s][0]));
      tip.style.left = x + "px"; tip.style.top = y + "px"; tip.classList.add("show");
    }
    svg.addEventListener("pointermove", function (e) {
      var el = e.target.closest(".c"); if (!el) { tip.classList.remove("show"); return; }
      var r = box.getBoundingClientRect(); show(el, e.clientX - r.left, e.clientY - r.top);
    });
    svg.addEventListener("pointerleave", function () { tip.classList.remove("show"); });
    svg.addEventListener("focusin", function (e) {
      var el = e.target.closest(".c"); if (!el) return;
      var r = box.getBoundingClientRect(), b = el.getBoundingClientRect();
      show(el, b.left + b.width / 2 - r.left, b.top + b.height / 2 - r.top);
    });
    svg.addEventListener("focusout", function () { tip.classList.remove("show"); });
    svg.addEventListener("click", function (e) {
      var el = e.target.closest(".c"); if (!el || el.dataset.status === "none") return;
      selected = el.dataset.status; filtering = true; renderStatus();
    });
  }

  /* ---------- Vidéo : une seule, celle de la langue active ---------- */
  function setVideo() {
    var v = $("#film"); if (!v) return;
    var src = "assets/video/odp2-" + lang + ".mp4";
    var cur = v.querySelector("source");
    if (cur.getAttribute("src") === src) return;
    v.pause();
    cur.setAttribute("src", src);
    v.setAttribute("poster", "assets/img/poster-" + lang + ".jpg");
    v.load();
  }

  /* ---------- Apparition au défilement et compteurs ---------- */
  var io = null, counted = false;
  function countUp() {
    if (counted) return; counted = true;
    $$("#kpis b").forEach(function (b) {
      var end = +b.dataset.count;
      if (reduce) { b.textContent = end; return; }
      var t0 = performance.now(), dur = 1400;
      (function step(now) {
        var k = Math.min(1, (now - t0) / dur); k = 1 - Math.pow(1 - k, 3);
        b.textContent = Math.round(end * k);
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    });
  }
  function observe() {
    var els = $$(".reveal, .tilt-group > *");
    if (!("IntersectionObserver" in window) || reduce) { els.forEach(function (el) { el.classList.add("in"); }); countUp(); return; }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          en.target.classList.add("in");
          if (en.target.closest && en.target.closest("#kpis")) countUp();
          io.unobserve(en.target);
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    }
    els.forEach(function (el) { if (!el.classList.contains("in")) io.observe(el); });
  }

  /* ---------- Effet de profondeur sur les cartes ---------- */
  var canTilt = !reduce && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  function bindTilt() {
    if (!canTilt) return;
    $$(".card, .tilt").forEach(function (el) {
      if (el._tilt) return; el._tilt = true;
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty("--ry", ((x - 0.5) * 10).toFixed(2) + "deg");
        el.style.setProperty("--rx", ((0.5 - y) * 10).toFixed(2) + "deg");
        el.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      });
      el.addEventListener("pointerleave", function () { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); });
    });
  }

  /* ---------- Navigation ---------- */
  function initNav() {
    var nav = $("#nav"), burger = $(".burger"), header = $(".site-header");
    function close() { nav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("open"); burger.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", function (e) { if (e.target.tagName === "A") close(); });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    var onScroll = function () { header.classList.toggle("scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    $$(".lang button").forEach(function (b) { b.addEventListener("click", function () { setLang(b.dataset.lang, true); }); });
    if ("IntersectionObserver" in window) {
      var links = {};
      $$("a", nav).forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          Object.keys(links).forEach(function (k) { links[k].classList.toggle("active", k === en.target.id); });
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      Object.keys(links).forEach(function (id) { var s = doc.getElementById(id); if (s) spy.observe(s); });
    }
  }

  buildMap();
  initNav();
  setLang(initialLang(), false);
})();
