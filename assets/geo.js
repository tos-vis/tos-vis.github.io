/* ================= Geometrie Kl. 5 – Pädagogische & intuitive Fassung (v3) =================
   - Natürliches Heft-Karopapier, fühlbare Griffe mit Magnet-Snap (90°, parallel, Linie, Lotfußpunkt)
   - Alltagsbilder (Seil, Taschenlampe, Straße, Schienen, Fluss & Haus)
   - Realistisches Geodreieck mit betonter 90°-Mittellinie, cm-Skala und sanften Gleit-Animationen
   - Wisch-Malen & Zeitlupen-Schieberegler bei Symmetrie, direktes Figur-Ziehen beim Verschieben
   - 100 % kompatibel mit allen IDs, GEOHEFT[...] und lern/g-*.js-Presets */
const PT = (x, y) => ({ x, y });
const V = {
  sub: (a, b) => PT(a.x - b.x, a.y - b.y),
  add: (a, b) => PT(a.x + b.x, a.y + b.y),
  mul: (a, k) => PT(a.x * k, a.y * k),
  dot: (a, b) => a.x * b.x + a.y * b.y,
  cross: (a, b) => a.x * b.y - a.y * b.x,
  len: a => Math.hypot(a.x, a.y),
  unit: a => { const l = Math.hypot(a.x, a.y) || 1; return PT(a.x / l, a.y / l); },
  perp: a => PT(-a.y, a.x)
};
const cm = units => fmt(units * 0.5) + " cm";
const foot = (p, a, b) => {
  const u = V.sub(b, a), uu = V.dot(u, u);
  const t = uu > 1e-12 ? V.dot(V.sub(p, a), u) / uu : 0;
  return V.add(a, V.mul(u, t));
};
const distToLine = (p, a, b) => Math.abs(V.cross(V.sub(b, a), V.sub(p, a))) / (V.len(V.sub(b, a)) || 1);
function intersect(p, u, q, v){
  const d = V.cross(u, v);
  if (Math.abs(d) < 1e-12) return null;
  const t = V.cross(V.sub(q, p), v) / d;
  return V.add(p, V.mul(u, t));
}
const angleDeg = (u, v) => Math.acos(clamp(Math.abs(V.dot(u, v)) / ((V.len(u) * V.len(v)) || 1), 0, 1)) * 180 / Math.PI;
const gSol = (col, lbl, val, isFinal = true) =>
  `<div class="res ${isFinal ? "sol-box-final" : "sol-box-step"}" style="color:${col}"><span class="dot"></span><span class="lbl">${lbl}</span><span class="val"><span class="${isFinal ? "sol-final" : "sol-step"}">${val}</span></span></div>`;
function ptInPoly(p, poly){
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++){
    const xi = poly[i].x, yi = poly[i].y, xj = poly[j].x, yj = poly[j].y;
    const hit = ((yi > p.y) !== (yj > p.y)) && (p.x < (xj - xi) * (p.y - yi) / ((yj - yi) || 1e-9) + xi);
    if (hit) inside = !inside;
  }
  return inside;
}
const GEOHEFT = {};
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
/** ASCII-Bild → Menge von Kästchen "i,j" (Zeile 0 = oben) */
function art(rows, ox, oy){
  const s = new Set();
  rows.forEach((r, k) => [...r].forEach((ch, i) => { if (ch === "#") s.add((ox + i) + "," + (oy + rows.length - 1 - k)); }));
  return s;
}

function makeGrid(cfg){
  const G = { cols: cfg.cols, rows: cfg.rows, s: 1, ox: 0, oy: 0, padL: cfg.padL || 0, padB: cfg.padB || 0, padR: cfg.padR || 0 };
  G.fit = (W, H) => {
    G.W = W; G.H = H;
    G.placer = typeof createLabelPlacer === "function" ? createLabelPlacer(W, H, 6) : null;
    if (G.placer && G.S && typeof G.S.safe === "function"){
      const sf = G.S.safe();
      if (sf.top > 12) G.placer.add(0, 0, W, sf.top);
      if (sf.bottom > 12) G.placer.add(0, H - sf.bottom, W, sf.bottom);
    }
    const avW = W - 24 - G.padL - G.padR, avH = H - 64 - G.padB;
    G.s = Math.max(4, Math.min(avW / G.cols, avH / G.rows));
    G.ox = G.padL + (W - G.padL - G.padR - G.cols * G.s) / 2;
    G.oy = 12 + G.rows * G.s + Math.max(0, (avH - G.rows * G.s) / 2);
    G.x0 = 0; G.x1 = G.cols; G.y0 = 0; G.y1 = G.rows;
    if (cfg.fill !== false){
      G.x0 = -Math.floor((G.ox - 10) / G.s); G.x1 = G.cols + Math.floor((W - 10 - G.ox - G.cols * G.s) / G.s);
      G.y0 = -Math.floor((H - 56 - G.oy) / G.s); G.y1 = G.rows + Math.floor((G.oy - G.rows * G.s - 10) / G.s);
    }
  };
  G.X = x => G.ox + x * G.s;
  G.Y = y => G.oy - y * G.s;
  G.ix = px => (px - G.ox) / G.s;
  G.iy = py => (G.oy - py) / G.s;
  const box = () => [G.X(G.x0), G.Y(G.y1), (G.x1 - G.x0) * G.s, (G.y1 - G.y0) * G.s];

  /* Ruhiges Heft-Karopapier mit feinen 1er- und leicht stärkeren 5er-Linien */
  G.paper = ctx => {
    const hell = document.body.classList.contains("hell");
    ctx.save();
    ctx.fillStyle = K.bg || "#0c1013";
    ctx.fillRect(...box());
    ctx.lineWidth = 1;
    ctx.strokeStyle = hell ? "rgba(15,23,42,.08)" : "rgba(160,200,255,.08)";
    ctx.beginPath();
    for (let i = G.x0; i <= G.x1; i++){
      if (i % 5 === 0) continue;
      const x = Math.round(G.X(i)) + .5; ctx.moveTo(x, G.Y(G.y0)); ctx.lineTo(x, G.Y(G.y1));
    }
    for (let j = G.y0; j <= G.y1; j++){
      if (j % 5 === 0) continue;
      const y = Math.round(G.Y(j)) + .5; ctx.moveTo(G.X(G.x0), y); ctx.lineTo(G.X(G.x1), y);
    }
    ctx.stroke();
    ctx.strokeStyle = hell ? "rgba(15,23,42,.17)" : "rgba(160,200,255,.17)";
    ctx.beginPath();
    for (let i = G.x0; i <= G.x1; i++){
      if (i % 5 !== 0) continue;
      const x = Math.round(G.X(i)) + .5; ctx.moveTo(x, G.Y(G.y0)); ctx.lineTo(x, G.Y(G.y1));
    }
    for (let j = G.y0; j <= G.y1; j++){
      if (j % 5 !== 0) continue;
      const y = Math.round(G.Y(j)) + .5; ctx.moveTo(G.X(G.x0), y); ctx.lineTo(G.X(G.x1), y);
    }
    ctx.stroke();
    ctx.strokeStyle = K.line; ctx.lineWidth = 2; ctx.strokeRect(...box());
    ctx.restore();
  };
  G.clip = ctx => { ctx.beginPath(); ctx.rect(...box()); ctx.clip(); };

  /** kind: seg | ray | line */
  G.line = (ctx, p, q, kind, col, w = 3.5, dash) => {
    const d = V.sub(q, p); if (V.len(d) < 1e-9) return;
    const t0 = kind === "line" ? -400 : 0, t1 = kind === "seg" ? 1 : 400;
    ctx.save(); G.clip(ctx); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.setLineDash(dash || []);
    ctx.beginPath();
    ctx.moveTo(G.X(p.x + d.x * t0), G.Y(p.y + d.y * t0));
    ctx.lineTo(G.X(p.x + d.x * t1), G.Y(p.y + d.y * t1));
    ctx.stroke(); ctx.restore();
  };

  /** Punkt als Heft-Kreuz; bei o.drag mit gut anfassbarem Kreisgriff, bei o.snapped grüner Magnet-Ring */
  G.cross = (ctx, p, name, col = K.text, o = {}) => {
    const x = G.X(p.x), y = G.Y(p.y), r = Math.max(6, G.s * 0.25);
    ctx.save();
    if (o.snapped){
      ctx.strokeStyle = K.solFinal || "#3ddc84"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, Math.max(21, G.s * 0.85), 0, 7); ctx.stroke();
      ctx.fillStyle = "rgba(61,220,132,.22)";
      ctx.beginPath(); ctx.arc(x, y, Math.max(16, G.s * 0.65), 0, 7); ctx.fill();
    } else if (o.drag){
      const hr = Math.max(16, G.s * 0.62);
      ctx.fillStyle = "rgba(88,168,226,.16)";
      ctx.strokeStyle = col; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x, y, hr, 0, 7); ctx.fill(); ctx.stroke();
    }
    ctx.strokeStyle = o.snapped ? (K.solFinal || col) : col;
    ctx.lineWidth = 3; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r);
    ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r);
    ctx.stroke();
    ctx.restore();
    if (name){
      tag(ctx, name, x + (o.dx ?? 18), y + (o.dy ?? -20), o.snapped ? (K.solFinal || col) : col, {
        size: clamp(G.s * 0.72, 15, 23), align: "left", W: G.W, H: G.H,
        placer: o.placer !== undefined ? o.placer : G.placer
      });
    }
  };

  /** Kleiner runder Schiebepunkt (z. B. Mittelgriff einer parallelen Geraden) */
  G.knob = (ctx, p, col = K.c3, label) => {
    const x = G.X(p.x), y = G.Y(p.y);
    ctx.save();
    ctx.fillStyle = K.surface || "#161d23";
    ctx.strokeStyle = col; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, Math.max(13, G.s * 0.44), 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.fill();
    ctx.restore();
    if (label) G.txt(ctx, label, p, col, { dy: -26, size: 14, bg: true });
  };

  G.txt = (ctx, t, p, col, o = {}) => tag(ctx, t, G.X(p.x) + (o.dx || 0), G.Y(p.y) + (o.dy || 0), col, {
    size: o.size || clamp(G.s * 0.66, 14, 21), align: o.align || "center", W: G.W, H: G.H,
    placer: o.placer !== undefined ? o.placer : G.placer, bg: o.bg
  });

  /** Rechter Winkel bei p zwischen Richtungen u und v (Viertelkreis + Punkt) */
  G.ra = (ctx, p, u, v, col = K.c1) => {
    const k = 1.05, uu = V.unit(u), vv = V.unit(v);
    const a1 = Math.atan2(-uu.y, uu.x), a2 = Math.atan2(-vv.y, vv.x);
    let diff = a2 - a1;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const x = G.X(p.x), y = G.Y(p.y), R = k * G.s;
    ctx.save();
    ctx.fillStyle = "rgba(61,220,132,.18)";
    ctx.strokeStyle = col; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, R, a1, a1 + diff, diff < 0); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, R, a1, a1 + diff, diff < 0); ctx.stroke();
    const ma = a1 + diff / 2;
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(x + Math.cos(ma) * R * 0.52, y + Math.sin(ma) * R * 0.52, 3.4, 0, 7); ctx.fill();
    ctx.restore();
  };

  /** Realistisches Geodreieck: Mitte der langen Kante M, Richtung d, Spitze zeigt nach n */
  G.geo = (ctx, M, d, n, o = {}) => {
    d = V.unit(d); n = V.unit(n); const L = 8;
    const hell = document.body.classList.contains("hell");
    const colGeo = hell ? (K.nav || "#0369a1") : "#9fd3ff";
    const fillGeo = hell ? "rgba(3,105,161,.13)" : "rgba(159,211,255,.15)";
    const midCol = o.midCol || (hell ? "#be123c" : "#fb7185");
    const parGeo = hell ? "rgba(3,105,161,.36)" : "rgba(159,211,255,.28)";
    const h1 = V.add(M, V.mul(d, -L)), h2 = V.add(M, V.mul(d, L)), ap = V.add(M, V.mul(n, L));
    const P = p => [G.X(p.x), G.Y(p.y)];
    ctx.save();
    ctx.fillStyle = fillGeo; ctx.strokeStyle = colGeo; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(...P(h1)); ctx.lineTo(...P(h2)); ctx.lineTo(...P(ap)); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Parallel-Hilfslinien (mit aktiver Hervorhebung)
    for (let k = 1; k < L; k++){
      const a = V.add(V.add(M, V.mul(n, k)), V.mul(d, -(L - k)));
      const b = V.add(V.add(M, V.mul(n, k)), V.mul(d, L - k));
      ctx.strokeStyle = o.hl === k ? (K.solFinal || "#3ddc84") : parGeo;
      ctx.lineWidth = o.hl === k ? 3.5 : 1.1;
      ctx.beginPath(); ctx.moveTo(...P(a)); ctx.lineTo(...P(b)); ctx.stroke();
    }
    // Stark hervorgehobene 90°-Mittellinie
    ctx.strokeStyle = midCol; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(...P(M)); ctx.lineTo(...P(ap)); ctx.stroke();
    // Kleiner 90°-Haken an der Nullstelle
    const q1 = V.add(M, V.mul(d, 0.55)), q2 = V.add(q1, V.mul(n, 0.55)), q3 = V.add(M, V.mul(n, 0.55));
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(...P(q1)); ctx.lineTo(...P(q2)); ctx.lineTo(...P(q3)); ctx.stroke();
    // cm-Skala an der langen Kante (1 cm = 2 Kästchen)
    ctx.strokeStyle = colGeo; ctx.lineWidth = 1.6; ctx.beginPath();
    for (let k = -L + 1; k < L; k++){
      const p = V.add(M, V.mul(d, k)), q = V.add(p, V.mul(n, k % 2 ? 0.25 : 0.52));
      ctx.moveTo(...P(p)); ctx.lineTo(...P(q));
    }
    ctx.stroke();
    G.txt(ctx, "0", V.add(M, V.mul(n, 0.95)), midCol, { size: 13, bg: false, placer: null });
    G.txt(ctx, "90°", V.add(M, V.mul(n, 4.4)), midCol, { size: 14, bg: false, placer: null });
    ctx.restore();
  };
  return G;
}

