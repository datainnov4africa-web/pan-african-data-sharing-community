/* =============================================================================
 *  Scène 3D de la bannière : globe centré sur l'Afrique.
 *  - continents en points, Afrique pleine et éclairée, d'une seule teinte ;
 *  - flux de données en traînées lumineuses entre pays engagés ;
 *  - atmosphère, reflet, anneaux, et trois mots-clés en orbite.
 *  Rendu en Canvas 2D avec projection orthographique (aucune bibliothèque).
 *  Version allégée sur petit écran ; image fixe si l'utilisateur a désactivé
 *  les animations ; mise en pause hors écran ou onglet masqué.
 * ========================================================================== */
(function () {
  "use strict";
  var canvas = document.getElementById("globe");
  if (!canvas || !canvas.getContext || !window.PADSC) return;
  var ctx = canvas.getContext("2d");
  var hero = canvas.parentNode, space = hero.querySelector(".hero-space");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var RAD = Math.PI / 180, TAU = Math.PI * 2;
  var LON_C = 17, LAT_C = 3;

  var W = 0, H = 0, dpr = 1, cx = 0, cy = 0, R = 100, lite = false;
  var sl = 0, cl = 1, sp = 0, cp = 1;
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
  function slerp(a, b, w, t) {
    var s = Math.sin(w), k0 = Math.sin((1 - t) * w) / s, k1 = Math.sin(t * w) / s;
    return [a[0] * k0 + b[0] * k1, a[1] * k0 + b[1] * k1, a[2] * k0 + b[2] * k1];
  }

  var countries = [], nodes = [], arcs = [], stars = [], dots = [];
  function build() {
    var S = window.PADSC, i;
    window.AFRICA_GEOJSON.features.forEach(function (f) {
      if (f.properties.iso === "ATF") return;
      var polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
      polys.forEach(function (p) { countries.push(p[0].map(function (c) { return vec(c[0], c[1]); })); });
    });
    var wd = window.WORLD_DOTS || [];
    for (i = 0; i < wd.length; i += 2) dots.push(vec(wd[i], wd[i + 1]));
    Object.keys(S.statusOf).forEach(function (iso) {
      var g = S.geoByIso[iso]; if (!g) return;
      nodes.push({ v: vec(g.lon, g.lat), pulse: nodes.length % 6 === 0, phase: (nodes.length * 0.37) % 1 });
    });
    // liaisons : chaque pays engagé est relié à deux autres (tirage reproductible)
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    nodes.forEach(function (a, n) {
      for (var k = 0; k < 2; k++) {
        var j = Math.floor(rnd() * nodes.length); if (j === n) continue;
        var b = nodes[j], dot = a.v[0] * b.v[0] + a.v[1] * b.v[1] + a.v[2] * b.v[2];
        var w = Math.acos(Math.max(-1, Math.min(1, dot))); if (w < 0.08) continue;
        arcs.push({ a: a.v, b: b.v, w: w, h: 0.06 + w * 0.26, phase: rnd(), speed: 0.09 + rnd() * 0.1 });
      }
    });
    for (i = 0; i < 170; i++) stars.push({ x: rnd(), y: rnd(), r: 0.4 + rnd() * 1.3, p: rnd() * TAU, d: 0.3 + rnd() * 0.7 });
  }

  /* ---------- Mise à l'échelle ---------- */
  function resize() {
    var r = hero.getBoundingClientRect(), s = space.getBoundingClientRect();
    W = r.width; H = r.height; lite = W < 760;
    dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    var usableH = s.height - 34; // place pour la mention sous le globe
    cx = s.left - r.left + s.width * (lite ? 0.5 : 0.54);
    cy = s.top - r.top + usableH / 2;
    R = Math.max(90, Math.min(s.width, usableH) * 0.5 / (lite ? 1.2 : 1.3));
    if (reduce || !running) frame(0);
  }

  /* ---------- Anneaux et mots-clés en orbite ---------- */
  function ringPoint(tilt, spin, radius, a) {
    var x = Math.cos(a) * radius, z = Math.sin(a) * radius;
    var y = -z * Math.sin(tilt), z2 = z * Math.cos(tilt), cs = Math.cos(spin), ss = Math.sin(spin);
    return [cx + (x * cs - y * ss) * R, cy - (x * ss + y * cs) * R, z2];
  }
  function ring(tilt, spin, radius, front) {
    ctx.beginPath();
    var pen = false;
    for (var i = 0; i <= 140; i++) {
      var p = ringPoint(tilt, spin, radius, i / 140 * TAU);
      if ((p[2] >= 0) === front) { if (pen) ctx.lineTo(p[0], p[1]); else { ctx.moveTo(p[0], p[1]); pen = true; } } else pen = false;
    }
    ctx.strokeStyle = front ? "rgba(232,201,108,.55)" : "rgba(232,201,108,.14)";
    ctx.lineWidth = 1; ctx.stroke();
  }
  function satellites(tilt, spin, radius, t, front) {
    for (var k = 0; k < 3; k++) {
      var s = ringPoint(tilt, spin, radius, t * 0.3 + k * TAU / 3);
      if ((s[2] >= 0) !== front) continue;
      ctx.beginPath(); ctx.arc(s[0], s[1], front ? 3 : 1.8, 0, TAU);
      ctx.fillStyle = front ? "#f6dc8c" : "rgba(246,220,140,.35)";
      ctx.shadowColor = "#e8c96c"; ctx.shadowBlur = front ? 14 : 0; ctx.fill(); ctx.shadowBlur = 0;
    }
  }
  function labels(tilt, spin, radius, t, front) {
    var dict = window.I18N && (window.I18N[document.documentElement.lang] || window.I18N.en);
    var words = dict && dict["hero.orbit"]; if (!words || lite) return;
    ctx.font = "600 13px Inter, system-ui, sans-serif"; ctx.textBaseline = "middle"; ctx.textAlign = "center";
    for (var k = 0; k < words.length; k++) {
      var p = ringPoint(tilt, spin, radius, t * 0.11 + k * TAU / words.length + 0.6);
      if ((p[2] >= 0) !== front) continue;
      var tw = ctx.measureText(words[k]).width, w = tw + 34, h = 30, x = p[0] - w / 2, y = p[1] - h / 2;
      ctx.globalAlpha = front ? 1 : 0.28;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, w, h, 15); else ctx.rect(x, y, w, h);
      ctx.fillStyle = "rgba(4,28,21,.82)"; ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = front ? 16 : 0; ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(232,201,108,.75)"; ctx.lineWidth = 1; ctx.stroke();
      ctx.beginPath(); ctx.arc(x + 14, p[1], 3, 0, TAU); ctx.fillStyle = "#e8c96c"; ctx.fill();
      ctx.fillStyle = "#fff"; ctx.fillText(words[k], p[0] + 7, p[1] + 0.5);
      ctx.globalAlpha = 1;
    }
  }

  /* ---------- Dessin ---------- */
  function frame(t) {
    var i, j, p, g;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // orientation : balancement lent + souris + glisser
    eased.x += (hover.x - eased.x) * 0.05; eased.y += (hover.y - eased.y) * 0.05;
    if (!drag.on) { drag.lon *= 0.985; drag.lat *= 0.985; }
    var dl = Math.max(-45, Math.min(45, 13 * Math.sin(t * 0.22) + eased.x * 7 + drag.lon));
    var dp = Math.max(-22, Math.min(22, 4 * Math.sin(t * 0.16) - eased.y * 5 + drag.lat));
    var lon = (LON_C + dl) * RAD, lat = (LAT_C + dp) * RAD;
    sl = Math.sin(lon); cl = Math.cos(lon); sp = Math.sin(lat); cp = Math.cos(lat);

    // étoiles
    for (i = 0, j = lite ? 70 : stars.length; i < j; i++) {
      var s = stars[i], a = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.3 + s.p));
      ctx.fillStyle = "rgba(255,255,255," + (a * s.d).toFixed(3) + ")";
      ctx.fillRect(s.x * W - eased.x * 14 * s.d, s.y * H - eased.y * 10 * s.d, s.r, s.r);
    }

    var T1 = 1.2, S1 = -0.36, R1 = 1.24, T2 = 1.34, S2 = 0.52, R2 = 1.13;
    ring(T1, S1, R1, false); labels(T1, S1, R1, t, false);
    ring(T2, S2, R2, false); satellites(T2, S2, R2, -t, false);

    // atmosphère
    g = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.5);
    g.addColorStop(0, "rgba(40,214,150,.42)"); g.addColorStop(0.35, "rgba(40,214,150,.13)"); g.addColorStop(1, "rgba(40,214,150,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.5, 0, TAU); ctx.fill();
    // océan
    g = ctx.createRadialGradient(cx - R * 0.4, cy - R * 0.45, R * 0.05, cx, cy, R);
    g.addColorStop(0, "#125c44"); g.addColorStop(0.55, "#07362a"); g.addColorStop(1, "#021511");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();

    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();

    // quadrillage
    ctx.strokeStyle = "rgba(255,255,255,.055)"; ctx.lineWidth = 1; ctx.beginPath();
    var lo, la, pen;
    for (lo = -180; lo < 180; lo += 20) {
      pen = false;
      for (la = -90; la <= 90; la += 6) { p = project(vec(lo, la)); if (p[2] > 0) { if (pen) ctx.lineTo(p[0], p[1]); else { ctx.moveTo(p[0], p[1]); pen = true; } } else pen = false; }
    }
    for (la = -80; la <= 80; la += 20) {
      pen = false;
      for (lo = -180; lo <= 180; lo += 6) { p = project(vec(lo, la)); if (p[2] > 0) { if (pen) ctx.lineTo(p[0], p[1]); else { ctx.moveTo(p[0], p[1]); pen = true; } } else pen = false; }
    }
    ctx.stroke();

    // autres continents : points
    var dr = Math.max(1, R * 0.0062);
    ctx.fillStyle = "#8fe0bd";
    for (i = 0, j = dots.length; i < j; i += lite ? 2 : 1) {
      p = project(dots[i]); if (p[2] <= 0.04) continue;
      ctx.globalAlpha = 0.16 + 0.5 * p[2];
      ctx.beginPath(); ctx.arc(p[0], p[1], dr * (0.55 + 0.45 * p[2]), 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Afrique : silhouette lumineuse, puis pays dans une seule teinte
    function trace(ringV) {
      for (var k = 0; k < ringV.length; k++) {
        var q = project(ringV[k]);
        if (q[2] < 0) { var dx = q[0] - cx, dy = q[1] - cy, m = Math.sqrt(dx * dx + dy * dy) || 1; q[0] = cx + dx / m * R; q[1] = cy + dy / m * R; }
        if (k) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]);
      }
      ctx.closePath();
    }
    ctx.beginPath(); countries.forEach(trace);
    ctx.shadowColor = "rgba(120,255,200,.75)"; ctx.shadowBlur = R * 0.12; ctx.fillStyle = "#1c9a6b"; ctx.fill(); ctx.shadowBlur = 0;
    g = ctx.createLinearGradient(cx - R * 0.6, cy - R * 0.7, cx + R * 0.5, cy + R * 0.7);
    g.addColorStop(0, "#35c48d"); g.addColorStop(0.55, "#1c9a6b"); g.addColorStop(1, "#0f7350");
    ctx.fillStyle = g; ctx.fill();
    ctx.lineJoin = "round"; ctx.lineWidth = 0.7; ctx.strokeStyle = "rgba(255,255,255,.3)";
    countries.forEach(function (c) { ctx.beginPath(); trace(c); ctx.stroke(); });

    // volume : ombre du bord, reflet
    g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.35, cx, cy, R);
    g.addColorStop(0, "rgba(255,255,255,.07)"); g.addColorStop(0.62, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(1,12,9,.78)");
    ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    g = ctx.createRadialGradient(cx - R * 0.48, cy - R * 0.55, 0, cx - R * 0.48, cy - R * 0.55, R * 0.55);
    g.addColorStop(0, "rgba(255,255,255,.16)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.restore();

    // liseré lumineux du globe
    g = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    g.addColorStop(0, "rgba(150,255,210,.75)"); g.addColorStop(0.5, "rgba(60,200,150,.18)"); g.addColorStop(1, "rgba(232,201,108,.5)");
    ctx.strokeStyle = g; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();

    // flux de données : trace discrète + traînée lumineuse
    var na = lite ? Math.min(20, arcs.length) : arcs.length, SEG = 26, TRAIL = 0.3;
    ctx.lineCap = "round";
    for (i = 0; i < na; i++) {
      var arc = arcs[i], pts = [];
      for (j = 0; j <= SEG; j++) { var u = j / SEG; pts.push(project(slerp(arc.a, arc.b, arc.w, u), arc.h * Math.sin(u * Math.PI))); }
      ctx.beginPath(); pen = false;
      for (j = 0; j <= SEG; j++) { if (pts[j][2] > -0.05) { if (pen) ctx.lineTo(pts[j][0], pts[j][1]); else { ctx.moveTo(pts[j][0], pts[j][1]); pen = true; } } else pen = false; }
      ctx.strokeStyle = "rgba(246,220,140,.13)"; ctx.lineWidth = 1; ctx.stroke();
      var head = (t * arc.speed + arc.phase) % (1 + TRAIL);
      for (j = 0; j < SEG; j++) {
        var mid = (j + 0.5) / SEG, d = head - mid;
        if (d < 0 || d > TRAIL || pts[j][2] <= 0 || pts[j + 1][2] <= 0) continue;
        var k = 1 - d / TRAIL;
        ctx.beginPath(); ctx.moveTo(pts[j][0], pts[j][1]); ctx.lineTo(pts[j + 1][0], pts[j + 1][1]);
        ctx.strokeStyle = "rgba(255,236,170," + (k * k * 0.95).toFixed(3) + ")"; ctx.lineWidth = 0.8 + 1.6 * k; ctx.stroke();
      }
      if (head <= 1) {
        var hp = project(slerp(arc.a, arc.b, arc.w, head), arc.h * Math.sin(head * Math.PI));
        if (hp[2] > 0) { ctx.beginPath(); ctx.arc(hp[0], hp[1], 2.3, 0, TAU); ctx.fillStyle = "#fffbe6"; ctx.shadowColor = "#f6dc8c"; ctx.shadowBlur = 14; ctx.fill(); ctx.shadowBlur = 0; }
      }
    }

    // points par pays engagé
    nodes.forEach(function (nd) {
      var q = project(nd.v, 0.004); if (q[2] <= 0) return;
      if (nd.pulse) {
        var k = (t * 0.5 + nd.phase) % 1;
        ctx.beginPath(); ctx.arc(q[0], q[1], 4 + k * 20, 0, TAU);
        ctx.strokeStyle = "rgba(255,255,255," + (0.7 * (1 - k)).toFixed(3) + ")"; ctx.lineWidth = 1.5; ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(q[0], q[1], nd.pulse ? 3.6 : 2.4, 0, TAU);
      ctx.fillStyle = "#fff"; ctx.shadowColor = "#f6dc8c"; ctx.shadowBlur = 10; ctx.fill(); ctx.shadowBlur = 0;
    });

    ring(T2, S2, R2, true); satellites(T2, S2, R2, -t, true);
    ring(T1, S1, R1, true); labels(T1, S1, R1, t, true);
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
  function inGlobe(e) { var r = canvas.getBoundingClientRect(), x = e.clientX - r.left - cx, y = e.clientY - r.top - cy; return x * x + y * y < R * R * 1.5; }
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
  window.addEventListener("padsc:lang", function () { if (reduce || !running) frame(0); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (reduce || !running) frame(0); });

  build();
  resize();
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(hero); else window.addEventListener("resize", resize);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; update(); }).observe(hero);
  document.addEventListener("visibilitychange", update);
  update();
  if (reduce) frame(0);
})();
