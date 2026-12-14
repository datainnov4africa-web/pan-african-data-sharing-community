/* =============================================================================
 *  Scène 3D de la bannière : globe centré sur l'Afrique, pays colorés selon
 *  leur statut ODP 2.0, flux de données entre pays, anneaux en orbite.
 *  Rendu en Canvas 2D avec projection orthographique (aucune bibliothèque).
 *  - version allégée sur petit écran ;
 *  - image fixe si l'utilisateur a désactivé les animations ;
 *  - mise en pause hors écran ou onglet masqué.
 * ========================================================================== */
(function () {
  "use strict";
  var canvas = document.getElementById("globe");
  if (!canvas || !canvas.getContext || !window.PADSC) return;
  var ctx = canvas.getContext("2d");
  var hero = canvas.parentNode, space = hero.querySelector(".hero-space");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var RAD = Math.PI / 180;
  var LAND = "#1fa372";   // teinte unique pour tous les pays
  var LON_C = 17, LAT_C = 3;

  var W = 0, H = 0, dpr = 1, cx = 0, cy = 0, R = 100, lite = false;
  var rotLon = LON_C, rotLat = LAT_C, sl = 0, cl = 1, sp = 0, cp = 1;
  var drag = { on: false, x: 0, y: 0, lon: 0, lat: 0 }, hover = { x: 0, y: 0 }, eased = { x: 0, y: 0 };

  /* ---------- Géométrie ---------- */
  function vec(lon, lat) { var l = lon * RAD, p = lat * RAD, c = Math.cos(p); return [c * Math.sin(l), Math.sin(p), c * Math.cos(l)]; }
  // rotation du globe puis projection ; renvoie [x écran, y écran, profondeur]
  function project(v, alt) {
    var x1 = v[0] * cl - v[2] * sl, z1 = v[0] * sl + v[2] * cl;
    var y2 = v[1] * cp - z1 * sp, z2 = v[1] * sp + z1 * cp;
    var k = R * (1 + (alt || 0));
    return [cx + x1 * k, cy - y2 * k, z2];
  }

  var countries = [], nodes = [], arcs = [], stars = [];
  function build() {
    var S = window.PADSC;
    window.AFRICA_GEOJSON.features.forEach(function (f) {
      if (f.properties.iso === "ATF") return;
      var polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
      polys.forEach(function (p) {
        countries.push({ ring: p[0].map(function (c) { return vec(c[0], c[1]); }) });
      });
    });
    Object.keys(S.statusOf).forEach(function (iso) {
      var g = S.geoByIso[iso]; if (!g) return;
      nodes.push({ v: vec(g.lon, g.lat), pulse: nodes.length % 6 === 0, phase: (nodes.length * 0.37) % 1 });
    });
    // liaisons : chaque pays engagé est relié à deux autres (tirage reproductible)
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    nodes.forEach(function (a, i) {
      for (var n = 0; n < 2; n++) {
        var j = Math.floor(rnd() * nodes.length); if (j === i) continue;
        var b = nodes[j], dot = a.v[0] * b.v[0] + a.v[1] * b.v[1] + a.v[2] * b.v[2];
        var w = Math.acos(Math.max(-1, Math.min(1, dot))); if (w < 0.08) continue;
        arcs.push({ a: a.v, b: b.v, w: w, h: 0.05 + w * 0.22, phase: rnd(), speed: 0.1 + rnd() * 0.12 });
      }
    });
    for (var i = 0; i < 150; i++) stars.push({ x: rnd(), y: rnd(), r: 0.4 + rnd() * 1.2, p: rnd() * 6.28, d: 0.3 + rnd() * 0.7 });
  }
  function slerp(a, b, w, t) {
    var s = Math.sin(w), k0 = Math.sin((1 - t) * w) / s, k1 = Math.sin(t * w) / s;
    return [a[0] * k0 + b[0] * k1, a[1] * k0 + b[1] * k1, a[2] * k0 + b[2] * k1];
  }

  /* ---------- Mise à l'échelle ---------- */
  function resize() {
    var r = hero.getBoundingClientRect(), s = space.getBoundingClientRect();
    W = r.width; H = r.height; lite = W < 760;
    dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    var usableH = s.height - 34; // place pour la mention sous le globe
    cx = s.left - r.left + s.width / 2;
    cy = s.top - r.top + usableH / 2;
    R = Math.max(90, Math.min(s.width, usableH) * 0.5 / 1.16);
    if (reduce || !running) frame(0);
  }

  /* ---------- Dessin ---------- */
  function ring(tilt, spin, radius, t, front) {
    var ct = Math.cos(tilt), st = Math.sin(tilt), cs = Math.cos(spin), ss = Math.sin(spin);
    function pt(a) {
      var x = Math.cos(a) * radius, z = Math.sin(a) * radius;
      var y = -z * st, z2 = z * ct;                 // inclinaison
      return [cx + (x * cs - y * ss) * R, cy - (x * ss + y * cs) * R, z2];
    }
    ctx.beginPath();
    var pen = false;
    for (var i = 0; i <= 120; i++) {
      var p = pt(i / 120 * 6.2832);
      if ((p[2] >= 0) === front) { if (pen) ctx.lineTo(p[0], p[1]); else { ctx.moveTo(p[0], p[1]); pen = true; } } else pen = false;
    }
    ctx.strokeStyle = front ? "rgba(232,201,108,.5)" : "rgba(232,201,108,.16)";
    ctx.lineWidth = 1; ctx.stroke();
    for (var k = 0; k < 2; k++) {
      var s = pt(t * 0.35 + k * 3.14 + spin * 3);
      if ((s[2] >= 0) !== front) continue;
      ctx.beginPath(); ctx.arc(s[0], s[1], front ? 3.2 : 2, 0, 6.2832);
      ctx.fillStyle = front ? "#f6dc8c" : "rgba(246,220,140,.4)";
      ctx.shadowColor = "#e8c96c"; ctx.shadowBlur = front ? 14 : 0; ctx.fill(); ctx.shadowBlur = 0;
    }
  }

  function frame(t) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // orientation : balancement lent + souris + glisser
    eased.x += (hover.x - eased.x) * 0.05; eased.y += (hover.y - eased.y) * 0.05;
    if (!drag.on) { drag.lon *= 0.985; drag.lat *= 0.985; }
    var dl = Math.max(-45, Math.min(45, 13 * Math.sin(t * 0.22) + eased.x * 7 + drag.lon));
    var dp = Math.max(-22, Math.min(22, 4 * Math.sin(t * 0.16) - eased.y * 5 + drag.lat));
    rotLon = LON_C + dl; rotLat = LAT_C + dp;
    sl = Math.sin(rotLon * RAD); cl = Math.cos(rotLon * RAD); sp = Math.sin(rotLat * RAD); cp = Math.cos(rotLat * RAD);

    // étoiles
    for (var i = 0, n = lite ? 60 : stars.length; i < n; i++) {
      var s = stars[i], a = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.3 + s.p));
      ctx.fillStyle = "rgba(255,255,255," + (a * s.d).toFixed(3) + ")";
      ctx.fillRect(s.x * W - eased.x * 14 * s.d, s.y * H - eased.y * 10 * s.d, s.r, s.r);
    }

    ring(1.18, -0.38, 1.2, t, false);
    if (!lite) ring(1.32, 0.5, 1.12, -t * 0.8, false);

    // halo et sphère
    var g = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.45);
    g.addColorStop(0, "rgba(25,197,134,.30)"); g.addColorStop(1, "rgba(25,197,134,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.45, 0, 6.2832); ctx.fill();
    g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    g.addColorStop(0, "#14694b"); g.addColorStop(0.6, "#0a3d2d"); g.addColorStop(1, "#04201a");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.fill();

    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.clip();

    // quadrillage
    ctx.strokeStyle = "rgba(255,255,255,.07)"; ctx.lineWidth = 1; ctx.beginPath();
    var p, lon, lat, pen;
    for (lon = -180; lon < 180; lon += 20) {
      pen = false;
      for (lat = -90; lat <= 90; lat += 6) { p = project(vec(lon, lat)); if (p[2] > 0) { if (pen) ctx.lineTo(p[0], p[1]); else { ctx.moveTo(p[0], p[1]); pen = true; } } else pen = false; }
    }
    for (lat = -80; lat <= 80; lat += 20) {
      pen = false;
      for (lon = -180; lon <= 180; lon += 6) { p = project(vec(lon, lat)); if (p[2] > 0) { if (pen) ctx.lineTo(p[0], p[1]); else { ctx.moveTo(p[0], p[1]); pen = true; } } else pen = false; }
    }
    ctx.stroke();

    // pays
    ctx.lineJoin = "round";
    countries.forEach(function (c) {
      ctx.beginPath();
      for (var k = 0; k < c.ring.length; k++) {
        var q = project(c.ring[k]);
        if (q[2] < 0) { var dx = q[0] - cx, dy = q[1] - cy, m = Math.sqrt(dx * dx + dy * dy) || 1; q[0] = cx + dx / m * R; q[1] = cy + dy / m * R; }
        if (k) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]);
      }
      ctx.closePath();
      ctx.globalAlpha = 0.9; ctx.fillStyle = LAND; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = "rgba(4,28,21,.7)";
      ctx.lineWidth = 0.8; ctx.stroke();
    });

    // ombrage du bord pour le volume
    g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.35, cx, cy, R);
    g.addColorStop(0, "rgba(255,255,255,.06)"); g.addColorStop(0.65, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(2,16,12,.72)");
    ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.restore();

    // flux de données
    var na = lite ? Math.min(18, arcs.length) : arcs.length;
    for (i = 0; i < na; i++) {
      var arc = arcs[i], prev = null;
      ctx.beginPath();
      for (var j = 0; j <= 24; j++) {
        var u = j / 24, q2 = project(slerp(arc.a, arc.b, arc.w, u), arc.h * Math.sin(u * Math.PI));
        if (q2[2] > -0.05) { if (prev) ctx.lineTo(q2[0], q2[1]); else ctx.moveTo(q2[0], q2[1]); prev = q2; } else prev = null;
      }
      ctx.strokeStyle = "rgba(246,220,140,.34)"; ctx.lineWidth = 1; ctx.stroke();
      var u2 = (t * arc.speed + arc.phase) % 1, d = project(slerp(arc.a, arc.b, arc.w, u2), arc.h * Math.sin(u2 * Math.PI));
      if (d[2] > 0) {
        ctx.beginPath(); ctx.arc(d[0], d[1], 2.2, 0, 6.2832); ctx.fillStyle = "#fff6d6";
        ctx.shadowColor = "#f6dc8c"; ctx.shadowBlur = 12; ctx.fill(); ctx.shadowBlur = 0;
      }
    }

    // points par pays engagé
    nodes.forEach(function (nd) {
      var q = project(nd.v, 0.004); if (q[2] <= 0) return;
      if (nd.pulse) {
        var k = (t * 0.5 + nd.phase) % 1;
        ctx.beginPath(); ctx.arc(q[0], q[1], 4 + k * 18, 0, 6.2832);
        ctx.strokeStyle = "rgba(255,255,255," + (0.7 * (1 - k)).toFixed(3) + ")"; ctx.lineWidth = 1.5; ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(q[0], q[1], nd.pulse ? 3.6 : 2.6, 0, 6.2832);
      ctx.fillStyle = "#fff"; ctx.shadowColor = "#f6dc8c"; ctx.shadowBlur = 10; ctx.fill(); ctx.shadowBlur = 0;
    });

    ring(1.18, -0.38, 1.2, t, true);
    if (!lite) ring(1.32, 0.5, 1.12, -t * 0.8, true);
  }

  /* ---------- Boucle ---------- */
  var running = false, raf = 0, visible = true, t0 = performance.now();
  function loop(now) { frame((now - t0) / 1000); raf = requestAnimationFrame(loop); }
  function update() {
    var should = !reduce && visible && !document.hidden;
    if (should && !running) { running = true; raf = requestAnimationFrame(loop); }
    else if (!should && running) { running = false; cancelAnimationFrame(raf); }
  }

  /* ---------- Interaction ---------- */
  function inGlobe(e) { var r = canvas.getBoundingClientRect(), x = e.clientX - r.left - cx, y = e.clientY - r.top - cy; return x * x + y * y < R * R * 1.7; }
  canvas.addEventListener("pointerdown", function (e) {
    if (!inGlobe(e)) return;
    drag.on = true; drag.x = e.clientX; drag.y = e.clientY; canvas.style.cursor = "grabbing";
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
  });
  canvas.addEventListener("pointermove", function (e) {
    if (drag.on) {
      drag.lon = Math.max(-40, Math.min(40, drag.lon - (e.clientX - drag.x) * 0.35));
      drag.lat = Math.max(-20, Math.min(20, drag.lat + (e.clientY - drag.y) * 0.25));
      drag.x = e.clientX; drag.y = e.clientY;
      if (reduce) frame(0);
    } else canvas.style.cursor = inGlobe(e) ? "grab" : "";
  });
  ["pointerup", "pointercancel"].forEach(function (n) { canvas.addEventListener(n, function () { drag.on = false; canvas.style.cursor = ""; }); });
  if (!reduce) hero.addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") return;
    hover.x = e.clientX / window.innerWidth * 2 - 1; hover.y = e.clientY / window.innerHeight * 2 - 1;
  });

  build();
  resize();
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(hero); else window.addEventListener("resize", resize);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; update(); }).observe(hero);
  document.addEventListener("visibilitychange", update);
  update();
  if (reduce) frame(0);
})();