function geoTopic(cfg){
  const sec = document.createElement("section"); sec.className = "view"; sec.id = "v-" + cfg.id;
  const needsReset = !!(cfg.points && !String(cfg.controls || "").includes('data-act="clear"'));
  sec.innerHTML = `<div class="layout">
    <div class="card stage"><canvas aria-label="${cfg.title}"></canvas><div class="tafel" hidden></div><div class="chips"></div></div>
    <aside class="card panel">
      <div class="phead"><h2>${cfg.title}</h2><div class="sub">${cfg.sub}</div></div>
      <div class="seg gmode"><button data-v="ent" aria-pressed="true">🔍 Entdecken</button><button data-v="ple">👥 Plenum</button><button data-v="heft">📒 Heft</button></div>
      <div class="gpane" data-p="ent">${cfg.controls}${needsReset ? `<div class="foot"><button class="btn" data-act="__reset">↺ Zurücksetzen</button></div>` : ""}</div>
      <div class="gpane" data-p="ple" hidden></div>
      <div class="gpane" data-p="heft" hidden><div class="hnote">📒 <b>Sicherung:</b> Tafelbild links abschreiben. Skizze mit Geodreieck zeichnen.</div>${cfg.heft.extra || ""}</div>
    </aside></div>`;
  $("main").appendChild(sec);
  const q = s => sec.querySelector(s);
  const T = { mode: "ent", task: 0, step: 0, picked: null, ts: {}, anim: null, q };
  const G = makeGrid(cfg); GEOHEFT[cfg.id] = cfg.heft;
  const S = Stage(cfg.id, (ctx, W, H) => {
    G.fit(W, H); if (T.mode === "heft") return;
    ctx.save(); G.paper(ctx);
    if (T.mode === "ent") cfg.draw(ctx, G, T); else cfg.tasks[T.task].draw(ctx, G, T.step, T);
    ctx.restore();
  });
  T.S = S; T.G = G; G.S = S;
  T.update = () => { if (cfg.panel) cfg.panel(T); S.draw(); };
  T.prog = () => T.anim ? clamp((performance.now() - T.anim.t0) / T.anim.dur, 0, 1) : 1;
  T.animate = (dur, done) => {
    const id = (T._animSeq = (T._animSeq || 0) + 1);
    T.anim = { t0: performance.now(), dur, id };
    const loop = () => {
      if (!T.anim || T.anim.id !== id) return;
      S.draw();
      if (performance.now() - T.anim.t0 < dur) requestAnimationFrame(loop);
      else { T.anim = null; if (done) done(); S.draw(); }
    };
    requestAnimationFrame(loop);
  };
  cfg.init(T);

  q(".tafel").innerHTML = `<h3>📒 ${cfg.heft.title}</h3><div class="tb"><div class="tt">${cfg.heft.text}</div><div>${cfg.heft.svg}${cfg.heft.tip ? `<div class="tip">${cfg.heft.tip}</div>` : ""}</div></div>`;

  const syncSegs = () => {
    sec.querySelectorAll('.gpane[data-p="ent"] .seg[data-k]').forEach(sg => {
      const k = sg.dataset.k;
      sg.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.v === String(T.v[k]))));
    });
  };
  const setMode = m => {
    T.mode = m;
    sec.querySelectorAll(".gmode button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === m));
    sec.querySelectorAll(".gpane").forEach(p => p.hidden = p.dataset.p !== m);
    q(".tafel").hidden = m !== "heft"; q(".stage").classList.toggle("heft", m === "heft");
    q(".chips").style.display = m === "ent" ? "" : "none";
    if (m === "ple") renderTask();
    T.update();
  };
  q(".gmode").addEventListener("click", e => { const b = e.target.closest("button"); if (b) setMode(b.dataset.v); });

  const entPane = q('.gpane[data-p="ent"]');
  sec.querySelectorAll('.gpane[data-p="ent"] .seg[data-k]').forEach(sg => sg.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    sg.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
    cfg.seg(T, sg.dataset.k, b.dataset.v); T.update();
  }));
  entPane.addEventListener("input", e => {
    const sl = e.target.closest && e.target.closest("input[data-sl]");
    if (sl && cfg.slider){ cfg.slider(T, sl.dataset.sl, +sl.value); T.update(); }
  });
  const showChips = () => { if (cfg.chips) chips(`#v-${cfg.id} .chips`, cfg.chips, T.v, () => T.update()); };
  entPane.addEventListener("click", e => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    if (b.dataset.act === "__reset"){
      cfg.init(T); syncSegs(); showChips(); T.update(); return;
    }
    if (cfg.act){ cfg.act(T, b.dataset.act); syncSegs(); showChips(); T.update(); }
  });
  showChips();

  /* Ziehen, Wisch-Malen & Figur-Verschieben */
  let drag = null, painting = false, paintVal = true, lastPaint = "", downPos = null;
  const world = e => { const r = S.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const findHandle = (px, py) => {
    if (!cfg.points) return null;
    let best = null, bd = Math.max(32, G.s * 1.15);
    cfg.points(T).forEach(p => {
      const d = Math.hypot(G.X(p.x) - px, G.Y(p.y) - py);
      if (d < bd){ bd = d; best = p; }
    });
    return best;
  };
  S.cv.addEventListener("pointerdown", e => {
    const [px, py] = world(e); downPos = [px, py];
    if (T.mode !== "ent") return;
    const x = G.ix(px), y = G.iy(py);
    const best = findHandle(px, py);
    if (best){
      drag = best;
      if (best.onStart) best.onStart(x, y, T);
      S.cv.classList.add("grabbing");
      if (S.cv.setPointerCapture) try { S.cv.setPointerCapture(e.pointerId); } catch (_) {}
      return;
    }
    if (cfg.dragArea){
      const areaDrag = cfg.dragArea(T, x, y);
      if (areaDrag){
        drag = areaDrag;
        S.cv.classList.add("grabbing");
        if (S.cv.setPointerCapture) try { S.cv.setPointerCapture(e.pointerId); } catch (_) {}
        return;
      }
    }
    if (cfg.paint){
      const resP = cfg.paint(T, x, y, "start");
      if (resP && resP.started){
        painting = true; paintVal = resP.val; lastPaint = resP.key || "";
        if (S.cv.setPointerCapture) try { S.cv.setPointerCapture(e.pointerId); } catch (_) {}
        T.update();
      }
    }
  });
  S.cv.addEventListener("pointermove", e => {
    const [px, py] = world(e);
    const x = G.ix(px), y = G.iy(py);
    if (painting && cfg.paint){
      const resP = cfg.paint(T, x, y, "move", paintVal, lastPaint);
      if (resP && resP.changed){ lastPaint = resP.key || ""; T.update(); }
      return;
    }
    if (!drag){
      if (T.mode === "ent"){
        const over = !!findHandle(px, py) || !!(cfg.dragArea && cfg.hitArea && cfg.hitArea(T, x, y));
        S.cv.classList.toggle("can-grab", over);
      } else {
        S.cv.classList.remove("can-grab");
      }
      return;
    }
    let nx = x, ny = y;
    if (drag.constrain){
      const c = drag.constrain(nx, ny, T);
      if (c){ nx = c.x; ny = c.y; }
    } else {
      const sn = drag.snap || 1;
      nx = clamp(Math.round(nx / sn) * sn, 0, G.cols);
      ny = clamp(Math.round(ny / sn) * sn, 0, G.rows);
    }
    if (nx !== drag.x || ny !== drag.y){
      if (drag.apply) drag.apply(nx, ny, T);
      else { drag.x = nx; drag.y = ny; }
      T.update();
    }
  });
  S.cv.addEventListener("pointerup", e => {
    const [px, py] = world(e);
    const moved = downPos && Math.hypot(px - downPos[0], py - downPos[1]) > 8;
    const wasDrag = !!drag, wasPaint = painting;
    drag = null; painting = false; lastPaint = "";
    S.cv.classList.remove("grabbing");
    if (wasDrag || wasPaint || moved) return;
    const x = G.ix(px), y = G.iy(py);
    if (T.mode === "ent" && cfg.tap){ cfg.tap(T, x, y); T.update(); }
    else if (T.mode === "ple"){ const t = cfg.tasks[T.task]; if (t.tap){ t.tap(T, x, y); renderTask(); S.draw(); } }
  });
  S.cv.addEventListener("pointercancel", () => { drag = null; painting = false; S.cv.classList.remove("grabbing"); });

  /* Plenum */
  const pane = q('.gpane[data-p="ple"]');
  function renderTask(){
    const t = cfg.tasks[T.task], n = cfg.tasks.length;
    pane.innerHTML = `<div class="ptop"><button class="btn" data-a="prev" aria-label="vorige Aufgabe">◀</button><span>Aufgabe ${T.task + 1} von ${n}</span><button class="btn" data-a="next" aria-label="nächste Aufgabe">▶</button></div>
      <div class="pq">${t.q}</div>
      ${t.choices ? `<div class="pch">${t.choices.map((c, i) => `<button class="btn ${T.picked === i ? (i === t.correct ? "ok" : "no") : ""}" data-a="pick" data-i="${i}">${c}</button>`).join("")}</div>` : ""}
      ${t.hint ? `<div class="phint">${t.hint}</div>` : ""}
      <div class="pfb ${T.fbc || ""}">${T.fb || ""}</div>
      <ol class="psteps">${t.steps.slice(0, T.step).map(s => `<li>${s}</li>`).join("")}</ol>
      <div class="row nurL"><button class="btn primary" data-a="step" ${T.step >= t.steps.length ? "disabled" : ""}>${T.step ? "→ Nächster Schritt" : "✓ Lösung zeigen"} (${T.step}/${t.steps.length})</button><button class="btn" data-a="reset">↺ Von vorn</button></div>`;
  }
  const loadTask = k => { T.task = (k + cfg.tasks.length) % cfg.tasks.length; T.step = 0; T.picked = null; T.fb = ""; T.fbc = ""; T.anim = null; T.ts = {}; const t = cfg.tasks[T.task]; if (t.init) t.init(T); renderTask(); S.draw(); };
  pane.addEventListener("click", e => {
    const b = e.target.closest("[data-a]"); if (!b || b.disabled) return;
    const a = b.dataset.a, t = cfg.tasks[T.task];
    if (a === "prev") return loadTask(T.task - 1);
    if (a === "next") return loadTask(T.task + 1);
    if (a === "reset") return loadTask(T.task);
    if (a === "pick"){ T.picked = +b.dataset.i; const ok = T.picked === t.correct; T.fb = ok ? "✓ Richtig!" : "✗ Noch nicht. Schaut genau hin."; T.fbc = ok ? "ok" : "no"; }
    if (a === "step"){ T.step++; if (t.onStep) t.onStep(T, T.step); }
    renderTask(); S.draw();
  });
  T.feedback = (ok, text) => { T.fb = text || (ok ? "✓ Richtig!" : "✗ Noch nicht. Probiert es noch einmal."); T.fbc = ok ? "ok" : "no"; };
  loadTask(0);
  T.update();

  MODS[cfg.id] = {
    S, show: () => T.update(),
    sub: () => T.mode === "ent" ? null : T.mode,
    sel: v => setMode({ entdecken: "ent", plenum: "ple", heft: "heft" }[v] || v),
    zeige(o = {}){
      const m = { entdecken: "ent", plenum: "ple", heft: "heft" }[o.mode] || o.mode || "ent";
      setMode(m);
      if (o.reset){ cfg.init(T); syncSegs(); showChips(); }
      if (o.seg && cfg.seg){
        Object.entries(o.seg).forEach(([k, v]) => { cfg.seg(T, k, String(v)); });
        syncSegs();
      }
      if (Array.isArray(o.act) && cfg.act){
        o.act.forEach(a => cfg.act(T, a));
        syncSegs(); showChips();
      }
      if (o.chips){
        Object.entries(o.chips).forEach(([k, v]) => { T.v[k] = !!v; });
        showChips();
      }
      if (typeof o.task === "number" && m === "ple"){ loadTask(o.task); return; }
      T.update();
    },
    key: e => {
      if (T.mode === "ple"){
        const t = cfg.tasks[T.task];
        if (e.key === "ArrowRight"){ e.preventDefault(); return loadTask(T.task + 1); }
        if (e.key === "ArrowLeft"){ e.preventDefault(); return loadTask(T.task - 1); }
        if (e.key === " " && !document.body.classList.contains("schueler") && T.step < t.steps.length){
          e.preventDefault(); T.step++; if (t.onStep) t.onStep(T, T.step); renderTask(); S.draw();
        }
      } else if (T.mode === "ent" && (cfg.id === "g-senkrecht" || cfg.id === "g-parallel")){
        if (e.key === "ArrowRight"){ e.preventDefault(); cfg.act(T, "knext"); T.update(); }
        if (e.key === "ArrowLeft"){ e.preventDefault(); cfg.act(T, "kprev"); T.update(); }
      }
    }
  };
  return T;
}

const named = (ctx, G, pts, col = K.text) => Object.entries(pts).forEach(([n, p]) => G.cross(ctx, p, n, col));

