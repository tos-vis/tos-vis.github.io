/* ================= Geometrie Kl. 5 ================= */
/* Jedes Thema hat drei Teile: Entdecken (interaktiv), Plenum (Aufgaben fürs Smartboard), Heft (Tafelbild zum Abschreiben). */
const PT = (x, y) => ({ x, y });
const V = { sub: (a, b) => PT(a.x - b.x, a.y - b.y), add: (a, b) => PT(a.x + b.x, a.y + b.y), mul: (a, k) => PT(a.x * k, a.y * k),
  dot: (a, b) => a.x * b.x + a.y * b.y, cross: (a, b) => a.x * b.y - a.y * b.x, len: a => Math.hypot(a.x, a.y),
  unit: a => { const l = Math.hypot(a.x, a.y) || 1; return PT(a.x / l, a.y / l); }, perp: a => PT(-a.y, a.x) };
const cm = units => fmt(units * 0.5) + " cm";        // 1 Kästchen = 0,5 cm
const foot = (p, a, b) => { const u = V.sub(b, a), t = V.dot(V.sub(p, a), u) / (V.dot(u, u) || 1); return V.add(a, V.mul(u, t)); };
const distToLine = (p, a, b) => Math.abs(V.cross(V.sub(b, a), V.sub(p, a))) / (V.len(V.sub(b, a)) || 1);
function intersect(p, u, q, v){ const d = V.cross(u, v); if (Math.abs(d) < 1e-12) return null; const t = V.cross(V.sub(q, p), v) / d; return V.add(p, V.mul(u, t)); }
const angleDeg = (u, v) => Math.acos(clamp(Math.abs(V.dot(u, v)) / ((V.len(u) * V.len(v)) || 1), 0, 1)) * 180 / Math.PI;
const GEOHEFT = {};
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
/** ASCII-Bild → Menge von Kästchen "i,j" (Zeile 0 = oben) */
function art(rows, ox, oy){ const s = new Set(); rows.forEach((r, k) => [...r].forEach((ch, i) => { if (ch === "#") s.add((ox + i) + "," + (oy + rows.length - 1 - k)); })); return s; }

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
    // sichtbares Karopapier: bei freien Themen bis an den Rand füllen
    G.x0 = 0; G.x1 = G.cols; G.y0 = 0; G.y1 = G.rows;
    if (cfg.fill !== false){
      G.x0 = -Math.floor((G.ox - 10) / G.s); G.x1 = G.cols + Math.floor((W - 10 - G.ox - G.cols * G.s) / G.s);
      G.y0 = -Math.floor((H - 56 - G.oy) / G.s); G.y1 = G.rows + Math.floor((G.oy - G.rows * G.s - 10) / G.s);
    }
  };
  G.X = x => G.ox + x * G.s; G.Y = y => G.oy - y * G.s;
  G.ix = px => (px - G.ox) / G.s; G.iy = py => (G.oy - py) / G.s;
  const box = () => [G.X(G.x0), G.Y(G.y1), (G.x1 - G.x0) * G.s, (G.y1 - G.y0) * G.s];
  G.paper = ctx => {
    ctx.save(); ctx.fillStyle = K.bg || "#0c1013"; ctx.fillRect(...box());
    ctx.strokeStyle = K.grid || "rgba(160,200,255,.13)"; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = G.x0; i <= G.x1; i++){ const x = Math.round(G.X(i)) + .5; ctx.moveTo(x, G.Y(G.y0)); ctx.lineTo(x, G.Y(G.y1)); }
    for (let j = G.y0; j <= G.y1; j++){ const y = Math.round(G.Y(j)) + .5; ctx.moveTo(G.X(G.x0), y); ctx.lineTo(G.X(G.x1), y); }
    ctx.stroke(); ctx.strokeStyle = K.line; ctx.lineWidth = 2; ctx.strokeRect(...box()); ctx.restore();
  };
  G.clip = ctx => { ctx.beginPath(); ctx.rect(...box()); ctx.clip(); };
  /** kind: seg | ray | line */
  G.line = (ctx, p, q, kind, col, w = 3, dash) => {
    const d = V.sub(q, p); if (V.len(d) < 1e-9) return;
    const t0 = kind === "line" ? -400 : 0, t1 = kind === "seg" ? 1 : 400;
    ctx.save(); G.clip(ctx); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.setLineDash(dash || []);
    ctx.beginPath(); ctx.moveTo(G.X(p.x + d.x * t0), G.Y(p.y + d.y * t0)); ctx.lineTo(G.X(p.x + d.x * t1), G.Y(p.y + d.y * t1)); ctx.stroke(); ctx.restore();
  };
  /** Punkt als Kreuz (wie im Heft) mit Name */
  G.cross = (ctx, p, name, col = K.text, o = {}) => {
    const x = G.X(p.x), y = G.Y(p.y), r = Math.max(6, G.s * 0.28);
    ctx.save();
    if (o.drag){ ctx.fillStyle = "rgba(61,220,132,.16)"; ctx.beginPath(); ctx.arc(x, y, Math.max(16, G.s * 0.75), 0, 7); ctx.fill(); }
    ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath();
    ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); ctx.stroke(); ctx.restore();
    if (name) tag(ctx, name, x + (o.dx ?? 16), y + (o.dy ?? -18), col, { size: clamp(G.s * 0.75, 15, 24), align: "left", W: G.W, H: G.H, placer: o.placer !== undefined ? o.placer : G.placer });
  };
  G.txt = (ctx, t, p, col, o = {}) => tag(ctx, t, G.X(p.x) + (o.dx || 0), G.Y(p.y) + (o.dy || 0), col, { size: o.size || clamp(G.s * 0.68, 14, 22), align: o.align || "center", W: G.W, H: G.H, placer: o.placer !== undefined ? o.placer : G.placer, bg: o.bg });
  /** rechter Winkel bei p zwischen Richtungen u und v */
  G.ra = (ctx, p, u, v, col = K.c1) => {
    const k = 0.9, a = V.add(p, V.mul(V.unit(u), k)), b = V.add(p, V.mul(V.unit(v), k)), c = V.add(a, V.mul(V.unit(v), k));
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(G.X(a.x), G.Y(a.y)); ctx.lineTo(G.X(c.x), G.Y(c.y)); ctx.lineTo(G.X(b.x), G.Y(b.y)); ctx.stroke();
    const m = V.add(p, V.mul(V.add(V.unit(u), V.unit(v)), k * 0.5)); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(G.X(m.x), G.Y(m.y), 3, 0, 7); ctx.fill(); ctx.restore();
  };
  /** Geodreieck: Mitte der langen Kante M, Richtung der Kante d, Spitze zeigt nach n */
  G.geo = (ctx, M, d, n, o = {}) => {
    d = V.unit(d); n = V.unit(n); const L = 8;
    const hell = document.body.classList.contains("hell");
    const colGeo = hell ? (K.nav || "#0369a1") : "#9fd3ff";
    const fillGeo = hell ? "rgba(3,105,161,.14)" : "rgba(170,215,255,.16)";
    const dashGeo = hell ? "rgba(3,105,161,.75)" : "rgba(159,211,255,.8)";
    const parGeo = hell ? "rgba(3,105,161,.35)" : "rgba(159,211,255,.28)";
    const h1 = V.add(M, V.mul(d, -L)), h2 = V.add(M, V.mul(d, L)), ap = V.add(M, V.mul(n, L));
    const P = p => [G.X(p.x), G.Y(p.y)];
    ctx.save();
    ctx.fillStyle = fillGeo; ctx.strokeStyle = colGeo; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(...P(h1)); ctx.lineTo(...P(h2)); ctx.lineTo(...P(ap)); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.setLineDash([6, 5]); ctx.strokeStyle = dashGeo; ctx.beginPath(); ctx.moveTo(...P(M)); ctx.lineTo(...P(ap)); ctx.stroke(); ctx.setLineDash([]);
    for (let k = 1; k < L; k++){   // Hilfslinien (parallel zur langen Kante)
      const a = V.add(V.add(M, V.mul(n, k)), V.mul(d, -(L - k))), b = V.add(V.add(M, V.mul(n, k)), V.mul(d, L - k));
      ctx.strokeStyle = o.hl === k ? K.accent : parGeo; ctx.lineWidth = o.hl === k ? 3 : 1;
      ctx.beginPath(); ctx.moveTo(...P(a)); ctx.lineTo(...P(b)); ctx.stroke();
    }
    ctx.strokeStyle = colGeo; ctx.lineWidth = 1.5; ctx.beginPath();
    for (let k = -L + 1; k < L; k++){ const p = V.add(M, V.mul(d, k)), q = V.add(p, V.mul(n, k % 2 ? 0.25 : 0.45)); ctx.moveTo(...P(p)); ctx.lineTo(...P(q)); }
    ctx.stroke();
    G.txt(ctx, "Geodreieck", V.add(M, V.mul(n, 3.2)), colGeo, { size: 14, bg: false });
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
      <div class="gpane" data-p="heft" hidden><div class="hnote">📒 <b>Sicherung:</b> Das Tafelbild steht links groß. Schreibt den Merksatz ab und zeichnet die Skizze mit Geodreieck ins Heft.</div>${cfg.heft.extra || ""}</div>
    </aside></div>`;
  $("main").appendChild(sec);
  /* Menüeintrag kommt aus KAT (werkstatt.src.html) */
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
  T.animate = (dur, done) => { T.anim = { t0: performance.now(), dur }; const loop = () => { S.draw(); if (T.anim && performance.now() - T.anim.t0 < dur) requestAnimationFrame(loop); else { T.anim = null; if (done) done(); S.draw(); } }; requestAnimationFrame(loop); };
  cfg.init(T);

  /* Tafelbild */
  q(".tafel").innerHTML = `<h3>📒 ${cfg.heft.title}</h3><div class="tb"><div class="tt">${cfg.heft.text}</div><div>${cfg.heft.svg}${cfg.heft.tip ? `<div class="tip">${cfg.heft.tip}</div>` : ""}</div></div>`;

  /* Modus */
  const setMode = m => {
    T.mode = m; sec.querySelectorAll(".gmode button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === m));
    sec.querySelectorAll(".gpane").forEach(p => p.hidden = p.dataset.p !== m);
    q(".tafel").hidden = m !== "heft"; q(".stage").classList.toggle("heft", m === "heft");
    q(".chips").style.display = m === "ent" ? "" : "none";
    if (m === "ple") renderTask();
    T.update();
  };
  q(".gmode").addEventListener("click", e => { const b = e.target.closest("button"); if (b) setMode(b.dataset.v); });

  /* Entdecken: Schalter, Knöpfe, Chips */
  sec.querySelectorAll('.gpane[data-p="ent"] .seg[data-k]').forEach(sg => sg.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    sg.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
    cfg.seg(T, sg.dataset.k, b.dataset.v); T.update();
  }));
  const showChips = () => { if (cfg.chips) chips(`#v-${cfg.id} .chips`, cfg.chips, T.v, () => T.update()); };
  q('.gpane[data-p="ent"]').addEventListener("click", e => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    if (b.dataset.act === "__reset"){
      cfg.init(T);
      sec.querySelectorAll('.gpane[data-p="ent"] .seg[data-k]').forEach(sg => {
        const k = sg.dataset.k;
        sg.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.v === String(T.v[k]))));
      });
      showChips(); T.update(); return;
    }
    if (cfg.act){ cfg.act(T, b.dataset.act); T.update(); }
  });
  showChips();

  /* Ziehen und Tippen */
  let drag = null, downPos = null;
  const world = e => { const r = S.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  S.cv.addEventListener("pointerdown", e => {
    const [px, py] = world(e); downPos = [px, py];
    if (T.mode !== "ent" || !cfg.points) return;
    let best = null, bd = Math.max(26, G.s * 0.9);
    cfg.points(T).forEach(p => { const d = Math.hypot(G.X(p.x) - px, G.Y(p.y) - py); if (d < bd){ bd = d; best = p; } });
    if (best){ drag = best; S.cv.setPointerCapture(e.pointerId); }
  });
  S.cv.addEventListener("pointermove", e => {
    if (!drag) return; const [px, py] = world(e); let x = G.ix(px), y = G.iy(py);
    if (drag.constrain){ const c = drag.constrain(x, y); x = c.x; y = c.y; }
    else { const sn = drag.snap || 1; x = clamp(Math.round(x / sn) * sn, 0, G.cols); y = clamp(Math.round(y / sn) * sn, 0, G.rows); }
    if (x !== drag.x || y !== drag.y){ drag.x = x; drag.y = y; T.update(); }
  });
  S.cv.addEventListener("pointerup", e => {
    const [px, py] = world(e), moved = downPos && Math.hypot(px - downPos[0], py - downPos[1]) > 8, was = drag; drag = null;
    if (was || moved) return;
    const x = G.ix(px), y = G.iy(py);
    if (T.mode === "ent" && cfg.tap) { cfg.tap(T, x, y); T.update(); }
    else if (T.mode === "ple"){ const t = cfg.tasks[T.task]; if (t.tap){ t.tap(T, x, y); renderTask(); S.draw(); } }
  });
  S.cv.addEventListener("pointercancel", () => drag = null);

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
      <div class="row nurL"><button class="btn primary" data-a="step" ${T.step >= t.steps.length ? "disabled" : ""}>💡 ${T.step ? "Nächster Schritt" : "Lösung zeigen"} (${T.step}/${t.steps.length})</button><button class="btn" data-a="reset">↺ Von vorn</button></div>`;
  }
  const loadTask = k => { T.task = (k + cfg.tasks.length) % cfg.tasks.length; T.step = 0; T.picked = null; T.fb = ""; T.fbc = ""; T.anim = null; T.ts = {}; const t = cfg.tasks[T.task]; if (t.init) t.init(T); renderTask(); S.draw(); };
  pane.addEventListener("click", e => {
    const b = e.target.closest("[data-a]"); if (!b || b.disabled) return;
    const a = b.dataset.a, t = cfg.tasks[T.task];
    if (a === "prev") return loadTask(T.task - 1);
    if (a === "next") return loadTask(T.task + 1);
    if (a === "reset") return loadTask(T.task);
    if (a === "pick"){ T.picked = +b.dataset.i; const ok = T.picked === t.correct; T.fb = ok ? "✓ Richtig!" : "✗ Noch nicht. Überlegt noch einmal."; T.fbc = ok ? "ok" : "no"; }
    if (a === "step"){ T.step++; if (t.onStep) t.onStep(T, T.step); }
    renderTask(); S.draw();
  });
  T.feedback = (ok, text) => { T.fb = text || (ok ? "✓ Richtig!" : "✗ Noch nicht. Versucht es noch einmal."); T.fbc = ok ? "ok" : "no"; };
  loadTask(0);
  T.update();
  MODS[cfg.id] = {
    S, show: () => T.update(),
    sub: () => T.mode === "ent" ? null : T.mode,
    sel: v => setMode({ entdecken: "ent", plenum: "ple", heft: "heft" }[v] || v),
    zeige(o = {}){
      const m = { entdecken: "ent", plenum: "ple", heft: "heft" }[o.mode] || o.mode || "ent";
      setMode(m);
      if (o.reset){
        cfg.init(T);
        sec.querySelectorAll('.gpane[data-p="ent"] .seg[data-k]').forEach(sg => {
          const k = sg.dataset.k;
          sg.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.v === String(T.v[k]))));
        });
        showChips();
      }
      if (o.seg && cfg.seg){
        Object.entries(o.seg).forEach(([k, v]) => {
          const sg = sec.querySelector(`.gpane[data-p="ent"] .seg[data-k="${k}"]`);
          if (sg) sg.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.v === String(v))));
          cfg.seg(T, k, String(v));
        });
      }
      if (Array.isArray(o.act) && cfg.act){
        o.act.forEach(a => cfg.act(T, a));
      }
      if (o.chips){
        Object.entries(o.chips).forEach(([k, v]) => { T.v[k] = !!v; });
        showChips();
      }
      if (typeof o.task === "number" && m === "ple"){
        loadTask(o.task);
        return;
      }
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

/* ---------- gemeinsame Zeichen-Bausteine ---------- */
const named = (ctx, G, pts, col = K.text) => Object.entries(pts).forEach(([n, p]) => G.cross(ctx, p, n, col));

/* =============== 1 Strecke, Strahl, Gerade =============== */
geoTopic({
  id: "g-linien", icon: "⟷", nav: "Strecke, Strahl, Gerade", cols: 26, rows: 14,
  title: "Strecke, Strahl, Gerade", sub: "Ziehe die Punkte. Wähle die Art der Linie.",
  controls: `<div class="seg" data-k="kind"><button data-v="seg" aria-pressed="true">Strecke</button><button data-v="ray">Strahl</button><button data-v="line">Gerade</button></div>
    <div class="results" data-r></div><div class="phint" data-h></div>`,
  chips: [{ k: "test", label: "Punkt P prüfen", col: K.c1 }],
  init(T){ T.v = { kind: "seg", A: PT(5, 5), B: PT(15, 9), P: PT(20, 11), test: true }; },
  points: T => [T.v.A, T.v.B].concat(T.v.test ? [T.v.P] : []),
  seg(T, k, v){ T.v[k] = v; },
  draw(ctx, G, T){
    const { A, B, P, kind } = T.v;
    G.line(ctx, A, B, kind, K.accent, 4);
    if (kind !== "seg"){ const d = V.unit(V.sub(B, A)); G.txt(ctx, "geht unendlich weiter →", V.add(B, V.mul(d, 2.5)), K.muted, { size: 14, dy: 22 }); }
    if (kind === "line"){ const d = V.unit(V.sub(A, B)); G.txt(ctx, "← unendlich", V.add(A, V.mul(d, 2.5)), K.muted, { size: 14, dy: 22 }); }
    G.cross(ctx, A, "A", K.text, { drag: true }); G.cross(ctx, B, "B", K.text, { drag: true });
    if (T.v.test) G.cross(ctx, P, "P", K.c1, { drag: true });
  },
  panel(T){
    const { A, B, P, kind } = T.v, same = A.x === B.x && A.y === B.y, L = V.len(V.sub(B, A));
    const nm = { seg: `Strecke <span class="ol">AB</span>`, ray: "Strahl AB", line: "Gerade AB" }[kind];
    let h = res(K.accent, "Name", nm) + res(K.text, "Endpunkte", { seg: "2 Endpunkte: A und B", ray: "1 Anfangspunkt: A", line: "kein Endpunkt" }[kind]);
    h += res(K.c3, "Länge", kind === "seg" ? `${fmt(L)} Kästchen = ${cm(L)}` : "unendlich lang – man kann sie nicht messen");
    if (T.v.test && !same){
      const on = distToLine(P, A, B) < 0.05, t = V.dot(V.sub(P, A), V.sub(B, A)) / (L * L);
      const inK = on && (kind === "line" || (kind === "ray" && t >= -1e-9) || (t >= -1e-9 && t <= 1 + 1e-9));
      h += res(K.c1, "Liegt P darauf?", inK ? "✓ ja" : on ? "✗ nein – P liegt auf der Verlängerung" : "✗ nein – P liegt daneben");
    }
    T.q("[data-r]").innerHTML = h;
    T.q("[data-h]").textContent = same ? "A und B liegen aufeinander. Ziehe B weg." : { seg: "Eine Strecke ist das kürzeste Stück zwischen zwei Punkten.", ray: "Ein Strahl beginnt bei A und geht durch B immer weiter.", line: "Eine Gerade geht in beide Richtungen immer weiter." }[kind];
  },
  tasks: [
    { q: "Was für eine Linie ist das?", choices: ["Strecke", "Strahl", "Gerade"], correct: 1,
      steps: ["Die Linie hat links einen Anfangspunkt A.", "Rechts hört sie nicht auf. Sie geht unendlich weiter.", "Ein Anfangspunkt, auf einer Seite unendlich: <b>Strahl</b>."],
      draw(ctx, G, s){ G.line(ctx, PT(4, 6), PT(14, 9), "ray", K.accent, 4); G.cross(ctx, PT(4, 6), "A"); G.cross(ctx, PT(14, 9), "B"); if (s >= 1) G.txt(ctx, "Anfangspunkt", PT(4, 6), K.c1, { dy: 26 }); } },
    { q: "Was für eine Linie ist das?", choices: ["Strecke", "Strahl", "Gerade"], correct: 2,
      steps: ["Die Linie hat keinen Endpunkt.", "Sie geht in beide Richtungen unendlich weiter: <b>Gerade</b>.", "Geraden bekommen oft kleine Buchstaben, z. B. g."],
      draw(ctx, G, s){ G.line(ctx, PT(8, 4), PT(18, 10), "line", K.accent, 4); G.cross(ctx, PT(8, 4), "C"); G.cross(ctx, PT(18, 10), "D"); if (s >= 3) G.txt(ctx, "g", PT(21, 12.6), K.accent, { size: 26 }); } },
    { q: "Wie lang ist die Strecke <span class='ol'>EF</span>? (1 Kästchen = 0,5 cm)", choices: ["8 cm", "4 cm", "2 cm", "16 cm"], correct: 1,
      steps: ["Zähle die Kästchen von E bis F: 8 Kästchen.", "1 Kästchen ist 0,5 cm lang.", "8 · 0,5 cm = <b>4 cm</b>. Also |EF| = 4 cm."],
      draw(ctx, G, s){ G.line(ctx, PT(6, 7), PT(14, 7), "seg", K.accent, 4); G.cross(ctx, PT(6, 7), "E"); G.cross(ctx, PT(14, 7), "F");
        if (s >= 1) for (let i = 0; i < 8; i++) G.txt(ctx, String(i + 1), PT(6.5 + i, 7), K.c1, { dy: 22, size: 15, bg: false }); } },
    { q: "Welcher Punkt liegt auf der Strecke <span class='ol'>AB</span>?", choices: ["P", "Q", "R"], correct: 0,
      steps: ["P liegt zwischen A und B auf der Linie: ✓", "Q liegt auf der Verlängerung. Q liegt auf der Geraden AB, aber nicht auf der Strecke.", "R liegt neben der Strecke."],
      draw(ctx, G, s){ const A = PT(4, 4), B = PT(16, 10); if (s >= 2) G.line(ctx, A, B, "line", K.ref, 2, [8, 7]); G.line(ctx, A, B, "seg", K.accent, 4);
        named(ctx, G, { A, B }); G.cross(ctx, PT(10, 7), "P", K.c1); G.cross(ctx, PT(20, 12), "Q", K.c1); G.cross(ctx, PT(12, 4), "R", K.c1); } },
    { q: "Wie viele Strecken kann man zwischen den drei Punkten A, B und C zeichnen?", choices: ["2", "3", "6", "1"], correct: 1,
      steps: ["Strecke <span class='ol'>AB</span>", "Strecke <span class='ol'>BC</span>", "Strecke <span class='ol'>CA</span> – zusammen <b>3 Strecken</b>. Es entsteht ein Dreieck."],
      draw(ctx, G, s){ const A = PT(5, 3), B = PT(19, 4), C = PT(11, 12); const L = [[A, B], [B, C], [C, A]];
        L.slice(0, s).forEach(([p, q2]) => G.line(ctx, p, q2, "seg", K.accent, 4)); named(ctx, G, { A, B, C }); } },
    { q: "Zeichnet einen Strahl, der in P beginnt und durch Q geht. Wo liegt der Anfangspunkt?", choices: ["bei P", "bei Q", "es gibt keinen"], correct: 0,
      steps: ["Ein Strahl hat genau einen Anfangspunkt.", "Er beginnt bei P und geht durch Q immer weiter.", "Achtung: Strahl PQ und Strahl QP sind verschieden!"],
      draw(ctx, G, s){ const P = PT(6, 5), Q = PT(12, 9); if (s >= 2) G.line(ctx, P, Q, "ray", K.accent, 4); if (s >= 3) G.line(ctx, Q, P, "ray", K.c3, 3, [10, 6]); G.cross(ctx, P, "P"); G.cross(ctx, Q, "Q"); } },
  ],
  heft: { title: "Strecke, Strahl und Gerade",
    text: `<p><b>Strecke <span class="ol">AB</span>:</b> hat <span class="mk">zwei Endpunkte</span>. Man kann ihre Länge messen: |AB| = 3 cm.</p>
      <p><b>Strahl AB:</b> hat <span class="mk">einen Anfangspunkt</span> A. Auf der anderen Seite ist er unendlich lang.</p>
      <p><b>Gerade g:</b> hat <span class="mk">keinen Endpunkt</span>. Sie ist auf beiden Seiten unendlich lang.</p>`,
    svg: `<svg viewBox="0 0 320 230"><g stroke="#16202a" stroke-width="3" stroke-linecap="round" font-family="system-ui,sans-serif" font-size="18" font-weight="700" fill="#16202a">
      <line x1="40" y1="45" x2="200" y2="45"/><path d="M34 39l12 12M46 39l-12 12M194 39l12 12M206 39l-12 12"/><text x="30" y="30" stroke="none">A</text><text x="196" y="30" stroke="none">B</text><text x="225" y="51" stroke="none" fill="#1d4ed8">Strecke</text>
      <line x1="40" y1="120" x2="215" y2="120"/><path d="M34 114l12 12M46 114l-12 12M122 114l12 12M134 114l-12 12"/><text x="30" y="105" stroke="none">A</text><text x="124" y="105" stroke="none">B</text><path d="M215 120l-12-7v14z" stroke="none"/><text x="225" y="126" stroke="none" fill="#1d4ed8">Strahl</text>
      <line x1="20" y1="195" x2="215" y2="195"/><path d="M20 195l12-7v14zM215 195l-12-7v14z" stroke="none"/><text x="100" y="182" stroke="none">g</text><text x="225" y="201" stroke="none" fill="#1d4ed8">Gerade</text></g></svg>`,
    tip: "Zeichne mit Geodreieck. Punkte markierst du mit einem kleinen Kreuz ×." },
});

/* =============== 2 Zueinander senkrecht =============== */
function perpDraw(ctx, G, A, B, P, k){
  const d = V.unit(V.sub(B, A)), F = foot(P, A, B); let n = V.unit(V.sub(P, F)); if (V.len(V.sub(P, F)) < 1e-9) n = V.perp(d);
  if (k >= 2 && k < 4){ const M = k === 2 ? V.add(F, V.mul(d, -5)) : F; G.geo(ctx, M, n, d); }
  if (k >= 4){ G.line(ctx, F, P, "line", K.c3, 4); G.ra(ctx, F, d, n); G.txt(ctx, "h ⊥ g", V.add(P, V.mul(n, 1.5)), K.c3, { dx: 30 }); }
  return F;
}
const PERP_STEPS = ["Gegeben: die Gerade g und der Punkt P.", "Lege die Mittellinie des Geodreiecks auf g.", "Schiebe das Geodreieck auf g entlang, bis die lange Kante durch P geht.", "Zeichne an der langen Kante entlang. Die neue Gerade h ist senkrecht zu g: h ⊥ g."];
geoTopic({
  id: "g-senkrecht", icon: "⊥", nav: "Zueinander senkrecht", cols: 26, rows: 14,
  title: "Zueinander senkrecht", sub: "Ziehe Q, bis h senkrecht auf g steht.",
  controls: `<div class="results" data-r></div><div class="phint" data-h></div>
    <div class="param"><div class="lblrow">Senkrechte durch P mit dem Geodreieck zeichnen</div>
    <div class="cstep"><button class="btn" data-act="kprev" aria-label="Schritt zurück">◀</button><span data-k>Schritt 0 von 4</span><button class="btn primary" data-act="knext" aria-label="nächster Schritt">▶</button></div></div>
    <div class="ctext" data-c></div>`,
  init(T){ T.v = { A: PT(3, 4), B: PT(23, 7), P: PT(9, 12), Q: PT(13, 2), k: 0 }; },
  points: T => T.v.k ? [T.v.A, T.v.B, T.v.P] : [T.v.A, T.v.B, T.v.P, T.v.Q],
  act(T, a){ T.v.k = clamp(T.v.k + (a === "knext" ? 1 : -1), 0, 4); },
  draw(ctx, G, T){
    const { A, B, P, Q, k } = T.v;
    G.line(ctx, A, B, "line", K.accent, 4); G.txt(ctx, "g", V.add(B, V.mul(V.unit(V.sub(B, A)), 2.5)), K.accent, { dy: 24, size: 24 });
    if (!k){
      G.line(ctx, P, Q, "line", K.c3, 4);
      const S = intersect(A, V.sub(B, A), P, V.sub(Q, P));
      if (S){ const ang = angleDeg(V.sub(B, A), V.sub(Q, P));
        if (Math.abs(ang - 90) < 1e-6){ G.ra(ctx, S, V.sub(B, A), V.sub(P, S).x || V.sub(P, S).y ? V.sub(P, S) : V.sub(Q, S)); G.txt(ctx, "g ⊥ h  (90°)", S, K.c1, { dx: 70, dy: 34 }); }
        else G.txt(ctx, fmt(ang, 0) + "°", S, K.c2, { dx: 40, dy: 30 }); }
      G.cross(ctx, Q, "Q", K.c3, { drag: true });
    } else perpDraw(ctx, G, A, B, P, k);
    G.cross(ctx, A, "A", K.text, { drag: true }); G.cross(ctx, B, "B", K.text, { drag: true }); G.cross(ctx, P, "P", K.c3, { drag: true });
  },
  panel(T){
    const { A, B, P, Q, k } = T.v, ang = angleDeg(V.sub(B, A), V.sub(Q, P)), ok = Math.abs(ang - 90) < 1e-6;
    T.q("[data-r]").innerHTML = k ? res(K.c3, "Konstruktion", `Schritt ${k} von 4`) : res(ok ? K.c1 : K.c2, "Winkel zwischen g und h", `${fmt(ang, 1)}°`) + res(ok ? K.accent : K.muted, "Sind g und h senkrecht?", ok ? "✓ ja: g ⊥ h" : "✗ nein");
    T.q("[data-h]").textContent = k ? "" : ok ? "Genau 90°: ein rechter Winkel." : ang > 80 ? "Fast! Noch ein kleines Stück." : "Ziehe Q, bis der Winkel 90° ist.";
    T.q("[data-k]").textContent = `Schritt ${k} von 4`; T.q("[data-c]").textContent = k ? PERP_STEPS[k - 1] : "";
  },
  tasks: [
    { q: "Welche Geraden sind zueinander senkrecht?", choices: ["a ⊥ b und c ⊥ d", "a ⊥ c", "b ⊥ d", "keine"], correct: 0,
      steps: ["a ist waagerecht, b ist senkrecht (von oben nach unten): rechter Winkel.", "c und d kreuzen sich schräg – auch hier ein rechter Winkel.", "Also: a ⊥ b und c ⊥ d."],
      draw(ctx, G, s){ const L = { a: [PT(1, 4), PT(25, 4)], b: [PT(6, 1), PT(6, 13)], c: [PT(12, 2), PT(22, 12)], d: [PT(14, 12), PT(24, 2)] };
        Object.entries(L).forEach(([n, [p, q2]], i) => { G.line(ctx, p, q2, "line", [K.accent, K.c3, K.c4, K.c1][i], 3.5); G.txt(ctx, n, V.add(q2, PT(0.6, -0.6)), [K.accent, K.c3, K.c4, K.c1][i], { size: 22 }); });
        if (s >= 1) G.ra(ctx, PT(6, 4), PT(1, 0), PT(0, 1)); if (s >= 2) G.ra(ctx, PT(19, 9), PT(1, 1), PT(-1, 1)); } },
    { q: "Steht h senkrecht auf g?", choices: ["ja", "nein"], correct: 0,
      steps: ["Prüfe mit dem Geodreieck: Lege die Mittellinie auf g.", "Die lange Kante liegt genau auf h.", "Also bilden g und h einen rechten Winkel: <b>h ⊥ g</b>."],
      draw(ctx, G, s){ const A = PT(4, 3), B = PT(22, 9), S = PT(13, 6), d = V.unit(V.sub(B, A)), n = V.perp(d);
        G.line(ctx, A, B, "line", K.accent, 4); G.line(ctx, S, V.add(S, n), "line", K.c3, 4); G.txt(ctx, "g", PT(24, 9.7), K.accent, { size: 24 }); G.txt(ctx, "h", V.add(S, V.mul(n, 6.5)), K.c3, { size: 24, dx: 20 });
        if (s >= 1) G.geo(ctx, S, n, d); if (s >= 3) G.ra(ctx, S, d, n); } },
    { q: "Steht h senkrecht auf g?", choices: ["ja", "nein"], correct: 1,
      steps: ["Lege die Mittellinie des Geodreiecks auf g.", "Die lange Kante liegt nicht auf h – h ist etwas schief.", "Der Winkel ist etwa 82°, nicht 90°. Also: <b>nein</b>."],
      draw(ctx, G, s){ const A = PT(3, 4), B = PT(23, 4), S = PT(13, 4); G.line(ctx, A, B, "line", K.accent, 4); G.line(ctx, S, PT(14.4, 14), "line", K.c3, 4);
        G.txt(ctx, "g", PT(24.5, 4.8), K.accent, { size: 24 }); G.txt(ctx, "h", PT(14.8, 12.8), K.c3, { size: 24, dx: 18 });
        if (s >= 1) G.geo(ctx, S, PT(0, 1), PT(1, 0)); if (s >= 3) G.txt(ctx, "≈ 82°", S, K.c2, { dx: 46, dy: -40 }); } },
    { q: "Zwei senkrechte Geraden schneiden sich. Wie viele rechte Winkel entstehen?", choices: ["1", "2", "4"], correct: 2,
      steps: ["Oben rechts: ein rechter Winkel.", "Oben links und unten rechts: auch rechte Winkel.", "Unten links ebenfalls: zusammen <b>4 rechte Winkel</b>."],
      draw(ctx, G, s){ const S = PT(13, 7); G.line(ctx, PT(2, 7), PT(24, 7), "line", K.accent, 4); G.line(ctx, PT(13, 1), PT(13, 13), "line", K.c3, 4);
        const q4 = [[PT(1, 0), PT(0, 1)], [PT(-1, 0), PT(0, 1)], [PT(1, 0), PT(0, -1)], [PT(-1, 0), PT(0, -1)]];
        q4.slice(0, s === 1 ? 1 : s === 2 ? 3 : s >= 3 ? 4 : 0).forEach(([u, v]) => G.ra(ctx, S, u, v)); } },
    { q: "Zeichnet die Senkrechte zu g durch P – Schritt für Schritt.", hint: "Tippt auf „Lösung zeigen“ für jeden Schritt.",
      steps: PERP_STEPS.slice(1),
      draw(ctx, G, s){ const A = PT(3, 3), B = PT(23, 8), P = PT(10, 12); G.line(ctx, A, B, "line", K.accent, 4); G.txt(ctx, "g", PT(24.3, 8.9), K.accent, { size: 24 }); perpDraw(ctx, G, A, B, P, s + 1); G.cross(ctx, P, "P", K.c3); } },
    { q: "Wo findet ihr senkrechte Linien im Klassenraum?", hint: "Erst sammeln, dann aufdecken.",
      steps: ["Tafel: die Kanten oben und an der Seite.", "Fenster und Türrahmen.", "Tischbein und Tischplatte, Heftrand und Heftlinien."],
      draw(ctx, G, s){ ctx.save(); ctx.strokeStyle = K.text; ctx.lineWidth = 4; ctx.strokeRect(G.X(6), G.Y(12), 14 * G.s, 9 * G.s); ctx.strokeStyle = K.muted; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(G.X(13), G.Y(12)); ctx.lineTo(G.X(13), G.Y(3)); ctx.moveTo(G.X(6), G.Y(7.5)); ctx.lineTo(G.X(20), G.Y(7.5)); ctx.stroke(); ctx.restore();
        G.txt(ctx, "Fenster", PT(13, 12.8), K.muted); if (s >= 1){ G.ra(ctx, PT(6, 3), PT(1, 0), PT(0, 1)); G.ra(ctx, PT(13, 7.5), PT(1, 0), PT(0, 1)); } } },
  ],
  heft: { title: "Zueinander senkrecht",
    text: `<p>Zwei Geraden sind <b>zueinander senkrecht</b>, wenn sie einen <span class="mk">rechten Winkel (90°)</span> bilden.</p>
      <p>Man schreibt: <b>g ⊥ h</b> (g ist senkrecht zu h).</p>
      <p>Prüfen und zeichnen mit dem Geodreieck: Die <b>Mittellinie</b> liegt auf g, die lange Kante zeigt die Senkrechte.</p>`,
    svg: `<svg viewBox="0 0 300 230"><g stroke-linecap="round" font-family="system-ui,sans-serif" font-weight="700" font-size="20">
      <line x1="20" y1="150" x2="280" y2="150" stroke="#16202a" stroke-width="3"/><line x1="150" y1="15" x2="150" y2="215" stroke="#1d4ed8" stroke-width="3"/>
      <path d="M150 128h22v22" fill="none" stroke="#c81e3a" stroke-width="2.5"/><circle cx="161" cy="139" r="3" fill="#c81e3a"/>
      <text x="262" y="140" fill="#16202a">g</text><text x="158" y="32" fill="#1d4ed8">h</text><text x="190" y="105" fill="#c81e3a">90°</text><text x="30" y="40" fill="#16202a">g ⊥ h</text></g></svg>`,
    tip: "Den rechten Winkel markierst du mit einem kleinen Viereck und einem Punkt." },
});

/* =============== 3 Zueinander parallel =============== */
function parDraw(ctx, G, A, B, P, k){
  const d = V.unit(V.sub(B, A)), F = foot(P, A, B), dist = V.len(V.sub(P, F)); const nn = dist > 1e-9 ? V.unit(V.sub(F, P)) : V.perp(d);
  if (dist > 7.5){ G.txt(ctx, "P ist zu weit weg – höchstens 7 Kästchen", P, K.c2, { dy: 36 }); return; }
  if (k === 2 || k === 3){ const M = k === 2 ? F : P; G.geo(ctx, M, d, k === 2 ? V.mul(nn, -1) : nn, { hl: k === 3 && Math.abs(dist - Math.round(dist)) < 1e-6 ? Math.round(dist) : undefined }); }
  if (k >= 4){ G.line(ctx, P, V.add(P, d), "line", K.c3, 4); G.txt(ctx, "h ∥ g", V.add(P, V.mul(d, 6)), K.c3, { dy: -24 }); }
}
const PAR_STEPS = ["Gegeben: die Gerade g und der Punkt P.", "Lege die lange Kante des Geodreiecks auf g.", "Verschiebe das Geodreieck. Eine Hilfslinie bleibt immer auf g. Stopp, wenn die lange Kante durch P geht.", "Zeichne an der langen Kante entlang. Die neue Gerade h ist parallel zu g: h ∥ g."];
geoTopic({
  id: "g-parallel", icon: "∥", nav: "Zueinander parallel", cols: 26, rows: 14,
  title: "Zueinander parallel", sub: "Ziehe D, bis h parallel zu g ist.",
  controls: `<div class="results" data-r></div><div class="phint" data-h></div>
    <div class="param"><div class="lblrow">Parallele durch P mit dem Geodreieck zeichnen</div>
    <div class="cstep"><button class="btn" data-act="kprev" aria-label="Schritt zurück">◀</button><span data-k>Schritt 0 von 4</span><button class="btn primary" data-act="knext" aria-label="nächster Schritt">▶</button></div></div>
    <div class="ctext" data-c></div>`,
  init(T){ T.v = { A: PT(2, 3), B: PT(22, 6), C: PT(4, 9), D: PT(20, 13), k: 0 }; },
  points: T => T.v.k ? [T.v.A, T.v.B, T.v.C] : [T.v.A, T.v.B, T.v.C, T.v.D],
  act(T, a){ T.v.k = clamp(T.v.k + (a === "knext" ? 1 : -1), 0, 4); },
  draw(ctx, G, T){
    const { A, B, C, D, k } = T.v, u = V.sub(B, A);
    G.line(ctx, A, B, "line", K.accent, 4); G.txt(ctx, "g", V.add(B, V.mul(V.unit(u), 1.5)), K.accent, { dy: 24, size: 24 });
    if (!k){
      const v = V.sub(D, C); G.line(ctx, C, D, "line", K.c3, 4); G.txt(ctx, "h", V.add(D, V.mul(V.unit(v), 1.5)), K.c3, { dy: -24, size: 24 });
      if (Math.abs(V.cross(u, v)) < 1e-9){
        for (const t of [0.3, 0.7]){ const p = V.add(A, V.mul(u, t)), f = foot(p, C, D); G.line(ctx, p, f, "seg", K.c1, 2.5, [6, 5]); G.ra(ctx, p, u, V.sub(f, p)); }
        G.txt(ctx, "g ∥ h – überall gleicher Abstand", V.add(A, V.mul(u, 0.5)), K.c1, { dy: 34 });
      } else { const S = intersect(A, u, C, v); if (S && S.x >= 0 && S.x <= 26 && S.y >= 0 && S.y <= 14){ G.cross(ctx, S, "S", K.c2); G.txt(ctx, "Schnittpunkt", S, K.c2, { dy: 30 }); } }
      G.cross(ctx, D, "D", K.c3, { drag: true }); G.cross(ctx, C, "C", K.c3, { drag: true });
    } else { parDraw(ctx, G, A, B, C, k); G.cross(ctx, C, "P", K.c3, { drag: true }); }
    G.cross(ctx, A, "A", K.text, { drag: true }); G.cross(ctx, B, "B", K.text, { drag: true });
  },
  panel(T){
    const { A, B, C, D, k } = T.v, u = V.sub(B, A), v = V.sub(D, C), par = Math.abs(V.cross(u, v)) < 1e-9;
    const ang = angleDeg(u, v), dist = distToLine(C, A, B);
    T.q("[data-r]").innerHTML = k ? res(K.c3, "Konstruktion", `Schritt ${k} von 4`) + res(K.c1, "Abstand von P zu g", cm(dist))
      : res(par ? K.accent : K.c2, "Sind g und h parallel?", par ? "✓ ja: g ∥ h" : `✗ nein – Winkel ${fmt(ang, 1)}°`) + (par ? res(K.c1, "Abstand zwischen g und h", cm(dist)) : "");
    T.q("[data-h]").textContent = k ? "" : par ? "Parallele Geraden schneiden sich nie." : "Die Geraden schneiden sich irgendwo. Ziehe D.";
    T.q("[data-k]").textContent = `Schritt ${k} von 4`; T.q("[data-c]").textContent = k ? PAR_STEPS[k - 1] : "";
  },
  tasks: [
    { q: "Welche Geraden sind zueinander parallel?", choices: ["a ∥ c", "a ∥ b", "b ∥ d", "keine"], correct: 0,
      steps: ["a und c steigen gleich stark an.", "Miss den Abstand an zwei Stellen: beide Male gleich.", "Also <b>a ∥ c</b>. b und d schneiden sich (außerhalb des Bildes)."],
      draw(ctx, G, s){ const L = { a: [PT(1, 2), PT(13, 6)], b: [PT(2, 12), PT(24, 9)], c: [PT(5, 1), PT(17, 5)], d: [PT(2, 9), PT(24, 13)] };
        Object.entries(L).forEach(([n, [p, q2]], i) => { G.line(ctx, p, q2, "line", [K.accent, K.c3, K.c4, K.c1][i], 3.5); });
        G.txt(ctx, "a", PT(20, 9.5), K.accent, { size: 22 }); G.txt(ctx, "c", PT(23, 6.5), K.c4, { size: 22 }); G.txt(ctx, "b", PT(4, 12.8), K.c3, { size: 22 }); G.txt(ctx, "d", PT(4, 10.6), K.c1, { size: 22 });
        if (s >= 2) for (const x of [7, 16]){ const p = PT(x, 2 + (x - 1) / 3), f = foot(p, PT(5, 1), PT(17, 5)); G.line(ctx, p, f, "seg", K.text, 2.5, [5, 4]); } } },
    { q: "Zeichnet die Parallele zu g durch P – Schritt für Schritt.", hint: "Tippt auf „Lösung zeigen“ für jeden Schritt.", steps: PAR_STEPS.slice(1),
      draw(ctx, G, s){ const A = PT(2, 3), B = PT(24, 5), P = PT(10, 9); G.line(ctx, A, B, "line", K.accent, 4); G.txt(ctx, "g", PT(24.5, 6), K.accent, { size: 24 }); parDraw(ctx, G, A, B, P, s + 1); G.cross(ctx, P, "P", K.c3); } },
    { q: "Können sich zwei parallele Geraden schneiden?", choices: ["ja", "nein"], correct: 1,
      steps: ["Parallele Geraden haben überall den gleichen Abstand.", "Darum kommen sie sich nie näher.", "Sie schneiden sich <b>nie</b> – auch nicht weit weg."],
      draw(ctx, G, s){ G.line(ctx, PT(0, 5), PT(26, 5), "line", K.accent, 4); G.line(ctx, PT(0, 9), PT(26, 9), "line", K.c3, 4);
        if (s >= 1) for (const x of [4, 13, 22]){ G.line(ctx, PT(x, 5), PT(x, 9), "seg", K.c1, 2.5, [5, 4]); G.txt(ctx, "2 cm", PT(x, 7), K.c1, { dx: 30, size: 15 }); } } },
    { q: "Es gilt g ∥ h und h ∥ k. Was gilt für g und k?", choices: ["g ∥ k", "g ⊥ k", "g und k schneiden sich"], correct: 0,
      steps: ["g läuft in die gleiche Richtung wie h.", "k läuft auch in die gleiche Richtung wie h.", "Also laufen g und k in die gleiche Richtung: <b>g ∥ k</b>."],
      draw(ctx, G, s){ [[3, K.accent, "g"], [7, K.c3, "h"], [11, K.c4, "k"]].forEach(([y, c, n]) => { G.line(ctx, PT(0, y - 1), PT(26, y + 1), "line", c, 4); G.txt(ctx, n, PT(24, y + 1.6), c, { size: 22 }); }); } },
    { q: "g steht senkrecht auf a. h steht auch senkrecht auf a. Was gilt für g und h?", choices: ["g ⊥ h", "g ∥ h", "nichts"], correct: 1,
      steps: ["g bildet mit a einen rechten Winkel.", "h bildet mit a auch einen rechten Winkel.", "Zwei Senkrechten zur gleichen Geraden sind parallel: <b>g ∥ h</b>."],
      draw(ctx, G, s){ G.line(ctx, PT(0, 4), PT(26, 4), "line", K.text, 4); G.txt(ctx, "a", PT(25, 4.8), K.text, { size: 22 });
        G.line(ctx, PT(8, 4), PT(8, 13), "line", K.accent, 4); G.line(ctx, PT(17, 4), PT(17, 13), "line", K.c3, 4); G.txt(ctx, "g", PT(8, 13), K.accent, { dx: 16, dy: 10, size: 22 }); G.txt(ctx, "h", PT(17, 13), K.c3, { dx: 16, dy: 10, size: 22 });
        if (s >= 1) G.ra(ctx, PT(8, 4), PT(1, 0), PT(0, 1)); if (s >= 2) G.ra(ctx, PT(17, 4), PT(1, 0), PT(0, 1)); } },
    { q: "Wo seht ihr parallele Linien?", hint: "Erst sammeln, dann aufdecken.", steps: ["Linien im Heft", "Bahnschienen und Zebrastreifen", "Gegenüberliegende Seiten von Tafel, Tür und Buch"],
      draw(ctx, G, s){ for (let i = 0; i < 6; i++) G.line(ctx, PT(5 + i * 3, 2), PT(5 + i * 3, 12), "seg", K.text, 14); G.txt(ctx, "Zebrastreifen", PT(13, 13), K.muted); } },
  ],
  heft: { title: "Zueinander parallel",
    text: `<p>Zwei Geraden sind <b>zueinander parallel</b>, wenn sie <span class="mk">überall den gleichen Abstand</span> haben.</p>
      <p>Parallele Geraden <b>schneiden sich nie</b>.</p><p>Man schreibt: <b>g ∥ h</b> (g ist parallel zu h).</p>
      <p>Zeichnen mit dem Geodreieck: Eine <b>Hilfslinie</b> liegt auf g, die lange Kante geht durch P.</p>`,
    svg: `<svg viewBox="0 0 300 200"><g font-family="system-ui,sans-serif" font-weight="700" font-size="20" stroke-linecap="round">
      <line x1="15" y1="60" x2="285" y2="60" stroke="#1d4ed8" stroke-width="3"/><line x1="15" y1="140" x2="285" y2="140" stroke="#16202a" stroke-width="3"/>
      <g stroke="#c81e3a" stroke-width="2" stroke-dasharray="6 5"><line x1="70" y1="60" x2="70" y2="140"/><line x1="220" y1="60" x2="220" y2="140"/></g>
      <text x="268" y="50" fill="#1d4ed8">h</text><text x="268" y="168" fill="#16202a">g</text><text x="80" y="106" fill="#c81e3a" font-size="16">2 cm</text><text x="230" y="106" fill="#c81e3a" font-size="16">2 cm</text><text x="115" y="30" fill="#16202a">g ∥ h</text></g></svg>`,
    tip: "Merke: Die Abstände misst du immer senkrecht." },
});

/* =============== 4 Quadratgitter / Koordinaten =============== */
function axes(ctx, G, nx, ny){
  ctx.save(); arrow(ctx, G.X(0), G.Y(0), G.X(nx) + 18, G.Y(0), K.text, 2.5, 12); arrow(ctx, G.X(0), G.Y(0), G.X(0), G.Y(ny) - 18, K.text, 2.5, 12);
  ctx.fillStyle = K.text; ctx.font = `700 ${clamp(G.s * 0.5, 13, 18)}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "top";
  for (let i = 0; i <= nx; i++) ctx.fillText(String(i), G.X(i), G.Y(0) + 6);
  ctx.textAlign = "right"; ctx.textBaseline = "middle"; for (let j = 1; j <= ny; j++) ctx.fillText(String(j), G.X(0) - 8, G.Y(j));
  ctx.font = `800 ${clamp(G.s * 0.6, 15, 22)}px ${FONT}`; ctx.fillStyle = K.c3; ctx.textAlign = "left"; ctx.fillText("x", G.X(nx) + 8, G.Y(0) - 18); ctx.fillStyle = K.c1; ctx.fillText("y", G.X(0) + 10, G.Y(ny) - 4);
  ctx.restore();
}
function walk(ctx, G, p){   // erst nach rechts, dann nach oben
  if (p.x > 0) arrow(ctx, G.X(0), G.Y(0) - 3, G.X(p.x), G.Y(0) - 3, K.c3, 4, 13);
  if (p.y > 0) arrow(ctx, G.X(p.x), G.Y(0), G.X(p.x), G.Y(p.y), K.c1, 4, 13);
}
const gpoly = (ctx, G, pts, col, close = true) => { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.lineJoin = "round"; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(G.X(p.x), G.Y(p.y)) : ctx.moveTo(G.X(p.x), G.Y(p.y))); if (close) ctx.closePath(); ctx.stroke(); ctx.restore(); };
const crd = p => `(${fmt(p.x)} | ${fmt(p.y)})`;
geoTopic({
  id: "g-koord", icon: "⌗", nav: "Quadratgitter", cols: 14, rows: 10, padL: 34, padB: 30, padR: 34, fill: false,
  title: "Quadratgitter: Punkte finden", sub: "Tippe auf einen Gitterpunkt. Tippe noch einmal zum Löschen.",
  controls: `<div class="results" data-r></div><div class="phint" data-h></div>
    <div class="row"><button class="btn" data-act="clear">🗑 Alle löschen</button><button class="btn" data-act="house">🏠 Beispiel</button></div>`,
  chips: [{ k: "connect", label: "Punkte verbinden", col: K.accent }, { k: "walk", label: "Weg zeigen", col: K.c3 }],
  init(T){ T.v = { pts: [], connect: true, walk: true, n: 0 }; },
  tap(T, x, y){
    const p = PT(Math.round(x), Math.round(y)); if (p.x < 0 || p.y < 0 || p.x > 14 || p.y > 10) return;
    const i = T.v.pts.findIndex(q2 => q2.x === p.x && q2.y === p.y);
    if (i >= 0) T.v.pts.splice(i, 1); else { p.n = LETTERS[T.v.n++ % 26]; T.v.pts.push(p); }
  },
  act(T, a){ if (a === "clear"){ T.v.pts = []; T.v.n = 0; } if (a === "house"){ T.v.pts = [PT(2, 1), PT(7, 1), PT(7, 5), PT(4.5, 8), PT(2, 5)].map((p, i) => Object.assign(p, { n: LETTERS[i] })); T.v.n = 5; } },
  draw(ctx, G, T){
    axes(ctx, G, 14, 10); const P = T.v.pts;
    if (T.v.connect && P.length > 1) gpoly(ctx, G, P, K.accent, P.length > 2);
    if (T.v.walk && P.length) walk(ctx, G, P[P.length - 1]);
    P.forEach(p => G.cross(ctx, p, `${p.n}${crd(p)}`, K.text));
  },
  panel(T){
    const P = T.v.pts, l = P[P.length - 1];
    T.q("[data-r]").innerHTML = P.length ? P.map(p => res(p === l ? K.c1 : K.text, "Punkt " + p.n, p.n + crd(p))).join("") : res(K.muted, "Punkte", "noch keine – tippe ins Gitter");
    T.q("[data-h]").innerHTML = l ? `${l.n}${crd(l)}: erst <b style="color:var(--c3)">${l.x} nach rechts</b>, dann <b style="color:var(--c1)">${l.y} nach oben</b>.` : "Erst nach rechts (Rechtswert), dann nach oben (Hochwert).";
  },
  tasks: [
    { q: "Welche Koordinaten hat der Punkt A?", choices: ["A(4 | 2)", "A(2 | 4)", "A(4 | 4)", "A(2 | 2)"], correct: 0,
      steps: ["Starte im Ursprung (0 | 0).", "Gehe 4 nach rechts: Rechtswert 4.", "Gehe 2 nach oben: Hochwert 2. <b>A(4 | 2)</b>."],
      draw(ctx, G, s){ axes(ctx, G, 14, 10); const A = PT(4, 2); if (s >= 2) arrow(ctx, G.X(0), G.Y(0) - 3, G.X(4), G.Y(0) - 3, K.c3, 4, 13); if (s >= 3) arrow(ctx, G.X(4), G.Y(0), G.X(4), G.Y(2), K.c1, 4, 13); G.cross(ctx, A, "A", K.c1); G.cross(ctx, PT(2, 6), "B"); G.cross(ctx, PT(9, 5), "C"); } },
    { q: "Jonas sagt: „B liegt bei (3 | 6).“ Was hat er falsch gemacht?", choices: ["Rechtswert und Hochwert vertauscht", "falsch gezählt", "nichts – stimmt"], correct: 0,
      steps: ["B liegt 6 nach rechts und 3 nach oben.", "Richtig ist <b>B(6 | 3)</b>.", "Jonas hat Rechtswert und Hochwert vertauscht. Merke: erst rechts, dann hoch!"],
      draw(ctx, G, s){ axes(ctx, G, 14, 10); const B = PT(6, 3); if (s >= 1) walk(ctx, G, B); G.cross(ctx, B, "B", K.c1); if (s >= 3) G.cross(ctx, PT(3, 6), "(3|6)", K.c2); } },
    { q: "Tippt auf den Punkt P(7 | 3)!", hint: "Tippt direkt ins Gitter.",
      steps: ["7 nach rechts …", "… dann 3 nach oben. Dort liegt P(7 | 3)."],
      tap(T, x, y){ const p = PT(Math.round(x), Math.round(y)); T.ts.tp = p; T.feedback(p.x === 7 && p.y === 3, p.x === 7 && p.y === 3 ? "✓ Richtig! P(7 | 3)" : `✗ Das ist (${p.x} | ${p.y}). Versucht es noch einmal.`); },
      draw(ctx, G, s, T){ axes(ctx, G, 14, 10); if (T.ts.tp) G.cross(ctx, T.ts.tp, `(${T.ts.tp.x}|${T.ts.tp.y})`, T.fbc === "ok" ? K.accent : K.c2); if (s >= 1) walk(ctx, G, PT(7, s >= 2 ? 3 : 0)); if (s >= 2) G.cross(ctx, PT(7, 3), "P", K.c1); } },
    { q: "Tragt ein: P(2 | 2), Q(8 | 2), R(8 | 8), S(2 | 8). Verbindet. Welche Figur entsteht?", choices: ["Rechteck", "Quadrat", "Dreieck"], correct: 1,
      steps: ["P(2 | 2) und Q(8 | 2)", "R(8 | 8) und S(2 | 8)", "Verbinden: Alle Seiten sind 6 Kästchen lang, alle Winkel 90°: <b>Quadrat</b>."],
      draw(ctx, G, s){ axes(ctx, G, 14, 10); const L = [PT(2, 2), PT(8, 2), PT(8, 8), PT(2, 8)], N = "PQRS"; if (s >= 3) gpoly(ctx, G, L, K.accent); L.slice(0, s >= 2 ? 4 : s >= 1 ? 2 : 0).forEach((p, i) => G.cross(ctx, p, N[i], K.c1)); } },
    { q: "Zeichnet das Haus: A(1 | 1), B(6 | 1), C(6 | 5), D(3,5 | 8), E(1 | 5). Wie viele Ecken hat es?", choices: ["4", "5", "6"], correct: 1,
      steps: ["A, B, C eintragen", "D(3,5 | 8) liegt zwischen zwei Gitterlinien. E eintragen.", "A-B-C-D-E-A verbinden: ein Haus mit <b>5 Ecken</b>."],
      draw(ctx, G, s){ axes(ctx, G, 14, 10); const L = [PT(1, 1), PT(6, 1), PT(6, 5), PT(3.5, 8), PT(1, 5)]; if (s >= 3) gpoly(ctx, G, L, K.accent); L.slice(0, s >= 2 ? 5 : s >= 1 ? 3 : 0).forEach((p, i) => G.cross(ctx, p, "ABCDE"[i], K.c1)); } },
    { q: "Welcher Punkt liegt auf der unteren Randlinie des Gitters (ganz unten)?", choices: ["(0 | 5)", "(5 | 0)", "(5 | 5)"], correct: 1,
      steps: ["Ganz unten geht man nicht nach oben.", "Also ist der Hochwert 0: <b>(5 | 0)</b>.", "(0 | 5) liegt ganz links (Rechtswert 0)."],
      draw(ctx, G, s){ axes(ctx, G, 14, 10); if (s >= 2) G.cross(ctx, PT(5, 0), "(5|0)", K.accent); if (s >= 3) G.cross(ctx, PT(0, 5), "(0|5)", K.c1); } },
  ],
  heft: { title: "Punkte im Quadratgitter",
    text: `<p>Die Lage eines Punktes beschreibt man mit <b>Koordinaten</b>.</p>
      <p><b>P(3 | 2)</b>: Erst <span class="mk">3 nach rechts</span> (<b>Rechtswert</b> 3), dann <span class="mk">2 nach oben</span> (<b>Hochwert</b> 2).</p>
      <p>Der Startpunkt ist O(0 | 0).</p><p>Merke: <b>Erst rechts, dann hoch!</b></p>`,
    svg: `<svg viewBox="0 0 260 220"><g font-family="system-ui,sans-serif" font-weight="700" font-size="15" stroke-linecap="round">
      <path d="M30 190H240M30 190V15" stroke="#16202a" stroke-width="2.5" fill="none"/><path d="M240 190l-10-5v10zM30 15l-5 10h10z" fill="#16202a"/>
      ${[1, 2, 3, 4, 5].map(i => `<text x="${30 + i * 36}" y="208" text-anchor="middle" fill="#16202a">${i}</text><text x="20" y="${195 - i * 34}" text-anchor="end" fill="#16202a">${i}</text>`).join("")}
      <line x1="30" y1="186" x2="138" y2="186" stroke="#1d4ed8" stroke-width="3"/><line x1="138" y1="190" x2="138" y2="122" stroke="#c81e3a" stroke-width="3"/>
      <path d="M132 116l12 12M144 116l-12 12" stroke="#16202a" stroke-width="3"/><text x="148" y="112" font-size="18" fill="#16202a">P(3 | 2)</text>
      <text x="62" y="178" fill="#1d4ed8">3 rechts</text><text x="146" y="164" fill="#c81e3a">2 hoch</text><text x="14" y="212" fill="#16202a">O</text></g></svg>`,
    tip: "Zeichne die Achsen mit Pfeil und beschrifte sie mit x und y." },
});