/* =============== 1 Strecke, Strahl, Gerade (Alltagsbilder & Magnet-Snap) =============== */
geoTopic({
  id: "g-linien", icon: "⟷", nav: "Strecke, Strahl, Gerade", cols: 26, rows: 14,
  title: "Strecke, Strahl, Gerade", sub: "Ziehe die Punkte. Wähle die Art oder vergleiche alle drei.",
  controls: `<div class="seg" data-k="kind"><button data-v="seg" aria-pressed="true">Strecke</button><button data-v="ray">Strahl</button><button data-v="line">Gerade</button><button data-v="all">Alle 3</button></div>
    <div class="results" data-r></div><div class="gbadge" data-h></div>`,
  chips: [{ k: "alltag", label: "🌍 Alltagsbilder", col: K.c3 }, { k: "test", label: "Punkt P prüfen", col: K.c1 }],
  init(T){
    const v = T.v = { kind: "seg", alltag: true, test: true, snapped: false };
    v.A = { x: 5, y: 5, snap: 0.5 };
    v.B = { x: 15, y: 9, snap: 0.5 };
    v.P = {
      x: 20, y: 11,
      constrain(x, y){
        const cx = clamp(x, 0, 26), cy = clamp(y, 0, 14);
        const f = foot(PT(cx, cy), v.A, v.B);
        if (V.len(V.sub(v.B, v.A)) > 0.2 && V.len(V.sub(PT(cx, cy), f)) < 0.55){
          v.snapped = true; return f;
        }
        v.snapped = false;
        return PT(Math.round(cx * 2) / 2, Math.round(cy * 2) / 2);
      }
    };
  },
  points: T => T.v.kind === "all" ? [] : [T.v.A, T.v.B].concat(T.v.test ? [T.v.P] : []),
  seg(T, k, val){ T.v[k] = val; },
  draw(ctx, G, T){
    const { A, B, P, kind, alltag, test, snapped } = T.v;
    if (kind === "all"){
      // Übersicht aller drei Linienarten mit Alltags-Symbol
      const rows = [
        { y: 11, k: "seg", t: "Strecke AB", sub: "2 Endpunkte · messbar (wie ein Seil)", c: K.solFinal, a: PT(5, 11), b: PT(17, 11) },
        { y: 7, k: "ray", t: "Strahl AB", sub: "1 Anfangspunkt · wie eine Taschenlampe →", c: K.c1, a: PT(5, 7), b: PT(14, 7) },
        { y: 3, k: "line", t: "Gerade g", sub: "0 Endpunkte · endlos wie eine Straße ↔", c: K.c3, a: PT(5, 3), b: PT(17, 3) }
      ];
      rows.forEach(r => {
        if (r.k === "ray" && alltag){
          const bx = G.X(r.a.x), by = G.Y(r.a.y);
          ctx.save(); ctx.fillStyle = "rgba(250,204,21,.12)";
          ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(G.X(27), by - 26); ctx.lineTo(G.X(27), by + 26); ctx.closePath(); ctx.fill(); ctx.restore();
        }
        G.line(ctx, r.a, r.b, r.k, r.c, r.k === "line" && alltag ? 8 : 4.5);
        if (r.k === "line" && alltag) G.line(ctx, r.a, r.b, "line", K.bg || "#0c1013", 1.8, [10, 10]);
        if (r.k === "seg" || r.k === "ray") G.cross(ctx, r.a, "A", r.c);
        if (r.k === "seg") G.cross(ctx, r.b, "B", r.c);
        if (r.k === "ray") G.cross(ctx, r.b, "B", r.c);
        G.txt(ctx, r.t, PT(11, r.y + 1.25), r.c, { size: 19, bg: true });
        G.txt(ctx, r.sub, PT(11, r.y - 1.25), K.muted, { size: 15, bg: true });
      });
      return;
    }
    const d = V.unit(V.sub(B, A)), L = V.len(V.sub(B, A));
    if (alltag && L > 0.2){
      if (kind === "seg"){
        // Holzpfosten & gespanntes Seil mit direktem cm-Maßband
        G.line(ctx, A, B, "seg", "rgba(250,204,21,.28)", 12);
        G.line(ctx, A, B, "seg", K.accent, 4.5);
        const mid = V.mul(V.add(A, B), 0.5), n = V.perp(d);
        G.txt(ctx, cm(L), V.add(mid, V.mul(n, 1.1)), K.solFinal, { size: 18, bg: true });
      } else if (kind === "ray"){
        // Taschenlampe + sanfter Lichtkegel
        const n = V.perp(d), far = V.add(A, V.mul(d, 40));
        ctx.save(); G.clip(ctx);
        ctx.fillStyle = "rgba(250,204,21,.12)";
        ctx.beginPath();
        ctx.moveTo(G.X(A.x), G.Y(A.y));
        ctx.lineTo(G.X(far.x + n.x * 5), G.Y(far.y + n.y * 5));
        ctx.lineTo(G.X(far.x - n.x * 5), G.Y(far.y - n.y * 5));
        ctx.closePath(); ctx.fill(); ctx.restore();
        G.line(ctx, A, B, "ray", K.c1, 4.5);
        G.txt(ctx, "🔦 Strahl geht weiter →", V.add(B, V.mul(d, 3)), K.c1, { size: 15, bg: true });
      } else {
        // Endlose Straße mit Mittelstreifen
        G.line(ctx, A, B, "line", "rgba(96,165,250,.22)", 18);
        G.line(ctx, A, B, "line", K.c3, 4);
        G.line(ctx, A, B, "line", "rgba(240,244,248,.65)", 1.5, [10, 10]);
        G.txt(ctx, "← endlos", V.add(A, V.mul(d, -2.8)), K.muted, { size: 14, bg: true });
        G.txt(ctx, "endlos →", V.add(B, V.mul(d, 2.8)), K.muted, { size: 14, bg: true });
      }
    } else {
      G.line(ctx, A, B, kind, K.accent, 4);
      if (kind !== "seg") G.txt(ctx, "unendlich →", V.add(B, V.mul(d, 2.5)), K.muted, { size: 14, dy: 22 });
      if (kind === "line") G.txt(ctx, "← unendlich", V.add(A, V.mul(d, -2.5)), K.muted, { size: 14, dy: 22 });
    }
    G.cross(ctx, A, "A", K.text, { drag: true });
    G.cross(ctx, B, "B", K.text, { drag: true });
    if (test) G.cross(ctx, P, "P", K.c1, { drag: true, snapped });
  },
  panel(T){
    const { A, B, P, kind, test } = T.v;
    const hEl = T.q("[data-h]");
    if (kind === "all"){
      T.q("[data-r]").innerHTML = res(K.solFinal, "Strecke AB", "2 Endpunkte") + res(K.c1, "Strahl AB", "1 Anfangspunkt") + res(K.c3, "Gerade g", "0 Endpunkte");
      hEl.className = "gbadge ok";
      hEl.textContent = "Merke: Strecke = Seil, Strahl = Licht, Gerade = Straße.";
      return;
    }
    const same = V.len(V.sub(B, A)) < 1e-6, L = V.len(V.sub(B, A));
    const nm = { seg: `Strecke <span class="ol">AB</span>`, ray: "Strahl AB", line: "Gerade AB" }[kind];
    let h = res(K.accent, "Name", nm) + res(K.text, "Endpunkte", { seg: "2 (A und B)", ray: "1 (Start bei A)", line: "keiner" }[kind]);
    h += kind === "seg" ? gSol(K.solFinal, "Länge", `${fmt(L)} Kästchen = ${cm(L)}`, true) : res(K.c3, "Länge", "unendlich lang");
    if (test && !same){
      const on = distToLine(P, A, B) < 0.08, t = V.dot(V.sub(P, A), V.sub(B, A)) / (L * L);
      const inK = on && (kind === "line" || (kind === "ray" && t >= -1e-4) || (t >= -1e-4 && t <= 1 + 1e-4));
      h += res(inK ? K.solFinal : K.c1, "Liegt P darauf?", inK ? "✓ ja, genau darauf!" : on ? "✗ auf der Verlängerung" : "✗ daneben");
      hEl.className = inK ? "gbadge ok" : "gbadge";
    } else hEl.className = "gbadge";
    T.q("[data-r]").innerHTML = h;
    hEl.textContent = same ? "Ziehe B von A weg." : { seg: "Kürzeste Linie zwischen A und B.", ray: "Startet bei A. Läuft durch B weiter.", line: "Geht links und rechts immer weiter." }[kind];
  },
  tasks: [
    { q: "Was für eine Linie ist das?", choices: ["Strecke", "Strahl", "Gerade"], correct: 1,
      steps: ["Links gibt es einen Anfangspunkt A.", "Rechts läuft die Linie immer weiter.", "Ergebnis: <b>Strahl</b>."],
      draw(ctx, G, s){ G.line(ctx, PT(4, 6), PT(14, 9), "ray", K.accent, 4); G.cross(ctx, PT(4, 6), "A"); G.cross(ctx, PT(14, 9), "B"); if (s >= 1) G.txt(ctx, "Anfangspunkt", PT(4, 6), K.c1, { dy: 26 }); } },
    { q: "Was für eine Linie ist das?", choices: ["Strecke", "Strahl", "Gerade"], correct: 2,
      steps: ["Es gibt keinen Endpunkt.", "Sie geht in beide Richtungen weiter: <b>Gerade</b>.", "Oft schreibt man ein kleines g."],
      draw(ctx, G, s){ G.line(ctx, PT(8, 4), PT(18, 10), "line", K.accent, 4); G.cross(ctx, PT(8, 4), "C"); G.cross(ctx, PT(18, 10), "D"); if (s >= 3) G.txt(ctx, "g", PT(21, 12.6), K.accent, { size: 26 }); } },
    { q: "Wie lang ist die Strecke <span class='ol'>EF</span>? (1 Kästchen = 0,5 cm)", choices: ["8 cm", "4 cm", "2 cm", "16 cm"], correct: 1,
      steps: ["8 Kästchen von E bis F.", "1 Kästchen = 0,5 cm.", "8 · 0,5 cm = <b>4 cm</b>."],
      draw(ctx, G, s){ G.line(ctx, PT(6, 7), PT(14, 7), "seg", K.accent, 4); G.cross(ctx, PT(6, 7), "E"); G.cross(ctx, PT(14, 7), "F");
        if (s >= 1) for (let i = 0; i < 8; i++) G.txt(ctx, String(i + 1), PT(6.5 + i, 7), K.c1, { dy: 22, size: 15, bg: false }); } },
    { q: "Welcher Punkt liegt auf der Strecke <span class='ol'>AB</span>?", choices: ["P", "Q", "R"], correct: 0,
      steps: ["P liegt zwischen A und B: ✓", "Q liegt nur auf der Verlängerung.", "R liegt daneben."],
      draw(ctx, G, s){ const A = PT(4, 4), B = PT(16, 10); if (s >= 2) G.line(ctx, A, B, "line", K.ref, 2, [8, 7]); G.line(ctx, A, B, "seg", K.accent, 4);
        named(ctx, G, { A, B }); G.cross(ctx, PT(10, 7), "P", K.c1); G.cross(ctx, PT(20, 12), "Q", K.c1); G.cross(ctx, PT(12, 4), "R", K.c1); } },
    { q: "Wie viele Strecken passen zwischen A, B und C?", choices: ["2", "3", "6", "1"], correct: 1,
      steps: ["Strecke <span class='ol'>AB</span>", "Strecke <span class='ol'>BC</span>", "Strecke <span class='ol'>CA</span> → <b>3 Strecken</b>."],
      draw(ctx, G, s){ const A = PT(5, 3), B = PT(19, 4), C = PT(11, 12); [[A, B], [B, C], [C, A]].slice(0, s).forEach(([p, q2]) => G.line(ctx, p, q2, "seg", K.accent, 4)); named(ctx, G, { A, B, C }); } },
    { q: "Ein Strahl startet in P und geht durch Q. Wo beginnt er?", choices: ["bei P", "bei Q", "nirgends"], correct: 0,
      steps: ["Er hat genau einen Anfangspunkt.", "Er startet bei P und geht durch Q.", "Strahl PQ ≠ Strahl QP!"],
      draw(ctx, G, s){ const P = PT(6, 5), Q = PT(12, 9); if (s >= 2) G.line(ctx, P, Q, "ray", K.accent, 4); if (s >= 3) G.line(ctx, Q, P, "ray", K.c3, 3, [10, 6]); G.cross(ctx, P, "P"); G.cross(ctx, Q, "Q"); } },
  ],
  heft: { title: "Strecke, Strahl und Gerade",
    text: `<p><b>Strecke <span class="ol">AB</span>:</b> <span class="mk">2 Endpunkte</span>. Länge messbar: |AB| = 3 cm.</p>
      <p><b>Strahl AB:</b> <span class="mk">1 Anfangspunkt</span> A. Läuft auf einer Seite weiter.</p>
      <p><b>Gerade g:</b> <span class="mk">0 Endpunkte</span>. Auf beiden Seiten unendlich.</p>`,
    svg: `<svg viewBox="0 0 320 230"><g stroke="#16202a" stroke-width="3" stroke-linecap="round" font-family="system-ui,sans-serif" font-size="18" font-weight="700" fill="#16202a">
      <line x1="40" y1="45" x2="200" y2="45"/><path d="M34 39l12 12M46 39l-12 12M194 39l12 12M206 39l-12 12"/><text x="30" y="30" stroke="none">A</text><text x="196" y="30" stroke="none">B</text><text x="225" y="51" stroke="none" fill="#1d4ed8">Strecke</text>
      <line x1="40" y1="120" x2="215" y2="120"/><path d="M34 114l12 12M46 114l-12 12M122 114l12 12M134 114l-12 12"/><text x="30" y="105" stroke="none">A</text><text x="124" y="105" stroke="none">B</text><path d="M215 120l-12-7v14z" stroke="none"/><text x="225" y="126" stroke="none" fill="#1d4ed8">Strahl</text>
      <line x1="20" y1="195" x2="215" y2="195"/><path d="M20 195l12-7v14zM215 195l-12-7v14z" stroke="none"/><text x="100" y="182" stroke="none">g</text><text x="225" y="201" stroke="none" fill="#1d4ed8">Gerade</text></g></svg>`,
    tip: "Zeichne mit Geodreieck. Punkte mit kleinem Kreuz ×." },
});

/* =============== 2 Zueinander senkrecht (Magnet-Snap 90° & Live-Geodreieck) =============== */
function perpDraw(ctx, G, A, B, P, k, prog = 1){
  const d = V.unit(V.sub(B, A)), F = foot(P, A, B);
  let n = V.unit(V.sub(P, F)); if (V.len(V.sub(P, F)) < 1e-9) n = V.perp(d);
  if (k === 2) G.geo(ctx, V.add(F, V.mul(d, -5)), n, d);
  if (k === 3){
    const startM = V.add(F, V.mul(d, -5));
    const curM = PT(lerp(startM.x, F.x, prog), lerp(startM.y, F.y, prog));
    G.geo(ctx, curM, n, d);
  }
  if (k >= 4){ G.line(ctx, F, P, "line", K.c3, 4); G.ra(ctx, F, d, n, K.solFinal); G.txt(ctx, "h ⊥ g", V.add(P, V.mul(n, 1.5)), K.c3, { dx: 30, bg: true }); }
  return F;
}
const PERP_STEPS = [
  "Gegeben: Gerade g und Punkt P.",
  "Rote Mittellinie des Geodreiecks auf g legen.",
  "An g entlang schieben bis zum Punkt P.",
  "An der langen Kante zeichnen: h ⊥ g."
];
geoTopic({
  id: "g-senkrecht", icon: "⊥", nav: "Zueinander senkrecht", cols: 26, rows: 14,
  title: "Zueinander senkrecht", sub: "Drehe Q – bei fast 90° schnappt der rechte Winkel ein.",
  controls: `<div class="gpresets">
      <button class="btn" data-act="lay_h">Waagerecht</button>
      <button class="btn" data-act="lay_s">Schräg</button>
      <button class="btn" data-act="lay_near">Fast 90°</button>
    </div>
    <div class="results" data-r></div><div class="gbadge" data-h></div>
    <div class="param"><div class="lblrow">Senkrechte durch P zeichnen</div>
    <div class="cstep"><button class="btn" data-act="kprev" aria-label="Schritt zurück">◀</button><span data-k>Schritt 0 von 4</span><button class="btn primary" data-act="knext" aria-label="nächster Schritt">▶</button></div></div>
    <div class="ctext" data-c></div>`,
  chips: [{ k: "geo", label: "📐 Geodreieck anlegen", col: K.nav }],
  init(T){
    const v = T.v = { k: 0, geo: false, snapped: false };
    v.A = { x: 3, y: 5, snap: 0.5 };
    v.B = { x: 23, y: 5, snap: 0.5 };
    v.P = { x: 11, y: 12, snap: 0.5 };
    v.Q = {
      x: 13.2, y: 1.5,
      constrain(x, y){
        const u = V.sub(v.B, v.A), F = foot(v.P, v.A, v.B);
        const cur = PT(clamp(x, 0.5, 25.5), clamp(y, 0.5, 13.5));
        const ang = angleDeg(u, V.sub(cur, v.P));
        if (Math.abs(ang - 90) < 4.5 && V.len(V.sub(cur, v.P)) > 1.2){
          // exakt auf die Senkrechte durch P schnappen
          const n = V.unit(V.sub(v.P, F));
          const proj = V.dot(V.sub(cur, F), n);
          v.snapped = true;
          return PT(clamp(F.x + n.x * proj, 0.5, 25.5), clamp(F.y + n.y * proj, 0.5, 13.5));
        }
        v.snapped = false;
        return cur;
      }
    };
  },
  points: T => T.v.k ? [T.v.A, T.v.B, T.v.P] : [T.v.A, T.v.B, T.v.P, T.v.Q],
  act(T, a){
    const v = T.v;
    if (a === "knext"){
      const nk = clamp(v.k + 1, 0, 4);
      v.k = nk;
      if (nk === 3) T.animate(620);
    } else if (a === "kprev"){
      v.k = clamp(v.k - 1, 0, 4);
    } else if (a === "lay_h"){
      v.k = 0; v.A.x = 3; v.A.y = 5; v.B.x = 23; v.B.y = 5; v.P.x = 11; v.P.y = 12; v.Q.x = 11; v.Q.y = 1.5; v.snapped = true;
    } else if (a === "lay_s"){
      v.k = 0; v.A.x = 3; v.A.y = 3; v.B.x = 23; v.B.y = 9; v.P.x = 10; v.P.y = 12;
      const F = foot(v.P, v.A, v.B), n = V.unit(V.sub(F, v.P));
      v.Q.x = F.x + n.x * 3.5; v.Q.y = F.y + n.y * 3.5; v.snapped = true;
    } else if (a === "lay_near"){
      v.k = 0; v.A.x = 3; v.A.y = 5; v.B.x = 23; v.B.y = 5; v.P.x = 11; v.P.y = 12; v.Q.x = 12.3; v.Q.y = 1.5; v.snapped = false; v.geo = true;
    }
  },
  draw(ctx, G, T){
    const { A, B, P, Q, k, geo } = T.v;
    const d = V.unit(V.sub(B, A));
    G.line(ctx, A, B, "line", K.accent, 4);
    G.txt(ctx, "g", V.add(B, V.mul(d, 1.8)), K.accent, { dy: 24, size: 22 });
    if (!k){
      G.line(ctx, P, Q, "line", K.c3, 4);
      const S = intersect(A, V.sub(B, A), P, V.sub(Q, P));
      const ang = angleDeg(V.sub(B, A), V.sub(Q, P));
      const ok = Math.abs(ang - 90) < 0.15;
      if (S){
        if (geo){
          let n = V.unit(V.sub(P, S)); if (V.dot(n, V.perp(d)) < 0) n = V.mul(n, -1);
          G.geo(ctx, S, V.perp(d), d);
        }
        if (ok){
          G.ra(ctx, S, V.sub(B, A), V.len(V.sub(P, S)) > 0.1 ? V.sub(P, S) : V.sub(Q, S), K.solFinal);
          G.txt(ctx, "g ⊥ h  (90°)", S, K.solFinal, { dx: 74, dy: 34, bg: true });
        } else {
          G.txt(ctx, fmt(Math.round(ang)) + "°", S, K.c2, { dx: 44, dy: 30, bg: true });
        }
      }
      G.cross(ctx, Q, "Q", K.c3, { drag: true, snapped: ok });
    } else perpDraw(ctx, G, A, B, P, k, T.prog());
    G.cross(ctx, A, "A", K.text, { drag: true });
    G.cross(ctx, B, "B", K.text, { drag: true });
    G.cross(ctx, P, "P", K.c3, { drag: true });
  },
  panel(T){
    const { A, B, P, Q, k } = T.v;
    const ang = angleDeg(V.sub(B, A), V.sub(Q, P)), ok = Math.abs(ang - 90) < 0.15;
    const hEl = T.q("[data-h]");
    T.q("[data-r]").innerHTML = k
      ? res(K.c3, "Konstruktion", `Schritt ${k} von 4`)
      : res(ok ? K.solFinal : K.c2, "Winkel", `${fmt(ok ? 90 : Math.round(ang))}°`) + gSol(ok ? K.solFinal : K.muted, "Senkrecht?", ok ? "✓ g ⊥ h" : "✗ noch schief", ok);
    hEl.className = ok && !k ? "gbadge ok" : Math.abs(ang - 90) < 10 && !k ? "gbadge warn" : "gbadge";
    hEl.textContent = k ? "Tipp: Rote Mittellinie auf g!" : ok ? "Eingerastet bei genau 90°." : Math.abs(ang - 90) < 10 ? "Fast! Zieh Q leicht zur Mitte." : "Ziehe Q, bis es bei 90° einrastet.";
    T.q("[data-k]").textContent = `Schritt ${k} von 4`;
    T.q("[data-c]").textContent = k ? PERP_STEPS[k - 1] : "";
  },
  tasks: [
    { q: "Welche Geraden sind zueinander senkrecht?", choices: ["a ⊥ b und c ⊥ d", "a ⊥ c", "b ⊥ d", "keine"], correct: 0,
      steps: ["a waagerecht, b senkrecht: rechter Winkel.", "c und d schräg – auch 90°.", "Also: a ⊥ b und c ⊥ d."],
      draw(ctx, G, s){ const L = { a: [PT(1, 4), PT(25, 4)], b: [PT(6, 1), PT(6, 13)], c: [PT(12, 2), PT(22, 12)], d: [PT(14, 12), PT(24, 2)] };
        Object.entries(L).forEach(([n, [p, q2]], i) => { G.line(ctx, p, q2, "line", [K.accent, K.c3, K.c4, K.c1][i], 3.5); G.txt(ctx, n, V.add(q2, PT(0.6, -0.6)), [K.accent, K.c3, K.c4, K.c1][i], { size: 22 }); });
        if (s >= 1) G.ra(ctx, PT(6, 4), PT(1, 0), PT(0, 1)); if (s >= 2) G.ra(ctx, PT(19, 9), PT(1, 1), PT(-1, 1)); } },
    { q: "Steht h senkrecht auf g?", choices: ["ja", "nein"], correct: 0,
      steps: ["Mittellinie vom Geodreieck auf g.", "Lange Kante liegt genau auf h.", "Also: <b>h ⊥ g</b>."],
      draw(ctx, G, s){ const A = PT(4, 3), B = PT(22, 9), S = PT(13, 6), d = V.unit(V.sub(B, A)), n = V.perp(d);
        G.line(ctx, A, B, "line", K.accent, 4); G.line(ctx, S, V.add(S, n), "line", K.c3, 4); G.txt(ctx, "g", PT(24, 9.7), K.accent, { size: 24 }); G.txt(ctx, "h", V.add(S, V.mul(n, 6.5)), K.c3, { size: 24, dx: 20 });
        if (s >= 1) G.geo(ctx, S, n, d); if (s >= 3) G.ra(ctx, S, d, n, K.solFinal); } },
    { q: "Steht h senkrecht auf g?", choices: ["ja", "nein"], correct: 1,
      steps: ["Mittellinie auf g legen.", "Man sieht sofort den Spalt an der Kante.", "Winkel etwa 82°. Also: <b>nein</b>."],
      draw(ctx, G, s){ const A = PT(3, 4), B = PT(23, 4), S = PT(13, 4); G.line(ctx, A, B, "line", K.accent, 4); G.line(ctx, S, PT(14.4, 14), "line", K.c3, 4);
        G.txt(ctx, "g", PT(24.5, 4.8), K.accent, { size: 24 }); G.txt(ctx, "h", PT(14.8, 12.8), K.c3, { size: 24, dx: 18 });
        if (s >= 1) G.geo(ctx, S, PT(0, 1), PT(1, 0)); if (s >= 3) G.txt(ctx, "≈ 82°", S, K.c2, { dx: 46, dy: -40, bg: true }); } },
    { q: "Zwei senkrechte Geraden schneiden sich. Wie viele rechte Winkel entstehen?", choices: ["1", "2", "4"], correct: 2,
      steps: ["Oben rechts: 90°.", "Oben links und unten rechts: 90°.", "Unten links auch → <b>4 rechte Winkel</b>."],
      draw(ctx, G, s){ const S = PT(13, 7); G.line(ctx, PT(2, 7), PT(24, 7), "line", K.accent, 4); G.line(ctx, PT(13, 1), PT(13, 13), "line", K.c3, 4);
        const q4 = [[PT(1, 0), PT(0, 1)], [PT(-1, 0), PT(0, 1)], [PT(1, 0), PT(0, -1)], [PT(-1, 0), PT(0, -1)]];
        q4.slice(0, s === 1 ? 1 : s === 2 ? 3 : s >= 3 ? 4 : 0).forEach(([u, v]) => G.ra(ctx, S, u, v, K.solFinal)); } },
    { q: "Zeichnet die Senkrechte zu g durch P.", hint: "Tippt Schritt für Schritt weiter.",
      steps: PERP_STEPS.slice(1),
      draw(ctx, G, s){ const A = PT(3, 3), B = PT(23, 8), P = PT(10, 12); G.line(ctx, A, B, "line", K.accent, 4); G.txt(ctx, "g", PT(24.3, 8.9), K.accent, { size: 24 }); perpDraw(ctx, G, A, B, P, s + 1); G.cross(ctx, P, "P", K.c3); } },
    { q: "Wo findet ihr rechte Winkel im Raum?", hint: "Erst sammeln, dann zeigen.",
      steps: ["Tafelkanten.", "Fenster- und Türrahmen.", "Heftlinien und Heftrand."],
      draw(ctx, G, s){ ctx.save(); ctx.strokeStyle = K.text; ctx.lineWidth = 4; ctx.strokeRect(G.X(6), G.Y(12), 14 * G.s, 9 * G.s); ctx.strokeStyle = K.muted; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(G.X(13), G.Y(12)); ctx.lineTo(G.X(13), G.Y(3)); ctx.moveTo(G.X(6), G.Y(7.5)); ctx.lineTo(G.X(20), G.Y(7.5)); ctx.stroke(); ctx.restore();
        G.txt(ctx, "Fenster", PT(13, 12.8), K.muted); if (s >= 1){ G.ra(ctx, PT(6, 3), PT(1, 0), PT(0, 1), K.solFinal); G.ra(ctx, PT(13, 7.5), PT(1, 0), PT(0, 1), K.solFinal); } } },
  ],
  heft: { title: "Zueinander senkrecht",
    text: `<p>Zwei Geraden sind <b>senkrecht</b> bei einem <span class="mk">rechten Winkel (90°)</span>.</p>
      <p>Man schreibt: <b>g ⊥ h</b>.</p>
      <p>Geodreieck: <b>rote Mittellinie</b> auf g legen.</p>`,
    svg: `<svg viewBox="0 0 300 230"><g stroke-linecap="round" font-family="system-ui,sans-serif" font-weight="700" font-size="20">
      <line x1="20" y1="150" x2="280" y2="150" stroke="#16202a" stroke-width="3"/><line x1="150" y1="15" x2="150" y2="215" stroke="#1d4ed8" stroke-width="3"/>
      <path d="M150 128h22v22" fill="none" stroke="#c81e3a" stroke-width="2.5"/><circle cx="161" cy="139" r="3" fill="#c81e3a"/>
      <text x="262" y="140" fill="#16202a">g</text><text x="158" y="32" fill="#1d4ed8">h</text><text x="190" y="105" fill="#c81e3a">90°</text><text x="30" y="40" fill="#16202a">g ⊥ h</text></g></svg>`,
    tip: "Markiere 90° immer mit Bogen und Punkt." },
});

/* =============== 3 Zueinander parallel (Mittelgriff, Magnet-Snap & Schienen) =============== */
function parDraw(ctx, G, A, B, P, k, prog = 1){
  const d = V.unit(V.sub(B, A)), F = foot(P, A, B), dist = V.len(V.sub(P, F));
  const nn = dist > 1e-9 ? V.unit(V.sub(F, P)) : V.perp(d);
  if (dist > 7.5){ G.txt(ctx, "P ist zu weit weg (max. 7 Kästchen)", P, K.c2, { dy: 36, bg: true }); return; }
  const hlLine = Math.abs(dist - Math.round(dist)) < 1e-3 ? Math.round(dist) : undefined;
  if (k === 2) G.geo(ctx, F, d, V.mul(nn, -1));
  if (k === 3){
    const curM = PT(lerp(F.x, P.x, prog), lerp(F.y, P.y, prog));
    G.geo(ctx, curM, d, nn, { hl: hlLine });
  }
  if (k >= 4){ G.line(ctx, P, V.add(P, d), "line", K.c3, 4); G.txt(ctx, "h ∥ g", V.add(P, V.mul(d, 6)), K.c3, { dy: -24, bg: true }); }
}
const PAR_STEPS = [
  "Gegeben: Gerade g und Punkt P.",
  "Lange Kante des Geodreiecks auf g legen.",
  "Schieben bis P. Eine Hilfslinie bleibt auf g.",
  "An der langen Kante zeichnen: h ∥ g."
];
geoTopic({
  id: "g-parallel", icon: "∥", nav: "Zueinander parallel", cols: 26, rows: 14,
  title: "Zueinander parallel", sub: "Schiebe die Mitte parallel oder drehe D bis es einrastet.",
  controls: `<div class="gpresets">
      <button class="btn" data-act="par_h">Waagerecht</button>
      <button class="btn" data-act="par_s">Schräg</button>
      <button class="btn" data-act="par_near">Fast parallel</button>
    </div>
    <div class="results" data-r></div><div class="gbadge" data-h></div>
    <div class="param"><div class="lblrow">Parallele durch P zeichnen</div>
    <div class="cstep"><button class="btn" data-act="kprev" aria-label="Schritt zurück">◀</button><span data-k>Schritt 0 von 4</span><button class="btn primary" data-act="knext" aria-label="nächster Schritt">▶</button></div></div>
    <div class="ctext" data-c></div>`,
  chips: [{ k: "rails", label: "🚆 Schienen", col: K.c1 }],
  init(T){
    const v = T.v = { k: 0, rails: true, snapped: false };
    v.A = { x: 2, y: 4, snap: 0.5 };
    v.B = { x: 24, y: 4, snap: 0.5 };
    v.C = { x: 5, y: 10, snap: 0.5 };
    v.D = {
      x: 21, y: 11.2,
      constrain(x, y){
        const u = V.sub(v.B, v.A);
        const cur = PT(clamp(x, 0.5, 25.5), clamp(y, 0.5, 13.5));
        const ang = angleDeg(u, V.sub(cur, v.C));
        if (ang < 4 && V.len(V.sub(cur, v.C)) > 1.5){
          const du = V.unit(u);
          const proj = V.dot(V.sub(cur, v.C), du);
          v.snapped = true;
          return PT(clamp(v.C.x + du.x * proj, 0.5, 25.5), clamp(v.C.y + du.y * proj, 0.5, 13.5));
        }
        v.snapped = false;
        return cur;
      }
    };
    v.M = {
      x: 13, y: 10.6,
      onStart(x, y){ this._ox = x; this._oy = y; this._c0 = PT(v.C.x, v.C.y); this._d0 = PT(v.D.x, v.D.y); },
      constrain(x, y){
        const dx = Math.round((x - this._ox) * 2) / 2, dy = Math.round((y - this._oy) * 2) / 2;
        return PT(this._c0.x + dx, this._c0.y + dy);
      },
      apply(nx, ny){
        const dx = nx - this._c0.x, dy = ny - this._c0.y;
        v.C.x = clamp(this._c0.x + dx, 0.5, 25.5); v.C.y = clamp(this._c0.y + dy, 0.5, 13.5);
        v.D.x = clamp(this._d0.x + dx, 0.5, 25.5); v.D.y = clamp(this._d0.y + dy, 0.5, 13.5);
      }
    };
  },
  points: T => {
    const v = T.v;
    v.M.x = (v.C.x + v.D.x) / 2; v.M.y = (v.C.y + v.D.y) / 2;
    return v.k ? [v.A, v.B, v.C] : [v.A, v.B, v.C, v.D, v.M];
  },
  act(T, a){
    const v = T.v;
    if (a === "knext"){
      v.k = clamp(v.k + 1, 0, 4);
      if (v.k === 3) T.animate(620);
    } else if (a === "kprev"){
      v.k = clamp(v.k - 1, 0, 4);
    } else if (a === "par_h"){
      v.k = 0; v.A.x = 2; v.A.y = 4; v.B.x = 24; v.B.y = 4; v.C.x = 5; v.C.y = 10; v.D.x = 21; v.D.y = 10; v.snapped = true;
    } else if (a === "par_s"){
      v.k = 0; v.A.x = 2; v.A.y = 2; v.B.x = 22; v.B.y = 7; v.C.x = 4; v.C.y = 8; v.D.x = 20; v.D.y = 12; v.snapped = true;
    } else if (a === "par_near"){
      v.k = 0; v.A.x = 2; v.A.y = 4; v.B.x = 24; v.B.y = 4; v.C.x = 5; v.C.y = 10; v.D.x = 21; v.D.y = 11.4; v.snapped = false;
    }
  },
  draw(ctx, G, T){
    const { A, B, C, D, k, rails } = T.v;
    const u = V.sub(B, A), du = V.unit(u);
    G.line(ctx, A, B, "line", K.accent, 4);
    G.txt(ctx, "g", V.add(B, V.mul(du, 1.5)), K.accent, { dy: 24, size: 22 });
    if (!k){
      const v = V.sub(D, C), dv = V.unit(v);
      const isPar = angleDeg(u, v) < 0.15;
      // Bahnschwellen bei Parallelität
      if (isPar && rails){
        ctx.save(); G.clip(ctx); ctx.strokeStyle = "rgba(250,204,21,.34)"; ctx.lineWidth = 4;
        for (let t = -8; t <= 34; t += 2.2){
          const p = V.add(A, V.mul(du, t)), f = foot(p, C, D);
          ctx.beginPath(); ctx.moveTo(G.X(p.x), G.Y(p.y)); ctx.lineTo(G.X(f.x), G.Y(f.y)); ctx.stroke();
        }
        ctx.restore();
      }
      G.line(ctx, C, D, "line", K.c3, 4);
      G.txt(ctx, "h", V.add(D, V.mul(dv, 1.5)), K.c3, { dy: -24, size: 22 });
      // Zwei Live-Breitenmesser links und rechts
      const pL = V.add(A, V.mul(u, 0.2)), fL = foot(pL, C, D), dL = V.len(V.sub(fL, pL));
      const pR = V.add(A, V.mul(u, 0.8)), fR = foot(pR, C, D), dR = V.len(V.sub(fR, pR));
      const bc = isPar ? K.solFinal : K.c2;
      [[pL, fL, dL], [pR, fR, dR]].forEach(([p, f, dist]) => {
        if (dist > 0.2){
          G.line(ctx, p, f, "seg", bc, 2.8, isPar ? [] : [6, 5]);
          if (isPar) G.ra(ctx, p, u, V.sub(f, p), K.solFinal);
          G.txt(ctx, cm(dist), V.mul(V.add(p, f), 0.5), bc, { dx: 34, size: 15, bg: true });
        }
      });
      if (!isPar){
        const S = intersect(A, u, C, v);
        if (S && S.x >= 0 && S.x <= 26 && S.y >= 0 && S.y <= 14){
          G.cross(ctx, S, "S", K.c2);
        }
      }
      const mid = PT((C.x + D.x) / 2, (C.y + D.y) / 2);
      G.knob(ctx, mid, K.c3, "Schieben");
      G.cross(ctx, D, "D", K.c3, { drag: true, snapped: isPar });
      G.cross(ctx, C, "C", K.c3, { drag: true });
    } else {
      parDraw(ctx, G, A, B, C, k, T.prog());
      G.cross(ctx, C, "P", K.c3, { drag: true });
    }
    G.cross(ctx, A, "A", K.text, { drag: true });
    G.cross(ctx, B, "B", K.text, { drag: true });
  },
  panel(T){
    const { A, B, C, D, k } = T.v, u = V.sub(B, A), v = V.sub(D, C);
    const isPar = angleDeg(u, v) < 0.15, ang = angleDeg(u, v);
    const dL = V.len(V.sub(foot(V.add(A, V.mul(u, 0.2)), C, D), V.add(A, V.mul(u, 0.2))));
    const dR = V.len(V.sub(foot(V.add(A, V.mul(u, 0.8)), C, D), V.add(A, V.mul(u, 0.8))));
    const dist = distToLine(C, A, B), hEl = T.q("[data-h]");
    T.q("[data-r]").innerHTML = k
      ? res(K.c3, "Konstruktion", `Schritt ${k} von 4`) + res(K.c1, "Abstand P zu g", cm(dist))
      : gSol(isPar ? K.solFinal : K.c2, "Parallel?", isPar ? "✓ ja: g ∥ h" : `✗ ${fmt(Math.round(ang))}° schief`, isPar)
        + res(isPar ? K.solFinal : K.c1, "Breite links / rechts", `${cm(dL)} / ${cm(dR)}`);
    hEl.className = isPar && !k ? "gbadge ok" : !isPar && !k ? "gbadge warn" : "gbadge";
    hEl.textContent = k ? "Hilfslinie bleibt immer auf g." : isPar ? "Überall gleich breit → wie Schienen!" : "Die Abstände sind verschieden – dreh D.";
    T.q("[data-k]").textContent = `Schritt ${k} von 4`;
    T.q("[data-c]").textContent = k ? PAR_STEPS[k - 1] : "";
  },
  tasks: [
    { q: "Welche Geraden sind zueinander parallel?", choices: ["a ∥ c", "a ∥ b", "b ∥ d", "keine"], correct: 0,
      steps: ["a und c laufen gleich steil.", "Abstand ist zweimal gleich groß.", "Also <b>a ∥ c</b>."],
      draw(ctx, G, s){ const L = { a: [PT(1, 2), PT(13, 6)], b: [PT(2, 12), PT(24, 9)], c: [PT(5, 1), PT(17, 5)], d: [PT(2, 9), PT(24, 13)] };
        Object.entries(L).forEach(([n, [p, q2]], i) => G.line(ctx, p, q2, "line", [K.accent, K.c3, K.c4, K.c1][i], 3.5));
        G.txt(ctx, "a", PT(20, 9.5), K.accent, { size: 22 }); G.txt(ctx, "c", PT(23, 6.5), K.c4, { size: 22 }); G.txt(ctx, "b", PT(4, 12.8), K.c3, { size: 22 }); G.txt(ctx, "d", PT(4, 10.6), K.c1, { size: 22 });
        if (s >= 2) for (const x of [7, 16]){ const p = PT(x, 2 + (x - 1) / 3), f = foot(p, PT(5, 1), PT(17, 5)); G.line(ctx, p, f, "seg", K.text, 2.5, [5, 4]); } } },
    { q: "Zeichnet die Parallele zu g durch P.", hint: "Tippt Schritt für Schritt weiter.", steps: PAR_STEPS.slice(1),
      draw(ctx, G, s){ const A = PT(2, 3), B = PT(24, 5), P = PT(10, 9); G.line(ctx, A, B, "line", K.accent, 4); G.txt(ctx, "g", PT(24.5, 6), K.accent, { size: 24 }); parDraw(ctx, G, A, B, P, s + 1); G.cross(ctx, P, "P", K.c3); } },
    { q: "Können sich parallele Geraden schneiden?", choices: ["ja", "nein"], correct: 1,
      steps: ["Überall gleicher Abstand.", "Sie kommen sich nie näher.", "Sie schneiden sich <b>nie</b>."],
      draw(ctx, G, s){ G.line(ctx, PT(0, 5), PT(26, 5), "line", K.accent, 4); G.line(ctx, PT(0, 9), PT(26, 9), "line", K.c3, 4);
        if (s >= 1) for (const x of [4, 13, 22]){ G.line(ctx, PT(x, 5), PT(x, 9), "seg", K.c1, 2.5, [5, 4]); G.txt(ctx, "2 cm", PT(x, 7), K.c1, { dx: 30, size: 15 }); } } },
    { q: "Es gilt g ∥ h und h ∥ k. Was gilt für g und k?", choices: ["g ∥ k", "g ⊥ k", "schneiden sich"], correct: 0,
      steps: ["g hat dieselbe Richtung wie h.", "k auch.", "Also: <b>g ∥ k</b>."],
      draw(ctx, G){ [[3, K.accent, "g"], [7, K.c3, "h"], [11, K.c4, "k"]].forEach(([y, c, n]) => { G.line(ctx, PT(0, y - 1), PT(26, y + 1), "line", c, 4); G.txt(ctx, n, PT(24, y + 1.6), c, { size: 22 }); }); } },
    { q: "g ⊥ a und h ⊥ a. Was gilt für g und h?", choices: ["g ⊥ h", "g ∥ h", "nichts"], correct: 1,
      steps: ["Beide stehen senkrecht auf a.", "Also laufen beide gleich: <b>g ∥ h</b>."],
      draw(ctx, G, s){ G.line(ctx, PT(0, 4), PT(26, 4), "line", K.text, 4); G.txt(ctx, "a", PT(25, 4.8), K.text, { size: 22 });
        G.line(ctx, PT(8, 4), PT(8, 13), "line", K.accent, 4); G.line(ctx, PT(17, 4), PT(17, 13), "line", K.c3, 4); G.txt(ctx, "g", PT(8, 13), K.accent, { dx: 16, dy: 10, size: 22 }); G.txt(ctx, "h", PT(17, 13), K.c3, { dx: 16, dy: 10, size: 22 });
        if (s >= 1) G.ra(ctx, PT(8, 4), PT(1, 0), PT(0, 1)); if (s >= 2) G.ra(ctx, PT(17, 4), PT(1, 0), PT(0, 1)); } },
    { q: "Wo seht ihr parallele Linien?", hint: "Erst sammeln, dann zeigen.", steps: ["Linien im Heft", "Bahnschienen, Zebrastreifen", "Tür- und Tafelkanten"],
      draw(ctx, G){ for (let i = 0; i < 6; i++) G.line(ctx, PT(5 + i * 3, 2), PT(5 + i * 3, 12), "seg", K.text, 14); G.txt(ctx, "Zebrastreifen", PT(13, 13), K.muted); } },
  ],
  heft: { title: "Zueinander parallel",
    text: `<p>Zwei Geraden sind <b>parallel</b>, wenn sie <span class="mk">überall den gleichen Abstand</span> haben.</p>
      <p>Sie <b>schneiden sich nie</b>. Zeichen: <b>g ∥ h</b>.</p>
      <p>Geodreieck: <b>Hilfslinie</b> bleibt auf g.</p>`,
    svg: `<svg viewBox="0 0 300 200"><g font-family="system-ui,sans-serif" font-weight="700" font-size="20" stroke-linecap="round">
      <line x1="15" y1="60" x2="285" y2="60" stroke="#1d4ed8" stroke-width="3"/><line x1="15" y1="140" x2="285" y2="140" stroke="#16202a" stroke-width="3"/>
      <g stroke="#c81e3a" stroke-width="2" stroke-dasharray="6 5"><line x1="70" y1="60" x2="70" y2="140"/><line x1="220" y1="60" x2="220" y2="140"/></g>
      <text x="268" y="50" fill="#1d4ed8">h</text><text x="268" y="168" fill="#16202a">g</text><text x="80" y="106" fill="#c81e3a" font-size="16">2 cm</text><text x="230" y="106" fill="#c81e3a" font-size="16">2 cm</text><text x="115" y="30" fill="#16202a">g ∥ h</text></g></svg>`,
    tip: "Abstand immer senkrecht messen." },
});