/* =============== 5 Entfernung und Abstand =============== */
geoTopic({
  id: "g-abstand", icon: "↕", nav: "Entfernung und Abstand", cols: 26, rows: 14,
  title: "Entfernung und Abstand", sub: "Ziehe Q auf der Geraden. Wann ist der Weg am kürzesten?",
  controls: `<div class="results" data-r></div><div class="phint" data-h></div>`,
  chips: [{ k: "show", label: "Abstand zeigen", col: K.c1 }],
  init(T){
    const v = T.v = { A: PT(2, 3), B: PT(24, 7), P: PT(9, 12), show: false };
    v.Q = { x: 18, y: 0, constrain(x, y){ const f = foot(PT(x, y), v.A, v.B), F = foot(v.P, v.A, v.B); return V.len(V.sub(f, F)) < 0.45 ? F : f; } };
    Object.assign(v.Q, v.Q.constrain(18, 6));
  },
  points: T => [T.v.A, T.v.B, T.v.P, T.v.Q],
  draw(ctx, G, T){
    const { A, B, P, Q } = T.v; Object.assign(Q, Q.constrain(Q.x, Q.y));
    const F = foot(P, A, B), d = V.sub(B, A), best = V.len(V.sub(Q, F)) < 1e-6;
    G.line(ctx, A, B, "line", K.accent, 4); G.txt(ctx, "g", V.add(B, V.mul(V.unit(d), 1.4)), K.accent, { dy: 24, size: 24 });
    if (T.v.show || best){ G.line(ctx, P, F, "seg", K.c1, 3.5, best ? [] : [7, 6]); G.ra(ctx, F, d, V.sub(P, F)); G.cross(ctx, F, "F", K.c1, { dy: 26 }); G.txt(ctx, "Abstand " + cm(V.len(V.sub(P, F))), V.mul(V.add(P, F), 0.5), K.c1, { dx: -70 }); }
    if (!best){ G.line(ctx, P, Q, "seg", K.c3, 4); G.txt(ctx, cm(V.len(V.sub(P, Q))), V.mul(V.add(P, Q), 0.5), K.c3, { dx: 50 }); }
    G.cross(ctx, A, "A", K.text, { drag: true }); G.cross(ctx, B, "B", K.text, { drag: true }); G.cross(ctx, P, "P", K.text, { drag: true }); G.cross(ctx, Q, "Q", K.c3, { drag: true });
  },
  panel(T){
    const { A, B, P, Q } = T.v, F = foot(P, A, B), e = V.len(V.sub(P, Q)), a = V.len(V.sub(P, F)), best = V.len(V.sub(Q, F)) < 1e-6;
    T.q("[data-r]").innerHTML = res(K.c3, "Entfernung von P zu Q", cm(e)) + res(K.c1, "Abstand von P zu g", cm(a)) + res(best ? K.accent : K.muted, "Ist das der kürzeste Weg?", best ? "✓ ja – PQ ist senkrecht zu g" : `✗ nein – ${cm(e - a)} zu lang`);
    T.q("[data-h]").textContent = best ? "Der kürzeste Weg von P zu g ist senkrecht. Seine Länge heißt Abstand." : "Schiebe Q näher an die Stelle direkt unter P.";
  },
  tasks: [
    { q: "Welche Strecke zeigt den Abstand von P zur Geraden g?", choices: ["rot", "gelb", "blau"], correct: 1,
      steps: ["Der Abstand ist die kürzeste Verbindung.", "Die kürzeste Verbindung steht senkrecht auf g.", "Das ist die <b>gelbe</b> Strecke (rechter Winkel)."],
      draw(ctx, G, s){ const P = PT(12, 11); G.line(ctx, PT(0, 3), PT(26, 3), "line", K.accent, 4); G.txt(ctx, "g", PT(25, 3.8), K.accent, { size: 22 });
        G.line(ctx, P, PT(5, 3), "seg", K.c2, 4); G.line(ctx, P, PT(12, 3), "seg", K.c1, 4); G.line(ctx, P, PT(20, 3), "seg", K.c3, 4); G.cross(ctx, P, "P"); if (s >= 2) G.ra(ctx, PT(12, 3), PT(1, 0), PT(0, 1)); } },
    { q: "Wie groß ist der Abstand von P zu g? (1 Kästchen = 0,5 cm)", choices: ["6 cm", "3 cm", "1,5 cm"], correct: 1,
      steps: ["Zeichne die Senkrechte von P auf g.", "Zähle die Kästchen: 6 Kästchen.", "6 · 0,5 cm = <b>3 cm</b>."],
      draw(ctx, G, s){ const P = PT(13, 10); G.line(ctx, PT(0, 4), PT(26, 4), "line", K.accent, 4); G.cross(ctx, P, "P"); if (s >= 1){ G.line(ctx, P, PT(13, 4), "seg", K.c1, 3.5); G.ra(ctx, PT(13, 4), PT(1, 0), PT(0, 1)); }
        if (s >= 2) for (let i = 0; i < 6; i++) G.txt(ctx, String(i + 1), PT(13, 4.5 + i), K.c1, { dx: 22, size: 14, bg: false }); } },
    { q: "Wie groß ist der Abstand der parallelen Geraden g und h?", choices: ["2 cm", "4 cm", "8 cm"], correct: 0,
      steps: ["Miss senkrecht von g nach h.", "Es sind 4 Kästchen – an jeder Stelle gleich.", "4 · 0,5 cm = <b>2 cm</b>."],
      draw(ctx, G, s){ G.line(ctx, PT(0, 4), PT(26, 4), "line", K.accent, 4); G.line(ctx, PT(0, 8), PT(26, 8), "line", K.c3, 4); G.txt(ctx, "g", PT(25, 3.2), K.accent, { size: 22 }); G.txt(ctx, "h", PT(25, 8.8), K.c3, { size: 22 });
        if (s >= 1) for (const x of [6, 19]){ G.line(ctx, PT(x, 4), PT(x, 8), "seg", K.c1, 3); G.ra(ctx, PT(x, 4), PT(1, 0), PT(0, 1)); } } },
    { q: "Tippt auf den Punkt der Geraden g, der P am nächsten ist!", hint: "Tippt auf die Gerade.",
      steps: ["Der nächste Punkt liegt genau unter P.", "Die Verbindung steht senkrecht auf g. Er heißt Lotfußpunkt F."],
      tap(T, x){ const p = PT(Math.round(x), 4); T.ts.tp = p; T.feedback(p.x === 10, p.x === 10 ? "✓ Richtig! Genau senkrecht unter P." : `✗ Der Weg ist ${cm(Math.hypot(p.x - 10, 7))} lang. Es geht kürzer.`); },
      draw(ctx, G, s, T){ const P = PT(10, 11); G.line(ctx, PT(0, 4), PT(26, 4), "line", K.accent, 4); G.cross(ctx, P, "P"); if (T.ts.tp){ G.line(ctx, P, T.ts.tp, "seg", T.fbc === "ok" ? K.accent : K.c2, 3); G.cross(ctx, T.ts.tp, "", T.fbc === "ok" ? K.accent : K.c2); }
        if (s >= 1){ G.line(ctx, P, PT(10, 4), "seg", K.c1, 3.5); G.ra(ctx, PT(10, 4), PT(1, 0), PT(0, 1)); } if (s >= 2) G.cross(ctx, PT(10, 4), "F", K.c1, { dy: 26 }); } },
    { q: "Entfernung oder Abstand? „Von P nach Q sind es 4 cm.“", choices: ["Entfernung", "Abstand"], correct: 0,
      steps: ["P und Q sind zwei Punkte.", "Die Länge der Strecke <span class='ol'>PQ</span> heißt <b>Entfernung</b>.", "Abstand sagt man bei Punkt und Gerade oder bei zwei Parallelen."],
      draw(ctx, G, s){ const P = PT(6, 6), Q = PT(14, 6); G.line(ctx, P, Q, "seg", K.c3, 4); G.cross(ctx, P, "P"); G.cross(ctx, Q, "Q"); if (s >= 2) G.txt(ctx, "Entfernung 4 cm", PT(10, 6), K.c3, { dy: 28 }); } },
  ],
  heft: { title: "Entfernung und Abstand",
    text: `<p>Die <b>Entfernung</b> zweier Punkte ist die Länge ihrer Verbindungsstrecke.</p>
      <p>Der <b>Abstand</b> eines Punktes P von einer Geraden g ist die <span class="mk">kürzeste Entfernung</span>.</p>
      <p>Man misst den Abstand immer <span class="mk">senkrecht</span> zu g. Der Punkt F auf g heißt <b>Lotfußpunkt</b>.</p>`,
    svg: `<svg viewBox="0 0 300 220"><g font-family="system-ui,sans-serif" font-weight="700" font-size="18" stroke-linecap="round">
      <line x1="15" y1="170" x2="285" y2="170" stroke="#16202a" stroke-width="3"/><text x="268" y="196" fill="#16202a">g</text>
      <line x1="120" y1="40" x2="120" y2="170" stroke="#c81e3a" stroke-width="3"/><line x1="120" y1="40" x2="230" y2="170" stroke="#1d4ed8" stroke-width="2.5" stroke-dasharray="7 6"/>
      <path d="M120 152h18v18" fill="none" stroke="#c81e3a" stroke-width="2"/><path d="M114 34l12 12M126 34l-12 12M224 164l12 12M236 164l-12 12M114 164l12 12M126 164l-12 12" stroke="#16202a" stroke-width="2.5"/>
      <text x="96" y="34" fill="#16202a">P</text><text x="104" y="198" fill="#16202a">F</text><text x="236" y="160" fill="#16202a">Q</text>
      <text x="28" y="110" fill="#c81e3a" font-size="16">Abstand</text><text x="185" y="96" fill="#1d4ed8" font-size="16">länger</text></g></svg>`,
    tip: "Abstand = kürzester Weg = senkrecht." },
});