/* =============== 4 Quadratgitter / Koordinaten (direkt ziehbare Punkte + Vorlagen) =============== */
function axes(ctx, G, nx, ny){
  ctx.save();
  arrow(ctx, G.X(0), G.Y(0), G.X(nx) + 18, G.Y(0), K.c3, 3, 12);
  arrow(ctx, G.X(0), G.Y(0), G.X(0), G.Y(ny) - 18, K.c1, 3, 12);
  ctx.fillStyle = K.text; ctx.font = `700 ${clamp(G.s * 0.48, 13, 17)}px ${FONT}`;
  ctx.textAlign = "center"; ctx.textBaseline = "top";
  for (let i = 0; i <= nx; i++) ctx.fillText(String(i), G.X(i), G.Y(0) + 6);
  ctx.textAlign = "right"; ctx.textBaseline = "middle";
  for (let j = 1; j <= ny; j++) ctx.fillText(String(j), G.X(0) - 8, G.Y(j));
  ctx.font = `800 ${clamp(G.s * 0.56, 14, 20)}px ${FONT}`;
  ctx.fillStyle = K.c3; ctx.textAlign = "right"; ctx.textBaseline = "bottom"; ctx.fillText("x (rechts)", G.X(nx) + 18, G.Y(0) - 8);
  ctx.fillStyle = K.c1; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText("y (hoch)", G.X(0) + 10, G.Y(ny) - 6);
  ctx.restore();
}
function walk(ctx, G, p){
  if (p.x > 0) arrow(ctx, G.X(0), G.Y(0) - 3, G.X(p.x), G.Y(0) - 3, K.c3, 4, 13);
  if (p.y > 0) arrow(ctx, G.X(p.x), G.Y(0), G.X(p.x), G.Y(p.y), K.c1, 4, 13);
}
const gpoly = (ctx, G, pts, col, close = true) => {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.lineJoin = "round";
  ctx.fillStyle = "rgba(61,220,132,.10)";
  ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(G.X(p.x), G.Y(p.y)) : ctx.moveTo(G.X(p.x), G.Y(p.y)));
  if (close){ ctx.closePath(); ctx.fill(); }
  ctx.stroke(); ctx.restore();
};
const crd = p => `(${fmt(p.x)} | ${fmt(p.y)})`;
geoTopic({
  id: "g-koord", icon: "⌗", nav: "Quadratgitter", cols: 14, rows: 10, padL: 34, padB: 30, padR: 56, fill: false,
  title: "Quadratgitter: Punkte finden", sub: "Tippe ins Gitter oder ziehe Punkte an einen neuen Ort.",
  controls: `<div class="gpresets">
      <button class="btn" data-act="house">🏠 Haus</button>
      <button class="btn" data-act="boat">⛵ Boot</button>
      <button class="btn" data-act="star">⭐ Pfeil</button>
      <button class="btn" data-act="clear">🗑 Löschen</button>
    </div>
    <div class="results" data-r></div><div class="gbadge" data-h></div>`,
  chips: [{ k: "connect", label: "Punkte verbinden", col: K.accent }, { k: "walk", label: "Weg zeigen", col: K.c3 }],
  init(T){ T.v = { pts: [PT(3, 2), PT(7, 5)].map((p, i) => Object.assign(p, { n: LETTERS[i], snap: 1 })), connect: true, walk: true, n: 2 }; },
  points: T => T.v.pts,
  tap(T, x, y){
    const p = PT(Math.round(x), Math.round(y)); if (p.x < 0 || p.y < 0 || p.x > 14 || p.y > 10) return;
    const i = T.v.pts.findIndex(q2 => q2.x === p.x && q2.y === p.y);
    if (i >= 0) T.v.pts.splice(i, 1);
    else { p.n = LETTERS[T.v.n++ % 26]; p.snap = 1; T.v.pts.push(p); }
  },
  act(T, a){
    const load = arr => { T.v.pts = arr.map(([x, y], i) => ({ x, y, n: LETTERS[i], snap: 1 })); T.v.n = arr.length; };
    if (a === "clear"){ T.v.pts = []; T.v.n = 0; }
    if (a === "house") load([[2, 1], [7, 1], [7, 5], [4.5, 8], [2, 5]]);
    if (a === "boat") load([[2, 3], [10, 3], [8, 1], [4, 1]]);
    if (a === "star") load([[2, 4], [8, 4], [8, 2], [12, 5], [8, 8], [8, 6], [2, 6]]);
  },
  draw(ctx, G, T){
    axes(ctx, G, 14, 10); const P = T.v.pts;
    if (T.v.connect && P.length > 1) gpoly(ctx, G, P, K.accent, P.length > 2);
    if (T.v.walk && P.length){
      const lp = P[P.length - 1];
      walk(ctx, G, lp);
      ctx.save(); ctx.setLineDash([5, 5]); ctx.strokeStyle = K.c1; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(G.X(0), G.Y(lp.y)); ctx.lineTo(G.X(lp.x), G.Y(lp.y)); ctx.stroke(); ctx.restore();
    }
    P.forEach((p, i) => G.cross(ctx, p, `${p.n}${crd(p)}`, i === P.length - 1 ? K.c1 : K.text, { drag: true }));
  },
  panel(T){
    const P = T.v.pts, l = P[P.length - 1];
    T.q("[data-r]").innerHTML = P.length ? P.map(p => res(p === l ? K.c1 : K.text, "Punkt " + p.n, p.n + crd(p))).join("") : res(K.muted, "Punkte", "Tippe ins Gitter!");
    T.q("[data-h]").innerHTML = l ? `<b>${l.n}${crd(l)}:</b> erst <b style="color:var(--c3)">${fmt(l.x)} rechts</b>, dann <b style="color:var(--c1)">${fmt(l.y)} hoch</b>.` : "Erst nach rechts (blau), dann nach oben (gelb).";
  },
  tasks: [
    { q: "Welche Koordinaten hat A?", choices: ["A(4 | 2)", "A(2 | 4)", "A(4 | 4)", "A(2 | 2)"], correct: 0,
      steps: ["Start bei (0 | 0).", "4 nach rechts.", "2 nach oben → <b>A(4 | 2)</b>."],
      draw(ctx, G, s){ axes(ctx, G, 14, 10); const A = PT(4, 2); if (s >= 2) arrow(ctx, G.X(0), G.Y(0) - 3, G.X(4), G.Y(0) - 3, K.c3, 4, 13); if (s >= 3) arrow(ctx, G.X(4), G.Y(0), G.X(4), G.Y(2), K.c1, 4, 13); G.cross(ctx, A, "A", K.c1); G.cross(ctx, PT(2, 6), "B"); G.cross(ctx, PT(9, 5), "C"); } },
    { q: "Jonas sagt: „B ist (3 | 6).“ Was stimmt nicht?", choices: ["Werte vertauscht", "falsch gezählt", "alles richtig"], correct: 0,
      steps: ["B ist 6 rechts, 3 hoch.", "Richtig: <b>B(6 | 3)</b>.", "Erst rechts, dann hoch!"],
      draw(ctx, G, s){ axes(ctx, G, 14, 10); const B = PT(6, 3); if (s >= 1) walk(ctx, G, B); G.cross(ctx, B, "B", K.c1); if (s >= 3) G.cross(ctx, PT(3, 6), "(3|6)", K.c2); } },
    { q: "Tippt auf P(7 | 3)!", hint: "Tippt direkt ins Gitter.",
      steps: ["7 nach rechts …", "… 3 nach oben → P(7 | 3)."],
      tap(T, x, y){ const p = PT(Math.round(x), Math.round(y)); T.ts.tp = p; T.feedback(p.x === 7 && p.y === 3, p.x === 7 && p.y === 3 ? "✓ Richtig! P(7 | 3)" : `✗ Das ist (${p.x} | ${p.y}).`); },
      draw(ctx, G, s, T){ axes(ctx, G, 14, 10); if (T.ts.tp) G.cross(ctx, T.ts.tp, `(${T.ts.tp.x}|${T.ts.tp.y})`, T.fbc === "ok" ? K.accent : K.c2); if (s >= 1) walk(ctx, G, PT(7, s >= 2 ? 3 : 0)); if (s >= 2) G.cross(ctx, PT(7, 3), "P", K.c1); } },
    { q: "P(2|2), Q(8|2), R(8|8), S(2|8). Welche Figur?", choices: ["Rechteck", "Quadrat", "Dreieck"], correct: 1,
      steps: ["P und Q eintragen.", "R und S eintragen.", "Alle Seiten 6 lang, 90° → <b>Quadrat</b>."],
      draw(ctx, G, s){ axes(ctx, G, 14, 10); const L = [PT(2, 2), PT(8, 2), PT(8, 8), PT(2, 8)]; if (s >= 3) gpoly(ctx, G, L, K.accent); L.slice(0, s >= 2 ? 4 : s >= 1 ? 2 : 0).forEach((p, i) => G.cross(ctx, p, "PQRS"[i], K.c1)); } },
    { q: "Haus: A(1|1), B(6|1), C(6|5), D(3,5|8), E(1|5). Wie viele Ecken?", choices: ["4", "5", "6"], correct: 1,
      steps: ["A, B, C eintragen.", "D(3,5|8) und E eintragen.", "Verbinden → <b>5 Ecken</b>."],
      draw(ctx, G, s){ axes(ctx, G, 14, 10); const L = [PT(1, 1), PT(6, 1), PT(6, 5), PT(3.5, 8), PT(1, 5)]; if (s >= 3) gpoly(ctx, G, L, K.accent); L.slice(0, s >= 2 ? 5 : s >= 1 ? 3 : 0).forEach((p, i) => G.cross(ctx, p, "ABCDE"[i], K.c1)); } },
    { q: "Welcher Punkt liegt ganz unten auf der x-Achse?", choices: ["(0 | 5)", "(5 | 0)", "(5 | 5)"], correct: 1,
      steps: ["Unten geht man 0 hoch.", "Also: <b>(5 | 0)</b>."],
      draw(ctx, G, s){ axes(ctx, G, 14, 10); if (s >= 2) G.cross(ctx, PT(5, 0), "(5|0)", K.accent); if (s >= 3) G.cross(ctx, PT(0, 5), "(0|5)", K.c1); } },
  ],
  heft: { title: "Punkte im Quadratgitter",
    text: `<p><b>P(3 | 2)</b>: erst <span class="mk">3 nach rechts</span>, dann <span class="mk">2 nach oben</span>.</p>
      <p>Startpunkt ist O(0 | 0).</p><p>Merke: <b>Erst rechts, dann hoch!</b></p>`,
    svg: `<svg viewBox="0 0 260 220"><g font-family="system-ui,sans-serif" font-weight="700" font-size="15" stroke-linecap="round">
      <path d="M30 190H240M30 190V15" stroke="#16202a" stroke-width="2.5" fill="none"/><path d="M240 190l-10-5v10zM30 15l-5 10h10z" fill="#16202a"/>
      ${[1, 2, 3, 4, 5].map(i => `<text x="${30 + i * 36}" y="208" text-anchor="middle" fill="#16202a">${i}</text><text x="20" y="${195 - i * 34}" text-anchor="end" fill="#16202a">${i}</text>`).join("")}
      <line x1="30" y1="186" x2="138" y2="186" stroke="#1d4ed8" stroke-width="3"/><line x1="138" y1="190" x2="138" y2="122" stroke="#c81e3a" stroke-width="3"/>
      <path d="M132 116l12 12M144 116l-12 12" stroke="#16202a" stroke-width="3"/><text x="148" y="112" font-size="18" fill="#16202a">P(3 | 2)</text>
      <text x="62" y="178" fill="#1d4ed8">3 rechts</text><text x="146" y="164" fill="#c81e3a">2 hoch</text><text x="14" y="212" fill="#16202a">O</text></g></svg>`,
    tip: "Achsen mit x und y beschriften." },
});

/* =============== 5 Entfernung und Abstand (Fluss & Haus, farbiges Maßband & Snap) =============== */
geoTopic({
  id: "g-abstand", icon: "↕", nav: "Entfernung und Abstand", cols: 26, rows: 14,
  title: "Entfernung und Abstand", sub: "Ziehe Q am Ufer entlang. Welcher Weg vom Haus ist am kürzesten?",
  controls: `<div class="results" data-r></div><div class="gbadge" data-h></div>`,
  chips: [
    { k: "show", label: "Abstand zeigen", col: K.c1 },
    { k: "fan", label: "📏 Wege vergleichen", col: K.c3 },
    { k: "fluss", label: "🌊 Fluss & Haus", col: K.nav }
  ],
  init(T){
    const v = T.v = { A: PT(2, 4), B: PT(24, 5.5), P: PT(10, 12), show: false, fan: false, fluss: true, snapped: false };
    v.Q = {
      x: 19, y: 0,
      constrain(x, y){
        const f = foot(PT(x, y), v.A, v.B), F = foot(v.P, v.A, v.B);
        if (V.len(V.sub(f, F)) < 0.65){ v.snapped = true; return F; }
        v.snapped = false; return f;
      }
    };
    Object.assign(v.Q, v.Q.constrain(19, 5));
  },
  points: T => [T.v.A, T.v.B, T.v.P, T.v.Q],
  draw(ctx, G, T){
    const { A, B, P, Q, show, fan, fluss } = T.v;
    const F = foot(P, A, B), d = V.sub(B, A), du = V.unit(d), n = V.perp(du);
    const eLen = V.len(V.sub(P, Q)), aLen = V.len(V.sub(P, F));
    const best = V.len(V.sub(Q, F)) < 0.08;
    // Alltags-Szene Fluss
    if (fluss){
      G.line(ctx, V.sub(A, V.mul(n, 0.45)), V.sub(B, V.mul(n, 0.45)), "line", "rgba(56,189,248,.22)", 24);
      G.line(ctx, A, B, "line", K.nav || "#58a8e2", 4.5);
      G.txt(ctx, "🌊 Fluss g", V.add(A, V.mul(d, 0.3)), K.nav || K.c3, { dy: 30, size: 17, bg: true });
    } else {
      G.line(ctx, A, B, "line", K.accent, 4);
      G.txt(ctx, "g", V.add(B, V.mul(du, 1.4)), K.accent, { dy: 24, size: 22 });
    }
    if (fan){
      [-5, -2.5, 3, 6].forEach(off => {
        const tp = V.add(F, V.mul(du, off)), tl = V.len(V.sub(P, tp));
        G.line(ctx, P, tp, "seg", "rgba(184,196,208,.48)", 2.2, [5, 5]);
        G.txt(ctx, cm(tl), V.mul(V.add(P, tp), 0.5), K.muted, { size: 14, bg: true });
      });
    }
    if (show || best || fan){
      G.line(ctx, P, F, "seg", K.solFinal, best ? 5 : 3.5, best ? [] : [7, 6]);
      G.ra(ctx, F, d, V.sub(P, F), K.solFinal);
      G.cross(ctx, F, "F", K.solFinal, { dy: 26 });
      G.txt(ctx, "Abstand " + cm(aLen), V.mul(V.add(P, F), 0.5), K.solFinal, { dx: -72, size: 16, bg: true });
    }
    if (!best){
      const near = (eLen - aLen) < 0.7;
      const col = near ? K.c1 : K.c2;
      G.line(ctx, P, Q, "seg", col, 4.5);
      G.txt(ctx, cm(eLen), V.mul(V.add(P, Q), 0.5), col, { dx: 52, size: 17, bg: true });
    }
    G.cross(ctx, A, "A", K.text, { drag: true });
    G.cross(ctx, B, "B", K.text, { drag: true });
    G.cross(ctx, P, fluss ? "🏠 P" : "P", K.text, { drag: true });
    G.cross(ctx, Q, "Q", best ? K.solFinal : K.c1, { drag: true, snapped: best });
  },
  panel(T){
    const { A, B, P, Q } = T.v, F = foot(P, A, B);
    const e = V.len(V.sub(P, Q)), a = V.len(V.sub(P, F)), best = V.len(V.sub(Q, F)) < 0.08;
    const hEl = T.q("[data-h]");
    T.q("[data-r]").innerHTML = res(best ? K.solFinal : K.c2, "Dein Weg PQ", cm(e))
      + gSol(K.solFinal, "Abstand (90°)", cm(a), best)
      + res(best ? K.solFinal : K.muted, "Kürzester Weg?", best ? "✓ ja, senkrecht!" : `✗ ${cm(e - a)} zu lang`);
    hEl.className = best ? "gbadge ok" : "gbadge warn";
    hEl.textContent = best ? "Kürzester Weg gefunden = Abstand." : "Schiebe Q näher direkt unter P.";
  },
  tasks: [
    { q: "Welche Strecke ist der Abstand von P zu g?", choices: ["rot", "gelb", "blau"], correct: 1,
      steps: ["Abstand = kürzester Weg.", "Der steht senkrecht auf g.", "Das ist <b>gelb</b> (90°)."],
      draw(ctx, G, s){ const P = PT(12, 11); G.line(ctx, PT(0, 3), PT(26, 3), "line", K.accent, 4); G.txt(ctx, "g", PT(25, 3.8), K.accent, { size: 22 });
        G.line(ctx, P, PT(5, 3), "seg", K.c2, 4); G.line(ctx, P, PT(12, 3), "seg", K.c1, 4); G.line(ctx, P, PT(20, 3), "seg", K.c3, 4); G.cross(ctx, P, "P"); if (s >= 2) G.ra(ctx, PT(12, 3), PT(1, 0), PT(0, 1)); } },
    { q: "Wie groß ist der Abstand von P zu g? (1 Kästchen = 0,5 cm)", choices: ["6 cm", "3 cm", "1,5 cm"], correct: 1,
      steps: ["Senkrechte nach unten zählen.", "6 Kästchen.", "6 · 0,5 cm = <b>3 cm</b>."],
      draw(ctx, G, s){ const P = PT(13, 10); G.line(ctx, PT(0, 4), PT(26, 4), "line", K.accent, 4); G.cross(ctx, P, "P"); if (s >= 1){ G.line(ctx, P, PT(13, 4), "seg", K.c1, 3.5); G.ra(ctx, PT(13, 4), PT(1, 0), PT(0, 1)); }
        if (s >= 2) for (let i = 0; i < 6; i++) G.txt(ctx, String(i + 1), PT(13, 4.5 + i), K.c1, { dx: 22, size: 14, bg: false }); } },
    { q: "Wie groß ist der Abstand von g und h?", choices: ["2 cm", "4 cm", "8 cm"], correct: 0,
      steps: ["Senkrecht messen.", "4 Kästchen.", "4 · 0,5 cm = <b>2 cm</b>."],
      draw(ctx, G, s){ G.line(ctx, PT(0, 4), PT(26, 4), "line", K.accent, 4); G.line(ctx, PT(0, 8), PT(26, 8), "line", K.c3, 4); G.txt(ctx, "g", PT(25, 3.2), K.accent, { size: 22 }); G.txt(ctx, "h", PT(25, 8.8), K.c3, { size: 22 });
        if (s >= 1) for (const x of [6, 19]){ G.line(ctx, PT(x, 4), PT(x, 8), "seg", K.c1, 3); G.ra(ctx, PT(x, 4), PT(1, 0), PT(0, 1)); } } },
    { q: "Tippt auf den nächsten Punkt auf g!", hint: "Tippt auf die Gerade.",
      steps: ["Genau senkrecht unter P.", "Er heißt Lotfußpunkt F."],
      tap(T, x){ const p = PT(Math.round(x), 4); T.ts.tp = p; T.feedback(p.x === 10, p.x === 10 ? "✓ Richtig! Senkrecht unter P." : `✗ ${cm(Math.hypot(p.x - 10, 7))} – geht noch kürzer.`); },
      draw(ctx, G, s, T){ const P = PT(10, 11); G.line(ctx, PT(0, 4), PT(26, 4), "line", K.accent, 4); G.cross(ctx, P, "P"); if (T.ts.tp){ G.line(ctx, P, T.ts.tp, "seg", T.fbc === "ok" ? K.accent : K.c2, 3); G.cross(ctx, T.ts.tp, "", T.fbc === "ok" ? K.accent : K.c2); }
        if (s >= 1){ G.line(ctx, P, PT(10, 4), "seg", K.c1, 3.5); G.ra(ctx, PT(10, 4), PT(1, 0), PT(0, 1)); } if (s >= 2) G.cross(ctx, PT(10, 4), "F", K.c1, { dy: 26 }); } },
    { q: "Entfernung oder Abstand? „Von P nach Q sind es 4 cm.“", choices: ["Entfernung", "Abstand"], correct: 0,
      steps: ["P und Q sind zwei Punkte.", "Die Länge heißt <b>Entfernung</b>."],
      draw(ctx, G, s){ const P = PT(6, 6), Q = PT(14, 6); G.line(ctx, P, Q, "seg", K.c3, 4); G.cross(ctx, P, "P"); G.cross(ctx, Q, "Q"); if (s >= 2) G.txt(ctx, "Entfernung 4 cm", PT(10, 6), K.c3, { dy: 28 }); } },
  ],
  heft: { title: "Entfernung und Abstand",
    text: `<p><b>Entfernung:</b> Länge zwischen zwei Punkten.</p>
      <p><b>Abstand:</b> <span class="mk">kürzester Weg</span> von P zu g (immer <b>senkrecht</b>).</p>
      <p>Der Punkt F heißt <b>Lotfußpunkt</b>.</p>`,
    svg: `<svg viewBox="0 0 300 220"><g font-family="system-ui,sans-serif" font-weight="700" font-size="18" stroke-linecap="round">
      <line x1="15" y1="170" x2="285" y2="170" stroke="#16202a" stroke-width="3"/><text x="268" y="196" fill="#16202a">g</text>
      <line x1="120" y1="40" x2="120" y2="170" stroke="#c81e3a" stroke-width="3"/><line x1="120" y1="40" x2="230" y2="170" stroke="#1d4ed8" stroke-width="2.5" stroke-dasharray="7 6"/>
      <path d="M120 152h18v18" fill="none" stroke="#c81e3a" stroke-width="2"/><path d="M114 34l12 12M126 34l-12 12M224 164l12 12M236 164l-12 12M114 164l12 12M126 164l-12 12" stroke="#16202a" stroke-width="2.5"/>
      <text x="96" y="34" fill="#16202a">P</text><text x="104" y="198" fill="#16202a">F</text><text x="236" y="160" fill="#16202a">Q</text>
      <text x="28" y="110" fill="#c81e3a" font-size="16">Abstand</text><text x="185" y="96" fill="#1d4ed8" font-size="16">länger</text></g></svg>`,
    tip: "Abstand = kürzester Weg = senkrecht." },
});

/* =============== 6 + 7 Symmetrie (Wisch-Malen, Vorlagen & Zeitlupen-Regler) =============== */
function symTopic(o){
  const point = o.kind === "punkt";
  const mirror = (v, c) => {
    if (point) return PT(2 * v.Z.x - c.x, 2 * v.Z.y - c.y);
    if (v.axis === "v") return PT(2 * 10 - c.x, c.y);
    if (v.axis === "h") return PT(c.x, 2 * 6 - c.y);
    return PT(c.y + 4, c.x - 4);
  };
  const key = (i, j) => i + "," + j, cen = k => { const [i, j] = k.split(",").map(Number); return PT(i + .5, j + .5); };
  const img = (v, k) => { const m = mirror(v, cen(k)); return key(Math.round(m.x - .5), Math.round(m.y - .5)); };
  const inside = k => { const [i, j] = k.split(",").map(Number); return i >= 0 && j >= 0 && i < 20 && j < 12; };
  const side = (v, c) => point ? 0 : v.axis === "v" ? c.x - 10 : v.axis === "h" ? c.y - 6 : (c.x - 4) - c.y;
  function drawAxis(ctx, G, v){
    if (point){ G.cross(ctx, v.Z, "D", K.c2, { drag: true }); return; }
    const L = v.axis === "v" ? [PT(10, 0), PT(10, 12)] : v.axis === "h" ? [PT(0, 6), PT(20, 6)] : [PT(4, 0), PT(16, 12)];
    G.line(ctx, L[0], L[1], "seg", K.c2, 3.2, [10, 7]);
    G.txt(ctx, "Faltlinie", L[1], K.c2, { dy: 16, size: 14, bg: true });
  }
  function drawCells(ctx, G, v, cells, col, fold = 0, mark){
    ctx.save();
    cells.forEach(k => {
      const [i, j] = k.split(",").map(Number);
      let pts = [PT(i, j), PT(i + 1, j), PT(i + 1, j + 1), PT(i, j + 1)];
      if (fold > 0){
        if (point){
          const a = Math.PI * fold, c = Math.cos(a), s2 = Math.sin(a);
          pts = pts.map(p => { const d = V.sub(p, v.Z); return PT(v.Z.x + d.x * c - d.y * s2, v.Z.y + d.x * s2 + d.y * c); });
        } else if (side(v, cen(k)) < 0){
          const w = (1 - Math.cos(Math.PI * fold)) / 2;
          pts = pts.map(p => { const m = mirror(v, p); return PT(p.x + (m.x - p.x) * w, p.y + (m.y - p.y) * w); });
        }
      }
      ctx.fillStyle = mark && mark.has(k) ? "rgba(251,113,133,.85)" : typeof col === "function" ? col(k) : col;
      ctx.beginPath(); pts.forEach((p, n) => n ? ctx.lineTo(G.X(p.x), G.Y(p.y)) : ctx.moveTo(G.X(p.x), G.Y(p.y))); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = K.bg || "#0c1013"; ctx.lineWidth = 1; ctx.stroke();
    });
    ctx.restore();
  }
  const isSym = (v, set) => [...set].every(k => set.has(img(v, k)));
  const bad = (v, set) => new Set([...set].filter(k => !set.has(img(v, k))));
  const probeName = point ? "Drehprobe" : "Faltprobe";
  const presetsHtml = point
    ? `<button class="btn" data-act="tpl_wind">🌀 Windrad</button><button class="btn" data-act="tpl_s">S-Form</button>`
    : `<button class="btn" data-act="tpl_herz">❤️ Herz</button><button class="btn" data-act="tpl_falter">🦋 Falter</button><button class="btn" data-act="tpl_haus">🏠 Haus</button>`;

  return geoTopic({
    id: o.id, icon: o.icon, nav: o.nav, cols: 20, rows: 12, fill: false, title: o.title, sub: o.sub,
    controls: `${point ? "" : `<div><div class="lblrow">Faltlinie</div><div class="seg" data-k="axis"><button data-v="v" aria-pressed="true">senkrecht</button><button data-v="h">waagerecht</button><button data-v="d">schräg</button></div></div>`}
      <div><div class="lblrow">Beim Wischen / Tippen</div><div class="seg" data-k="auto"><button data-v="1" aria-pressed="true">Spiegelbild automatisch</button><button data-v="0">selbst zeichnen</button></div></div>
      <div class="gpresets">${presetsHtml}<button class="btn" data-act="clear">🗑 Löschen</button></div>
      <div class="gslider"><span>${point ? "Drehen" : "Falten"}</span><input type="range" min="0" max="100" value="0" data-sl="fold" aria-label="${probeName} Zeitlupe"><b data-slv>0 %</b></div>
      <div class="row"><button class="btn primary" data-act="probe">${point ? "🔄" : "📖"} ${probeName}</button></div>
      <div class="results" data-r></div><div class="gbadge" data-h></div>`,
    init(T){
      T.v = {
        axis: "v", auto: true, fold: 0,
        cells: new Set(o.startCells || []),
        Z: { x: 10, y: 6, snap: 0.5 },
        probe: null
      };
    },
    points: T => point ? [T.v.Z] : [],
    seg(T, k, val){ if (k === "axis"){ T.v.axis = val; T.v.cells = new Set(); } else T.v.auto = val === "1"; T.v.probe = null; T.v.fold = 0; },
    slider(T, k, val){ if (k === "fold"){ T.v.fold = clamp(val / 100, 0, 1); T.anim = null; T.v.probe = T.v.fold > 0 ? { ok: isSym(T.v, T.v.cells), bad: bad(T.v, T.v.cells) } : null; } },
    paint(T, x, y, phase, val, lastKey){
      const k = key(Math.floor(x), Math.floor(y));
      if (!inside(k)) return { started: false, changed: false };
      const v = T.v;
      if (phase === "start"){
        const nextVal = !v.cells.has(k);
        v.probe = null; v.fold = 0;
        const m = img(v, k);
        if (nextVal) v.cells.add(k); else v.cells.delete(k);
        if (v.auto && inside(m)){ if (nextVal) v.cells.add(m); else v.cells.delete(m); }
        return { started: true, changed: true, val: nextVal, key: k };
      }
      if (k === lastKey) return { changed: false };
      const m = img(v, k);
      if (val) v.cells.add(k); else v.cells.delete(k);
      if (v.auto && inside(m)){ if (val) v.cells.add(m); else v.cells.delete(m); }
      return { changed: true, key: k };
    },
    act(T, a){
      const v = T.v;
      if (a === "clear"){ v.cells = new Set(); v.probe = null; v.fold = 0; }
      else if (a === "probe"){
        v.probe = { ok: isSym(v, v.cells), bad: bad(v, v.cells) };
        v.fold = 0;
        T.animate(1400, () => { v.fold = 1; T.update(); });
      } else if (a === "tpl_herz"){ v.axis = "v"; v.cells = new Set(FIGS.herz); v.probe = null; v.fold = 0; }
      else if (a === "tpl_falter"){ v.axis = "v"; v.cells = new Set(FIGS.falter); v.probe = null; v.fold = 0; }
      else if (a === "tpl_haus"){ v.axis = "v"; v.cells = new Set(FIGS.haus); v.probe = null; v.fold = 0; }
      else if (a === "tpl_wind"){ v.cells = new Set(FIGS.windrad); v.Z.x = 10; v.Z.y = 6; v.probe = null; v.fold = 0; }
      else if (a === "tpl_s"){ v.cells = new Set(FIGS.sform); v.Z.x = 10; v.Z.y = 6.5; v.probe = null; v.fold = 0; }
    },
    draw(ctx, G, T){
      const v = T.v, f = T.anim && v.probe ? T.prog() : v.fold;
      if (v.probe && f > 0 && f < 1) drawCells(ctx, G, v, v.cells, "rgba(61,220,132,.22)");
      drawCells(ctx, G, v, v.cells, k => side(v, cen(k)) < 0 || point ? K.accent : K.c3, f, v.probe && f >= 0.99 && !v.probe.ok ? v.probe.bad : null);
      drawAxis(ctx, G, v);
    },
    panel(T){
      const v = T.v, f = T.anim && v.probe ? T.prog() : v.fold;
      const sl = T.q('input[data-sl="fold"]'), slv = T.q("[data-slv]");
      if (sl) sl.value = String(Math.round(f * 100));
      if (slv) slv.textContent = Math.round(f * 100) + " %";
      const hEl = T.q("[data-h]");
      const doneProbe = v.probe && !T.anim && v.fold >= 0.99;
      T.q("[data-r]").innerHTML = res(K.accent, "Gefärbte Kästchen", String(v.cells.size))
        + (doneProbe ? gSol(v.probe.ok ? K.solFinal : K.c2, probeName, v.probe.ok ? "✓ symmetrisch!" : "✗ rote Kästchen falsch", v.probe.ok) : "");
      hEl.className = doneProbe && v.probe.ok ? "gbadge ok" : doneProbe ? "gbadge warn" : "gbadge";
      hEl.textContent = point ? "Wische über Kästchen. Ziehe D oder den Regler." : "Wische über Kästchen – nutze den Falt-Regler.";
    },
    tasks: o.tasks(o.fig, { drawCells, drawAxis, isSym, img, mirror }),
    heft: o.heft,
  });
}