/* =============== 6 + 7 Symmetrie =============== */
function symTopic(o){
  const point = o.kind === "punkt";
  const mirror = (v, c) => {   // Kästchen-Mittelpunkt c → Bild
    if (point) return PT(2 * v.Z.x - c.x, 2 * v.Z.y - c.y);
    if (v.axis === "v") return PT(2 * 10 - c.x, c.y);
    if (v.axis === "h") return PT(c.x, 2 * 6 - c.y);
    return PT(c.y + 4, c.x - 4);   // schräge Achse y = x − 4
  };
  const key = (i, j) => i + "," + j, cen = k => { const [i, j] = k.split(",").map(Number); return PT(i + .5, j + .5); };
  const img = (v, k) => { const m = mirror(v, cen(k)); return key(Math.round(m.x - .5), Math.round(m.y - .5)); };
  const inside = k => { const [i, j] = k.split(",").map(Number); return i >= 0 && j >= 0 && i < 20 && j < 12; };
  const side = (v, c) => point ? 0 : v.axis === "v" ? c.x - 10 : v.axis === "h" ? c.y - 6 : (c.x - 4) - c.y;
  function drawAxis(ctx, G, v){
    if (point){ G.cross(ctx, v.Z, "D", K.c2, { drag: true }); return; }
    const L = v.axis === "v" ? [PT(10, 0), PT(10, 12)] : v.axis === "h" ? [PT(0, 6), PT(20, 6)] : [PT(4, 0), PT(16, 12)];
    G.line(ctx, L[0], L[1], "seg", K.c2, 3, [10, 7]); G.txt(ctx, "Symmetrieachse", L[1], K.c2, { dy: 16, size: 14 });
  }
  /** Kästchen zeichnen; fold 0..1 klappt eine Hälfte auf die andere (Faltprobe) bzw. dreht um Z (Drehprobe) */
  function drawCells(ctx, G, v, cells, col, fold = 0, mark){
    ctx.save();
    cells.forEach(k => {
      const [i, j] = k.split(",").map(Number); let pts = [PT(i, j), PT(i + 1, j), PT(i + 1, j + 1), PT(i, j + 1)];
      if (fold > 0){
        if (point){ const a = Math.PI * fold, c = Math.cos(a), s2 = Math.sin(a); pts = pts.map(p => { const d = V.sub(p, v.Z); return PT(v.Z.x + d.x * c - d.y * s2, v.Z.y + d.x * s2 + d.y * c); }); }
        else if (side(v, cen(k)) < 0){ const w = (1 - Math.cos(Math.PI * fold)) / 2; pts = pts.map(p => { const m = mirror(v, p); return PT(p.x + (m.x - p.x) * w, p.y + (m.y - p.y) * w); }); }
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
  /* Figuren für das Plenum */
  const FIG = o.fig;
  return geoTopic({
    id: o.id, icon: o.icon, nav: o.nav, cols: 20, rows: 12, fill: false, title: o.title, sub: o.sub,
    controls: `${point ? "" : `<div><div class="lblrow">Symmetrieachse</div><div class="seg" data-k="axis"><button data-v="v" aria-pressed="true">senkrecht</button><button data-v="h">waagerecht</button><button data-v="d">schräg</button></div></div>`}
      <div><div class="lblrow">Beim Tippen</div><div class="seg" data-k="auto"><button data-v="1" aria-pressed="true">${point ? "Bildkästchen" : "Spiegelbild"} automatisch</button><button data-v="0">selbst zeichnen</button></div></div>
      <div class="row"><button class="btn primary" data-act="probe">${point ? "🔄" : "📖"} ${probeName}</button><button class="btn" data-act="clear">🗑 Löschen</button></div>
      <div class="results" data-r></div><div class="phint" data-h></div>`,
    init(T){ T.v = { axis: "v", auto: true, cells: new Set(), Z: { x: 10, y: 6, snap: 0.5 }, probe: null }; },
    points: T => point ? [T.v.Z] : [],
    seg(T, k, val){ if (k === "axis"){ T.v.axis = val; T.v.cells = new Set(); } else T.v.auto = val === "1"; T.v.probe = null; },
    tap(T, x, y){
      const k = key(Math.floor(x), Math.floor(y)); if (!inside(k)) return; const v = T.v; v.probe = null;
      const on = !v.cells.has(k), m = img(v, k);
      if (on) v.cells.add(k); else v.cells.delete(k);
      if (v.auto && inside(m)){ if (on) v.cells.add(m); else v.cells.delete(m); }
    },
    act(T, a){
      if (a === "clear"){ T.v.cells = new Set(); T.v.probe = null; }
      if (a === "probe"){ T.v.probe = { ok: isSym(T.v, T.v.cells), bad: bad(T.v, T.v.cells) }; T.animate(1400, () => T.update()); }
    },
    draw(ctx, G, T){
      const v = T.v, f = v.probe ? T.prog() : 0;
      if (v.probe && f > 0 && f < 1) drawCells(ctx, G, v, v.cells, "rgba(61,220,132,.25)");
      drawCells(ctx, G, v, v.cells, k => side(v, cen(k)) < 0 || point ? K.accent : K.c3, f, v.probe && f >= 1 && !v.probe.ok ? v.probe.bad : null);
      drawAxis(ctx, G, v);
    },
    panel(T){
      const v = T.v, n = v.cells.size, p = v.probe;
      T.q("[data-r]").innerHTML = res(K.accent, "Gefärbte Kästchen", String(n)) + (p && !T.anim ? res(p.ok ? K.accent : K.c2, probeName, p.ok ? (point ? "✓ passt nach der halben Drehung genau – punktsymmetrisch" : "✓ beide Hälften passen genau aufeinander – achsensymmetrisch") : "✗ passt nicht – die roten Kästchen haben keinen Partner") : "");
      T.q("[data-h]").textContent = point ? "Tippe Kästchen an. Ziehe D an eine andere Stelle." : v.auto ? "Tippe Kästchen an – das Spiegelbild erscheint auf der anderen Seite." : `Zeichne selbst. Prüfe dann mit der ${probeName}.`;
    },
    tasks: o.tasks(FIG, { drawCells, drawAxis, isSym, img, mirror }),
    heft: o.heft,
  });
}

const FIGS = {
  herz: art([".##..##.", "########", "########", ".######.", "..####..", "...##..."], 6, 3),
  fahne: art(["####", "##..", "#...", "#...", "#...", "#..."], 8, 3),
  halb: art(["...#", "..##", ".###", "####", "..##", "..##"], 6, 3),
  sform: art(["####", "#...", "####", "...#", "####"], 8, 4),
  pfeil: art(["..#..", ".###.", "#####", "..#..", "..#.."], 8, 3),
};
const vAxis = { axis: "v", Z: PT(10, 6) };

symTopic({
  kind: "achse", id: "g-achse", icon: "⇹", nav: "Achsensymmetrie", title: "Achsensymmetrische Figuren", sub: "Tippe Kästchen an. Prüfe mit der Faltprobe.",
  fig: FIGS,
  tasks: (F, H) => [
    { q: "Ist die Figur achsensymmetrisch?", choices: ["ja", "nein"], correct: 0,
      steps: ["Stellt euch eine Faltlinie in der Mitte vor.", "Faltprobe: Die linke Hälfte wird umgeklappt.", "Beide Hälften passen genau aufeinander: <b>ja</b>."],
      onStep(T, s){ if (s === 2) T.animate(1400); },
      draw(ctx, G, s, T){ if (s >= 2) H.drawCells(ctx, G, vAxis, F.herz, "rgba(61,220,132,.25)"); H.drawCells(ctx, G, vAxis, F.herz, K.accent, s >= 2 ? T.prog() : 0); if (s >= 1) H.drawAxis(ctx, G, vAxis); } },
    { q: "Ist die Fahne achsensymmetrisch zur roten Linie?", choices: ["ja", "nein"], correct: 1,
      steps: ["Faltprobe an der roten Linie.", "Die Hälften passen nicht aufeinander (rot markiert).", "Also: <b>nicht</b> achsensymmetrisch zu dieser Linie."],
      onStep(T, s){ if (s === 1) T.animate(1400); },
      draw(ctx, G, s, T){ const set = new Set([...F.fahne].map(k => { const [i, j] = k.split(",").map(Number); return (i + 1) + "," + j; }));
        H.drawCells(ctx, G, vAxis, set, K.accent, s >= 1 ? T.prog() : 0, s >= 2 ? new Set([...set].filter(k => !set.has(H.img(vAxis, k)))) : null); H.drawAxis(ctx, G, vAxis); } },
    { q: "Ergänzt die Figur zu einer achsensymmetrischen Figur. Tippt die fehlenden Kästchen an!", hint: "Tippt auf der rechten Seite ins Gitter.",
      init(T){ T.ts.cells = new Set(F.halb); },
      tap(T, x, y){ const k = Math.floor(x) + "," + Math.floor(y); if (Math.floor(x) < 10) return; T.ts.cells.has(k) ? T.ts.cells.delete(k) : T.ts.cells.add(k); const full = new Set([...F.halb, ...[...F.halb].map(k2 => H.img(vAxis, k2))]); const ok = full.size === T.ts.cells.size && [...full].every(k2 => T.ts.cells.has(k2)); T.feedback(ok, ok ? "✓ Perfekt! Die Figur ist symmetrisch." : ""); if (!ok){ T.fb = ""; } },
      steps: ["Jedes Kästchen hat seinen Partner gleich weit weg auf der anderen Seite.", "Hier ist die fertige Figur."],
      draw(ctx, G, s, T){ H.drawCells(ctx, G, vAxis, T.ts.cells, k => +k.split(",")[0] < 10 ? K.accent : K.c3); if (s >= 2) H.drawCells(ctx, G, vAxis, [...F.halb].map(k => H.img(vAxis, k)).filter(k => !T.ts.cells.has(k)), "rgba(250,204,21,.6)"); H.drawAxis(ctx, G, vAxis); } },
    { q: "Wie viele Symmetrieachsen hat ein Quadrat?", choices: ["1", "2", "4"], correct: 2,
      steps: ["Senkrecht durch die Mitte.", "Waagerecht durch die Mitte.", "Die zwei Diagonalen: zusammen <b>4 Symmetrieachsen</b>."],
      draw(ctx, G, s){ const a = PT(6, 2), b = PT(14, 10); ctx.save(); ctx.fillStyle = "rgba(61,220,132,.25)"; ctx.strokeStyle = K.accent; ctx.lineWidth = 4; ctx.fillRect(G.X(6), G.Y(10), 8 * G.s, 8 * G.s); ctx.strokeRect(G.X(6), G.Y(10), 8 * G.s, 8 * G.s); ctx.restore();
        const ax = [[PT(10, 0.5), PT(10, 11.5)], [PT(4.5, 6), PT(15.5, 6)], [PT(4.5, 0.5), PT(15.5, 11.5)], [PT(15.5, 0.5), PT(4.5, 11.5)]]; ax.slice(0, s === 3 ? 4 : s).forEach(([p, q2]) => G.line(ctx, p, q2, "seg", K.c2, 3, [9, 6])); void a; void b; } },
    { q: "Welche Buchstaben sind achsensymmetrisch?", choices: ["A, H, O", "F, L, R", "A, F, L"], correct: 0,
      steps: ["A: Achse senkrecht durch die Mitte ✓", "H und O: auch symmetrisch (H und O sogar mit 2 Achsen) ✓", "F, L und R haben keine Symmetrieachse ✗"],
      draw(ctx, G, s){ const L = ["A", "H", "O", "F", "L", "R"]; ctx.save(); ctx.font = `800 ${G.s * 3.6}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        L.forEach((c, i) => { const x = G.X(2 + i * 3.2), y = G.Y(6); ctx.fillStyle = i < 3 ? K.accent : K.c3; ctx.fillText(c, x, y);
          if (s >= 1 && (i === 0 || (s >= 2 && i < 3))){ ctx.strokeStyle = K.c2; ctx.lineWidth = 3; ctx.setLineDash([7, 5]); ctx.beginPath(); ctx.moveTo(x, y - G.s * 2.4); ctx.lineTo(x, y + G.s * 2.4); ctx.stroke(); ctx.setLineDash([]); }
          if (s >= 3 && i >= 3){ ctx.fillStyle = K.c2; ctx.font = `800 ${G.s * 1.4}px ${FONT}`; ctx.fillText("✗", x, y + G.s * 2.6); ctx.font = `800 ${G.s * 3.6}px ${FONT}`; } }); ctx.restore(); } },
    { q: "Ein Punkt P liegt 3 Kästchen links von der Achse. Wo liegt sein Spiegelpunkt P′?", choices: ["3 Kästchen rechts", "6 Kästchen rechts", "auf der Achse"], correct: 0,
      steps: ["P und P′ sind gleich weit von der Achse entfernt.", "Die Verbindung PP′ steht senkrecht auf der Achse.", "Also: P′ liegt <b>3 Kästchen rechts</b> von der Achse."],
      draw(ctx, G, s){ H.drawAxis(ctx, G, vAxis); G.cross(ctx, PT(7, 6), "P", K.c1); if (s >= 2){ G.line(ctx, PT(7, 6), PT(13, 6), "seg", K.c3, 2.5, [6, 5]); G.ra(ctx, PT(10, 6), PT(1, 0), PT(0, 1)); } if (s >= 3) G.cross(ctx, PT(13, 6), "P′", K.c1); if (s >= 1){ G.txt(ctx, "3", PT(8.5, 6), K.c1, { dy: 22, size: 16 }); if (s >= 3) G.txt(ctx, "3", PT(11.5, 6), K.c1, { dy: 22, size: 16 }); } } },
  ],
  heft: { title: "Achsensymmetrie",
    text: `<p>Eine Figur ist <b>achsensymmetrisch</b>, wenn man sie so falten kann, dass <span class="mk">beide Hälften genau aufeinander passen</span>.</p>
      <p>Die Faltlinie heißt <b>Symmetrieachse</b>.</p>
      <p>Punkt P und Spiegelpunkt P′ sind <span class="mk">gleich weit</span> von der Achse entfernt. Die Strecke <span class="ol">PP′</span> steht <b>senkrecht</b> auf der Achse.</p>`,
    svg: `<svg viewBox="0 0 300 220"><g font-family="system-ui,sans-serif" font-weight="700" font-size="18" stroke-linecap="round">
      <line x1="150" y1="10" x2="150" y2="210" stroke="#c81e3a" stroke-width="2.5" stroke-dasharray="9 6"/>
      <path d="M150 40L70 110L110 110L110 180L150 180" fill="none" stroke="#16202a" stroke-width="3"/><path d="M150 40L230 110L190 110L190 180L150 180" fill="none" stroke="#1d4ed8" stroke-width="3"/>
      <path d="M64 104l12 12M76 104l-12 12M224 104l12 12M236 104l-12 12" stroke="#16202a" stroke-width="2.5"/><line x1="70" y1="125" x2="230" y2="125" stroke="#16202a" stroke-width="1.5" stroke-dasharray="4 4"/>
      <text x="52" y="100" fill="#16202a">P</text><text x="236" y="100" fill="#1d4ed8">P′</text><text x="158" y="24" fill="#c81e3a" font-size="15">Achse</text></g></svg>`,
    tip: "Faltprobe: Papier an der Achse falten – passt alles genau?" },
});

symTopic({
  kind: "punkt", id: "g-punkt", icon: "⟲", nav: "Punktsymmetrie", title: "Punktsymmetrische Figuren", sub: "Tippe Kästchen an. Prüfe mit der Drehprobe (halbe Drehung um D).",
  fig: FIGS,
  tasks: (F, H) => {
    const Z = { Z: PT(10, 6.5) }, Z2 = { Z: PT(10, 6) };
    return [
      { q: "Ist die Figur punktsymmetrisch zum Punkt D?", choices: ["ja", "nein"], correct: 0,
        steps: ["Drehprobe: Wir drehen die Figur um D …", "… eine halbe Drehung (180°).", "Sie passt genau auf sich selbst: <b>ja</b>, punktsymmetrisch."],
        onStep(T, s){ if (s === 2) T.animate(1600); },
        draw(ctx, G, s, T){ if (s >= 2) H.drawCells(ctx, G, Z, F.sform, "rgba(61,220,132,.25)"); H.drawCells(ctx, G, Z, F.sform, K.accent, s >= 2 ? T.prog() : 0); G.cross(ctx, Z.Z, "D", K.c2); } },
      { q: "Ist der Pfeil punktsymmetrisch zu D?", choices: ["ja", "nein"], correct: 1,
        steps: ["Drehprobe: halbe Drehung um D.", "Jetzt zeigt der Pfeil nach unten – er passt nicht auf das Original.", "Also: <b>nicht</b> punktsymmetrisch (aber achsensymmetrisch!)."],
        onStep(T, s){ if (s === 1) T.animate(1600); },
        draw(ctx, G, s, T){ const z = { Z: PT(10.5, 5.5) }; if (s >= 1) H.drawCells(ctx, G, z, F.pfeil, "rgba(61,220,132,.25)"); H.drawCells(ctx, G, z, F.pfeil, s >= 2 ? K.c2 : K.accent, s >= 1 ? T.prog() : 0); G.cross(ctx, z.Z, "D", K.c2); } },
      { q: "Welche Buchstaben sind punktsymmetrisch?", choices: ["N, S, Z", "A, M, T", "E, F, L"], correct: 0,
        steps: ["Dreht das Buch auf den Kopf (halbe Drehung).", "N, S und Z sehen danach genauso aus ✓", "A, M, T stehen dann auf dem Kopf ✗"],
        draw(ctx, G, s){ const L = ["N", "S", "Z", "A", "M", "T"]; ctx.save(); ctx.font = `800 ${G.s * 3.6}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          L.forEach((c, i) => { const x = G.X(2 + i * 3.2), y = G.Y(6); ctx.save(); ctx.translate(x, y); if (s >= 1) ctx.rotate(Math.PI); ctx.fillStyle = i < 3 ? K.accent : K.c3; ctx.fillText(c, 0, 0); ctx.restore(); if (s >= 2 && i < 3){ ctx.fillStyle = K.accent; ctx.font = `800 ${G.s * 1.4}px ${FONT}`; ctx.fillText("✓", x, y + G.s * 2.6); ctx.font = `800 ${G.s * 3.6}px ${FONT}`; } }); ctx.restore(); } },
      { q: "P liegt 2 Kästchen links und 3 Kästchen über D. Wo liegt der Bildpunkt P′?", choices: ["2 rechts, 3 unter D", "2 rechts, 3 über D", "2 links, 3 unter D"], correct: 0,
        steps: ["Zeichne eine Gerade von P durch D.", "Verlängere sie auf der anderen Seite um genau die gleiche Länge.", "P′ liegt <b>2 rechts und 3 unter D</b>."],
        draw(ctx, G, s){ const z = Z2.Z, P = PT(8, 9), P2 = PT(12, 3); G.cross(ctx, z, "D", K.c2); G.cross(ctx, P, "P", K.c1); if (s >= 1) G.line(ctx, P, z, "seg", K.c3, 3); if (s >= 2) G.line(ctx, z, P2, "seg", K.c3, 3, [7, 5]); if (s >= 3) G.cross(ctx, P2, "P′", K.c1); } },
    ];
  },
  heft: { title: "Punktsymmetrie",
    text: `<p>Eine Figur ist <b>punktsymmetrisch</b>, wenn sie nach einer <span class="mk">halben Drehung (180°)</span> um einen Punkt D wieder genau auf sich selbst passt.</p>
      <p>D heißt <b>Drehpunkt</b>.</p><p>P und Bildpunkt P′ liegen auf einer Geraden durch D und sind <span class="mk">gleich weit</span> von D entfernt.</p>`,
    svg: `<svg viewBox="0 0 300 220"><g font-family="system-ui,sans-serif" font-weight="700" font-size="18" stroke-linecap="round">
      <path d="M60 40H170V90H80V130H170" fill="none" stroke="#16202a" stroke-width="3"/><path d="M240 180H130V130H220V90H130" fill="none" stroke="#1d4ed8" stroke-width="3"/>
      <line x1="60" y1="40" x2="240" y2="180" stroke="#c81e3a" stroke-width="1.5" stroke-dasharray="5 4"/><circle cx="150" cy="110" r="5" fill="#c81e3a"/>
      <text x="158" y="116" fill="#c81e3a">D</text><text x="40" y="34" fill="#16202a">P</text><text x="246" y="200" fill="#1d4ed8">P′</text><text x="20" y="210" fill="#16202a" font-size="15">halbe Drehung = 180°</text></g></svg>`,
    tip: "Drehprobe: Heft auf den Kopf drehen – sieht die Figur gleich aus?" },
});

/* =============== 8 Verschieben (Lehrplan S. 14, Schnittpunkt 5 Kap. 4) =============== */
const VFIG = {
  dreieck: { n: "ABC", p: [PT(3, 3), PT(8, 3), PT(5, 7)] },
  viereck: { n: "ABCD", p: [PT(3, 3), PT(8, 3), PT(7, 7), PT(4, 6)] },
  fahne: { n: "ABCD", p: [PT(3, 3), PT(3, 9), PT(8, 7), PT(3, 6)] },
};
const vShift = (pts, dx, dy) => pts.map(p => PT(p.x + dx, p.y + dy));
const vSay = (dx, dy) => { const a = []; if (dx) a.push(Math.abs(dx) + (dx > 0 ? " nach rechts" : " nach links")); if (dy) a.push(Math.abs(dy) + (dy > 0 ? " nach oben" : " nach unten")); return a.length ? a.join(", ") : "keine Verschiebung"; };
/** Figur zeichnen: Füllung, Rand, Ecken mit Namen (nm: Buchstaben, strich: ′ anhängen) */
function vDrawFig(ctx, G, pts, nm, strich, col, fill){
  ctx.save(); ctx.fillStyle = fill; ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.lineJoin = "round"; ctx.beginPath();
  pts.forEach((p, i) => i ? ctx.lineTo(G.X(p.x), G.Y(p.y)) : ctx.moveTo(G.X(p.x), G.Y(p.y))); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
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
  title: "Figuren verschieben", sub: "Ziehe die Pfeilspitze oder tippe die Pfeile. Die Bildfigur wandert mit.",
  controls: `<div class="seg" data-k="fig"><button data-v="dreieck" aria-pressed="true">Dreieck</button><button data-v="viereck">Viereck</button><button data-v="fahne">Fahne</button></div>
    <div class="vpad" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0">
      <button class="btn" data-act="l" aria-label="1 Kästchen nach links">←</button><button class="btn" data-act="u" aria-label="1 Kästchen nach oben">↑</button><button class="btn" data-act="d" aria-label="1 Kästchen nach unten">↓</button><button class="btn" data-act="r" aria-label="1 Kästchen nach rechts">→</button></div>
    <div class="row"><button class="btn" data-act="v41">4 → 1 ↑</button><button class="btn" data-act="v62">6 → 2 ↑</button><button class="btn" data-act="v0">↺ Null</button></div>
    <div class="results" data-r></div><div class="phint" data-h></div>`,
  chips: [{ k: "bild", label: "Bildfigur zeigen", col: K.accent }, { k: "conn", label: "Verbindungsstrecken", col: K.c3 }, { k: "weg", label: "Kästchen zählen", col: K.c1 }],
  init(T){
    const v = T.v = { fig: "dreieck", dx: 4, dy: 1, bild: true, conn: true, weg: false };
    const sync = () => { const a = VFIG[v.fig].p[0]; v.tip.x = a.x + v.dx; v.tip.y = a.y + v.dy; return v.tip; };
    const lim = (dx, dy) => {
      const P = VFIG[v.fig].p, xs = P.map(p => p.x), ys = P.map(p => p.y);
      v.dx = clamp(dx, -Math.min(...xs), 20 - Math.max(...xs)); v.dy = clamp(dy, 1 - Math.min(...ys), 12 - Math.max(...ys));
      const a = P[0]; return PT(a.x + v.dx, a.y + v.dy);
    };
    const setV = (dx, dy) => { lim(dx, dy); return sync(); };
    v.tip = { x: 0, y: 0, constrain: (x, y) => lim(Math.round(x - VFIG[v.fig].p[0].x), Math.round(y - VFIG[v.fig].p[0].y)) };
    T.setV = setV; sync();
  },
  points: T => [T.v.tip],
  seg(T, k, val){ T.v[k] = val; T.setV(T.v.dx, T.v.dy); },
  act(T, a){
    const v = T.v, m = { l: [-1, 0], r: [1, 0], u: [0, 1], d: [0, -1], v41: [4 - v.dx, 1 - v.dy], v62: [6 - v.dx, 2 - v.dy], v0: [-v.dx, -v.dy] }[a];
    T.setV(v.dx + m[0], v.dy + m[1]);
  },
  draw(ctx, G, T){
    const v = T.v, fig = VFIG[v.fig], P = fig.p, A = P[0];
    if (v.weg && (v.dx || v.dy)){   // erst waagerecht, dann senkrecht
      const M = PT(A.x + v.dx, A.y);
      if (v.dx) arrow(ctx, G.X(A.x), G.Y(A.y) + 10, G.X(M.x), G.Y(M.y) + 10, K.c3, 3, 12);
      if (v.dy) arrow(ctx, G.X(M.x) + 10, G.Y(M.y), G.X(M.x) + 10, G.Y(M.y + v.dy), K.c3, 3, 12);
      if (v.dx) G.txt(ctx, Math.abs(v.dx) + (v.dx > 0 ? " →" : " ←"), PT(A.x + v.dx / 2, A.y), K.c3, { dy: 28, size: 16 });
      if (v.dy) G.txt(ctx, Math.abs(v.dy) + (v.dy > 0 ? " ↑" : " ↓"), PT(M.x, M.y + v.dy / 2), K.c3, { dx: 34, size: 16 });
    }
    vDrawAll(ctx, G, fig, v.dx, v.dy, { bild: v.bild, conn: v.conn && v.bild });
    G.cross(ctx, v.tip, v.bild ? "" : "?", K.c1, { drag: true });
  },
  panel(T){
    const v = T.v, same = !v.dx && !v.dy, n = VFIG[v.fig].n;
    let h = res(K.c1, "Verschiebung", vSay(v.dx, v.dy)) + res(K.text, "Verschiebungspfeil", "von A nach A′");
    if (!same && v.bild) h += res(K.c3, "Verbindungsstrecken", `<span class="ol">AA′</span>, <span class="ol">BB′</span>, <span class="ol">CC′</span>${n.length > 3 ? ", <span class='ol'>DD′</span>" : ""}: parallel und gleich lang`);
    if (v.bild) h += res(K.accent, "Original und Bildfigur", "deckungsgleich");
    T.q("[data-r]").innerHTML = h;
    T.q("[data-h]").textContent = !v.bild ? "Die Bildfigur ist aus. Zeichne sie selbst ins Heft. Schalte sie dann zur Kontrolle ein." : same ? "Der Pfeil hat die Länge 0. Ziehe die Pfeilspitze weg." : "Alle Punkte wandern gleich weit in dieselbe Richtung.";
  },
  tasks: [
    { q: "Das Dreieck ABC wurde verschoben. Wie lautet die Verschiebung?", choices: ["4 nach rechts, 2 nach oben", "2 nach rechts, 4 nach oben", "4 nach rechts, 2 nach unten"], correct: 0,
      steps: ["Zähle von A nach A′ die Kästchen nach rechts: 4.", "Dann zähle die Kästchen nach oben: 2.", "Die Verschiebung: <b>4 nach rechts, 2 nach oben</b>."],
      draw(ctx, G, s){ const f = { n: "ABC", p: [PT(3, 3), PT(7, 3), PT(5, 6)] }; vDrawAll(ctx, G, f, 4, 2);
        if (s >= 1) arrow(ctx, G.X(3), G.Y(3) + 10, G.X(7), G.Y(3) + 10, K.c3, 3, 12); if (s >= 2) arrow(ctx, G.X(7) + 10, G.Y(3), G.X(7) + 10, G.Y(5), K.c3, 3, 12);
        if (s >= 1) G.txt(ctx, "4 →", PT(5, 3), K.c3, { dy: 28, size: 16 }); if (s >= 2) G.txt(ctx, "2 ↑", PT(7, 4), K.c3, { dx: 34, size: 16 }); } },
    { q: "Das Dreieck wird 5 nach rechts und 3 nach oben verschoben. Tippt auf den Bildpunkt B′!", hint: "Tippt direkt ins Gitter.",
      steps: ["B ist die rechte untere Ecke des Dreiecks. Von B aus geht ihr: 5 Kästchen nach rechts.", "Dann 3 Kästchen nach oben.", "Dort liegt <b>B′</b>."],
      tap(T, x, y){ const p = PT(Math.round(x), Math.round(y)), ok = p.x === 12 && p.y === 6; T.ts.tp = p; T.feedback(ok, ok ? "✓ Richtig! Das ist B′." : "✗ Das ist nicht B′. Zählt von B aus noch einmal."); },
      draw(ctx, G, s, T){ const f = { n: "ABC", p: [PT(3, 3), PT(7, 3), PT(5, 6)] }; vDrawFig(ctx, G, f.p, f.n, false, K.text, "rgba(230,237,243,.10)");
        if (s >= 1) arrow(ctx, G.X(7), G.Y(3) + 10, G.X(12), G.Y(3) + 10, K.c3, 3, 12); if (s >= 2) arrow(ctx, G.X(12) + 10, G.Y(3), G.X(12) + 10, G.Y(6), K.c3, 3, 12);
        if (s >= 2) vDrawFig(ctx, G, vShift(f.p, 5, 3), f.n, true, K.accent, "rgba(61,220,132,.22)");
        else if (T.ts.tp) G.cross(ctx, T.ts.tp, "", T.fbc === "ok" ? K.accent : K.c2); } },
    { q: "Welche Aussage über die Verschiebung stimmt?", choices: ["Alle Punkte werden gleich weit in dieselbe Richtung verschoben.", "Nur der Punkt A wird verschoben.", "Jeder Punkt wandert in eine andere Richtung."], correct: 0,
      steps: ["Die Verbindungsstrecken AA′, BB′ und CC′ sind alle gleich lang.", "Sie sind auch alle parallel.", "Also: <b>alle Punkte gleich weit, dieselbe Richtung</b>."],
      draw(ctx, G, s){ vDrawAll(ctx, G, VFIG.dreieck, 6, 2, { conn: s >= 1 }); } },
    { q: "Das Viereck wird 6 Kästchen nach rechts verschoben. Wie lang ist die Strecke <span class='ol'>CC′</span>? (1 Kästchen = 0,5 cm)", choices: ["3 cm", "6 cm", "1,5 cm"], correct: 0,
      steps: ["Alle Punkte wandern gleich weit: |CC′| = |AA′|.", "AA′ sind 6 Kästchen.", "6 · 0,5 cm = <b>3 cm</b>."],
      draw(ctx, G, s){ vDrawAll(ctx, G, VFIG.viereck, 6, 0); if (s >= 2) G.txt(ctx, "6 Kästchen", PT(6, 3), K.c1, { dy: 26, size: 16 }); if (s >= 3) G.txt(ctx, "= 3 cm", PT(6, 3), K.c1, { dy: 52, size: 16 }); } },
    { q: "Der Punkt P wird 4 nach rechts und 3 nach unten verschoben. Wo liegt P′?", choices: ["4 rechts, 3 unten von P", "4 links, 3 unten von P", "3 rechts, 4 unten von P"], correct: 0,
      steps: ["Zuerst 4 Kästchen nach rechts.", "Dann 3 Kästchen nach unten.", "P′ liegt <b>4 rechts und 3 unten</b> von P."],
      draw(ctx, G, s){ G.cross(ctx, PT(6, 9), "P", K.text); if (s >= 1) arrow(ctx, G.X(6), G.Y(9) + 10, G.X(10), G.Y(9) + 10, K.c3, 3, 12);
        if (s >= 2) arrow(ctx, G.X(10) + 10, G.Y(9), G.X(10) + 10, G.Y(6), K.c3, 3, 12); if (s >= 3){ arrow(ctx, G.X(6), G.Y(9), G.X(10), G.Y(6), K.c1, 4, 14); G.cross(ctx, PT(10, 6), "P′", K.accent); } } },
    { q: "Ist die Bildfigur A′B′C′ deckungsgleich zur Originalfigur ABC?", choices: ["ja", "nein"], correct: 0,
      steps: ["Die Figur wird nur verschoben, nicht gedreht oder verzerrt.", "Form und Größe bleiben gleich.", "Also: <b>deckungsgleich</b>."],
      draw(ctx, G, s){ vDrawAll(ctx, G, VFIG.dreieck, 8, 1, { conn: false }); if (s >= 3) G.txt(ctx, "deckungsgleich", PT(14, 9), K.accent, { size: 18 }); } },
  ],
  heft: { title: "Verschieben",
    text: `<p>Bei einer <b>Verschiebung</b> wird jeder Punkt der <b>Originalfigur</b> <span class="mk">gleich weit in dieselbe Richtung</span> verschoben.</p>
      <p>Das Ergebnis ist die <b>Bildfigur</b>. Aus A wird der <b>Bildpunkt A′</b>.</p>
      <p>Im Quadratgitter: „4 Kästchen nach rechts, 2 nach oben“. Der <b>Verschiebungspfeil</b> zeigt von A nach A′.</p>
      <p><span class="ol">AA′</span>, <span class="ol">BB′</span>, <span class="ol">CC′</span> sind <span class="mk">parallel und gleich lang</span>. Original und Bild sind <b>deckungsgleich</b>.</p>`,
    svg: `<svg viewBox="0 0 300 220"><g font-family="system-ui,sans-serif" font-weight="700" font-size="18" stroke-linecap="round" stroke-linejoin="round">
      <path d="M30 170H100L65 110z" fill="none" stroke="#16202a" stroke-width="3"/><path d="M170 130H240L205 70z" fill="none" stroke="#1d4ed8" stroke-width="3"/>
      <path d="M100 170L240 130M65 110L205 70" stroke="#16202a" stroke-width="1.5" stroke-dasharray="5 4" fill="none"/>
      <path d="M30 170L170 130" stroke="#c81e3a" stroke-width="3" fill="none"/><path d="M170 130l-14 1 7-13z" fill="#c81e3a" stroke="#c81e3a"/>
      <text x="12" y="190" fill="#16202a">A</text><text x="100" y="190" fill="#16202a">B</text><text x="50" y="100" fill="#16202a">C</text>
      <text x="150" y="150" fill="#1d4ed8">A′</text><text x="240" y="150" fill="#1d4ed8">B′</text><text x="190" y="60" fill="#1d4ed8">C′</text>
      <text x="62" y="148" fill="#c81e3a" font-size="15">Pfeil</text></g></svg>`,
    tip: "Zeichne zuerst die Bildpunkte, dann verbinde sie. Zähle die Kästchen für jeden Punkt neu." },
});