const FIGS = {
  herz: art([".##..##.", "########", "########", ".######.", "..####..", "...##..."], 6, 3),
  falter: art(["##....##", "###..###", ".######.", ".######.", "###..###", "##....##"], 6, 3),
  haus: art(["...##...", "..####..", ".######.", "########", ".#.##.#.", ".#.##.#.", ".######."], 6, 2),
  windrad: art(["..##..", "..##..", "######", "######", "..##..", "..##.."], 7, 3),
  fahne: art(["####", "##..", "#...", "#...", "#...", "#..."], 8, 3),
  halb: art(["...#", "..##", ".###", "####", "..##", "..##"], 6, 3),
  sform: art(["####", "#...", "####", "...#", "####"], 8, 4),
  pfeil: art(["..#..", ".###.", "#####", "..#..", "..#.."], 8, 3),
};
const vAxis = { axis: "v", Z: PT(10, 6) };

symTopic({
  kind: "achse", id: "g-achse", icon: "⇹", nav: "Achsensymmetrie", title: "Achsensymmetrische Figuren",
  sub: "Wische über Kästchen. Falte mit dem Knopf oder Zeitlupen-Regler.",
  fig: FIGS, startCells: FIGS.herz,
  tasks: (F, H) => [
    { q: "Ist die Figur achsensymmetrisch?", choices: ["ja", "nein"], correct: 0,
      steps: ["Faltlinie in der Mitte.", "Linke Hälfte umklappen.", "Passt genau: <b>ja</b>."],
      onStep(T, s){ if (s === 2) T.animate(1400); },
      draw(ctx, G, s, T){ if (s >= 2) H.drawCells(ctx, G, vAxis, F.herz, "rgba(61,220,132,.25)"); H.drawCells(ctx, G, vAxis, F.herz, K.accent, s >= 2 ? T.prog() : 0); if (s >= 1) H.drawAxis(ctx, G, vAxis); } },
    { q: "Ist die Fahne achsensymmetrisch zur Linie?", choices: ["ja", "nein"], correct: 1,
      steps: ["Faltprobe an der roten Linie.", "Hälften passen nicht.", "Also: <b>nein</b>."],
      onStep(T, s){ if (s === 1) T.animate(1400); },
      draw(ctx, G, s, T){ const set = new Set([...F.fahne].map(k => { const [i, j] = k.split(",").map(Number); return (i + 1) + "," + j; }));
        H.drawCells(ctx, G, vAxis, set, K.accent, s >= 1 ? T.prog() : 0, s >= 2 ? new Set([...set].filter(k => !set.has(H.img(vAxis, k)))) : null); H.drawAxis(ctx, G, vAxis); } },
    { q: "Ergänzt die Figur symmetrisch! Tippt rechts.", hint: "Tippt rechts ins Gitter.",
      init(T){ T.ts.cells = new Set(F.halb); },
      tap(T, x, y){ const k = Math.floor(x) + "," + Math.floor(y); if (Math.floor(x) < 10) return; T.ts.cells.has(k) ? T.ts.cells.delete(k) : T.ts.cells.add(k); const full = new Set([...F.halb, ...[...F.halb].map(k2 => H.img(vAxis, k2))]); const ok = full.size === T.ts.cells.size && [...full].every(k2 => T.ts.cells.has(k2)); T.feedback(ok, ok ? "✓ Perfekt symmetrisch!" : ""); if (!ok) T.fb = ""; },
      steps: ["Partnerkästchen gleich weit weg.", "Fertige Figur."],
      draw(ctx, G, s, T){ H.drawCells(ctx, G, vAxis, T.ts.cells, k => +k.split(",")[0] < 10 ? K.accent : K.c3); if (s >= 2) H.drawCells(ctx, G, vAxis, [...F.halb].map(k => H.img(vAxis, k)).filter(k => !T.ts.cells.has(k)), "rgba(250,204,21,.6)"); H.drawAxis(ctx, G, vAxis); } },
    { q: "Wie viele Symmetrieachsen hat ein Quadrat?", choices: ["1", "2", "4"], correct: 2,
      steps: ["Senkrecht durch die Mitte.", "Waagerecht durch die Mitte.", "Zwei Diagonalen → <b>4 Achsen</b>."],
      draw(ctx, G, s){ ctx.save(); ctx.fillStyle = "rgba(61,220,132,.25)"; ctx.strokeStyle = K.accent; ctx.lineWidth = 4; ctx.fillRect(G.X(6), G.Y(10), 8 * G.s, 8 * G.s); ctx.strokeRect(G.X(6), G.Y(10), 8 * G.s, 8 * G.s); ctx.restore();
        [[PT(10, 0.5), PT(10, 11.5)], [PT(4.5, 6), PT(15.5, 6)], [PT(4.5, 0.5), PT(15.5, 11.5)], [PT(15.5, 0.5), PT(4.5, 11.5)]].slice(0, s === 3 ? 4 : s).forEach(([p, q2]) => G.line(ctx, p, q2, "seg", K.c2, 3, [9, 6])); } },
    { q: "Welche Buchstaben sind achsensymmetrisch?", choices: ["A, H, O", "F, L, R", "A, F, L"], correct: 0,
      steps: ["A hat 1 Achse ✓", "H und O auch ✓", "F, L, R keine ✗"],
      draw(ctx, G, s){ const L = ["A", "H", "O", "F", "L", "R"]; ctx.save(); ctx.font = `800 ${G.s * 3.6}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        L.forEach((c, i) => { const x = G.X(2 + i * 3.2), y = G.Y(6); ctx.fillStyle = i < 3 ? K.accent : K.c3; ctx.fillText(c, x, y);
          if (s >= 1 && (i === 0 || (s >= 2 && i < 3))){ ctx.strokeStyle = K.c2; ctx.lineWidth = 3; ctx.setLineDash([7, 5]); ctx.beginPath(); ctx.moveTo(x, y - G.s * 2.4); ctx.lineTo(x, y + G.s * 2.4); ctx.stroke(); ctx.setLineDash([]); }
          if (s >= 3 && i >= 3){ ctx.fillStyle = K.c2; ctx.font = `800 ${G.s * 1.4}px ${FONT}`; ctx.fillText("✗", x, y + G.s * 2.6); ctx.font = `800 ${G.s * 3.6}px ${FONT}`; } }); ctx.restore(); } },
    { q: "P liegt 3 links von der Achse. Wo liegt P′?", choices: ["3 rechts", "6 rechts", "auf der Achse"], correct: 0,
      steps: ["Gleich weit von der Achse.", "Senkrecht zur Achse.", "P′ liegt <b>3 rechts</b>."],
      draw(ctx, G, s){ H.drawAxis(ctx, G, vAxis); G.cross(ctx, PT(7, 6), "P", K.c1); if (s >= 2){ G.line(ctx, PT(7, 6), PT(13, 6), "seg", K.c3, 2.5, [6, 5]); G.ra(ctx, PT(10, 6), PT(1, 0), PT(0, 1)); } if (s >= 3) G.cross(ctx, PT(13, 6), "P′", K.c1); if (s >= 1){ G.txt(ctx, "3", PT(8.5, 6), K.c1, { dy: 22, size: 16 }); if (s >= 3) G.txt(ctx, "3", PT(11.5, 6), K.c1, { dy: 22, size: 16 }); } } },
  ],
  heft: { title: "Achsensymmetrie",
    text: `<p><b>Achsensymmetrisch:</b> Beim Falten passen <span class="mk">beide Hälften genau aufeinander</span>.</p>
      <p>Die Faltlinie heißt <b>Symmetrieachse</b>.</p>
      <p>P und P′ sind <span class="mk">gleich weit</span> von ihr entfernt.</p>`,
    svg: `<svg viewBox="0 0 300 220"><g font-family="system-ui,sans-serif" font-weight="700" font-size="18" stroke-linecap="round">
      <line x1="150" y1="10" x2="150" y2="210" stroke="#c81e3a" stroke-width="2.5" stroke-dasharray="9 6"/>
      <path d="M150 40L70 110L110 110L110 180L150 180" fill="none" stroke="#16202a" stroke-width="3"/><path d="M150 40L230 110L190 110L190 180L150 180" fill="none" stroke="#1d4ed8" stroke-width="3"/>
      <path d="M64 104l12 12M76 104l-12 12M224 104l12 12M236 104l-12 12" stroke="#16202a" stroke-width="2.5"/><line x1="70" y1="125" x2="230" y2="125" stroke="#16202a" stroke-width="1.5" stroke-dasharray="4 4"/>
      <text x="52" y="100" fill="#16202a">P</text><text x="236" y="100" fill="#1d4ed8">P′</text><text x="158" y="24" fill="#c81e3a" font-size="15">Achse</text></g></svg>`,
    tip: "Faltprobe: passt alles genau?" },
});

symTopic({
  kind: "punkt", id: "g-punkt", icon: "⟲", nav: "Punktsymmetrie", title: "Punktsymmetrische Figuren",
  sub: "Wische über Kästchen. Drehe die Figur um D (halbe Drehung = 180°).",
  fig: FIGS, startCells: FIGS.windrad,
  tasks: (F, H) => {
    const Z = { Z: PT(10, 6.5) }, Z2 = { Z: PT(10, 6) };
    return [
      { q: "Ist die Figur punktsymmetrisch zu D?", choices: ["ja", "nein"], correct: 0,
        steps: ["Wir drehen um D …", "… eine halbe Drehung (180°).", "Passt genau: <b>ja</b>."],
        onStep(T, s){ if (s === 2) T.animate(1600); },
        draw(ctx, G, s, T){ if (s >= 2) H.drawCells(ctx, G, Z, F.sform, "rgba(61,220,132,.25)"); H.drawCells(ctx, G, Z, F.sform, K.accent, s >= 2 ? T.prog() : 0); G.cross(ctx, Z.Z, "D", K.c2); } },
      { q: "Ist der Pfeil punktsymmetrisch zu D?", choices: ["ja", "nein"], correct: 1,
        steps: ["Halbe Drehung um D.", "Der Pfeil zeigt nach unten.", "Also: <b>nein</b>."],
        onStep(T, s){ if (s === 1) T.animate(1600); },
        draw(ctx, G, s, T){ const z = { Z: PT(10.5, 5.5) }; if (s >= 1) H.drawCells(ctx, G, z, F.pfeil, "rgba(61,220,132,.25)"); H.drawCells(ctx, G, z, F.pfeil, s >= 2 ? K.c2 : K.accent, s >= 1 ? T.prog() : 0); G.cross(ctx, z.Z, "D", K.c2); } },
      { q: "Welche Buchstaben sind punktsymmetrisch?", choices: ["N, S, Z", "A, M, T", "E, F, L"], correct: 0,
        steps: ["Auf den Kopf drehen!", "N, S, Z sehen gleich aus ✓", "A, M, T nicht ✗"],
        draw(ctx, G, s){ const L = ["N", "S", "Z", "A", "M", "T"]; ctx.save(); ctx.font = `800 ${G.s * 3.6}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          L.forEach((c, i) => { const x = G.X(2 + i * 3.2), y = G.Y(6); ctx.save(); ctx.translate(x, y); if (s >= 1) ctx.rotate(Math.PI); ctx.fillStyle = i < 3 ? K.accent : K.c3; ctx.fillText(c, 0, 0); ctx.restore(); if (s >= 2 && i < 3){ ctx.fillStyle = K.accent; ctx.font = `800 ${G.s * 1.4}px ${FONT}`; ctx.fillText("✓", x, y + G.s * 2.6); ctx.font = `800 ${G.s * 3.6}px ${FONT}`; } }); ctx.restore(); } },
      { q: "P liegt 2 links und 3 über D. Wo liegt P′?", choices: ["2 rechts, 3 unter D", "2 rechts, 3 über D", "2 links, 3 unter D"], correct: 0,
        steps: ["Gerade durch D zeichnen.", "Gleiche Länge auf der anderen Seite.", "<b>2 rechts, 3 unter D</b>."],
        draw(ctx, G, s){ const z = Z2.Z, P = PT(8, 9), P2 = PT(12, 3); G.cross(ctx, z, "D", K.c2); G.cross(ctx, P, "P", K.c1); if (s >= 1) G.line(ctx, P, z, "seg", K.c3, 3); if (s >= 2) G.line(ctx, z, P2, "seg", K.c3, 3, [7, 5]); if (s >= 3) G.cross(ctx, P2, "P′", K.c1); } },
    ];
  },
  heft: { title: "Punktsymmetrie",
    text: `<p><b>Punktsymmetrisch:</b> Drehe die Figur um <span class="mk">180° (halbe Drehung)</span>.</p>
      <p>Sie passt genau auf sich selbst.</p>
      <p>D heißt <b>Drehpunkt</b>. P und P′ sind gleich weit von D weg.</p>`,
    svg: `<svg viewBox="0 0 300 220"><g font-family="system-ui,sans-serif" font-weight="700" font-size="18" stroke-linecap="round">
      <path d="M60 40H170V90H80V130H170" fill="none" stroke="#16202a" stroke-width="3"/><path d="M240 180H130V130H220V90H130" fill="none" stroke="#1d4ed8" stroke-width="3"/>
      <line x1="60" y1="40" x2="240" y2="180" stroke="#c81e3a" stroke-width="1.5" stroke-dasharray="5 4"/><circle cx="150" cy="110" r="5" fill="#c81e3a"/>
      <text x="158" y="116" fill="#c81e3a">D</text><text x="40" y="34" fill="#16202a">P</text><text x="246" y="200" fill="#1d4ed8">P′</text><text x="20" y="210" fill="#16202a" font-size="15">halbe Drehung = 180°</text></g></svg>`,
    tip: "Heft auf den Kopf drehen – sieht es gleich aus?" },
});

/* =============== 8 Verschieben (ganze Bildfigur direkt ziehen + flüssige Bewegung) =============== */
const VFIG = {
  dreieck: { n: "ABC", p: [PT(3, 3), PT(8, 3), PT(5, 7)] },
  viereck: { n: "ABCD", p: [PT(3, 3), PT(8, 3), PT(7, 7), PT(4, 6)] },
  fahne: { n: "ABCD", p: [PT(3, 3), PT(3, 9), PT(8, 7), PT(3, 6)] },
};
const vShift = (pts, dx, dy) => pts.map(p => PT(p.x + dx, p.y + dy));
const vSay = (dx, dy) => {
  const a = [];
  if (dx) a.push(Math.abs(dx) + (dx > 0 ? " nach rechts" : " nach links"));
  if (dy) a.push(Math.abs(dy) + (dy > 0 ? " nach oben" : " nach unten"));
  return a.length ? a.join(", ") : "keine Verschiebung";
};
function vDrawFig(ctx, G, pts, nm, strich, col, fill){
  ctx.save(); ctx.fillStyle = fill; ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.lineJoin = "round";
  ctx.beginPath();
  pts.forEach((p, i) => i ? ctx.lineTo(G.X(p.x), G.Y(p.y)) : ctx.moveTo(G.X(p.x), G.Y(p.y)));
  ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  pts.forEach((p, i) => G.cross(ctx, p, nm[i] + (strich ? "′" : ""), col));
}
function vDrawAll(ctx, G, fig, dx, dy, o = {}){
  const P = fig.p, Q = vShift(P, dx, dy), nm = fig.n;
  if (o.conn !== false && (dx || dy)) Q.forEach((q, i) => i && G.line(ctx, P[i], q, "seg", K.c3, 2.5, [7, 6]));
  vDrawFig(ctx, G, P, nm, false, K.text, document.body.classList.contains("hell") ? "rgba(15,23,42,.10)" : "rgba(230,237,243,.10)");
  if (o.bild !== false) vDrawFig(ctx, G, Q, nm, true, K.accent, "rgba(61,220,132,.22)");
  if (dx || dy) arrow(ctx, G.X(P[0].x), G.Y(P[0].y), G.X(Q[0].x), G.Y(Q[0].y), K.c1, 4.5, 15);
  return Q;
}
geoTopic({
  id: "g-verschieben", icon: "⇉", nav: "Verschieben", cols: 20, rows: 12,
  title: "Figuren verschieben", sub: "Packe einfach die grüne Figur und schiebe sie übers Gitter.",
  controls: `<div class="seg" data-k="fig"><button data-v="dreieck" aria-pressed="true">Dreieck</button><button data-v="viereck">Viereck</button><button data-v="fahne">Fahne</button></div>
    <div class="vpad">
      <button class="btn" data-act="l" aria-label="1 Kästchen nach links">←</button>
      <button class="btn" data-act="u" aria-label="1 Kästchen nach oben">↑</button>
      <button class="btn" data-act="d" aria-label="1 Kästchen nach unten">↓</button>
      <button class="btn" data-act="r" aria-label="1 Kästchen nach rechts">→</button>
    </div>
    <div class="row">
      <button class="btn primary" data-act="play">▶ Bewegung</button>
      <button class="btn" data-act="v41">4→ 1↑</button>
      <button class="btn" data-act="v62">6→ 2↑</button>
      <button class="btn" data-act="v0">↺ Null</button>
    </div>
    <div class="results" data-r></div><div class="gbadge" data-h></div>`,
  chips: [{ k: "bild", label: "Bildfigur zeigen", col: K.accent }, { k: "conn", label: "Verbindungsstrecken", col: K.c3 }, { k: "weg", label: "Kästchen zählen", col: K.c1 }],
  init(T){
    const v = T.v = { fig: "dreieck", dx: 4, dy: 1, bild: true, conn: true, weg: false };
    const sync = () => { const a = VFIG[v.fig].p[0]; v.tip.x = a.x + v.dx; v.tip.y = a.y + v.dy; return v.tip; };
    const lim = (dx, dy) => {
      const P = VFIG[v.fig].p, xs = P.map(p => p.x), ys = P.map(p => p.y);
      v.dx = clamp(dx, -Math.min(...xs), 20 - Math.max(...xs));
      v.dy = clamp(dy, 1 - Math.min(...ys), 12 - Math.max(...ys));
      const a = P[0]; return PT(a.x + v.dx, a.y + v.dy);
    };
    const setV = (dx, dy) => { lim(dx, dy); return sync(); };
    v.tip = { x: 0, y: 0, constrain: (x, y) => lim(Math.round(x - VFIG[v.fig].p[0].x), Math.round(y - VFIG[v.fig].p[0].y)) };
    T.setV = setV; sync();
  },
  points: T => [T.v.tip],
  hitArea(T, x, y){
    if (!T.v.bild) return false;
    return ptInPoly(PT(x, y), vShift(VFIG[T.v.fig].p, T.v.dx, T.v.dy));
  },
  dragArea(T, x, y){
    if (!T.v.bild) return null;
    const poly = vShift(VFIG[T.v.fig].p, T.v.dx, T.v.dy);
    if (!ptInPoly(PT(x, y), poly)) return null;
    const sx = x, sy = y, dx0 = T.v.dx, dy0 = T.v.dy;
    return {
      x: dx0, y: dy0,
      constrain(nx, ny){ return PT(dx0 + Math.round(nx - sx), dy0 + Math.round(ny - sy)); },
      apply(ndx, ndy){ T.setV(ndx, ndy); }
    };
  },
  seg(T, k, val){ T.v[k] = val; T.setV(T.v.dx, T.v.dy); },
  act(T, a){
    const v = T.v;
    if (a === "play"){ if (v.dx || v.dy) T.animate(950); return; }
    const m = { l: [-1, 0], r: [1, 0], u: [0, 1], d: [0, -1], v41: [4 - v.dx, 1 - v.dy], v62: [6 - v.dx, 2 - v.dy], v0: [-v.dx, -v.dy] }[a];
    if (m) T.setV(v.dx + m[0], v.dy + m[1]);
  },
  draw(ctx, G, T){
    const v = T.v, fig = VFIG[v.fig], P = fig.p, A = P[0];
    const t = T.anim ? T.prog() : 1;
    const cdx = v.dx * t, cdy = v.dy * t;
    if (v.weg && (v.dx || v.dy)){
      const M = PT(A.x + cdx, A.y);
      if (v.dx) arrow(ctx, G.X(A.x), G.Y(A.y) + 10, G.X(M.x), G.Y(M.y) + 10, K.c3, 3, 12);
      if (v.dy) arrow(ctx, G.X(M.x) + 10, G.Y(M.y), G.X(M.x) + 10, G.Y(M.y + cdy), K.c3, 3, 12);
      if (v.dx && t >= 0.99) G.txt(ctx, Math.abs(v.dx) + (v.dx > 0 ? " →" : " ←"), PT(A.x + v.dx / 2, A.y), K.c3, { dy: 28, size: 16, bg: true });
      if (v.dy && t >= 0.99) G.txt(ctx, Math.abs(v.dy) + (v.dy > 0 ? " ↑" : " ↓"), PT(M.x, M.y + v.dy / 2), K.c3, { dx: 34, size: 16, bg: true });
    }
    vDrawAll(ctx, G, fig, cdx, cdy, { bild: v.bild, conn: v.conn && v.bild });
    G.cross(ctx, v.tip, v.bild ? "" : "?", K.c1, { drag: true });
  },
  panel(T){
    const v = T.v, same = !v.dx && !v.dy, n = VFIG[v.fig].n, hEl = T.q("[data-h]");
    let h = res(K.c1, "Verschiebung", vSay(v.dx, v.dy));
    if (!same && v.bild) h += res(K.c3, "Strecken", `<span class="ol">AA′</span>, <span class="ol">BB′</span>, <span class="ol">CC′</span>${n.length > 3 ? ", <span class='ol'>DD′</span>" : ""}: parallel & gleich`);
    if (v.bild) h += gSol(K.solFinal, "Form & Größe", "deckungsgleich", true);
    T.q("[data-r]").innerHTML = h;
    hEl.className = v.bild && !same ? "gbadge ok" : "gbadge";
    hEl.textContent = !v.bild ? "Bildfigur aus – erst selbst zeichnen!" : same ? "Pack die grüne Figur und schieb sie!" : "Alle Punkte wandern gleich weit.";
  },
  tasks: [
    { q: "Wie lautet die Verschiebung?", choices: ["4 rechts, 2 hoch", "2 rechts, 4 hoch", "4 rechts, 2 runter"], correct: 0,
      steps: ["4 Kästchen nach rechts.", "2 Kästchen nach oben.", "<b>4 rechts, 2 hoch</b>."],
      draw(ctx, G, s){ const f = { n: "ABC", p: [PT(3, 3), PT(7, 3), PT(5, 6)] }; vDrawAll(ctx, G, f, 4, 2);
        if (s >= 1) arrow(ctx, G.X(3), G.Y(3) + 10, G.X(7), G.Y(3) + 10, K.c3, 3, 12); if (s >= 2) arrow(ctx, G.X(7) + 10, G.Y(3), G.X(7) + 10, G.Y(5), K.c3, 3, 12);
        if (s >= 1) G.txt(ctx, "4 →", PT(5, 3), K.c3, { dy: 28, size: 16 }); if (s >= 2) G.txt(ctx, "2 ↑", PT(7, 4), K.c3, { dx: 34, size: 16 }); } },
    { q: "5 nach rechts und 3 nach oben: Tippt auf B′!", hint: "Tippt direkt ins Gitter.",
      steps: ["Von B: 5 nach rechts.", "Dann 3 nach oben → <b>B′</b>."],
      tap(T, x, y){ const p = PT(Math.round(x), Math.round(y)), ok = p.x === 12 && p.y === 6; T.ts.tp = p; T.feedback(ok, ok ? "✓ Richtig! Das ist B′." : "✗ Zählt von B aus noch einmal."); },
      draw(ctx, G, s, T){ const f = { n: "ABC", p: [PT(3, 3), PT(7, 3), PT(5, 6)] }; vDrawFig(ctx, G, f.p, f.n, false, K.text, "rgba(230,237,243,.10)");
        if (s >= 1) arrow(ctx, G.X(7), G.Y(3) + 10, G.X(12), G.Y(3) + 10, K.c3, 3, 12); if (s >= 2) arrow(ctx, G.X(12) + 10, G.Y(3), G.X(12) + 10, G.Y(6), K.c3, 3, 12);
        if (s >= 2) vDrawFig(ctx, G, vShift(f.p, 5, 3), f.n, true, K.accent, "rgba(61,220,132,.22)");
        else if (T.ts.tp) G.cross(ctx, T.ts.tp, "", T.fbc === "ok" ? K.accent : K.c2); } },
    { q: "Was stimmt bei der Verschiebung?", choices: ["Alle Punkte gleich weit & gleiche Richtung", "Nur A wandert", "Jeder Punkt anders"], correct: 0,
      steps: ["AA′, BB′, CC′ sind gleich lang.", "Alle sind parallel."],
      draw(ctx, G, s){ vDrawAll(ctx, G, VFIG.dreieck, 6, 2, { conn: s >= 1 }); } },
    { q: "6 Kästchen nach rechts. Wie lang ist <span class='ol'>CC′</span>?", choices: ["3 cm", "6 cm", "1,5 cm"], correct: 0,
      steps: ["|CC′| = |AA′| = 6 Kästchen.", "6 · 0,5 cm = <b>3 cm</b>."],
      draw(ctx, G, s){ vDrawAll(ctx, G, VFIG.viereck, 6, 0); if (s >= 2) G.txt(ctx, "6 Kästchen", PT(6, 3), K.c1, { dy: 26, size: 16 }); if (s >= 3) G.txt(ctx, "= 3 cm", PT(6, 3), K.c1, { dy: 52, size: 16 }); } },
    { q: "4 rechts und 3 runter. Wo liegt P′?", choices: ["4 rechts, 3 unter P", "4 links, 3 unter P", "3 rechts, 4 unter P"], correct: 0,
      steps: ["4 nach rechts.", "3 nach unten → <b>P′</b>."],
      draw(ctx, G, s){ G.cross(ctx, PT(6, 9), "P", K.text); if (s >= 1) arrow(ctx, G.X(6), G.Y(9) + 10, G.X(10), G.Y(9) + 10, K.c3, 3, 12);
        if (s >= 2) arrow(ctx, G.X(10) + 10, G.Y(9), G.X(10) + 10, G.Y(6), K.c3, 3, 12); if (s >= 3){ arrow(ctx, G.X(6), G.Y(9), G.X(10), G.Y(6), K.c1, 4, 14); G.cross(ctx, PT(10, 6), "P′", K.accent); } } },
    { q: "Ist die Bildfigur deckungsgleich?", choices: ["ja", "nein"], correct: 0,
      steps: ["Keine Drehung, keine Verzerrung.", "Form und Größe gleich → <b>deckungsgleich</b>."],
      draw(ctx, G, s){ vDrawAll(ctx, G, VFIG.dreieck, 8, 1, { conn: false }); if (s >= 3) G.txt(ctx, "deckungsgleich", PT(14, 9), K.accent, { size: 18 }); } },
  ],
  heft: { title: "Verschieben",
    text: `<p>Jeder Punkt wandert <span class="mk">gleich weit in dieselbe Richtung</span>.</p>
      <p>Aus A wird <b>A′</b>. Original und Bild sind <b>deckungsgleich</b>.</p>
      <p><span class="ol">AA′</span>, <span class="ol">BB′</span>, <span class="ol">CC′</span> sind parallel und gleich lang.</p>`,
    svg: `<svg viewBox="0 0 300 220"><g font-family="system-ui,sans-serif" font-weight="700" font-size="18" stroke-linecap="round" stroke-linejoin="round">
      <path d="M30 170H100L65 110z" fill="none" stroke="#16202a" stroke-width="3"/><path d="M170 130H240L205 70z" fill="none" stroke="#1d4ed8" stroke-width="3"/>
      <path d="M100 170L240 130M65 110L205 70" stroke="#16202a" stroke-width="1.5" stroke-dasharray="5 4" fill="none"/>
      <path d="M30 170L170 130" stroke="#c81e3a" stroke-width="3" fill="none"/><path d="M170 130l-14 1 7-13z" fill="#c81e3a" stroke="#c81e3a"/>
      <text x="12" y="190" fill="#16202a">A</text><text x="100" y="190" fill="#16202a">B</text><text x="50" y="100" fill="#16202a">C</text>
      <text x="150" y="150" fill="#1d4ed8">A′</text><text x="240" y="150" fill="#1d4ed8">B′</text><text x="190" y="60" fill="#1d4ed8">C′</text>
      <text x="62" y="148" fill="#c81e3a" font-size="15">Pfeil</text></g></svg>`,
    tip: "Erst Bildpunkte zählen, dann verbinden." },
});
