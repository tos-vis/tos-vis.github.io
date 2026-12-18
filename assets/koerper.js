/* ================= Körper Kl. 10 (Schnittpunkt 10, Kapitel 2) =================
   Themen: Wiederholung (Quader, Prisma, Zylinder), Körper vergleichen, Schrägbild, Pyramide, Kegel, Kugel, Zusammengesetzte Körper.
   Jede Seite: 🎬 Animation (Einzelflächen → Netz → Körper), 🧮 Rechner (nur Gegebenes eintragen, Rest mit Rechenweg), 👥 Plenum.
   Schreibweise der Formeln wie im Buch: O = G + M, V = ⅓Gh, h_s² = h² + (a/2)², O = πr² + πrs, V = ⅓πr²h, O = 4πr², V = ⁴⁄₃πr³.
   Alles steht in einer Funktion, damit keine Namen mit anderen Teilen der Werkstatt zusammenstoßen. */
const KOERPER = (() => {
  /* ---------- 3D-Rechnen ---------- */
  const v3 = (x, y, z) => ({ x, y, z });
  const add = (a, b) => v3(a.x + b.x, a.y + b.y, a.z + b.z);
  const sub = (a, b) => v3(a.x - b.x, a.y - b.y, a.z - b.z);
  const mul = (a, k) => v3(a.x * k, a.y * k, a.z * k);
  const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
  const crs = (a, b) => v3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
  const len = a => Math.hypot(a.x, a.y, a.z);
  const nrm = a => { const l = len(a) || 1; return v3(a.x / l, a.y / l, a.z / l); };
  const mid = (a, b) => mul(add(a, b), 0.5);
  const avg = ps => mul(ps.reduce(add, v3(0, 0, 0)), 1 / ps.length);
  const lerp3 = (a, b, t) => add(a, mul(sub(b, a), t));
  const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  /* Abbildung {m: 3×3, t: Verschiebung} */
  const I3 = { m: [1, 0, 0, 0, 1, 0, 0, 0, 1], t: v3(0, 0, 0) };
  const rot = (m, p) => v3(m[0] * p.x + m[1] * p.y + m[2] * p.z, m[3] * p.x + m[4] * p.y + m[5] * p.z, m[6] * p.x + m[7] * p.y + m[8] * p.z);
  const app = (T, p) => add(rot(T.m, p), T.t);
  const comp = (A, B) => { const a = A.m, b = B.m, m = new Array(9);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m[3 * i + j] = a[3 * i] * b[j] + a[3 * i + 1] * b[3 + j] + a[3 * i + 2] * b[6 + j];
    return { m, t: add(rot(a, B.t), A.t) }; };
  const rodr = (u, th) => { const c = Math.cos(th), s = Math.sin(th), C = 1 - c, x = u.x, y = u.y, z = u.z;
    return [c + x * x * C, x * y * C - z * s, x * z * C + y * s, y * x * C + z * s, c + y * y * C, y * z * C - x * s, z * x * C - y * s, z * y * C + x * s, c + z * z * C]; };
  const rotLine = (p, u, th) => { const m = rodr(u, th); return { m, t: sub(p, rot(m, p)) }; };

  /* ---------- Körper als Flächen mit Netz-Baum ----------
     F: [{v:[Eckennummern], g: Gruppe (Einzelfläche), col: Farbe, par: Elternfläche (Netz), e: [Kante zeichnen?], w: [t0,t1] Faltzeit}]
     Die Elternfläche muss vor dem Kind stehen. Gefaltet = Lage im Raum; aufgeklappt = Netz in der Ebene der Grundfläche. */
  function solid(VS, F, labels = {}){
    const c = avg(VS);
    F.forEach(f => {
      const P = f.v.map(k => VS[k]);
      let n = v3(0, 0, 0);
      for (let i = 0; i < P.length; i++) n = add(n, crs(P[i], P[(i + 1) % P.length]));   // Newell: stabil auch bei kleinen Flächen
      n = nrm(n); if (dot(n, sub(avg(P), c)) < 0) n = mul(n, -1);
      f.n = n; if (!f.e) f.e = f.v.map(() => true);
    });
    F.forEach(f => {
      if (f.par === undefined || f.par < 0) return;
      const p = F[f.par], sh = f.v.filter(k => p.v.includes(k));
      const a = VS[sh[0]], u = nrm(sub(VS[sh[1]], a));
      const phi = Math.acos(clamp(dot(f.n, p.n), -1, 1));
      const miss = s => len(sub(rot(rodr(u, s * phi), f.n), p.n));
      f.h = { a, u, phi: miss(1) <= miss(-1) ? phi : -phi };
    });
    return { V: VS, F, labels };
  }
  /** Lage aller Flächen bei Faltung t (0 = Netz, 1 = Körper) */
  function pose(S, t){
    const T = [];
    S.F.forEach((f, i) => {
      if (!f.h){ T[i] = I3; return; }
      const w = f.w || [0, 1], tl = ease((t - w[0]) / (w[1] - w[0]));
      T[i] = comp(T[f.par], rotLine(f.h.a, f.h.u, f.h.phi * (1 - tl)));
    });
    return T;
  }
  /** Flächen für die Phase p: 0 = Einzelflächen, 1 = Netz, 2 = Körper */
  function netPolys(S, p, opt = {}){
    const t = p <= 1 ? 0 : (p - 1), T = pose(S, t);
    const polys = S.F.map((f, i) => ({ pts: f.v.map(k => app(T[i], S.V[k])), col: f.col, e: f.e, g: f.g, T: T[i], a: opt.alpha, nf: rot(T[i].m, f.n), fk: i }));
    if (p < 1){
      const k = (1 - ease(p)) * (opt.spread || 0.55), gs = {};
      polys.forEach(q => { (gs[q.g] = gs[q.g] || []).push(...q.pts); });
      const all = avg([].concat(...Object.values(gs)));
      const off = {}; Object.keys(gs).forEach(g => { const d = sub(avg(gs[g]), all); off[g] = v3(d.x * k, 0, d.z * k); });
      polys.forEach(q => { q.pts = q.pts.map(pt => add(pt, off[q.g])); q.off = off[q.g]; });
    }
    return { polys, T };
  }
  /** Mittelpunkt jeder Einzelfläche (für Beschriftung) */
  function groupCenters(polys){
    const gs = {}; polys.forEach(q => { (gs[q.g] = gs[q.g] || []).push(...q.pts); });
    const out = {}; Object.keys(gs).forEach(g => out[g] = avg(gs[g])); return out;
  }

  /* ---------- Bausteine ---------- */
  const ngon = (N, R, off = 0) => Array.from({ length: N }, (_, k) => [R * Math.cos(off + 2 * Math.PI * k / N), R * Math.sin(off + 2 * Math.PI * k / N)]);
  const NR = 48;   // Unterteilung runder Körper
  /** Prisma/Zylinder über beliebiger Grundfläche (Punkte [x,z]); rund = Zylinder (Mantel als ein Stück) */
  function prism(base, h, o = {}){
    const N = base.length, VS = [];
    base.forEach(([x, z]) => VS.push(v3(x, 0, z))); base.forEach(([x, z]) => VS.push(v3(x, h, z)));
    const F = [{ v: base.map((_, i) => i), g: "G", col: o.colG || "c3" }];
    const round = !!o.round;
    for (let k = 0; k < N; k++){
      const k1 = (k + 1) % N;
      const f = { v: [k, k1, N + k1, N + k], g: round ? "M" : "M" + k, col: o.colM || "accent" };
      if (round){ f.par = k === 0 ? 0 : k; f.e = [true, k === N - 1, true, k === 0]; f.w = [0, 0.75]; }
      else { f.par = 0; f.w = [0, 0.7]; }
      F.push(f);
    }
    const top = o.topOn ?? 0;   // an welcher Seitenfläche der Deckel hängt
    F.push({ v: base.map((_, i) => N + i), g: "D", col: o.colG || "c3", par: 1 + top, w: [0.6, 1] });
    return solid(VS, F, o.labels);
  }
  /** Pyramide/Kegel: Spitze über dem Mittelpunkt; rund = Kegel (Mantel als Kreisausschnitt) */
  function pyramid(base, h, o = {}){
    const N = base.length, VS = base.map(([x, z]) => v3(x, 0, z)); VS.push(v3(0, h, 0));
    const S = N, round = !!o.round;
    const F = [{ v: base.map((_, i) => i), g: "G", col: o.colG || "c3" }];
    for (let k = 0; k < N; k++){
      const k1 = (k + 1) % N;
      const f = { v: [k, k1, S], g: round ? "M" : "M" + k, col: o.colM || "accent" };
      if (round){ f.par = k === 0 ? 0 : k; f.e = [true, k === N - 1, k === 0]; }
      else f.par = 0;
      F.push(f);
    }
    return solid(VS, F, o.labels);
  }
  /** Kugel (oder Halbkugel) als Gitter aus kleinen Vierecken, ohne Kanten */
  function sphere(r, c = v3(0, 0, 0), o = {}){
    const nb = o.nb || 16, nl = o.nl || 28, b0 = o.half ? (o.half > 0 ? nb / 2 : 0) : 0, b1 = o.half ? (o.half > 0 ? nb : nb / 2) : nb;
    const P = (i, j) => { const th = Math.PI * i / nb, ph = 2 * Math.PI * j / nl; return add(c, v3(r * Math.sin(th) * Math.cos(ph), -r * Math.cos(th), r * Math.sin(th) * Math.sin(ph))); };
    const polys = [];
    for (let i = b0; i < b1; i++) for (let j = 0; j < nl; j++){
      const cf = o.cf ? o.cf(i, j, nb, nl) : null;
      polys.push({ pts: [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)], col: cf ? cf.col : o.col || "accent", e: [false, false, false, false], a: cf ? cf.a : o.alpha, smooth: true, n: nrm(sub(P(i + 0.5, j + 0.5), c)), fi: o.fi, g: o.g });
    }
    return polys;
  }
  /** Wasser in einer Kugel (Mittelpunkt c, Radius r), Wasserhöhe y vom tiefsten Punkt aus, mit Wasseroberfläche */
  function sphereCap(r, c, y, o = {}){
    const th = Math.acos(clamp(1 - y / r, -1, 1)), nb = Math.max(2, Math.round(16 * th / Math.PI)), nl = 28, polys = [];
    const P = (i, j) => { const t = th * i / nb, ph = 2 * Math.PI * j / nl; return add(c, v3(r * Math.sin(t) * Math.cos(ph), -r * Math.cos(t), r * Math.sin(t) * Math.sin(ph))); };
    for (let i = 0; i < nb; i++) for (let j = 0; j < nl; j++)
      polys.push({ pts: [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)], col: o.col || WATER, e: [false, false, false, false], a: o.alpha ?? 0.55, smooth: true, n: nrm(sub(P(i + 0.5, j + 0.5), c)) });
    if (y > 0.01 * r) polys.push({ pts: Array.from({ length: nl }, (_, j) => P(nb, j)), col: o.col || WATER, e: Array(nl).fill(false), a: (o.alpha ?? 0.55) + 0.1, n: v3(0, 1, 0) });
    return polys;
  }
  /** Stumpf/Prisma als Wasserkörper: unten Grundfläche B (Punkte [x,z]) bei y0, oben um k verkleinert bei y0 + L */
  function frustumPolys(B, L, k, o = {}){
    const sh = o.shrink ?? 0.985, y0 = o.y0 || 0, N = B.length, cx = o.cx || 0;
    const lo = B.map(([x, z]) => v3(x * sh + cx, y0 + 0.004, z * sh)), hi = B.map(([x, z]) => v3(x * sh * k + cx, y0 + L, z * sh * k));
    const base = { col: o.col || WATER, a: o.alpha ?? 0.5, fi: o.fi, g: o.g };
    const polys = [Object.assign({ pts: lo, e: lo.map(() => false), n: v3(0, -1, 0) }, base)];
    if (k > 0.01) polys.push(Object.assign({ pts: hi, e: hi.map(() => false), n: v3(0, 1, 0) }, base));
    for (let i = 0; i < N; i++){ const j = (i + 1) % N; polys.push(Object.assign({ pts: [lo[i], lo[j], hi[j], hi[i]], e: [false, false, false, false], smooth: N > 8 }, base)); }
    return polys;
  }
  const ringAt = (B, y, k = 1) => B.map(([x, z]) => v3(x * k, y, z * k));

  /* ---------- Farben: gleiche (deckungsgleiche) Flächen haben dieselbe Farbe, verschiedene Flächen verschiedene ---------- */
  const PAL = ["c3", "accent", "#fb923c", "c4", "#2dd4bf", "c1"];
  const WATER = "#38bdf8";
  function faceColors(S){
    const area = P => { let s = v3(0, 0, 0); for (let i = 0; i < P.length; i++) s = add(s, crs(P[i], P[(i + 1) % P.length])); return len(s) / 2; };
    const per = P => P.reduce((u, p, i) => u + len(sub(P[(i + 1) % P.length], p)), 0);
    const gs = {}, order = [];
    S.F.forEach(f => { const P = f.v.map(k => S.V[k]); if (!gs[f.g]){ gs[f.g] = { A: 0, U: per(P), n: 0 }; order.push(f.g); } gs[f.g].A += area(P); gs[f.g].n++; });
    const keys = [], out = {};
    order.forEach(g => { const G = gs[g], key = `${G.n}|${G.A.toFixed(3)}|${G.U.toFixed(3)}`; let i = keys.indexOf(key); if (i < 0){ keys.push(key); i = keys.length - 1; } out[g] = PAL[i % PAL.length]; });
    return out;
  }
  /** oberste Fläche unter dem Finger (x, y in Bildpunkten) */
  function hitPoly(C, x, y){
    if (!C || !C.P) return null;
    for (let k = C.P.length - 1; k >= 0; k--){ const { q, pp } = C.P[k]; if (!q.fi) continue;
      let inside = false; for (let i = 0, j = pp.length - 1; i < pp.length; j = i++){ const a = pp[i], b = pp[j];
        if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) inside = !inside; }
      if (inside) return q; }
    return null;
  }
  const circleRing = (r, y, N = NR) => Array.from({ length: N + 1 }, (_, k) => v3(r * Math.cos(2 * Math.PI * k / N), y, r * Math.sin(2 * Math.PI * k / N)));
  const solidPolys = (S, o = {}) => S.F.map(f => ({ pts: f.v.map(k => S.V[k]), col: o.col || f.col, e: o.noEdge ? f.e.map(() => false) : f.e, a: o.alpha, g: f.g }));
  const movePolys = (polys, d) => polys.map(q => Object.assign({}, q, { pts: q.pts.map(p => add(p, d)) }));

  /* ---------- Zeichnen ---------- */
  const hex = h => { h = h.replace("#", ""); if (h.length === 3) h = [...h].map(c => c + c).join(""); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
  const col = (key, a = 1, b = 1) => { const c = hex(K[key] || key); return `rgba(${c.map(v => Math.round(clamp(v * b, 0, 255))).join(",")},${a})`; };
  const LIGHT = nrm(v3(-0.35, 0.6, 0.75));
  /** Kamera: Drehung um y (yaw), Neigung (pitch), Zoom; passt alles ins Bild */
  function floorLines(R, y = 0, a = 1){
    const n = 3, step = R * 0.45, span = n * step, out = [];
    for (let i = -n; i <= n; i++){
      const k = i * step;
      out.push({ pts: [v3(-span, y, k), v3(span, y, k)], col: "text", w: 1, a: (i === 0 ? 0.16 : 0.08) * a });
      out.push({ pts: [v3(k, y, -span), v3(k, y, span)], col: "text", w: 1, a: (i === 0 ? 0.16 : 0.08) * a });
    }
    return out;
  }
  function camera(W, H, cam, pts, pad = 0.86){
    let mn = v3(1e9, 1e9, 1e9), mx = v3(-1e9, -1e9, -1e9);
    pts.forEach(p => { mn = v3(Math.min(mn.x, p.x), Math.min(mn.y, p.y), Math.min(mn.z, p.z)); mx = v3(Math.max(mx.x, p.x), Math.max(mx.y, p.y), Math.max(mx.z, p.z)); });
    const c = cam.center || mid(mn, mx); let R = 0; pts.forEach(p => R = Math.max(R, len(sub(p, c)))); R = cam.R || R || 1;
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const zoom = clamp(cam.zoom || 1, 0.65, 1.65);
    const sc = Math.min(W, H - (cam.padB || 0)) * 0.5 * pad * zoom / R, Dd = R * 6, ox = W / 2, oy = (H - (cam.padB || 0)) / 2;
    const view = p => { const q = sub(p, c), x1 = q.x * cy - q.z * sy, z1 = q.x * sy + q.z * cy; return v3(x1, q.y * cp - z1 * sp, q.y * sp + z1 * cp); };
    const proj = p => { const v = view(p), f = Dd / (Dd - v.z); return { x: ox + v.x * sc * f, y: oy - v.y * sc * f, z: v.z }; };
    const vdir = d => { const x1 = d.x * cy - d.z * sy, z1 = d.x * sy + d.z * cy; return v3(x1, d.y * cp - z1 * sp, d.y * sp + z1 * cp); };
    return { proj, vdir, sc, R, c };
  }
  /** Zeichnet Flächen (nach Tiefe sortiert), danach Linien, Winkel und Beschriftungen */
  function render(ctx, W, H, cam, scene){
    const polys = scene.polys || [], segs = scene.segs || [];
    const pts = [].concat(...polys.map(q => q.pts), ...segs.filter(s => !s.noFit).map(s => [s.a, s.b]), scene.fit || []);
    if (!pts.length) return null;
    const C = camera(W, H, cam, pts, scene.pad);
    const P = polys.map(q => {
      const pp = q.pts.map(C.proj);
      let n = q.n || (() => { let s = v3(0, 0, 0); for (let i = 0; i < q.pts.length; i++) s = add(s, crs(q.pts[i], q.pts[(i + 1) % q.pts.length])); return nrm(s); })();
      const nv = C.vdir(n);
      return { q, pp, z: pp.reduce((s, p) => s + p.z, 0) / pp.length + (q.dz || 0), l: 0.55 + 0.45 * Math.abs(dot(nv, LIGHT)) };
    }).sort((a, b) => a.z - b.z);
    ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
    if (scene.floor){
      scene.floor.forEach(L => {
        ctx.strokeStyle = col(L.col || "text", L.a ?? 0.1); ctx.lineWidth = L.w || 1;
        ctx.beginPath(); L.pts.forEach((p, i) => { const s = C.proj(p); i ? ctx.lineTo(s.x, s.y) : ctx.moveTo(s.x, s.y); }); ctx.stroke();
      });
    }
    P.forEach(({ q, pp, l }) => {
      ctx.beginPath(); pp.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath();
      const baseA = q.a ?? 0.62;
      const qa = q.hl ? 0.92 : q.hov ? Math.min(0.95, baseA + 0.16) : baseA;
      ctx.fillStyle = col(q.col, qa, q.hov && !q.hl ? Math.min(1.2, l + 0.08) : l); ctx.fill();
      if (q.smooth){ ctx.strokeStyle = col(q.col, qa, l); ctx.lineWidth = 0.8; ctx.stroke(); }
      if (q.e){ ctx.strokeStyle = q.sc || col(q.col, q.ea ?? 1, 1.25); ctx.lineWidth = (q.lw || 2.5) + (q.hov && !q.hl ? 1.2 : 0);
        q.e.forEach((on, i) => { if (!on) return; const a = pp[i], b = pp[(i + 1) % pp.length]; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }); }
    });
    (scene.lines || []).forEach(L => { ctx.strokeStyle = col(L.col, L.a ?? 1); ctx.lineWidth = L.w || 2.5; ctx.setLineDash(L.dash || []);
      ctx.beginPath(); L.pts.forEach((p, i) => { const s = C.proj(p); i ? ctx.lineTo(s.x, s.y) : ctx.moveTo(s.x, s.y); }); if (L.close) ctx.closePath(); ctx.stroke(); ctx.setLineDash([]); });
    (scene.tris || []).forEach(t => { ctx.beginPath(); t.pts.forEach((p, i) => { const s = C.proj(p); i ? ctx.lineTo(s.x, s.y) : ctx.moveTo(s.x, s.y); }); ctx.closePath(); ctx.fillStyle = col(t.col, t.a ?? 0.35); ctx.fill(); });
    (scene.ra || []).forEach(r => {   // rechter Winkel bei r.c zwischen Richtungen zu r.p und r.q
      const k = r.k || C.R * 0.09, u = nrm(sub(r.p, r.c)), v = nrm(sub(r.q, r.c));
      const A = C.proj(add(r.c, mul(u, k))), B = C.proj(add(add(r.c, mul(u, k)), mul(v, k))), D = C.proj(add(r.c, mul(v, k)));
      ctx.strokeStyle = col(r.col || "c1"); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.lineTo(D.x, D.y); ctx.stroke();
      const m = C.proj(add(r.c, mul(add(u, v), k * 0.5))); ctx.fillStyle = col(r.col || "c1"); ctx.beginPath(); ctx.arc(m.x, m.y, 3, 0, 7); ctx.fill();
    });
    segs.forEach(s => { const a = C.proj(s.a), b = C.proj(s.b); ctx.strokeStyle = col(s.col, s.alpha ?? 1); ctx.lineWidth = s.w || 4; ctx.setLineDash(s.dash || []);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
      if (s.ends){ [a, b].forEach(p => { ctx.fillStyle = col(s.col, s.alpha ?? 1); ctx.beginPath(); ctx.arc(p.x, p.y, 4.5, 0, 7); ctx.fill(); }); } });
    ctx.restore();
    const labs = (scene.labels || []).concat(segs.filter(s => s.lab).map(s => ({ p: s.lp || mid(s.a, s.b), t: s.lab, col: s.col, dx: s.dx, dy: s.dy, alpha: s.alpha })));
    const placer = typeof createLabelPlacer === "function" ? createLabelPlacer(W, H, 5) : null;
    if (placer){
      placer.add(W - 210, 0, 210, 58); placer.add(0, H - 56, W, 56);
      if (scene.reserveBL) placer.add(0, H - 220, 265, 165);
    }
    labs.forEach(L => {
      let p3 = L.p;
      if (L.cands){ let best = null, bz = 0.12; L.cands.forEach(c => { const z = C.vdir(c.n).z; if (z > bz){ bz = z; best = c; } }); if (!best) return; p3 = best.p; }
      if (L.n && C.vdir(L.n).z < 0.12) return;
      const p = C.proj(p3); let x = p.x, y = p.y;
      if (L.to){ const q = C.proj(L.to), dx = q.x - x, dy = q.y - y, l = Math.hypot(dx, dy) || 1, k = Math.min(L.inset || 18, l * 0.45); x += dx / l * k; y += dy / l * k; }
      label(ctx, L.t, x + (L.dx || 0), y + (L.dy || 0), L.col, { size: L.size, W, H, alpha: L.alpha, border: L.border, head: L.head, placer });
    });
    C.P = P;
    return C;
  }
  /** Beschriftung mit Tiefstellung: "h_s" → h mit kleinem s */
  /** Text in Teile zerlegen: "h_s" → h, s tiefgestellt */
  function subParts(s){
    const parts = [], re = /_(\{[^}]*\}|.)/g; let last = 0, m;
    while ((m = re.exec(s))){ if (m.index > last) parts.push([s.slice(last, m.index), 0]); parts.push([m[1].replace(/[{}]/g, ""), 1]); last = re.lastIndex; }
    if (last < s.length) parts.push([s.slice(last), 0]);
    return parts;
  }
  /** Beschriftung, auch mehrzeilig ("\n"). o.border: Rahmen in der Textfarbe (zeigt, zu welcher Fläche sie gehört) */
  function label(ctx, text, x, y, c, o = {}){
    const size = o.size || 20, lines = String(text).split("\n");
    ctx.save(); ctx.globalAlpha = o.alpha ?? 1;
    const fnt = (sz, sm) => `700 ${sm ? Math.round(sz * 0.68) : sz}px ${FONT}`;
    const L = lines.map((s, i) => { const sz = lines.length > 1 && i === 0 && o.head ? Math.round(size * 0.8) : size, parts = subParts(s); let w = 0;
      parts.forEach(([t, sm]) => { ctx.font = fnt(sz, sm); w += ctx.measureText(t).width; }); return { parts, sz, w }; });
    const px = 7, gap = 3, bw = Math.max(...L.map(l => l.w)) + 2 * px, bh = L.reduce((s, l) => s + l.sz + gap, 0) + 5;
    let lx = x - bw / 2, ly = y - bh / 2;
    if (o.placer) [lx, ly] = o.placer.place(lx, ly, bw, bh);
    else if (o.W){ lx = clamp(lx, 4, o.W - bw - 4); ly = clamp(ly, 4, o.H - bh - 4); }
    ctx.fillStyle = K.tagbg || "rgba(14,17,20,.86)"; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(lx, ly, bw, bh, 5); else ctx.rect(lx, ly, bw, bh); ctx.fill();
    if (typeof window !== "undefined" && Array.isArray(window.__VIS_BBOXES)) window.__VIS_BBOXES.push({ text: String(text), x: lx, y: ly, w: bw, h: bh });
    if (o.border){ ctx.strokeStyle = col(c || "text", 0.9); ctx.lineWidth = 2; ctx.stroke(); }
    ctx.fillStyle = col(c || "text"); ctx.textBaseline = "middle"; ctx.textAlign = "left";
    let cy = ly + 4;
    L.forEach((l, i) => { let cx = lx + (bw - l.w) / 2; const my = cy + l.sz / 2 + 1;
      if (o.head && i === 0 && L.length > 1) ctx.globalAlpha = (o.alpha ?? 1) * 0.8; else ctx.globalAlpha = o.alpha ?? 1;
      l.parts.forEach(([t, sm]) => { ctx.font = fnt(l.sz, sm); ctx.fillText(t, cx, my + (sm ? l.sz * 0.28 : 0)); cx += ctx.measureText(t).width; });
      cy += l.sz + gap; });
    ctx.restore();
  }

  /* ---------- Zahlen und Formeln wie im Buch ---------- */
  const fr = (z, n) => `<span class="fr"><i>${z}</i><i>${n}</i></span>`;
  const F13 = fr(1, 3), F43 = fr(4, 3), F12 = fr(1, 2), F23 = fr(2, 3);
  const rt = s => `√<span class="wz">${s}</span>`, crt = s => `∛<span class="wz">${s}</span>`;
  const HS = "h<sub>s</sub>";
  const n = x => fmt(x, 2), n3 = x => fmt(x, 3);
  const R2 = x => Math.round(x * 100) / 100, R1 = x => Math.round(x * 10) / 10;
  /** Runden wie im Buch: Längen auf 2 Stellen, Flächen/Volumen ab 10 auf 1 Stelle, Winkel auf 1 Stelle */
  const rnd = (x, d) => d === 1 ? R2(x) : d === 0 ? R1(x) : Math.abs(x) >= 10 ? R1(x) : R2(x);
  const unitOf = (d, u) => d === 0 ? "°" : d === 1 ? u : d === 2 ? u + "²" : u + "³";
  const fmtD = (x, d) => fmt(x, d === 1 ? 2 : d === 0 ? 1 : Math.abs(x) >= 10 ? 1 : 2);

  /* ---------- Rechner: aus gegebenen Größen alle anderen, mit Rechenweg ----------
     def = { vars: {k: {t: Zeichen (HTML), c: Bildzeichen, n: Name, d: 0 Winkel | 1 Länge | 2 Fläche | 3 Volumen, col}}, rules: [{z, n:[...], gen:[...], sub: v => [[links, rechts], ...], f: v => Zahl, err?: Text}] }
     Die Regeln werden der Reihe nach versucht; die erste passende wird benutzt. */
  function solve(def, given){
    const v = {}, approx = {}, from = {}, blocks = [], warn = []; let invalid = false;
    Object.keys(given).forEach(k => { if (isFinite(given[k])){ v[k] = given[k]; from[k] = "geg"; } });
    for (let guard = 0; guard < 60; guard++){
      const r = def.rules.find(r => !(r.z in v) && !r.dead && r.n.every(k => k in v));
      if (!r) break;
      const x = r.f(v);
      if (!isFinite(x) || x <= 0){ r.dead = true; invalid = true; warn.push(r.err || `${def.vars[r.z].t} lässt sich mit diesen Werten nicht berechnen.`); continue; }
      const val = rnd(x, def.vars[r.z].d), ap = r.n.some(k => approx[k]) || Math.abs(val - x) > 1e-9;
      const sIn = r.n.some(k => approx[k]) ? "≈" : "=";
      v[r.z] = val; approx[r.z] = ap; from[r.z] = r;
      const lines = r.gen.map(g => g).concat(r.sub(v).map(([l, rr]) => `${l} ${sIn} ${rr}`));
      lines.push(`${def.vars[r.z].t} ${ap ? "≈" : "="} ${fmtD(val, def.vars[r.z].d)}`);
      blocks.push({ z: r.z, lines });
    }
    def.rules.forEach(r => delete r.dead);
    /* passen überbestimmte Angaben zusammen? */
    for (const r of def.rules){
      if (from[r.z] !== "geg" || !r.n.every(k => k in v)) continue;
      const x = r.f(v); if (!isFinite(x)) continue;
      if (Math.abs(x - v[r.z]) > 0.02 * Math.abs(x) + 0.011){
        warn.unshift(`Die Angaben passen nicht zusammen: Aus ${r.n.map(k => def.vars[k].t).join(" und ")} folgt ${def.vars[r.z].t} ≈ ${fmtD(rnd(x, def.vars[r.z].d), def.vars[r.z].d)}, eingetragen ist ${fmtD(v[r.z], def.vars[r.z].d)}.`);
        break;
      }
    }
    return { v, approx, from, blocks, warn, invalid };
  }

  /* ---------- Formelsammlungen ---------- */
  const SQ = x => n(x) + "²";
  const DEF = {};
  DEF.pyramide = { name: "quadratische Pyramide",
    vars: { a: { t: "a", n: "Grundkante", d: 1, col: "c3" }, h: { t: "h", n: "Höhe der Pyramide", d: 1, col: "c2" }, hs: { t: HS, n: "Höhe der Seitenfläche", d: 1, col: "c1" },
      s: { t: "s", n: "Seitenkante", d: 1, col: "c4" }, G: { t: "G", n: "Grundfläche", d: 2, col: "c3" }, M: { t: "M", n: "Mantelfläche", d: 2, col: "accent" },
      O: { t: "O", n: "Oberfläche", d: 2, col: "text" }, V: { t: "V", n: "Volumen", d: 3, col: "text" } },
    rules: [
      { z: "G", n: ["a"], gen: ["G = a²"], sub: v => [["G", SQ(v.a)]], f: v => v.a ** 2 },
      { z: "a", n: ["G"], gen: ["G = a²", "a = √G"], sub: v => [["a", rt(n(v.G))]], f: v => Math.sqrt(v.G) },
      { z: "hs", n: ["h", "a"], gen: [`${HS}² = h² + (${fr("a", 2)})²`], sub: v => [[HS, rt(`${SQ(v.h)} + ${n3(v.a / 2)}²`)]], f: v => Math.sqrt(v.h ** 2 + (v.a / 2) ** 2) },
      { z: "h", n: ["hs", "a"], gen: [`h² = ${HS}² − (${fr("a", 2)})²`], sub: v => [["h", rt(`${SQ(v.hs)} − ${n3(v.a / 2)}²`)]], f: v => Math.sqrt(v.hs ** 2 - (v.a / 2) ** 2), err: `${HS} muss länger sein als ${fr("a", 2)}. Sonst gibt es keine Pyramide.` },
      { z: "a", n: ["hs", "h"], gen: [`(${fr("a", 2)})² = ${HS}² − h²`, `a = 2 · ${rt(`${HS}² − h²`)}`], sub: v => [["a", `2 · ${rt(`${SQ(v.hs)} − ${SQ(v.h)}`)}`]], f: v => 2 * Math.sqrt(v.hs ** 2 - v.h ** 2), err: `${HS} muss länger sein als h. ${HS} ist die schräge Seite (Hypotenuse).` },
      { z: "hs", n: ["s", "a"], gen: [`${HS}² = s² − (${fr("a", 2)})²`], sub: v => [[HS, rt(`${SQ(v.s)} − ${n3(v.a / 2)}²`)]], f: v => Math.sqrt(v.s ** 2 - (v.a / 2) ** 2), err: `s muss länger sein als ${fr("a", 2)}.` },
      { z: "a", n: ["s", "hs"], gen: [`(${fr("a", 2)})² = s² − ${HS}²`, `a = 2 · ${rt(`s² − ${HS}²`)}`], sub: v => [["a", `2 · ${rt(`${SQ(v.s)} − ${SQ(v.hs)}`)}`]], f: v => 2 * Math.sqrt(v.s ** 2 - v.hs ** 2), err: `s muss länger sein als ${HS}.` },
      { z: "hs", n: ["O", "a"], gen: [`O = a² + 2a${HS}`, `${HS} = (O − a²) : (2a)`], sub: v => [[HS, `(${n(v.O)} − ${SQ(v.a)}) : (2 · ${n(v.a)})`]], f: v => (v.O - v.a ** 2) / (2 * v.a), err: "O muss größer sein als die Grundfläche a²." },
      { z: "hs", n: ["M", "a"], gen: [`M = 2a${HS}`, `${HS} = M : (2a)`], sub: v => [[HS, `${n(v.M)} : (2 · ${n(v.a)})`]], f: v => v.M / (2 * v.a) },
      { z: "a", n: ["M", "hs"], gen: [`M = 2a${HS}`, `a = M : (2${HS})`], sub: v => [["a", `${n(v.M)} : (2 · ${n(v.hs)})`]], f: v => v.M / (2 * v.hs) },
      { z: "h", n: ["V", "G"], gen: [`V = ${F13}Gh`, "h = 3V : G"], sub: v => [["h", `3 · ${n(v.V)} : ${n(v.G)}`]], f: v => 3 * v.V / v.G },
      { z: "G", n: ["V", "h"], gen: [`V = ${F13}Gh`, "G = 3V : h"], sub: v => [["G", `3 · ${n(v.V)} : ${n(v.h)}`]], f: v => 3 * v.V / v.h },
      { z: "s", n: ["hs", "a"], gen: [`s² = ${HS}² + (${fr("a", 2)})²`], sub: v => [["s", rt(`${SQ(v.hs)} + ${n3(v.a / 2)}²`)]], f: v => Math.sqrt(v.hs ** 2 + (v.a / 2) ** 2) },
      { z: "M", n: ["a", "hs"], gen: [`M = 4 · ${F12} · a · ${HS} = 2a${HS}`], sub: v => [["M", `2 · ${n(v.a)} · ${n(v.hs)}`]], f: v => 2 * v.a * v.hs },
      { z: "O", n: ["a", "hs"], gen: ["O = G + M", `O = a² + 2a${HS}`], sub: v => [["O", `${SQ(v.a)} + 2 · ${n(v.a)} · ${n(v.hs)}`]], f: v => v.a ** 2 + 2 * v.a * v.hs },
      { z: "O", n: ["G", "M"], gen: ["O = G + M"], sub: v => [["O", `${n(v.G)} + ${n(v.M)}`]], f: v => v.G + v.M },
      { z: "M", n: ["O", "G"], gen: ["O = G + M", "M = O − G"], sub: v => [["M", `${n(v.O)} − ${n(v.G)}`]], f: v => v.O - v.G, err: "O muss größer sein als G." },
      { z: "G", n: ["O", "M"], gen: ["G = O − M"], sub: v => [["G", `${n(v.O)} − ${n(v.M)}`]], f: v => v.O - v.M, err: "O muss größer sein als M." },
      { z: "V", n: ["G", "h"], gen: [`V = ${F13}Gh`], sub: v => [["V", `${F13} · ${"a" in v ? SQ(v.a) : n(v.G)} · ${n(v.h)}`]], f: v => v.G * v.h / 3 },
    ] };
  DEF.kegel = { name: "Kegel",
    vars: { r: { t: "r", n: "Radius", d: 1, col: "c4" }, d: { t: "d", n: "Durchmesser", d: 1, col: "c4" }, h: { t: "h", n: "Höhe des Kegels", d: 1, col: "c2" },
      s: { t: "s", n: "Mantellinie", d: 1, col: "c1" }, G: { t: "G", n: "Grundfläche", d: 2, col: "c3" }, M: { t: "M", n: "Mantelfläche", d: 2, col: "accent" },
      O: { t: "O", n: "Oberfläche", d: 2, col: "text" }, V: { t: "V", n: "Volumen", d: 3, col: "text" }, al: { t: "α", n: "Winkel des Kreisausschnitts", d: 0, col: "c1" } },
    rules: [
      { z: "r", n: ["d"], gen: ["r = d : 2"], sub: v => [["r", `${n(v.d)} : 2`]], f: v => v.d / 2 },
      { z: "r", n: ["G"], gen: ["G = πr²", `r = ${rt("G : π")}`], sub: v => [["r", rt(`${n(v.G)} : π`)]], f: v => Math.sqrt(v.G / Math.PI) },
      { z: "s", n: ["h", "r"], gen: ["s² = h² + r²"], sub: v => [["s", rt(`${SQ(v.h)} + ${SQ(v.r)}`)]], f: v => Math.hypot(v.h, v.r) },
      { z: "h", n: ["s", "r"], gen: ["h² = s² − r²"], sub: v => [["h", rt(`${SQ(v.s)} − ${SQ(v.r)}`)]], f: v => Math.sqrt(v.s ** 2 - v.r ** 2), err: "s muss länger sein als r. s ist die schräge Seite (Hypotenuse)." },
      { z: "r", n: ["s", "h"], gen: ["r² = s² − h²"], sub: v => [["r", rt(`${SQ(v.s)} − ${SQ(v.h)}`)]], f: v => Math.sqrt(v.s ** 2 - v.h ** 2), err: "s muss länger sein als h. s ist die schräge Seite (Hypotenuse)." },
      { z: "s", n: ["O", "r"], gen: ["O = πr² + πrs", "s = (O − πr²) : (πr)"], sub: v => [["s", `(${n(v.O)} − π · ${SQ(v.r)}) : (π · ${n(v.r)})`]], f: v => (v.O - Math.PI * v.r ** 2) / (Math.PI * v.r), err: "O muss größer sein als die Grundfläche πr²." },
      { z: "s", n: ["M", "r"], gen: ["M = πrs", "s = M : (πr)"], sub: v => [["s", `${n(v.M)} : (π · ${n(v.r)})`]], f: v => v.M / (Math.PI * v.r) },
      { z: "r", n: ["M", "s"], gen: ["M = πrs", "r = M : (πs)"], sub: v => [["r", `${n(v.M)} : (π · ${n(v.s)})`]], f: v => v.M / (Math.PI * v.s) },
      { z: "h", n: ["V", "r"], gen: [`V = ${F13}πr²h`, "h = 3V : (πr²)"], sub: v => [["h", `3 · ${n(v.V)} : (π · ${SQ(v.r)})`]], f: v => 3 * v.V / (Math.PI * v.r ** 2) },
      { z: "r", n: ["V", "h"], gen: [`V = ${F13}πr²h`, `r = ${rt("3V : (πh)")}`], sub: v => [["r", rt(`3 · ${n(v.V)} : (π · ${n(v.h)})`)]], f: v => Math.sqrt(3 * v.V / (Math.PI * v.h)) },
      { z: "G", n: ["r"], gen: ["G = πr²"], sub: v => [["G", `π · ${SQ(v.r)}`]], f: v => Math.PI * v.r ** 2 },
      { z: "M", n: ["r", "s"], gen: ["M = πrs"], sub: v => [["M", `π · ${n(v.r)} · ${n(v.s)}`]], f: v => Math.PI * v.r * v.s },
      { z: "O", n: ["r", "s"], gen: ["O = πr² + πrs"], sub: v => [["O", `π · ${SQ(v.r)} + π · ${n(v.r)} · ${n(v.s)}`]], f: v => Math.PI * v.r ** 2 + Math.PI * v.r * v.s },
      { z: "V", n: ["r", "h"], gen: [`V = ${F13}πr²h`], sub: v => [["V", `${F13} · π · ${SQ(v.r)} · ${n(v.h)}`]], f: v => Math.PI * v.r ** 2 * v.h / 3 },
      { z: "al", n: ["r", "s"], gen: [`α = ${fr("r", "s")} · 360°`], sub: v => [["α", `${fr(n(v.r), n(v.s))} · 360°`]], f: v => v.r / v.s * 360, err: "s muss länger sein als r." },
      { z: "d", n: ["r"], gen: ["d = 2r"], sub: v => [["d", `2 · ${n(v.r)}`]], f: v => 2 * v.r },
    ] };
  DEF.kugel = { name: "Kugel",
    vars: { r: { t: "r", n: "Radius", d: 1, col: "c4" }, d: { t: "d", n: "Durchmesser", d: 1, col: "c4" }, O: { t: "O", n: "Oberfläche", d: 2, col: "accent" }, V: { t: "V", n: "Volumen", d: 3, col: "c3" } },
    rules: [
      { z: "r", n: ["d"], gen: ["r = d : 2"], sub: v => [["r", `${n(v.d)} : 2`]], f: v => v.d / 2 },
      { z: "r", n: ["O"], gen: ["O = 4πr²", `r = ${rt("O : (4π)")}`], sub: v => [["r", rt(`${n(v.O)} : (4 · π)`)]], f: v => Math.sqrt(v.O / (4 * Math.PI)) },
      { z: "r", n: ["V"], gen: [`V = ${F43}πr³`, `r = ${crt("3V : (4π)")}`], sub: v => [["r", crt(`3 · ${n(v.V)} : (4 · π)`)]], f: v => Math.cbrt(3 * v.V / (4 * Math.PI)) },
      { z: "O", n: ["r"], gen: ["O = 4πr²"], sub: v => [["O", `4 · π · ${SQ(v.r)}`]], f: v => 4 * Math.PI * v.r ** 2 },
      { z: "V", n: ["r"], gen: [`V = ${F43}πr³`], sub: v => [["V", `${F43} · π · ${n(v.r)}³`]], f: v => 4 / 3 * Math.PI * v.r ** 3 },
      { z: "d", n: ["r"], gen: ["d = 2r"], sub: v => [["d", `2 · ${n(v.r)}`]], f: v => 2 * v.r },
    ] };
  DEF.quader = { name: "Quader",
    vars: { a: { t: "a", n: "Länge", d: 1, col: "c3" }, b: { t: "b", n: "Breite", d: 1, col: "c1" }, c: { t: "c", n: "Höhe", d: 1, col: "c2" }, O: { t: "O", n: "Oberfläche", d: 2, col: "accent" }, V: { t: "V", n: "Volumen", d: 3, col: "text" } },
    rules: [
      { z: "c", n: ["V", "a", "b"], gen: ["V = a · b · c", "c = V : (a · b)"], sub: v => [["c", `${n(v.V)} : (${n(v.a)} · ${n(v.b)})`]], f: v => v.V / (v.a * v.b) },
      { z: "b", n: ["V", "a", "c"], gen: ["V = a · b · c", "b = V : (a · c)"], sub: v => [["b", `${n(v.V)} : (${n(v.a)} · ${n(v.c)})`]], f: v => v.V / (v.a * v.c) },
      { z: "a", n: ["V", "b", "c"], gen: ["V = a · b · c", "a = V : (b · c)"], sub: v => [["a", `${n(v.V)} : (${n(v.b)} · ${n(v.c)})`]], f: v => v.V / (v.b * v.c) },
      { z: "c", n: ["O", "a", "b"], gen: ["O = 2ab + 2ac + 2bc", "c = (O − 2ab) : (2a + 2b)"], sub: v => [["c", `(${n(v.O)} − 2 · ${n(v.a)} · ${n(v.b)}) : (2 · ${n(v.a)} + 2 · ${n(v.b)})`]], f: v => (v.O - 2 * v.a * v.b) / (2 * v.a + 2 * v.b), err: "O ist zu klein für diese Kanten." },
      { z: "b", n: ["O", "a", "c"], gen: ["O = 2ab + 2ac + 2bc", "b = (O − 2ac) : (2a + 2c)"], sub: v => [["b", `(${n(v.O)} − 2 · ${n(v.a)} · ${n(v.c)}) : (2 · ${n(v.a)} + 2 · ${n(v.c)})`]], f: v => (v.O - 2 * v.a * v.c) / (2 * v.a + 2 * v.c), err: "O ist zu klein für diese Kanten." },
      { z: "a", n: ["O", "b", "c"], gen: ["O = 2ab + 2ac + 2bc", "a = (O − 2bc) : (2b + 2c)"], sub: v => [["a", `(${n(v.O)} − 2 · ${n(v.b)} · ${n(v.c)}) : (2 · ${n(v.b)} + 2 · ${n(v.c)})`]], f: v => (v.O - 2 * v.b * v.c) / (2 * v.b + 2 * v.c), err: "O ist zu klein für diese Kanten." },
      { z: "O", n: ["a", "b", "c"], gen: ["O = 2ab + 2ac + 2bc"], sub: v => [["O", `2 · ${n(v.a)} · ${n(v.b)} + 2 · ${n(v.a)} · ${n(v.c)} + 2 · ${n(v.b)} · ${n(v.c)}`]], f: v => 2 * (v.a * v.b + v.a * v.c + v.b * v.c) },
      { z: "V", n: ["a", "b", "c"], gen: ["V = a · b · c"], sub: v => [["V", `${n(v.a)} · ${n(v.b)} · ${n(v.c)}`]], f: v => v.a * v.b * v.c },
    ] };
  DEF.prisma = { name: "Dreiecksprisma (rechtwinkliges Dreieck als Grundfläche)",
    vars: { a: { t: "a", n: "Kathete", d: 1, col: "c3" }, b: { t: "b", n: "Kathete", d: 1, col: "c3" }, c: { t: "c", n: "Hypotenuse", d: 1, col: "c3" }, h: { t: "h", n: "Höhe des Prismas", d: 1, col: "c2" },
      G: { t: "G", n: "Grundfläche", d: 2, col: "c3" }, u: { t: "u", n: "Umfang der Grundfläche", d: 1, col: "c1" }, M: { t: "M", n: "Mantelfläche", d: 2, col: "accent" }, O: { t: "O", n: "Oberfläche", d: 2, col: "text" }, V: { t: "V", n: "Volumen", d: 3, col: "text" } },
    rules: [
      { z: "c", n: ["a", "b"], gen: ["c² = a² + b²"], sub: v => [["c", rt(`${SQ(v.a)} + ${SQ(v.b)}`)]], f: v => Math.hypot(v.a, v.b) },
      { z: "b", n: ["c", "a"], gen: ["b² = c² − a²"], sub: v => [["b", rt(`${SQ(v.c)} − ${SQ(v.a)}`)]], f: v => Math.sqrt(v.c ** 2 - v.a ** 2), err: "c muss die längste Seite sein." },
      { z: "a", n: ["c", "b"], gen: ["a² = c² − b²"], sub: v => [["a", rt(`${SQ(v.c)} − ${SQ(v.b)}`)]], f: v => Math.sqrt(v.c ** 2 - v.b ** 2), err: "c muss die längste Seite sein." },
      { z: "G", n: ["a", "b"], gen: [`G = ${F12} · a · b`], sub: v => [["G", `${F12} · ${n(v.a)} · ${n(v.b)}`]], f: v => v.a * v.b / 2 },
      { z: "b", n: ["G", "a"], gen: [`G = ${F12} · a · b`, "b = 2G : a"], sub: v => [["b", `2 · ${n(v.G)} : ${n(v.a)}`]], f: v => 2 * v.G / v.a },
      { z: "u", n: ["a", "b", "c"], gen: ["u = a + b + c"], sub: v => [["u", `${n(v.a)} + ${n(v.b)} + ${n(v.c)}`]], f: v => v.a + v.b + v.c },
      { z: "h", n: ["V", "G"], gen: ["V = G · h", "h = V : G"], sub: v => [["h", `${n(v.V)} : ${n(v.G)}`]], f: v => v.V / v.G },
      { z: "h", n: ["M", "u"], gen: ["M = u · h", "h = M : u"], sub: v => [["h", `${n(v.M)} : ${n(v.u)}`]], f: v => v.M / v.u },
      { z: "G", n: ["V", "h"], gen: ["V = G · h", "G = V : h"], sub: v => [["G", `${n(v.V)} : ${n(v.h)}`]], f: v => v.V / v.h },
      { z: "M", n: ["u", "h"], gen: ["M = u · h"], sub: v => [["M", `${n(v.u)} · ${n(v.h)}`]], f: v => v.u * v.h },
      { z: "M", n: ["O", "G"], gen: ["O = 2 · G + M", "M = O − 2 · G"], sub: v => [["M", `${n(v.O)} − 2 · ${n(v.G)}`]], f: v => v.O - 2 * v.G, err: "O muss größer sein als 2 · G." },
      { z: "O", n: ["G", "M"], gen: ["O = 2 · G + M"], sub: v => [["O", `2 · ${n(v.G)} + ${n(v.M)}`]], f: v => 2 * v.G + v.M },
      { z: "V", n: ["G", "h"], gen: ["V = G · h"], sub: v => [["V", `${n(v.G)} · ${n(v.h)}`]], f: v => v.G * v.h },
    ] };
  DEF.zylinder = { name: "Zylinder",
    vars: { r: { t: "r", n: "Radius", d: 1, col: "c4" }, d: { t: "d", n: "Durchmesser", d: 1, col: "c4" }, h: { t: "h", n: "Höhe", d: 1, col: "c2" }, G: { t: "G", n: "Grundfläche", d: 2, col: "c3" },
      M: { t: "M", n: "Mantelfläche", d: 2, col: "accent" }, O: { t: "O", n: "Oberfläche", d: 2, col: "text" }, V: { t: "V", n: "Volumen", d: 3, col: "text" } },
    rules: [
      { z: "r", n: ["d"], gen: ["r = d : 2"], sub: v => [["r", `${n(v.d)} : 2`]], f: v => v.d / 2 },
      { z: "r", n: ["G"], gen: ["G = πr²", `r = ${rt("G : π")}`], sub: v => [["r", rt(`${n(v.G)} : π`)]], f: v => Math.sqrt(v.G / Math.PI) },
      { z: "h", n: ["V", "r"], gen: ["V = πr²h", "h = V : (πr²)"], sub: v => [["h", `${n(v.V)} : (π · ${SQ(v.r)})`]], f: v => v.V / (Math.PI * v.r ** 2) },
      { z: "r", n: ["V", "h"], gen: ["V = πr²h", `r = ${rt("V : (πh)")}`], sub: v => [["r", rt(`${n(v.V)} : (π · ${n(v.h)})`)]], f: v => Math.sqrt(v.V / (Math.PI * v.h)) },
      { z: "h", n: ["M", "r"], gen: ["M = 2πrh", "h = M : (2πr)"], sub: v => [["h", `${n(v.M)} : (2 · π · ${n(v.r)})`]], f: v => v.M / (2 * Math.PI * v.r) },
      { z: "r", n: ["M", "h"], gen: ["M = 2πrh", "r = M : (2πh)"], sub: v => [["r", `${n(v.M)} : (2 · π · ${n(v.h)})`]], f: v => v.M / (2 * Math.PI * v.h) },
      { z: "h", n: ["O", "r"], gen: ["O = 2πr² + 2πrh", "h = (O − 2πr²) : (2πr)"], sub: v => [["h", `(${n(v.O)} − 2 · π · ${SQ(v.r)}) : (2 · π · ${n(v.r)})`]], f: v => (v.O - 2 * Math.PI * v.r ** 2) / (2 * Math.PI * v.r), err: "O muss größer sein als die beiden Kreise 2πr²." },
      { z: "G", n: ["r"], gen: ["G = πr²"], sub: v => [["G", `π · ${SQ(v.r)}`]], f: v => Math.PI * v.r ** 2 },
      { z: "M", n: ["r", "h"], gen: ["M = 2πrh"], sub: v => [["M", `2 · π · ${n(v.r)} · ${n(v.h)}`]], f: v => 2 * Math.PI * v.r * v.h },
      { z: "O", n: ["r", "h"], gen: ["O = 2πr² + 2πrh"], sub: v => [["O", `2 · π · ${SQ(v.r)} + 2 · π · ${n(v.r)} · ${n(v.h)}`]], f: v => 2 * Math.PI * v.r ** 2 + 2 * Math.PI * v.r * v.h },
      { z: "V", n: ["r", "h"], gen: ["V = πr²h"], sub: v => [["V", `π · ${SQ(v.r)} · ${n(v.h)}`]], f: v => Math.PI * v.r ** 2 * v.h },
      { z: "d", n: ["r"], gen: ["d = 2r"], sub: v => [["d", `2 · ${n(v.r)}`]], f: v => 2 * v.r },
    ] };

  /* ---------- Rechenweg und Ergebnis als HTML ---------- */
  const FINAL_KEYS = new Set(["O", "V"]);
  const MID_KEYS = new Set(["hs", "s", "G", "M", "c", "u", "d", "al"]);
  function wegHTML(def, R, u, onlyComputed = true){
    const order = Object.keys(def.vars);
    const geg = order.filter(k => R.from[k] === "geg").map(k => `${def.vars[k].t} = ${fmtD(R.v[k], def.vars[k].d)} ${unitOf(def.vars[k].d, u)}`).join("; ");
    let h = `<div class="kgeg"><b>Gegeben:</b> ${geg || "–"}</div>`;
    R.blocks.forEach(b => {
      const V = def.vars[b.z];
      const isFinal = FINAL_KEYS.has(b.z) || !MID_KEYS.has(b.z);
      const lastCls = isFinal ? "kres-final" : "kres-mid";
      h += `<div class="kblk"><h4>${V.n} ${V.t}</h4>${b.lines.map((l, i) => `<div class="m${i === b.lines.length - 1 ? " " + lastCls : ""}">${l}</div>`).join("")}</div>`;
    });
    const sätze = R.blocks.filter(b => ["O", "V", "M", "G"].includes(b.z) || !onlyComputed).map(b => { const V = def.vars[b.z]; return `${V.t} beträgt ${fmtD(R.v[b.z], V.d)}${V.d ? " " : ""}${unitOf(V.d, u)}.`; });
    if (sätze.length) h += `<div class="ksatz">${sätze.join("<br>")}</div>`;
    return h;
  }
  function resHTML(def, R, u, keys){
    return (keys || Object.keys(def.vars)).filter(k => k in R.v).map(k => {
      const V = def.vars[k], isGeg = R.from[k] === "geg";
      const cls = isGeg ? "is-geg" : (FINAL_KEYS.has(k) || !MID_KEYS.has(k) ? "is-final" : "is-mid");
      const html = res(col(V.col), `${V.n}${isGeg ? " (gegeben)" : ""}`, `${V.t} ${R.approx[k] ? "≈" : "="} ${fmtD(R.v[k], V.d)}${V.d ? " " : ""}${unitOf(V.d, u)}`);
      return html.replace('class="res"', `class="res ${cls}"`);
    }).join("");
  }

  /* ================= Flächen-Steckbrief (Popup beim Antippen einer Fläche) =================
     Info I = { name, role, cnt, col, fig: {t: rect|rtri|tri|circle|sector|sphere, …}, calc: [{t?, f: "A = a · c", s: "A = 5 · 4", x: Wert, d: 1|2|3, ap?}], note? }
     Texte mit "_" für Tiefstellung (h_s), damit dieselbe Zeile auf der Zeichenfläche und im HTML passt. */
  const HT = t => String(t).replace(/_(\{[^}]*\}|.)/g, (m, x) => `<sub>${x.replace(/[{}]/g, "")}</sub>`);
  const SYMT = { hs: "h_s", al: "α" };
  const symT = k => SYMT[k] || k;
  const SYMC = { a: "c3", b: "c1", c: "c2", h: "c2", hs: "c1", r: "c4", s: "c1", u: "c1" };
  const cmT = x => `${n(x)} cm`;
  const calcAp = c => c.ap || Math.abs(rnd(c.x, c.d) - c.x) > 1e-9;
  const calcLhs = c => c.lhs || c.f.split(" = ")[0].replace(/²$/, "");
  const calcRes = (c, u = "cm") => `${calcLhs(c)} ${calcAp(c) ? "≈" : "="} ${fmtD(rnd(c.x, c.d), c.d)} ${unitOf(c.d, u)}`;
  const calcNum = (c, u = "cm") => `${c.s} ${calcAp(c) ? "≈" : "="} ${fmtD(rnd(c.x, c.d), c.d)} ${unitOf(c.d, u)}`;
  /** Text der Flächen-Beschriftung im Bild: Formel oder mit eingesetzten Zahlen */
  const faceText = (I, nums) => { const c = I.calc[I.calc.length - 1]; return nums ? calcNum(c) : c.f; };
  /** gleiche Info-Objekte bekommen denselben Schlüssel (zum Hervorheben aller gleichen Flächen) */
  const keyify = (M, pre) => { const seen = []; Object.keys(M).forEach(g => { let i = seen.indexOf(M[g]); if (i < 0){ seen.push(M[g]); i = seen.length - 1; } M[g].key = pre + i; }); return M; };

  /* ---------- Zeichnung der einzelnen Fläche (SVG, wahre Form) ---------- */
  function svgT(x, y, t, c, o = {}){
    const parts = subParts(String(t)).map(([s, sm]) => sm ? `<tspan font-size="${Math.round((o.size || 26) * 0.68)}" dy="6">${s}</tspan><tspan dy="-6"></tspan>` : s).join("");
    return `<text x="${x}" y="${y}" fill="${col(c)}" font-size="${o.size || 26}" font-weight="750" text-anchor="${o.anchor || "middle"}" dominant-baseline="middle" paint-order="stroke" stroke="${K.bg || "#0e1114"}" stroke-width="6" stroke-linejoin="round">${parts}</text>`;
  }
  function figSVG(F, nums, c){
    const W = 520, Hh = 330, out = [];
    const T = (p, sym) => nums ? cmT(p[1]) : (sym || p[0]);
    const fill = `fill="${col(c, 0.38)}" stroke="${col(c, 1, 1.2)}" stroke-width="4" stroke-linejoin="round"`;
    const ra = (x, y, dx, dy, k = 16) => `<path d="M${x + dx * k} ${y} L${x + dx * k} ${y + dy * k} L${x} ${y + dy * k}" fill="none" stroke="${col("text", 0.8)}" stroke-width="2.5"/>`;
    if (F.t === "rect"){
      const s = Math.min(380 / F.w[1], 230 / F.h[1]), w = F.w[1] * s, h = F.h[1] * s, x = (W - w) / 2, y = (Hh - h) / 2 - 8;
      out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" ${fill}/>`, ra(x, y + h, 1, -1));
      out.push(svgT(x + w / 2, y + h + 26, T(F.w, F.wl), SYMC[F.w[0]] || "text"), svgT(x + w + 12, y + h / 2, T(F.h, F.hl), SYMC[F.h[0]] || "text", { anchor: "start" }));
    } else if (F.t === "rtri"){
      const s = Math.min(360 / F.a[1], 230 / F.b[1]), a = F.a[1] * s, b = F.b[1] * s, x = (W - a) / 2 - 20, y = (Hh + b) / 2 - 8;
      out.push(`<path d="M${x} ${y} L${x + a} ${y} L${x} ${y - b} Z" ${fill}/>`, ra(x, y, 1, -1));
      out.push(svgT(x + a / 2, y + 26, T(F.a), SYMC.a), svgT(x - 14, y - b / 2, T(F.b), SYMC.b, { anchor: "end" }), svgT(x + a / 2 + 18, y - b / 2 - 16, T(F.c), SYMC.c, { anchor: "start" }));
    } else if (F.t === "tri"){
      const s = Math.min(380 / F.g[1], 240 / F.hs[1]), g = F.g[1] * s, h = F.hs[1] * s, x = W / 2, y = (Hh + h) / 2 - 4;
      out.push(`<path d="M${x - g / 2} ${y} L${x + g / 2} ${y} L${x} ${y - h} Z" ${fill}/>`);
      out.push(`<line x1="${x}" y1="${y}" x2="${x}" y2="${y - h}" stroke="${col(SYMC.hs)}" stroke-width="4" stroke-dasharray="10 7"/>`, ra(x, y, 1, -1, 14));
      out.push(svgT(x, y + 26, T(F.g), SYMC.a), svgT(x + 14, y - h * 0.45, T(F.hs), SYMC.hs, { anchor: "start" }));
    } else if (F.t === "circle" || F.t === "sphere"){
      const R = 125, x = W / 2, y = Hh / 2 - 4;
      out.push(`<circle cx="${x}" cy="${y}" r="${R}" ${fill}/>`);
      if (F.t === "sphere") out.push(`<ellipse cx="${x}" cy="${y}" rx="${R}" ry="${R * 0.3}" fill="none" stroke="${col(c, 0.9)}" stroke-width="2" stroke-dasharray="8 6"/>`);
      out.push(`<line x1="${x}" y1="${y}" x2="${x + R}" y2="${y}" stroke="${col(SYMC.r)}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="5" fill="${col("text")}"/>`, svgT(x + R / 2, y - 20, T(F.r), SYMC.r));
    } else if (F.t === "sector"){
      const al = clamp(F.al, 1, 359) * Math.PI / 180, R = 135, x = W / 2, y = al > Math.PI ? Hh / 2 : 40, a0 = Math.PI / 2 - al / 2, a1 = Math.PI / 2 + al / 2;
      const P = a => [x + R * Math.cos(a), y + R * Math.sin(a)], [x0, y0] = P(a0), [x1, y1] = P(a1);
      out.push(`<path d="M${x} ${y} L${x0} ${y0} A${R} ${R} 0 ${al > Math.PI ? 1 : 0} 1 ${x1} ${y1} Z" ${fill}/>`);
      out.push(`<path d="M${x + 34 * Math.cos(a0)} ${y + 34 * Math.sin(a0)} A34 34 0 ${al > Math.PI ? 1 : 0} 1 ${x + 34 * Math.cos(a1)} ${y + 34 * Math.sin(a1)}" fill="none" stroke="${col("c1")}" stroke-width="3"/>`);
      const [mx, my] = P(Math.PI / 2), am = Math.PI / 2;
      out.push(svgT(x + 58 * Math.cos(am), y + 58 * Math.sin(am), nums ? `${fmt(F.al, 1)}°` : "α", "c1", { size: 22 }));
      out.push(svgT((x + x1) / 2 - 18, (y + y1) / 2 - 8, T(F.s), SYMC.s, { anchor: "end" }));
      out.push(svgT(mx, my + 26, nums ? `b = 2πr = ${cmT(2 * Math.PI * F.r)}` : "b = 2πr", "c1", { size: 22 }));
    }
    return `<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Zeichnung der Fläche">${out.join("")}</svg>`;
  }
  function infoHTML(I, nums){
    let h = `<div class="kfi"><div class="kfig">${I.fig ? figSVG(I.fig, nums, I.col) : ""}</div><div class="kfc">`;
    h += `<div class="kfrole">${I.role || ""}${I.cnt > 1 ? ` · kommt <b>${I.cnt}-mal</b> vor` : ""}</div>`;
    I.calc.forEach((c, i) => { h += `<div class="kfstep"><div class="kfh">${HT(c.t || (i === I.calc.length - 1 ? (c.d === 3 ? "Volumen" : "Flächeninhalt") : "Zuerst"))}</div><div class="kff">${HT(c.f)}</div>
      ${nums && !c.noNum ? `<div class="kff kfn">${HT(c.s)}</div><div class="kff kfr">${HT(calcRes(c))}</div>` : ""}</div>`; });
    if (I.cnt > 1 && nums){ const c = I.calc[I.calc.length - 1], x = rnd(c.x, c.d); h += `<div class="kfstep"><div class="kfh">Alle ${I.cnt} zusammen</div><div class="kff kfr">${I.cnt} · ${fmtD(x, c.d)} ${unitOf(c.d, "cm")} = ${fmtD(rnd(I.cnt * x, c.d), c.d)} ${unitOf(c.d, "cm")}</div></div>`; }
    if (!nums) h += `<p class="kfnote">🔢 Tippe auf <b>Zahlen einsetzen</b>: Dann stehen die Zahlen an den Strecken und in der Rechnung.</p>`;
    if (I.note) h += `<p class="kfnote">💡 ${I.note}</p>`;
    return h + `</div></div>`;
  }

  /* ---------- Popup (Flächen-Steckbrief und vergrößerte Rechnung) ---------- */
  const POP = (() => {
    const el = document.createElement("div"); el.className = "kpop"; el.hidden = true;
    el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-labelledby", "kpop-t");
    el.innerHTML = `<div class="kpd"><div class="kph"><h2 id="kpop-t"></h2><div class="kptools"></div><button class="btn x" data-pop="x" aria-label="Schließen">✕</button></div><div class="kpb"></div></div>`;
    document.body.appendChild(el);
    const st = {};
    const close = () => { if (el.hidden) return; el.hidden = true; const f = st.onClose; st.onClose = st.render = st.act = null; if (f) f(); };
    const show = () => { const r = st.render(); el.querySelector("h2").innerHTML = r.title; el.querySelector(".kptools").innerHTML = r.tools || "";
      const b = el.querySelector(".kpb"); b.className = "kpb" + (r.cls ? " " + r.cls : ""); b.innerHTML = r.body; };
    el.addEventListener("click", e => { if (e.target === el || e.target.closest("[data-pop=x]")) return close(); const b = e.target.closest("[data-act]"); if (b && st.act) st.act(b.dataset.act); });
    document.addEventListener("keydown", e => { if (!el.hidden && e.key === "Escape"){ e.preventDefault(); e.stopImmediatePropagation(); close(); } }, true);
    return { open(render, o = {}){ if (!el.hidden) close(); st.render = render; st.onClose = o.onClose; st.act = o.act; show(); el.hidden = false; el.querySelector("[data-pop=x]").focus(); },
      refresh(){ if (!el.hidden && st.render) show(); }, close, isOpen: () => !el.hidden };
  })();
  function openInfo(T, I){
    T.selKey = I.key; T.draw();
    POP.open(() => ({ title: `<span class="kpsw" style="background:${col(I.col)}"></span>${I.name}`,
      tools: `<button class="btn knumb" data-act="num" aria-pressed="${!!T.nums}">🔢 Zahlen einsetzen</button>`, body: infoHTML(I, T.nums) }),
      { act: a => { if (a === "num"){ T.setNums(!T.nums); POP.refresh(); } }, onClose: () => { T.selKey = null; T.draw(); } });
  }
  /* Rechnungen in der Seitenleiste: antippen = groß im Popup */
  document.addEventListener("click", e => {
    const z = e.target.closest(".kv .kpane .kfx .cur, .kv .kpane .kblk, .kv .kpane .ksatz"); if (!z) return;
    let html;
    if (z.matches(".cur")){ const g = z.previousElementSibling; html = `<div class="formula">${g && g.matches(".gen") ? g.outerHTML : ""}${z.outerHTML}</div>`; }
    else html = `<div class="steps">${z.outerHTML}</div>`;
    POP.open(() => ({ title: "🔍 Rechnung", body: html, cls: "zoom" }));
  });

  /* ================= Seiten-Gerüst (für alle Körper-Themen gleich) ================= */
  const MODES = { ani: "🎬 Animation", rech: "🧮 Rechner", ple: "👥 Plenum" };
  const TOPICS = {};
  function topic(cfg){
    const modes = cfg.modes || ["ani", "rech", "ple"];
    const sec = document.createElement("section"); sec.className = "view kv"; sec.id = "v-" + cfg.id;
    sec.innerHTML = `<div class="layout">
      <div class="card stage"><canvas aria-label="${cfg.title}"></canvas>
        <div class="kcap" aria-live="polite"></div>
        <div class="kpyth" hidden role="button" tabindex="0" aria-label="Pythagoras-Dreieck vergrößern"></div>
        <div class="khint" hidden></div>
        ${cfg.flat ? "" : `<div class="overlay">
          <div class="kcam" role="group" aria-label="Kamera-Ansicht">
            <button class="btn kbtn" data-k="v3d" aria-pressed="true" title="Schräge 3D-Ansicht">3D</button>
            <button class="btn kbtn" data-k="vfront" aria-pressed="false" title="Ansicht von vorne">Vorne</button>
            <button class="btn kbtn" data-k="vtop" aria-pressed="false" title="Ansicht von oben">Oben</button>
          </div>
          <button class="btn kbtn knumb" data-k="num" aria-pressed="false" title="Zahlen für die Buchstaben einsetzen">🔢 <span class="kxl">Zahlen einsetzen</span></button>
          <button class="btn kbtn" data-k="rot" aria-pressed="false" title="Körper langsam drehen">⟳ <span class="kxl">Drehen</span></button>
          <button class="btn kbtn" data-k="home" title="Ansicht zurücksetzen" aria-label="Ansicht zurücksetzen">⌂</button>
        </div>`}
        <div class="chips"></div></div>
      <aside class="card panel">
        <div class="phead"><h2>${cfg.title}</h2><div class="sub">${cfg.sub}</div></div>
        ${cfg.top || ""}
        <div class="seg kmode">${modes.map((m, i) => `<button data-v="${m}" aria-pressed="${i === 0}">${MODES[m]}</button>`).join("")}</div>
        ${modes.map((m, i) => `<div class="kpane" data-p="${m}"${i ? " hidden" : ""}></div>`).join("")}
      </aside></div>`;
    $("main").appendChild(sec);
    const q = s => sec.querySelector(s);
    const T = { id: cfg.id, cfg, sec, q, mode: modes[0], cam: { yaw: -0.62, pitch: 0.42, zoom: 1 }, camTarget: null, hoverKey: null, auto: false, anim: null, chips: Object.assign({}, cfg.chipsOn || {}), visible: false, nums: false, selKey: null };
    /** Zahlen statt Buchstaben (Knopf im Bild und im Popup) */
    T.setNums = v => { T.nums = !!v; const b = q('[data-k="num"]'); if (b) b.setAttribute("aria-pressed", T.nums); T.update(); };
    T.pane = m => q(`.kpane[data-p="${m}"]`);
    T.cap = html => { q(".kcap").innerHTML = html || ""; q(".kcap").hidden = !html; };
    const syncCamBtns = preset => {
      ["v3d", "vfront", "vtop"].forEach(k => {
        const b = q(`[data-k="${k}"]`);
        if (b) b.setAttribute("aria-pressed", String(k === preset));
      });
    };
    T.setView = preset => {
      const map = {
        "3d": { yaw: -0.62, pitch: 0.42, zoom: 1 },
        "front": { yaw: 0, pitch: 0.08, zoom: 1 },
        "top": { yaw: -0.62, pitch: 1.38, zoom: 1 },
      };
      const target = map[preset] || map["3d"];
      T.auto = false;
      const rb = q('[data-k="rot"]'); if (rb) rb.setAttribute("aria-pressed", "false");
      T.camTarget = Object.assign({}, target);
      syncCamBtns(preset === "front" ? "vfront" : preset === "top" ? "vtop" : "v3d");
      T.kick();
    };
    const S = Stage(cfg.id, (ctx, W, H) => { T.W = W; T.H = H; cfg.draw(ctx, W, H, T); });
    T.S = S; T.draw = () => S.draw();
    /* Ablauf: Animationen (Phase), weiche Kamera-Übergänge und Drehen */
    let raf = 0, last = 0;
    const loop = now => {
      raf = 0; const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
      if (!T.visible){ last = 0; return; }
      let more = false;
      if (T.anim){ const a = T.anim, s = a.speed * dt, d = a.to - a.get();
        if (Math.abs(d) <= s){ a.set(a.to); T.anim = null; if (a.done) a.done(); } else { a.set(a.get() + Math.sign(d) * s); more = true; } }
      if (T.camTarget){
        const k = 1 - Math.exp(-9 * dt), ct = T.camTarget;
        const dy = ct.yaw - T.cam.yaw, dp = ct.pitch - T.cam.pitch, dz = ct.zoom - (T.cam.zoom || 1);
        if (Math.abs(dy) < 0.004 && Math.abs(dp) < 0.004 && Math.abs(dz) < 0.004){
          T.cam.yaw = ct.yaw; T.cam.pitch = ct.pitch; T.cam.zoom = ct.zoom; T.camTarget = null;
        } else {
          T.cam.yaw += dy * k; T.cam.pitch += dp * k; T.cam.zoom = (T.cam.zoom || 1) + dz * k; more = true;
        }
      }
      if (T.auto){ T.cam.yaw += dt * 0.5; more = true; }
      T.update(true);
      if (more || T.anim || T.camTarget) raf = requestAnimationFrame(loop); else last = 0;
    };
    T.kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    /** Wert weich zu einem Ziel bewegen */
    T.animate = (get, set, to, speed, done) => { T.anim = { get, set, to, speed, done }; T.kick(); };
    T.stop = () => { T.anim = null; if (T._sbTimer){ clearTimeout(T._sbTimer); T._sbTimer = 0; } if (T._sbPlay){ T._sbPlay(false); } $$(".pbtn.play", sec).forEach(b => b.setAttribute("aria-pressed", "false")); };
    T.update = (fromLoop) => { if (cfg.update) cfg.update(T, fromLoop); S.draw(); };
    /* Ansicht drehen, zoomen und Flächen-Hover */
    if (!cfg.flat){
      let drag = null;
      const hintEl = q(".khint");
      const setHint = fi => {
        if (!hintEl) return;
        if (fi && fi.name){ hintEl.textContent = `👆 ${fi.name} · antippen für Formel`; hintEl.hidden = false; }
        else hintEl.hidden = true;
      };
      S.cv.addEventListener("pointerdown", e => {
        drag = { x: e.clientX, y: e.clientY, yaw: T.cam.yaw, pitch: T.cam.pitch, moved: 0 };
        T.camTarget = null;
        S.cv.classList.add("is-drag");
        setHint(null);
        S.cv.setPointerCapture(e.pointerId);
      });
      S.cv.addEventListener("pointermove", e => {
        const r = S.cv.getBoundingClientRect();
        if (!drag){
          const hit = hitPoly(T.C, e.clientX - r.left, e.clientY - r.top);
          const hk = hit && hit.fi ? hit.fi.key : null;
          S.cv.classList.toggle("is-hit", !!hk);
          setHint(hk ? hit.fi : null);
          if (hk !== T.hoverKey){ T.hoverKey = hk; S.draw(); }
          return;
        }
        drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.x, e.clientY - drag.y));
        if (drag.moved < 6) return;
        syncCamBtns(null);
        T.cam.yaw = drag.yaw + (e.clientX - drag.x) * 0.01;
        T.cam.pitch = clamp(drag.pitch + (e.clientY - drag.y) * 0.008, -0.2, 1.45);
        S.draw();
      });
      S.cv.addEventListener("pointerup", e => {
        const d = drag; drag = null;
        S.cv.classList.remove("is-drag");
        if (!d || d.moved >= 6) return;
        /* Antippen ohne Ziehen: Fläche öffnen */
        const r = S.cv.getBoundingClientRect(), hit = hitPoly(T.C, e.clientX - r.left, e.clientY - r.top);
        if (hit) openInfo(T, hit.fi);
      });
      S.cv.addEventListener("pointercancel", () => { drag = null; S.cv.classList.remove("is-drag"); });
      S.cv.addEventListener("pointerleave", () => {
        S.cv.classList.remove("is-hit");
        setHint(null);
        if (T.hoverKey){ T.hoverKey = null; S.draw(); }
      });
      S.cv.addEventListener("wheel", e => {
        e.preventDefault();
        T.camTarget = null;
        const f = e.deltaY < 0 ? 1.08 : 0.92;
        T.cam.zoom = clamp((T.cam.zoom || 1) * f, 0.65, 1.65);
        S.draw();
      }, { passive: false });
      q(".overlay").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (!b) return;
        const k = b.dataset.k;
        if (k === "num") T.setNums(!T.nums);
        else if (k === "rot"){ T.auto = !T.auto; T.camTarget = null; b.setAttribute("aria-pressed", T.auto); T.kick(); }
        else if (k === "v3d") T.setView("3d");
        else if (k === "vfront") T.setView("front");
        else if (k === "vtop") T.setView("top");
        else T.setView("3d"); });
    }
    /* Modus */
    T.setMode = m => {
      if (!modes.includes(m)) return;
      T.mode = m; $$(".kmode button", sec).forEach(b => b.setAttribute("aria-pressed", b.dataset.v === m));
      $$(".kpane", sec).forEach(p => p.hidden = p.dataset.p !== m);
      if (m === "ple") renderTask();
      if (cfg.onMode) cfg.onMode(T, m);
      T.update(); if (window.onSubPick) window.onSubPick(cfg.id);
    };
    q(".kmode").addEventListener("click", e => { const b = e.target.closest("button"); if (b) T.setMode(b.dataset.v); });
    T.setChips = list => { T.chipList = list; if (!list || !list.length){ q(".chips").innerHTML = ""; return; } chips(`#v-${cfg.id} .chips`, list, T.chips, () => T.update()); };

    /* Plenum: Fragen fürs Smartboard, Lösung Schritt für Schritt */
    const P = { k: 0, step: 0, picked: null };
    function renderTask(){
      const L = cfg.plenum(T), t = L[P.k], pane = T.pane("ple"); if (!t) return;
      pane.innerHTML = `<div class="ptop"><button class="btn" data-a="prev" aria-label="vorige Frage">◀</button><span>Frage ${P.k + 1} von ${L.length}</span><button class="btn" data-a="next" aria-label="nächste Frage">▶</button></div>
        <div class="pq">${t.q}</div>
        ${t.choices ? `<div class="pch">${t.choices.map((c, i) => `<button class="btn ${P.picked === i ? (i === t.correct ? "ok" : "no") : ""}" data-a="pick" data-i="${i}">${c}</button>`).join("")}</div>` : ""}
        <div class="pfb ${P.picked === null ? "" : P.picked === t.correct ? "ok" : "no"}">${P.picked === null ? "" : P.picked === t.correct ? "✓ Richtig!" : "✗ Noch nicht. Überlegt noch einmal."}</div>
        <ol class="psteps">${t.steps.slice(0, P.step).map(s => `<li>${s}</li>`).join("")}</ol>
        <div class="row nurL"><button class="btn primary" data-a="step" ${P.step >= t.steps.length ? "disabled" : ""}>💡 ${P.step ? "Nächster Schritt" : "Lösung zeigen"} (${P.step}/${t.steps.length})</button><button class="btn" data-a="reset">↺ Von vorn</button></div>`;
    }
    T.loadTask = k => { const L = cfg.plenum(T); P.k = (k + L.length) % L.length; P.step = 0; P.picked = null; T.stop(); const t = L[P.k]; if (t.setup) t.setup(T); renderTask(); T.update(); };
    if (modes.includes("ple")) T.pane("ple").addEventListener("click", e => {
      const b = e.target.closest("[data-a]"); if (!b || b.disabled) return; const a = b.dataset.a, t = cfg.plenum(T)[P.k];
      if (a === "prev") return T.loadTask(P.k - 1);
      if (a === "next") return T.loadTask(P.k + 1);
      if (a === "reset") return T.loadTask(P.k);
      if (a === "pick") P.picked = +b.dataset.i;
      if (a === "step"){ P.step++; if (t.onStep) t.onStep(T, P.step); }
      renderTask(); T.update();
    });
    const origMode = T.setMode;
    T.setMode = m => { if (m === "ple" && T.mode !== "ple"){ T.mode = m; T.loadTask(P.k); } origMode(m); };

    cfg.init(T);
    TOPICS[cfg.id] = T;
    MODS[cfg.id] = {
      S, show: () => { T.visible = true; T.update(); T.kick(); }, hide: () => { T.visible = false; },
      sub: () => T.mode === modes[0] ? null : T.mode, sel: v => { const m = { animation: "ani", rechner: "rech", plenum: "ple" }[v] || v; T.setMode(m); },
      key: e => {
        if (T.mode === "ple"){
          const L = cfg.plenum(T), t = L[P.k];
          if (e.key === "ArrowRight"){ e.preventDefault(); return T.loadTask(P.k + 1); }
          if (e.key === "ArrowLeft"){ e.preventDefault(); return T.loadTask(P.k - 1); }
          if (e.key === " " && !document.body.classList.contains("schueler") && P.step < t.steps.length){
            e.preventDefault(); P.step++; if (t.onStep) t.onStep(T, P.step); renderTask(); T.update(); return;
          }
        }
        if (cfg.key) cfg.key(T, e);
      },
    };
    return T;
  }

  /* ---------- Bausteine für die Seitenleiste ---------- */
  /** Phasen-Regler 0…2 mit Knöpfen ① ② ③ und ▶ */
  function phaseCtl(T, box, o = {}){
    const names = o.names || ["① Flächen", "② Netz", "③ Körper"], max = names.length - 1;
    const wrap = document.createElement("div"); wrap.className = "kphase";
    wrap.innerHTML = `<div class="lblrow">${o.title || "Vom Netz zum Körper"}</div><div class="kst" style="grid-template-columns:repeat(${names.length},1fr)">${names.map((nm, i) => `<button class="btn" data-ph="${i}">${nm}</button>`).join("")}</div>`;
    box.appendChild(wrap);
    const sl = slider(wrap, { name: o.sym || "⇄", min: 0, max, step: 0.01, dec: 2, play: true, hint: o.hint,
      onInput: v => { T.stop(); o.set(v); T.update(); },
      onPlay: () => { if (T.anim){ T.stop(); return; } go(o.get() >= max - 0.001 ? 0 : max); } });
    sl.el.querySelector(".pval").style.display = "none";
    const go = to => { if (sl.play) sl.play.setAttribute("aria-pressed", "true"); T.animate(o.get, o.set, to, o.speed || 0.55, () => sl.play && sl.play.setAttribute("aria-pressed", "false")); };
    wrap.querySelector(".kst").addEventListener("click", e => { const b = e.target.closest("[data-ph]"); if (b){ T.stop(); go(+b.dataset.ph); } });
    return { show: () => { sl.show(o.get()); $$("[data-ph]", wrap).forEach(b => b.setAttribute("aria-pressed", Math.abs(o.get() - +b.dataset.ph) < 0.02)); }, go };
  }
  /** Maß-Regler (−, +, ▶ hin und her) */
  function dimCtl(T, box, p){
    let dir = 1;
    const o = slider(box, { name: p.name, min: p.min, max: p.max, step: p.step, dec: 2, unit: p.unit ?? "cm", play: true, hint: p.hint,
      onInput: v => { T.stop(); p.set(Math.round(v / p.step) * p.step); T.update(); },
      onPlay: () => { if (T.anim){ T.stop(); return; } o.play.setAttribute("aria-pressed", "true");
        const run = () => { const to = dir > 0 ? p.max : p.min; dir = -dir; T.animate(p.get, v => p.set(Math.round(v * 100) / 100), to, (p.max - p.min) / 3, run); }; run(); } });
    o.el.querySelector(".pname").innerHTML = p.label || p.name;
    return o;
  }
  /** Rechner: Felder für alle Größen. Leer = gesucht. */
  function calcUI(T, host, o){
    const st = { unit: "cm" };
    host.innerHTML = ""; const box = document.createElement("div"); box.className = "kcalc"; host.appendChild(box);
    box.innerHTML = `<div class="hnote">🧮 Trage ein, was <b>gegeben</b> ist. Leere Felder werden berechnet.</div>
      ${o.top || ""}
      <div class="row"><div class="fld"><label>Einheit</label><select class="kunit">${["mm", "cm", "dm", "m"].map(u => `<option ${u === "cm" ? "selected" : ""}>${u}</option>`).join("")}</select></div>
      <div class="fld"><label>&nbsp;</label><button class="btn wide kclr">↺ Alles leeren</button></div></div>
      <div class="kin"></div>
      <div class="kbsp">${(o.examples || []).map((b, i) => `<button class="btn" data-bsp="${i}">${b.label}</button>`).join("")}</div>
      <div class="warn kwarn"></div>
      <div class="results kres"></div>
      <details open><summary>Rechenweg</summary><div class="steps kweg"></div></details>`;
    const fill = () => {
      const def = o.def();
      box.querySelector(".kin").innerHTML = Object.keys(def.vars).map(k => { const V = def.vars[k];
        return `<div class="fld kf"><label for="kin-${T.id}-${k}"><span style="color:${col(V.col)}">${V.t}</span> · ${V.n} <span class="ku" data-d="${V.d}"></span></label><input id="kin-${T.id}-${k}" data-k="${k}" inputmode="decimal" autocomplete="off"></div>`; }).join("");
      units();
    };
    const units = () => $$(".ku", box).forEach(s => s.textContent = "(" + unitOf(+s.dataset.d, st.unit) + ")");
    const read = () => { const g = {}; $$(".kin input", box).forEach(i => { const s = i.value.trim().replace(",", ".").replace("−", "-"); if (s !== ""){ const x = Number(s); g[i.dataset.k] = x; i.classList.toggle("bad", !(x > 0)); i.classList.toggle("is-geg", x > 0); } else { i.classList.remove("bad"); i.classList.remove("is-geg"); } }); return g; };
    const run = () => {
      const def = o.def(), g = read(), bad = Object.keys(g).filter(k => !(g[k] > 0));
      bad.forEach(k => delete g[k]);
      const R = solve(def, g);
      $$(".kin input", box).forEach(i => { const k = i.dataset.k; i.placeholder = k in R.v && R.from[k] !== "geg" ? (R.approx[k] ? "≈ " : "= ") + fmtD(R.v[k], def.vars[k].d) : ""; });
      const warn = [];
      if (bad.length) warn.push("Bitte nur positive Zahlen eintragen.");
      warn.push(...R.warn);
      const missing = Object.keys(def.vars).filter(k => !(k in R.v));
      if (!Object.keys(g).length) warn.push("Noch nichts eingetragen. Tippe auf ein Beispiel unten.");
      else if (missing.length) warn.push(`Für ${missing.map(k => def.vars[k].t).join(", ")} fehlen Angaben. ${o.need || ""}`);
      box.querySelector(".kwarn").innerHTML = warn.join("<br>");
      const ok = R.blocks.length && !R.invalid;
      if (R.invalid) $$(".kin input", box).forEach(i => i.placeholder = "");
      box.querySelector(".kres").innerHTML = ok ? resHTML(def, R, st.unit) : "";
      box.querySelector(".kweg").innerHTML = ok ? wegHTML(def, R, st.unit) : `<p class="phint">${R.invalid ? "Mit diesen Werten gibt es keinen solchen Körper. Prüfe die Eingaben." : "Der Rechenweg erscheint, sobald genug Werte eingetragen sind."}</p>`;
      T.calc = R; if (o.onResult && !R.invalid) o.onResult(R); T.update();
    };
    box.addEventListener("input", e => { if (e.target.matches(".kin input")) run(); });
    box.addEventListener("focusin", e => { if (e.target.matches(".kin input") && o.onFocus) o.onFocus(e.target.dataset.k); });
    box.querySelector(".kunit").addEventListener("change", e => { st.unit = e.target.value; units(); run(); });
    box.querySelector(".kclr").addEventListener("click", () => { $$(".kin input", box).forEach(i => { i.value = ""; i.classList.remove("is-geg", "bad"); }); run(); });
    box.querySelector(".kbsp").addEventListener("click", e => { const b = e.target.closest("[data-bsp]"); if (b) set(o.examples[+b.dataset.bsp].v); });
    const set = (vals, unit) => { if (unit){ st.unit = unit; box.querySelector(".kunit").value = unit; units(); }
      $$(".kin input", box).forEach(i => i.value = i.dataset.k in vals ? String(vals[i.dataset.k]).replace(".", ",") : ""); run(); };
    fill();
    return { set, run, refill: () => { fill(); run(); }, unit: () => st.unit };
  }

  /* ================= Körper mit Netz: Pyramide, Kegel, Wiederholung ================= */
  /** Form-Beschreibungen: Maße, Aufbau, Beschriftung, Linien */
  const SHAPES = {};
  const sqName = (x, y) => Math.abs(x - y) < 1e-9 ? "Quadrat" : "Rechteck";
  const PI = Math.PI;
  SHAPES.pyramide = { def: DEF.pyramide, dims: [{ k: "a", min: 1, max: 10, step: 0.5, def: 4, col: "c3" }, { k: "h", min: 1, max: 12, step: 0.5, def: 6, col: "c2" }],
    presets: [{ l: "📗 Buch", v: { a: 4, h: 6 } }, { l: "🏜️ Cheops", v: { a: 8, h: 5 } }, { l: "⛺ Zelt", v: { a: 5, h: 7 } }, { l: "💎 Spitz", v: { a: 3, h: 9 } }],
    given: d => ({ a: d.a, h: d.h }), fromCalc: v => ("a" in v && "h" in v) ? { a: v.a, h: v.h } : null,
    base: d => ngon(4, d.a / Math.SQRT2, Math.PI / 4), H: d => d.h, apex: true, kind: "Pyramide", ref: "Prisma",
    build(d){ return pyramid(this.base(d), d.h); },
    faces(d, v, ap){
      const G = { name: "Quadrat", role: "Grundfläche", cnt: 1, fig: { t: "rect", w: ["a", v.a], h: ["a", v.a] }, calc: [{ t: "Grundfläche", f: "G = a²", s: `G = ${n(v.a)}²`, x: v.a ** 2, d: 2 }], e: { 0: "a", 1: "a" } };
      const D = { name: "Dreieck", role: "Seitenfläche (gleichschenklig)", cnt: 4, fig: { t: "tri", g: ["a", v.a], hs: ["h_s", v.hs] },
        calc: [{ t: "Zuerst h_s mit Pythagoras", f: "h_s² = h² + (a/2)²", s: `h_s = √(${n(v.h)}² + ${n(v.a / 2)}²)`, x: v.hs, d: 1, ap: ap.hs }, { t: "Flächeninhalt eines Dreiecks", f: "A = ½ · a · h_s", s: `A = ½ · ${n(v.a)} · ${n(v.hs)}`, x: v.a * v.hs / 2, d: 2, ap: ap.hs }],
        e: { 0: "a" }, mk: ["hs"], note: "Die 4 Dreiecke zusammen sind die Mantelfläche: M = 4 · ½ · a · h<sub>s</sub> = 2ah<sub>s</sub>." };
      return keyify({ G, M0: D, M1: D, M2: D, M3: D }, "py");
    },
    volCalc: (v, ap) => ({ t: "Volumen", f: "V = ⅓ · G · h", s: `V = ⅓ · ${n(v.a)}² · ${n(v.h)}`, x: v.a ** 2 * v.h / 3, d: 3 }),
    refCalc: v => ({ t: "Volumen des Prismas", f: "V = G · h", s: `V = ${n(v.a)}² · ${n(v.h)}`, x: v.a ** 2 * v.h, d: 3 }),
    measures(d, T, p, polys){
      const h = d.h, out = { segs: [], ra: [], tris: [] }, inside = ease((p - 1.85) / 0.15);
      const E = polys[0].pts, frontTri = polys.find(q => q.g === "M0") || polys[1], v = T.R.v;
      if (T.chips.a !== false) out.segs.push({ a: E[0], b: E[1], col: "c3", w: 5, lab: "a", val: v.a, dy: 22 });
      if (T.chips.hs && p > 1.4){ const m = mid(frontTri.pts[0], frontTri.pts[1]); out.segs.push({ a: m, b: frontTri.pts[2], col: "c1", w: 4, lab: "h_s", val: v.hs, lp: lerp3(m, frontTri.pts[2], 0.72) }); }
      if ((T.chips.s || T.chips.tri2) && p > 1.9){ out.segs.push({ a: frontTri.pts[1], b: frontTri.pts[2], col: "c4", w: 5, lab: "s", val: v.s, alpha: inside }); }
      if (inside > 0){
        const top = v3(0, h, 0), base = v3(0, 0, 0), em = mid(frontTri.pts[0], frontTri.pts[1]);
        if (T.chips.h || T.chips.tri){ out.segs.push({ a: base, b: top, col: "c2", w: 4, lab: "h", val: v.h, dash: [10, 7], alpha: inside }); out.ra.push({ c: base, p: top, q: em, col: "c2" }); }
        if (T.chips.tri){
          out.tris.push({ pts: [base, em, top], col: "c1", a: 0.36 * inside });
          out.segs.push({ a: base, b: em, col: "c1", w: 3.5, dash: [6, 5], lab: "a/2", val: v.a / 2, alpha: inside });
          out.segs.push({ a: em, b: top, col: "c1", w: 4.5, alpha: inside });
        }
        if (T.chips.tri2){
          const c1 = frontTri.pts[1];
          out.tris.push({ pts: [em, c1, top], col: "c4", a: 0.34 * inside });
          out.segs.push({ a: em, b: c1, col: "c3", w: 4, lab: "a/2", val: v.a / 2, alpha: inside, dy: 16 });
          out.segs.push({ a: em, b: top, col: "c1", w: 4.5, lab: "h_s", val: v.hs, alpha: inside });
          out.ra.push({ c: em, p: top, q: c1, col: "c4" });
        }
      }
      return out;
    },
    formula(d, R, u){ const v = R.v;
      return `<div class="gen">Oberfläche: O = G + M</div><div class="cur">O = a² + 2a${HS} ≈ <b>${SQ(v.a)}</b> + 2 · <b>${n(v.a)}</b> · ${n(v.hs)} ≈ ${fmtD(v.O, 2)} ${u}²</div>
        <div class="gen">Volumen</div><div class="cur">V = ${F13}Gh = ${F13} · <b>${SQ(v.a)}</b> · <b>${n(v.h)}</b> ${R.approx.V ? "≈" : "="} ${fmtD(v.V, 3)} ${u}³</div>`; },
    resKeys: ["hs", "s", "G", "M", "O", "V"],
    examples: [{ label: "📗 Buch: a = 4, h = 6", v: { a: 4, h: 6 } }, { label: "V und a gegeben", v: { V: 128, a: 8 } }, { label: "O und a gegeben", v: { O: 96, a: 6 } }, { label: "s und a gegeben", v: { s: 10, a: 12 } }],
    need: "Gib zum Beispiel a und h ein.",
  };
  SHAPES.kegel = { def: DEF.kegel, dims: [{ k: "r", min: 1, max: 8, step: 0.5, def: 2, col: "c4" }, { k: "h", min: 1, max: 12, step: 0.5, def: 5, col: "c2" }],
    presets: [{ l: "📗 Buch", v: { r: 2, h: 5 } }, { l: "🍦 Eistüte", v: { r: 2.5, h: 10 } }, { l: "🚧 Pylone", v: { r: 3, h: 7 } }, { l: "🎉 Partyhut", v: { r: 4, h: 9 } }],
    given: d => ({ r: d.r, h: d.h }), fromCalc: v => ("r" in v && "h" in v) ? { r: v.r, h: v.h } : null,
    base: d => ngon(NR, d.r, Math.PI / 2), H: d => d.h, apex: true, round: true, kind: "Kegel", ref: "Zylinder",
    build(d){ return pyramid(this.base(d), d.h, { round: true }); },
    ext: v => ({ b: R2(2 * PI * v.r) }),
    faces(d, v, ap){
      const G = { name: "Kreis", role: "Grundfläche", cnt: 1, fig: { t: "circle", r: ["r", v.r] }, calc: [{ t: "Grundfläche", f: "G = π · r²", s: `G = π · ${n(v.r)}²`, x: PI * v.r ** 2, d: 2 }], mk: ["rad"] };
      const M = { name: "Kreisausschnitt", role: "Mantelfläche (abgerollt)", cnt: 1, fig: { t: "sector", s: ["s", v.s], r: v.r, al: v.al },
        calc: [{ t: "Zuerst s mit Pythagoras", f: "s² = h² + r²", s: `s = √(${n(v.h)}² + ${n(v.r)}²)`, x: v.s, d: 1, ap: ap.s }, { t: "Mantelfläche", f: "M = π · r · s", s: `M = π · ${n(v.r)} · ${n(v.s)}`, x: PI * v.r * v.s, d: 2, ap: true }],
        mk: ["sector"], note: "Der Bogen b ist so lang wie der Umfang des Grundkreises: b = 2πr. Der Radius des Kreisausschnitts ist die Mantellinie s." };
      return keyify({ G, M }, "ke");
    },
    volCalc: v => ({ t: "Volumen", f: "V = ⅓ · π · r² · h", s: `V = ⅓ · π · ${n(v.r)}² · ${n(v.h)}`, x: PI * v.r ** 2 * v.h / 3, d: 3 }),
    refCalc: v => ({ t: "Volumen des Zylinders", f: "V = π · r² · h", s: `V = π · ${n(v.r)}² · ${n(v.h)}`, x: PI * v.r ** 2 * v.h, d: 3 }),
    measures(d, T, p, polys){
      const out = { segs: [], ra: [], tris: [] }, inside = ease((p - 1.85) / 0.15), h = d.h, v = T.R.v;
      const tri0 = polys[1], apex = tri0.pts[2], rim = tri0.pts[0];
      if ((T.chips.s || T.chips.tri) && p > 1.4) out.segs.push({ a: rim, b: apex, col: "c1", w: 5, lab: "s", val: v.s, lp: lerp3(rim, apex, 0.6) });
      const C0 = avg(polys[0].pts);
      if ((T.chips.r || T.chips.tri) && p > 1.4) out.segs.push({ a: C0, b: rim, col: "c4", w: 4, lab: "r", val: v.r });
      if (inside > 0){
        const top = v3(0, h, 0), base = v3(0, 0, 0);
        if (T.chips.h || T.chips.tri){ out.segs.push({ a: base, b: top, col: "c2", w: 4, lab: "h", val: v.h, dash: [10, 7], alpha: inside }); out.ra.push({ c: base, p: top, q: rim, col: "c2" }); }
        if (T.chips.tri) out.tris.push({ pts: [base, rim, top], col: "c1", a: 0.36 * inside });
      }
      return out;
    },
    formula(d, R, u){ const v = R.v;
      return `<div class="gen">Oberfläche</div><div class="cur">O = πr² + πrs ≈ π · <b>${SQ(v.r)}</b> + π · <b>${n(v.r)}</b> · ${n(v.s)} ≈ ${fmtD(v.O, 2)} ${u}²</div>
        <div class="gen">Volumen</div><div class="cur">V = ${F13}πr²h ≈ ${F13} · π · <b>${SQ(v.r)}</b> · <b>${n(v.h)}</b> ≈ ${fmtD(v.V, 3)} ${u}³</div>`; },
    resKeys: ["s", "G", "M", "O", "V", "al"],
    examples: [{ label: "📗 Buch: r = 2, h = 5", v: { r: 2, h: 5 } }, { label: "d und s gegeben", v: { d: 12, s: 10 } }, { label: "V und r gegeben", v: { V: 100, r: 4 } }, { label: "O und r gegeben", v: { O: 200, r: 5 } }],
    need: "Gib zum Beispiel r und h ein.",
  };
  SHAPES.quader = { def: DEF.quader, dims: [{ k: "a", min: 1, max: 10, step: 0.5, def: 5, col: "c3" }, { k: "b", min: 1, max: 10, step: 0.5, def: 3, col: "c1" }, { k: "c", min: 1, max: 10, step: 0.5, def: 4, col: "c2" }],
    presets: [{ l: "📗 Buch", v: { a: 5, b: 3, c: 4 } }, { l: "🎲 Würfel", v: { a: 4, b: 4, c: 4 } }, { l: "📦 Karton", v: { a: 8, b: 5, c: 3 } }],
    given: d => ({ a: d.a, b: d.b, c: d.c }), fromCalc: v => ("a" in v && "b" in v && "c" in v) ? { a: v.a, b: v.b, c: v.c } : null,
    base: d => [[d.a / 2, d.b / 2], [-d.a / 2, d.b / 2], [-d.a / 2, -d.b / 2], [d.a / 2, -d.b / 2]], H: d => d.c, kind: "Quader",
    build(d){ return prism(this.base(d), d.c); },
    faces(d, v){
      const rf = (x, y, role) => ({ name: sqName(v[x], v[y]), role, cnt: 2, fig: { t: "rect", w: [x, v[x]], h: [y, v[y]] }, calc: [{ f: `A = ${x} · ${y}`, s: `A = ${n(v[x])} · ${n(v[y])}`, x: v[x] * v[y], d: 2 }], e: { 0: x, 1: y } });
      const ab = rf("a", "b", "Grundfläche und Deckfläche"), ac = rf("a", "c", "Seitenfläche vorne und hinten"), bc = rf("b", "c", "Seitenfläche rechts und links");
      return keyify({ G: ab, D: ab, M0: ac, M2: ac, M1: bc, M3: bc }, "qu");
    },
    volCalc: v => ({ t: "Volumen", f: "V = a · b · c", s: `V = ${n(v.a)} · ${n(v.b)} · ${n(v.c)}`, x: v.a * v.b * v.c, d: 3 }),
    measures(d, T, p, polys){ const out = { segs: [] }, B = polys[0].pts, f = polys[1].pts, v = T.R.v;
      if (p < 1.4) return out;
      out.segs.push({ a: B[0], b: B[1], col: "c3", w: 5, lab: "a", val: v.a }, { a: B[1], b: B[2], col: "c1", w: 5, lab: "b", val: v.b });
      out.segs.push({ a: f[1], b: f[2], col: "c2", w: 5, lab: "c", val: v.c }); return out; },
    formula(d, R, u){ const v = R.v; return `<div class="gen">Volumen</div><div class="cur">V = a · b · c = <b>${n(v.a)}</b> · <b>${n(v.b)}</b> · <b>${n(v.c)}</b> = ${fmtD(v.V, 3)} ${u}³</div>
      <div class="gen">Oberfläche</div><div class="cur">O = 2ab + 2ac + 2bc = ${fmtD(v.O, 2)} ${u}²</div>`; },
    resKeys: ["O", "V"],
    examples: [{ label: "a = 5, b = 3, c = 4", v: { a: 5, b: 3, c: 4 } }, { label: "V, a und b gegeben", v: { V: 120, a: 6, b: 5 } }, { label: "Würfel a = b = c = 3", v: { a: 3, b: 3, c: 3 } }],
    need: "Gib drei Werte ein, zum Beispiel a, b und c.",
  };
  SHAPES.prisma = { def: DEF.prisma, dims: [{ k: "a", min: 1, max: 8, step: 0.5, def: 3, col: "c3" }, { k: "b", min: 1, max: 8, step: 0.5, def: 4, col: "c3" }, { k: "h", min: 1, max: 12, step: 0.5, def: 6, col: "c2" }],
    presets: [{ l: "📗 Buch", v: { a: 3, b: 4, h: 6 } }, { l: "🍫 Toblerone", v: { a: 4, b: 4, h: 9 } }, { l: "🏠 Dach", v: { a: 6, b: 4, h: 5 } }],
    given: d => ({ a: d.a, b: d.b, h: d.h }), fromCalc: v => ("a" in v && "b" in v && "h" in v) ? { a: v.a, b: v.b, h: v.h } : null,
    base: d => { const cx = d.a / 3, cz = d.b / 3; return [[-cx, -cz], [d.a - cx, -cz], [-cx, d.b - cz]]; }, H: d => d.h, kind: "Prisma",
    build(d){ return prism(this.base(d), d.h, { topOn: 0 }); },
    faces(d, v, ap){
      const G = { name: "Dreieck", role: "Grundfläche und Deckfläche (rechtwinklig)", cnt: 2, fig: { t: "rtri", a: ["a", v.a], b: ["b", v.b], c: ["c", v.c] },
        calc: [{ t: "Grundfläche", f: "G = ½ · a · b", s: `G = ½ · ${n(v.a)} · ${n(v.b)}`, x: v.a * v.b / 2, d: 2 }], e: { 0: "a", 1: "c", 2: "b" }, note: "Die beiden Katheten a und b stehen senkrecht aufeinander. Deshalb ist G die Hälfte des Rechtecks a · b." };
      const r = (k, role) => ({ name: sqName(v[k], v.h), role, cnt: 1, fig: { t: "rect", w: [k, v[k]], h: ["h", v.h] },
        calc: (k === "c" ? [{ t: "Zuerst c mit Pythagoras", f: "c² = a² + b²", s: `c = √(${n(v.a)}² + ${n(v.b)}²)`, x: v.c, d: 1, ap: ap.c }] : []).concat([{ t: "Flächeninhalt", f: `A = ${k} · h`, s: `A = ${n(v[k])} · ${n(v.h)}`, x: v[k] * v.h, d: 2, ap: k === "c" && ap.c }]), e: { 0: k, 1: "h" } });
      return keyify({ G, D: G, M0: r("a", "Seitenfläche an der Kathete a"), M1: r("c", "Seitenfläche an der Hypotenuse c"), M2: r("b", "Seitenfläche an der Kathete b") }, "pr");
    },
    volCalc: v => ({ t: "Volumen", f: "V = G · h", s: `V = ${n(v.G)} · ${n(v.h)}`, x: v.G * v.h, d: 3 }),
    measures(d, T, p, polys){ const out = { segs: [], ra: [] }, B = polys[0].pts, f = polys[1].pts, v = T.R.v;
      if (p < 1.4) return out;
      out.segs.push({ a: B[0], b: B[1], col: "c3", w: 5, lab: "a", val: v.a }, { a: B[2], b: B[0], col: "c3", w: 5, lab: "b", val: v.b }, { a: B[1], b: B[2], col: "c3", w: 3, lab: "c", val: v.c, dash: [8, 5] });
      out.segs.push({ a: f[1], b: f[2], col: "c2", w: 5, lab: "h", val: v.h }); out.ra.push({ c: B[0], p: B[1], q: B[2], col: "c3" }); return out; },
    formula(d, R, u){ const v = R.v; return `<div class="gen">Volumen</div><div class="cur">V = G · h = <b>${n(v.G)}</b> · <b>${n(v.h)}</b> ${R.approx.V ? "≈" : "="} ${fmtD(v.V, 3)} ${u}³</div>
      <div class="gen">Oberfläche</div><div class="cur">O = 2 · G + M ${R.approx.O ? "≈" : "="} 2 · ${n(v.G)} + ${n(v.M)} ${R.approx.O ? "≈" : "="} ${fmtD(v.O, 2)} ${u}²</div>`; },
    resKeys: ["c", "G", "u", "M", "O", "V"],
    examples: [{ label: "a = 3, b = 4, h = 6", v: { a: 3, b: 4, h: 6 } }, { label: "V und G gegeben", v: { V: 90, G: 15, a: 5 } }, { label: "c, a, h gegeben", v: { c: 10, a: 6, h: 5 } }],
    need: "Gib zum Beispiel a, b und h ein.",
  };
  SHAPES.zylinder = { def: DEF.zylinder, dims: [{ k: "r", min: 1, max: 8, step: 0.5, def: 3, col: "c4" }, { k: "h", min: 1, max: 12, step: 0.5, def: 5, col: "c2" }],
    presets: [{ l: "📗 Buch", v: { r: 3, h: 5 } }, { l: "🥫 Dose", v: { r: 3.5, h: 8 } }, { l: "🪙 Münze", v: { r: 6, h: 1.5 } }],
    given: d => ({ r: d.r, h: d.h }), fromCalc: v => ("r" in v && "h" in v) ? { r: v.r, h: v.h } : null,
    base: d => ngon(NR, d.r, Math.PI / 2), H: d => d.h, round: true, kind: "Zylinder",
    build(d){ return prism(this.base(d), d.h, { round: true }); },
    ext: v => ({ u: R2(2 * PI * v.r) }),
    faces(d, v){
      const C = { name: "Kreis", role: "Grundfläche und Deckfläche", cnt: 2, fig: { t: "circle", r: ["r", v.r] }, calc: [{ t: "Grundfläche", f: "G = π · r²", s: `G = π · ${n(v.r)}²`, x: PI * v.r ** 2, d: 2 }], mk: ["rad"] };
      const M = { name: "Rechteck", role: "Mantelfläche (abgerollt)", cnt: 1, fig: { t: "rect", w: ["u", v.u], h: ["h", v.h], wl: "u = 2πr" },
        calc: [{ t: "Zuerst die Breite: Umfang des Kreises", f: "u = 2 · π · r", s: `u = 2 · π · ${n(v.r)}`, x: 2 * PI * v.r, d: 1 }, { t: "Mantelfläche", f: "M = 2 · π · r · h", s: `M = 2 · π · ${n(v.r)} · ${n(v.h)}`, x: 2 * PI * v.r * v.h, d: 2 }],
        mk: ["strip"], note: "Abgerollt ist der Mantel ein Rechteck. Eine Seite ist so lang wie der Kreisumfang u = 2πr, die andere ist die Höhe h." };
      return keyify({ G: C, D: C, M }, "zy");
    },
    volCalc: v => ({ t: "Volumen", f: "V = π · r² · h", s: `V = π · ${n(v.r)}² · ${n(v.h)}`, x: PI * v.r ** 2 * v.h, d: 3 }),
    measures(d, T, p, polys){ const out = { segs: [] }, B = polys[0].pts, C0 = avg(B), s1 = polys[1].pts, v = T.R.v;
      if (p < 1.4) return out;
      out.segs.push({ a: C0, b: B[0], col: "c4", w: 4, lab: "r", val: v.r }, { a: s1[0], b: s1[3], col: "c2", w: 5, lab: "h", val: v.h }); return out; },
    formula(d, R, u){ const v = R.v; return `<div class="gen">Volumen</div><div class="cur">V = πr²h ≈ π · <b>${SQ(v.r)}</b> · <b>${n(v.h)}</b> ≈ ${fmtD(v.V, 3)} ${u}³</div>
      <div class="gen">Oberfläche</div><div class="cur">O = 2πr² + 2πrh ≈ ${fmtD(v.O, 2)} ${u}²</div>`; },
    resKeys: ["G", "M", "O", "V"],
    examples: [{ label: "r = 3, h = 5", v: { r: 3, h: 5 } }, { label: "d und V gegeben", v: { d: 10, V: 500 } }, { label: "O und r gegeben", v: { O: 300, r: 4 } }],
    need: "Gib zum Beispiel r und h ein.",
  };
  /** Werte eines Körpers (gerundet wie im Buch) und Steckbriefe der Flächen */
  function shapeData(sh, d){
    const R = solve(sh.def, sh.given(d)), v = Object.assign({}, R.v, sh.ext ? sh.ext(R.v) : {});
    const F = sh.faces(d, v, R.approx), S = sh.build(d), FC = faceColors(S);
    Object.keys(F).forEach(g => F[g].col = FC[g]);
    const vc = sh.volCalc(v, R.approx);
    const VI = { key: "vol", name: `Volumen ${sh.kind === "Pyramide" ? "der" : "des"} ${sh.kind}${sh.kind === "Pyramide" ? "" : "s"}`, role: sh.apex ? `ein Drittel vom ${sh.ref} mit gleicher Grundfläche und gleicher Höhe` : "Grundfläche mal Höhe: Schicht für Schicht", cnt: 1, col: WATER, calc: [vc] };
    const RI = sh.refCalc ? { key: "ref", name: `Volumen ${sh.ref === "Prisma" ? "des Prismas" : "des Zylinders"}`, role: "gleiche Grundfläche, gleiche Höhe", cnt: 1, col: "ref", calc: [sh.refCalc(v)] } : null;
    return { R, v, F, S, FC, VI, RI };
  }

  /** Beschriftungen der Flächen (Formel oder Zahlen) und der Strecken auf den Flächen, für alle Phasen */
  function faceLabels(polys, data, p, o){
    const labels = [], segs = [], gs = {};
    polys.forEach(q => (gs[q.g] = gs[q.g] || []).push(q));
    const flat = p < 1.45, ea = clamp((1.45 - p) / 0.4, 0, 1), v = data.v;
    const symLab = k => o.nums ? cmT(v[k]) : symT(k), done = [];
    const fresh = (pnt, t) => { if (done.some(d => d.t === t && len(sub(d.p, pnt)) < 1e-3)) return false; done.push({ p: pnt, t }); return true; };
    const areaOf = Q => Q.reduce((u, q) => { let t = v3(0, 0, 0); q.pts.forEach((pt, i) => t = add(t, crs(pt, q.pts[(i + 1) % q.pts.length]))); return u + len(t) / 2; }, 0);
    const AR = {}; Object.keys(gs).forEach(g => AR[g] = areaOf(gs[g])); const amax = Math.max(...Object.values(AR));
    /* große Flächen zuerst: Sie bekommen die Streckenbeschriftung, kleine Flächen bleiben frei für ihre Formel */
    Object.keys(gs).sort((x, y) => AR[y] - AR[x]).forEach(g => {
      const I = data.F[g]; if (!I) return; const Q = gs[g], small = AR[g] < 0.35 * amax;
      const text = o.text ? o.text(I) : faceText(I, o.nums);
      const sec = (I.mk || []).includes("sector") ? lerp3(Q[0].pts[2], Q[Math.floor(Q.length / 2)].pts[0], 0.45) : null;
      if (flat) labels.push({ p: sec || avg([].concat(...Q.map(q => q.pts))), t: text, col: I.col, size: o.size || 17, border: true, head: true });
      else labels.push({ cands: Q.map(q => ({ p: avg(q.pts), n: q.nf })), p: avg(Q[0].pts), t: text, col: I.col, size: o.size || 17, border: true, head: true });
      if (!o.edges || ea <= 0) return;
      const ctr = avg([].concat(...Q.map(q => q.pts)));
      if (I.e && Q.length === 1 && !small){ const P = Q[0].pts;
        Object.keys(I.e).forEach(i => { const k = I.e[i], a = P[+i], b = P[(+i + 1) % P.length];
          if (fresh(mid(a, b), k)) labels.push({ p: mid(a, b), to: ctr, inset: 20, t: symLab(k), col: SYMC[k] || "text", size: 16, alpha: ea }); }); }
      (I.mk || []).forEach(m => {
        if (m === "hs"){ const P = Q[0].pts, a = mid(P[0], P[1]); segs.push({ a, b: P[2], col: "c1", w: 3, dash: [8, 6], alpha: ea, lab: symLab("hs"), lp: lerp3(a, P[2], 0.3) }); }
        if (m === "rad"){ const P = Q[0].pts, c = avg(P); segs.push({ a: c, b: P[0], col: "c4", w: 3, alpha: ea, lab: symLab("r"), ends: true }); }
        if (m === "strip"){ const A = Q[0].pts, Z = Q[Q.length - 1].pts;
          labels.push({ p: mid(A[0], Z[1]), to: ctr, inset: 20, t: o.nums ? cmT(v.u) : "u = 2πr", col: "c1", size: 16, alpha: ea });
          labels.push({ p: mid(A[0], A[3]), to: ctr, inset: 20, t: symLab("h"), col: "c2", size: 16, alpha: ea }); }
        if (m === "sector"){ const A = Q[0].pts, M = Q[Math.floor(Q.length / 2)].pts;
          segs.push({ a: A[0], b: A[2], col: "c1", w: 3, alpha: ea, lab: symLab("s") });
          labels.push({ p: M[0], to: A[2], inset: 22, t: o.nums ? cmT(v.b) : "b = 2πr", col: "c1", size: 16, alpha: ea }); }
      });
    });
    return { labels, segs };
  }

  /* Volumen-Ansicht: Der spitze Körper wird umgedreht (wie ein Trichter) mit Wasser gefüllt und in das Prisma/den Zylinder geleert.
     Im Trichter sinkt das Wasser, im Gefäß steigt es. Dreimal, dann ist das Gefäß voll. */
  function volScene(sh, d, f, T, data){
    const B = sh.base(d), H = sh.H(d), round = !!sh.round, polys = [], segs = [], labels = [], lines = [];
    f = clamp(f, 0, 3);
    const k = Math.min(2, Math.floor(f)), t = f >= 3 ? 1 : f - k, level = f / 3 * H;
    const R0 = Math.max(...B.map(([x, z]) => Math.hypot(x, z)));
    /* Gefäß (Prisma/Zylinder) mit Marken bei ⅓ und ⅔ */
    polys.push(...solidPolys(prism(B, H, { round }), { col: "ref", alpha: 0.07 }));
    if (level > 1e-3) polys.push(...frustumPolys(B, level, 1, { alpha: 0.5, fi: data.RI, g: "ref" }));
    [1, 2].forEach(i => { const y = H * i / 3, ring = ringAt(B, y, 1.004); lines.push({ pts: ring.concat([ring[0]]), col: "c1", w: 2, dash: [7, 6], a: 0.9 });
      labels.push({ p: v3(-R0 * 1.12, y, R0 * 0.3), t: i === 1 ? "⅓" : "⅔", col: "c1", size: 18 }); });
    /* Trichter: spitzer Körper, umgedreht, Spitze über dem Gefäß */
    const y0 = H * 1.2;
    const fun = pyramid(B, -H, { round }); fun.V.forEach(P => P.y += y0 + H);
    polys.push(...solidPolys(fun, { col: "accent", alpha: 0.13 }));
    const q = f >= 3 ? 0 : 1 - t, kq = Math.cbrt(q), yw = H * kq;
    if (yw > 1e-3){ const w = pyramid(B.map(([x, z]) => [x * kq * 0.985, z * kq * 0.985]), -yw, { round }); w.V.forEach(P => P.y += y0 + yw);
      polys.push(...solidPolys(w, { col: WATER, alpha: 0.55, noEdge: true }).map(p => Object.assign(p, { fi: data.VI, g: "vol" }))); }
    if (f < 3 && t > 0.004 && q > 0.002) segs.push({ a: v3(0, y0, 0), b: v3(0, level, 0), col: WATER, w: 6 });
    const nums = T.nums, vc = data.VI.calc[0], rc = data.RI.calc[0];
    labels.push({ p: v3(R0 * 1.15, y0 + H * 0.75, 0), t: `${sh.kind} (umgedreht)\n${nums ? calcNum(vc) : vc.f}`, col: "accent", size: 17, head: true, border: true });
    labels.push({ p: v3(R0 * 1.15, H * 0.5, 0), t: `${sh.ref}\n${nums ? calcNum(rc) : rc.f}`, col: "ref", size: 17, head: true, border: true });
    labels.push({ p: v3(-R0 * 1.3, y0 + H * 0.35, 0), t: f >= 3 ? "3 Füllungen: voll!" : `Füllung ${k + 1} von 3`, col: WATER, size: 19 });
    return { polys, segs, lines, labels };
  }

  /* Live-2D-Pythagoras-Entdecker (kleine Karte auf der Bühne + Großansicht im Popup) */
  function pythSpec(form, v, chips){
    if (form === "pyramide" && chips.tri){
      return { title: "◺ Im Inneren (h, a/2, h_s)", a: ["a/2", v.a / 2, "c3"], b: ["h", v.h, "c2"], c: ["h_s", v.hs, "c1"],
        eq: `${HS}² = h² + (a/2)²`, sub: `${HS} = √(${n(v.h)}² + ${n(v.a / 2)}²) ≈ <b>${n(v.hs)} cm</b>` };
    }
    if (form === "pyramide" && chips.tri2){
      return { title: "◺ Seitenfläche (h_s, a/2, s)", a: ["a/2", v.a / 2, "c3"], b: ["h_s", v.hs, "c1"], c: ["s", v.s, "c4"],
        eq: `s² = ${HS}² + (a/2)²`, sub: `s = √(${n(v.hs)}² + ${n(v.a / 2)}²) ≈ <b>${n(v.s)} cm</b>` };
    }
    if (form === "kegel" && chips.tri){
      return { title: "◺ Im Kegel (h, r, s)", a: ["r", v.r, "c4"], b: ["h", v.h, "c2"], c: ["s", v.s, "c1"],
        eq: `s² = h² + r²`, sub: `s = √(${n(v.h)}² + ${n(v.r)}²) ≈ <b>${n(v.s)} cm</b>` };
    }
    return null;
  }
  function pythSVG(sp, big = false){
    const W = big ? 520 : 230, Hh = big ? 320 : 120;
    const sc = Math.min((W - (big ? 140 : 88)) / Math.max(sp.a[1], 0.5), (Hh - (big ? 110 : 48)) / Math.max(sp.b[1], 0.5));
    const aw = Math.max(big ? 100 : 52, sp.a[1] * sc), bh = Math.max(big ? 80 : 44, sp.b[1] * sc);
    const x = (W - aw) / 2 - (big ? 12 : 4), y = (Hh + bh) / 2 - (big ? 16 : 6), fs = big ? 24 : 13, rk = big ? 18 : 10;
    const bgS = K.bg || "#0e1114";
    const t = (tx, ty, s, c, an = "middle") => `<text x="${tx}" y="${ty}" fill="${col(c)}" font-size="${fs}" font-weight="750" text-anchor="${an}" dominant-baseline="middle" paint-order="stroke" stroke="${bgS}" stroke-width="${big ? 6 : 4}" stroke-linejoin="round">${subParts(s).map(([p, sm]) => sm ? `<tspan font-size="${Math.round(fs * 0.7)}" dy="${big ? 5 : 3}">${p}</tspan><tspan dy="${big ? -5 : -3}"></tspan>` : p).join("")}</text>`;
    const lA = `${sp.a[0]} = ${n(sp.a[1])}`, lB = `${sp.b[0]} = ${n(sp.b[1])}`, lC = `${sp.c[0]} ≈ ${n(sp.c[1])}`;
    return `<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Rechtwinkliges Dreieck">
      <path d="M${x} ${y} L${x + aw} ${y} L${x} ${y - bh} Z" fill="${col(sp.c[2], 0.22)}" stroke="none"/>
      <line x1="${x}" y1="${y}" x2="${x + aw}" y2="${y}" stroke="${col(sp.a[2])}" stroke-width="${big ? 5 : 3}" stroke-linecap="round"/>
      <line x1="${x}" y1="${y}" x2="${x}" y2="${y - bh}" stroke="${col(sp.b[2])}" stroke-width="${big ? 5 : 3}" stroke-linecap="round"/>
      <line x1="${x + aw}" y1="${y}" x2="${x}" y2="${y - bh}" stroke="${col(sp.c[2])}" stroke-width="${big ? 6 : 3.5}" stroke-linecap="round"/>
      <path d="M${x + rk} ${y} L${x + rk} ${y - rk} L${x} ${y - rk}" fill="none" stroke="${col("text", 0.85)}" stroke-width="${big ? 2.5 : 1.8}"/>
      <circle cx="${x + rk * 0.5}" cy="${y - rk * 0.5}" r="${big ? 2.8 : 1.8}" fill="${col("text", 0.85)}"/>
      ${t(x + aw / 2, y + (big ? 24 : 13), big ? lA + " cm" : lA, sp.a[2])}
      ${t(x - (big ? 12 : 6), y - bh / 2, big ? lB + " cm" : lB, sp.b[2], "end")}
      ${t(x + aw / 2 + (big ? 16 : 8), y - bh / 2 - (big ? 14 : 7), big ? lC + " cm" : lC, sp.c[2], "start")}
    </svg>`;
  }

  /** Seite für Körper mit Netz (eine oder mehrere Formen) */
  function netTopic(cfg){
    const forms = cfg.forms;   // Schlüssel in SHAPES
    return topic({
      id: cfg.id, title: cfg.title, sub: cfg.sub,
      top: forms.length > 1 ? `<div class="seg kform">${forms.map((f, i) => `<button data-v="${f}" aria-pressed="${i === 0}">${cfg.formNames[i]}</button>`).join("")}</div>` : "",
      chipsOn: Object.assign({ a: true, hs: true, h: true, s: false, tri: false, tri2: false, xray: false, r: true, lab: true, vol: false }, cfg.chipsOn || {}),
      init(T){
        T.form = forms[0]; T.d = {}; forms.forEach(f => { T.d[f] = {}; SHAPES[f].dims.forEach(p => T.d[f][p.k] = p.def); });
        T.p = 2; T.view = "net"; T.fill = 0; T.vf = 0;
        T.sh = () => SHAPES[T.form];
        const A = T.pane("ani");
        const pyEl = T.q(".kpyth");
        const openPyth = () => {
          const sp = T._pythSpec; if (!sp) return;
          POP.open(() => ({ title: HT(sp.title), cls: "zoom",
            body: `<div class="kfi"><div class="kfig">${pythSVG(sp, true)}</div><div class="kfc">
              <div class="kfstep"><div class="kfh">Satz des Pythagoras</div><div class="kff">${sp.eq}</div></div>
              <div class="kfstep"><div class="kfh">Mit diesen Werten</div><div class="kff kfn">${sp.sub}</div></div>
              <p class="kfnote">💡 Die farbige Seite gegenüber dem rechten Winkel ist die <b>Hypotenuse</b> – sie ist immer die längste Seite.</p></div></div>` }));
        };
        if (pyEl){
          pyEl.addEventListener("click", openPyth);
          pyEl.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " "){ e.preventDefault(); openPyth(); } });
        }
        const build = () => {
          const sh = T.sh(), hasVol = !!sh.apex, pre = sh.presets || [];
          A.innerHTML = `${hasVol ? `<div class="seg kview"><button data-v="net" aria-pressed="${T.view === "net"}">📐 Netz → Körper</button><button data-v="vol" aria-pressed="${T.view === "vol"}">💧 Volumen ${F13}</button></div>` : ""}
            <div class="kpc"></div>
            ${pre.length ? `<div class="kpre" role="group" aria-label="Alltagsbeispiele">${pre.map((pr, i) => `<button class="btn" data-pre="${i}">${pr.l}</button>`).join("")}</div>` : ""}
            <div class="kdims"></div><div class="formula kfx"></div><div class="results kres"></div>
            <div class="hnote ktap">👆 Tippe auf eine Fläche im Bild für Form &amp; Formel.</div>
            <details><summary>Rechenweg mit diesen Werten</summary><div class="steps kweg"></div></details>`;
          if (T.view === "vol" && !hasVol) T.view = "net";
          T.ph = T.view === "net"
            ? phaseCtl(T, A.querySelector(".kpc"), { get: () => T.p, set: v => T.p = v, hint: v => v < 0.05 ? "Einzelflächen: Jede Fläche liegt für sich." : v < 0.97 ? "Die Flächen rücken zusammen …" : v < 1.03 ? "Netz: Alle Flächen hängen zusammen." : v < 1.97 ? "Das Netz wird gefaltet …" : "Fertiger Körper. Ziehen = drehen, Rad = zoomen." })
            : phaseCtl(T, A.querySelector(".kpc"), { title: "Umfüllen mit Wasser", names: ["voll", "1 ×", "2 ×", "3 ×"], sym: "💧", get: () => T.fill, set: v => T.fill = v, speed: 0.45,
                hint: v => v < 0.03 ? `${sh.kind === "Kegel" ? "Der Kegel" : "Die Pyramide"} ist umgedreht und voll Wasser.` : v < 2.97 ? `Wasser läuft hinein: ${fmt(v / 3 * 100, 0)} % ${sh.ref === "Prisma" ? "des Prismas" : "des Zylinders"} sind voll.` : `${sh.kind === "Kegel" ? "Drei Kegel" : "Drei Pyramiden"} füllen genau ${sh.ref === "Prisma" ? "das Prisma" : "den Zylinder"}. Also V = ⅓ · G · h.` });
          T.dimc = sh.dims.map(p => dimCtl(T, A.querySelector(".kdims"), { name: p.k, label: `<span style="color:${col(p.col)}">${p.k}</span>`, min: p.min, max: p.max, step: p.step,
            get: () => T.d[T.form][p.k], set: v => T.d[T.form][p.k] = clamp(v, p.min, p.max), hint: () => "" }));
          const ch = [];
          if (T.form === "pyramide") ch.push({ k: "hs", label: "h<sub>s</sub>", col: K.c1 }, { k: "h", label: "h", col: K.c2 }, { k: "s", label: "s", col: K.c4 }, { k: "tri", label: "◺ h, a/2, h<sub>s</sub>", col: K.c1 }, { k: "tri2", label: "◺ h<sub>s</sub>, a/2, s", col: K.c4 }, { k: "xray", label: "🩻 Röntgen", col: K.nav });
          if (T.form === "kegel") ch.push({ k: "s", label: "s", col: K.c1 }, { k: "r", label: "r", col: K.c4 }, { k: "h", label: "h", col: K.c2 }, { k: "tri", label: "◺ h, r, s", col: K.c1 }, { k: "xray", label: "🩻 Röntgen", col: K.nav });
          ch.push({ k: "lab", label: "Flächen", col: K.accent }, { k: "vol", label: "💧 Volumen", col: WATER });
          T.setChips(T.view === "net" ? ch : []);
        };
        T.rebuild = build;
        A.addEventListener("click", e => {
          const b = e.target.closest(".kview button"); if (b){ T.view = b.dataset.v; T.stop(); build(); T.update(); return; }
          const pb = e.target.closest("[data-pre]"); if (pb){
            const pre = (T.sh().presets || [])[+pb.dataset.pre]; if (!pre) return;
            T.stop(); Object.assign(T.d[T.form], pre.v); T.update();
          }
        });
        build();
        /* Rechner */
        const focusChip = k => {
          const map = { hs: "hs", h: "h", s: "s", r: "r", a: "a" };
          if (map[k] && !(T.chips[map[k]])){ T.chips[map[k]] = true; if (T.chipList) T.setChips(T.chipList); T.update(); }
        };
        T.calcUI = calcUI(T, T.pane("rech"), { def: () => T.sh().def, examples: SHAPES[forms[0]].examples, need: SHAPES[forms[0]].need,
          onFocus: focusChip,
          onResult: R => { const nd = T.sh().fromCalc(R.v); if (nd) Object.assign(T.d[T.form], nd); } });
        if (forms.length > 1) T.q(".kform").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return;
          T.form = b.dataset.v; $$(".kform button", T.sec).forEach(x => x.setAttribute("aria-pressed", x === b)); T.stop(); T.view = "net"; build();
          const sh = T.sh(); T.calcUI = calcUI(T, T.pane("rech"), { def: () => sh.def, examples: sh.examples, need: sh.need, onFocus: focusChip, onResult: R => { const nd = sh.fromCalc(R.v); if (nd) Object.assign(T.d[T.form], nd); } });
          if (T.mode === "ple") T.loadTask(0); T.update(); });
        T.cap("");
      },
      update(T){
        const sh = T.sh(), d = T.d[T.form];
        /* Volumen zeigen: Wasser steigt im fertigen Körper */
        if (T.chips.vol && !T._vol){ T._vol = true; if (T.view === "net" && T.p < 1.97) T.p = 2; T.vf = 0; T.animate(() => T.vf, x => T.vf = x, 1, 0.6); }
        if (!T.chips.vol) T._vol = false;
        const R = solve(sh.def, sh.given(d));
        if (T.mode === "ani" || T.mode === "ple"){
          T.ph.show(); T.dimc.forEach((c, i) => c.show(d[sh.dims[i].k]));
          const pre = sh.presets || [];
          $$(".kpre [data-pre]", T.pane("ani")).forEach((b, i) => {
            const p = pre[i];
            b.setAttribute("aria-pressed", String(!!p && Object.keys(p.v).every(k => Math.abs(d[k] - p.v[k]) < 0.05)));
          });
          const fb = T.pane("ani").querySelector(".kfx"); if (fb) fb.innerHTML = sh.formula(d, R, "cm");
          T.pane("ani").querySelector(".kres").innerHTML = resHTML(sh.def, R, "cm", sh.resKeys);
          T.pane("ani").querySelector(".kweg").innerHTML = wegHTML(sh.def, R, "cm");
        }
        /* Live-2D-Pythagoras-Karte */
        const pyEl = T.q(".kpyth");
        const sp = (T.view === "net" && T.p > 1.7) ? pythSpec(T.form, R.v, T.chips) : null;
        T._pythSpec = sp;
        if (pyEl){
          if (sp){
            pyEl.hidden = false;
            pyEl.innerHTML = `<div class="kpyth-h"><span>${HT(sp.title)}</span><span class="kz">🔍 Groß</span></div>${pythSVG(sp, false)}<div class="kpyth-eq">${sp.sub}</div>`;
          } else { pyEl.hidden = true; }
        }
        const p = T.p;
        T.cap(T.view === "vol" ? `💧 Umfüllen: ${sh.kind} → ${sh.ref}` : (p < 0.05 ? "① Einzelflächen" : p < 0.97 ? "① → ② Flächen zusammenschieben" : p < 1.03 ? "② Netz" : p < 1.97 ? "② → ③ Falten" : "③ Körper") + (T.chips.xray && p > 1.7 ? " · 🩻 Röntgen" : "") + (T.chips.vol && p > 1.97 ? " · 💧 Volumen" : ""));
      },
      draw(ctx, W, H, T){
        const sh = T.sh(), d = T.d[T.form], data = shapeData(sh, d); T.R = data.R; T.data = data;
        if (T.view === "vol"){
          const sc = volScene(sh, d, T.fill, T, data);
          sc.polys.forEach(q => {
            if (q.fi && q.fi.key === T.selKey) q.hl = true;
            if (q.fi && q.fi.key === T.hoverKey) q.hov = true;
          });
          sc.floor = floorLines(Math.max(...sh.base(d).map(([x, z]) => Math.hypot(x, z))) * 1.4, 0, 0.9);
          T.C = render(ctx, W, H, T.cam, sc); return;
        }
        const { polys } = netPolys(data.S, T.p);
        const xrayOn = T.p > 1.7 && (T.chips.xray || T.chips.tri || T.chips.tri2);
        polys.forEach(q => {
          q.col = data.FC[q.g]; q.fi = data.F[q.g];
          if (T.selKey && q.fi && q.fi.key === T.selKey) q.hl = true;
          else if (T.hoverKey && q.fi && q.fi.key === T.hoverKey) q.hov = true;
          if (xrayOn && !q.hl && !q.hov) q.a = 0.15;
        });
        const m = sh.measures(d, T, T.p, polys);
        let labels = [], segs = (m.segs || []).slice();
        if (T.chips.lab){ const fl = faceLabels(polys, data, T.p, { nums: T.nums, edges: true }); labels = fl.labels; segs = segs.concat(fl.segs); }
        /* Volumen: Wasser steigt von unten nach oben */
        const vf = T.chips.vol && T.p > 1.97 ? T.vf : 0;
        if (vf > 0.001){
          const B = sh.base(d), Hh = sh.H(d), L = vf * Hh;
          polys.forEach(q => { if (!q.hl) q.a = 0.18; });
          polys.push(...frustumPolys(B, L, sh.apex ? 1 - L / Hh : 1, { alpha: T.selKey === "vol" ? 0.85 : 0.5, fi: data.VI, g: "vol" }));
          labels = labels.filter(l => !l.border);
          const vc = data.VI.calc[0];
          labels.push({ p: v3(0, Hh * (sh.apex ? 0.28 : 0.5), 0), t: `Volumen\n${T.nums ? calcNum(vc) : vc.f}`, col: WATER, size: 19, border: true, head: true, alpha: clamp(vf * 3, 0, 1) });
        }
        if (T.nums) segs.forEach(s => { if (s.val !== undefined && s.lab) s.lab = cmT(s.val); });
        const floorA = ease((T.p - 1.35) / 0.5);
        const fR = Math.max(...sh.base(d).map(([x, z]) => Math.hypot(x, z))) * 1.35;
        const cam = Object.assign({}, T.cam, { pitch: T.cam.pitch + (1.15 - T.cam.pitch) * (1 - ease(T.p - 1)) });
        T.C = render(ctx, W, H, cam, { polys, segs, ra: m.ra, tris: m.tris, labels: labels.concat(m.labels || []), floor: floorA > 0.02 ? floorLines(fR, 0, floorA) : null, reserveBL: !!T._pythSpec });
      },
      key(T, e){ if (e.key === " "){ e.preventDefault(); T.ph.go(T.view === "vol" ? (T.fill >= 2.99 ? 0 : 3) : (T.p >= 1.99 ? 0 : 2)); } },
      plenum: cfg.plenum,
    });
  }

  /* ---------- Plenumsfragen: Hilfen ---------- */
  const setD = (T, form, vals, o = {}) => { if (T.form !== form){ const b = T.q(`.kform [data-v="${form}"]`); if (b) b.click(); }
    Object.assign(T.d[T.form], vals); if (o.view && o.view !== T.view){ T.view = o.view; T.rebuild(); } if (o.p !== undefined) T.p = o.p; if (o.fill !== undefined) T.fill = o.fill;
    if (o.chips) Object.assign(T.chips, o.chips); if (T.chipList) T.setChips(T.chipList); };

  /* ================= 1 Wiederholung: Quader, Prisma, Zylinder ================= */
  netTopic({ id: "k-wdh", title: "Wiederholung: Quader, Prisma, Zylinder", sub: "Diese Körper haben zwei gleiche, parallele Flächen: Grundfläche und Deckfläche.",
    forms: ["quader", "prisma", "zylinder"], formNames: ["▭ Quader", "◺ Prisma", "◯ Zylinder"],
    plenum: T => [
      { q: "Wie viele Flächen hat ein Quader? Wie viele davon sind gleich groß?", choices: ["6 Flächen, je 2 gleich", "4 Flächen, alle gleich", "8 Flächen, je 4 gleich"], correct: 0,
        setup: T => setD(T, "quader", { a: 5, b: 3, c: 4 }, { p: 0, chips: { lab: true } }),
        steps: ["Oben und unten: a · b (2-mal).", "Vorne und hinten: a · c (2-mal).", "Links und rechts: b · c (2-mal).", "Also <b>O = 2ab + 2ac + 2bc</b>."], onStep: (T, s) => { if (s === 1) T.ph.go(1); if (s === 4) T.ph.go(2); } },
      { q: "Warum steht beim Prisma <b>2 · G</b> in der Formel O = 2 · G + M?", choices: ["Grund- und Deckfläche sind gleich groß", "Das Prisma ist doppelt so hoch", "Die Mantelfläche zählt doppelt"], correct: 0,
        setup: T => setD(T, "prisma", { a: 3, b: 4, h: 6 }, { p: 0.0, chips: { lab: true } }), steps: ["Ein Prisma hat unten die Grundfläche G und oben die Deckfläche.", "Beide sind gleich groß, also 2 · G.", "Dazu kommt der Mantel M = u · h."], onStep: (T, s) => { if (s === 1) T.ph.go(1); } },
      { q: "Der Mantel eines Zylinders wird abgerollt. Welche Form entsteht?", choices: ["ein Rechteck", "ein Kreisausschnitt", "ein Dreieck"], correct: 0,
        setup: T => setD(T, "zylinder", { r: 3, h: 5 }, { p: 2 }), steps: ["Seht zu: Der Mantel wird abgerollt.", "Es entsteht ein <b>Rechteck</b>.", "Eine Seite ist so lang wie der Kreisumfang u = 2πr, die andere ist h.", "Also <b>M = 2πr · h</b>."], onStep: (T, s) => { if (s === 1) T.ph.go(1); } },
      { q: "Welche Formel gilt für das Volumen von Quader, Prisma <b>und</b> Zylinder?", choices: ["V = G · h", "V = ⅓ · G · h", "V = a · b"], correct: 0,
        setup: T => setD(T, "zylinder", { r: 3, h: 5 }, { p: 2 }), steps: ["Bei allen drei Körpern liegt dieselbe Fläche G Schicht für Schicht übereinander.", "Die Schichten reichen bis zur Höhe h.", "Also <b>V = G · h</b>. Beim Zylinder: V = πr²h."] },
      { q: "Ein Würfel hat die Kantenlänge 3 cm. Berechne V und O.", setup: T => setD(T, "quader", { a: 3, b: 3, c: 3 }, { p: 2 }),
        steps: ["V = 3 · 3 · 3 = 27 cm³", "Ein Würfel hat 6 gleiche Quadrate: 3 · 3 = 9 cm².", "O = 6 · 9 = 54 cm²"] },
      { q: "Ein Zylinder: r = 3 cm, h = 5 cm. Welcher Wert ist das Volumen?", choices: ["≈ 141,4 cm³", "≈ 47,1 cm³", "≈ 94,2 cm³"], correct: 0,
        setup: T => setD(T, "zylinder", { r: 3, h: 5 }, { p: 2 }), steps: ["V = πr²h", "V = π · 3² · 5", "V ≈ 141,4 cm³"] },
    ] });

  /* ================= 4 Pyramide ================= */
  netTopic({ id: "k-pyramide", title: "Pyramide", sub: "Oberfläche O = G + M · Volumen V = ⅓Gh", forms: ["pyramide"], formNames: ["Pyramide"],
    plenum: T => [
      { q: "Aus wie vielen Flächen besteht das Netz einer quadratischen Pyramide?", choices: ["4", "5", "6", "8"], correct: 1,
        setup: T => setD(T, "pyramide", { a: 4, h: 6 }, { p: 0, view: "net", chips: { lab: true } }),
        steps: ["1 Grundfläche: ein Quadrat (G = a²).", "4 Seitenflächen: gleichschenklige Dreiecke.", "Zusammen <b>5 Flächen</b>. Die 4 Dreiecke bilden den Mantel M."], onStep: (T, s) => { if (s === 2) T.ph.go(1); if (s === 3) T.ph.go(2); } },
      { q: "Welche Strecke ist h<sub>s</sub>?", choices: ["die Höhe der Pyramide", "die Höhe einer Seitenfläche", "eine Seitenkante"], correct: 1,
        setup: T => setD(T, "pyramide", { a: 4, h: 6 }, { p: 1, view: "net", chips: { hs: true, h: false, s: false, tri: false } }),
        steps: ["Im Netz: h<sub>s</sub> steht senkrecht auf der Grundkante a und geht bis zur Spitze des Dreiecks.", "h<sub>s</sub> ist die <b>Höhe der Seitenfläche</b>.", "Eine Seitenfläche hat den Inhalt ½ · a · h<sub>s</sub>."], onStep: (T, s) => { if (s === 2) T.ph.go(2); } },
      { q: "a = 4 cm, h = 6 cm. Wie berechnest du h<sub>s</sub>?", setup: T => setD(T, "pyramide", { a: 4, h: 6 }, { p: 2, view: "net", chips: { hs: true, h: true, tri: true } }),
        steps: ["Im Inneren steckt ein rechtwinkliges Dreieck aus h, a/2 und h<sub>s</sub>.", "h<sub>s</sub> ist die Hypotenuse: h<sub>s</sub>² = h² + (a/2)²", "h<sub>s</sub> = √(6² + 2²) = √40", "h<sub>s</sub> ≈ 6,32 cm"] },
      { q: "Was ist länger: h oder h<sub>s</sub>?", choices: ["h", "h<sub>s</sub>", "beide gleich lang"], correct: 1, setup: T => setD(T, "pyramide", { a: 6, h: 4 }, { p: 2, chips: { hs: true, h: true, tri: true } }),
        steps: ["h und a/2 sind die Katheten.", "h<sub>s</sub> ist die Hypotenuse – die längste Seite im rechtwinkligen Dreieck.", "Also ist <b>h<sub>s</sub> immer länger als h</b>."] },
      { q: "Wie oft passt das Wasser einer Pyramide in ein Prisma mit gleicher Grundfläche und gleicher Höhe?", choices: ["2-mal", "3-mal", "4-mal"], correct: 1,
        setup: T => setD(T, "pyramide", { a: 4, h: 6 }, { view: "vol", fill: 0 }), steps: ["Seht zu: Wir füllen um.", "Nach 3 Füllungen ist das Prisma voll.", "Also: V<sub>Pyramide</sub> = ⅓ · V<sub>Prisma</sub> = <b>⅓ · G · h</b>"], onStep: (T, s) => { if (s === 1) T.ph.go(3); } },
      { q: "Die Höhe h wird <b>verdoppelt</b>, a bleibt gleich. Was passiert mit dem Volumen?", choices: ["bleibt gleich", "verdoppelt sich", "vervierfacht sich"], correct: 1,
        setup: T => setD(T, "pyramide", { a: 4, h: 3 }, { p: 2, view: "net" }), steps: ["V = ⅓ · G · h. G bleibt gleich.", "h wird doppelt so groß → V wird doppelt so groß.", "Probe: a = 4, h = 3: V = 16; h = 6: V = 32."], onStep: (T, s) => { if (s === 2) T.animate(() => T.d.pyramide.h, v => T.d.pyramide.h = v, 6, 3); } },
      { q: "Die Grundkante a wird <b>verdoppelt</b>, h bleibt gleich. Was passiert mit dem Volumen?", choices: ["verdoppelt sich", "vervierfacht sich", "verachtfacht sich"], correct: 1,
        setup: T => setD(T, "pyramide", { a: 3, h: 6 }, { p: 2, view: "net" }), steps: ["G = a². Doppelte Kante → G wird 2 · 2 = 4-mal so groß.", "V = ⅓ · G · h wird also <b>4-mal</b> so groß.", "Probe: a = 3: V = 18; a = 6: V = 72."], onStep: (T, s) => { if (s === 1) T.animate(() => T.d.pyramide.a, v => T.d.pyramide.a = v, 6, 3); } },
    ] });

  /* ================= 5 Kegel ================= */
  netTopic({ id: "k-kegel", chipsOn: { s: true }, title: "Kegel", sub: "Oberfläche O = πr² + πrs · Volumen V = ⅓πr²h", forms: ["kegel"], formNames: ["Kegel"],
    plenum: T => [
      { q: "Welche Form hat die Mantelfläche eines Kegels im Netz?", choices: ["Dreieck", "Kreisausschnitt", "Rechteck", "Kreis"], correct: 1,
        setup: T => setD(T, "kegel", { r: 2, h: 5 }, { p: 2, view: "net", chips: { lab: true } }), steps: ["Seht zu: Wir rollen den Mantel ab.", "Es entsteht ein <b>Kreisausschnitt</b> mit dem Radius s.", "Dazu kommt der Grundkreis mit Radius r."], onStep: (T, s) => { if (s === 1) T.ph.go(1); } },
      { q: "Wie lang ist der Bogen b des Kreisausschnitts?", choices: ["2πs", "2πr", "πr²"], correct: 1, setup: T => setD(T, "kegel", { r: 2, h: 5 }, { p: 1 }),
        steps: ["Beim Falten legt sich der Bogen genau um den Grundkreis.", "Also ist der Bogen so lang wie der Umfang des Grundkreises.", "<b>b = 2πr</b>"], onStep: (T, s) => { if (s === 1) T.ph.go(2); } },
      { q: "r = 2 cm, h = 5 cm. Berechne die Mantellinie s.", setup: T => setD(T, "kegel", { r: 2, h: 5 }, { p: 2, chips: { s: true, h: true, r: true, tri: true } }),
        steps: ["h, r und s bilden ein rechtwinkliges Dreieck. s ist die Hypotenuse.", "s² = h² + r²", "s = √(5² + 2²) = √29", "s ≈ 5,39 cm"] },
      { q: "Was ist größer: r oder s?", choices: ["r", "s", "kommt darauf an"], correct: 1, setup: T => setD(T, "kegel", { r: 4, h: 2 }, { p: 2, chips: { s: true, h: true, r: true, tri: true } }),
        steps: ["s ist die Hypotenuse im Dreieck aus h, r und s.", "Die Hypotenuse ist immer die längste Seite.", "Also <b>s &gt; r</b> und <b>s &gt; h</b>. Sonst gibt es keinen Kegel."] },
      { q: "Wie oft passt das Wasser eines Kegels in einen Zylinder mit gleichem r und gleichem h?", choices: ["2-mal", "3-mal", "4-mal"], correct: 1,
        setup: T => setD(T, "kegel", { r: 2, h: 5 }, { view: "vol", fill: 0 }), steps: ["Seht zu: Wir füllen um.", "Nach 3 Füllungen ist der Zylinder voll.", "V<sub>Kegel</sub> = ⅓ · V<sub>Zylinder</sub> = <b>⅓πr²h</b>"], onStep: (T, s) => { if (s === 1) T.ph.go(3); } },
      { q: "Der Radius r wird <b>verdoppelt</b>, h bleibt gleich. Was passiert mit dem Volumen?", choices: ["verdoppelt sich", "vervierfacht sich", "verachtfacht sich"], correct: 1,
        setup: T => setD(T, "kegel", { r: 2, h: 5 }, { p: 2, view: "net" }), steps: ["In V = ⅓πr²h steht r <b>im Quadrat</b>.", "2 · 2 = 4: V wird <b>4-mal</b> so groß.", "Probe: r = 2: V ≈ 20,9 cm³; r = 4: V ≈ 83,8 cm³."], onStep: (T, s) => { if (s === 1) T.animate(() => T.d.kegel.r, v => T.d.kegel.r = v, 4, 2); } },
    ] });

  /* ================= 6/7 Kugel ================= */
  const QC = ["#fb923c", "c3", "accent", "c4"];   // vier Farben: vier Teile der Schale = vier Kreise
  /** Wasserhöhe y in einer Kugel (vom tiefsten Punkt), wenn noch der Anteil q des Kugelvolumens darin ist */
  const capHeight = (r, q) => { let lo = 0, hi = 2 * r; const V = 4 / 3 * Math.PI * r ** 3;
    for (let i = 0; i < 40; i++){ const y = (lo + hi) / 2; if (Math.PI * y * y * (3 * r - y) / 3 < q * V) lo = y; else hi = y; } return (lo + hi) / 2; };
  function kugelInfos(r){
    const O = 4 * PI * r ** 2, V = 4 / 3 * PI * r ** 3;
    return {
      O: { key: "kO", name: "Kugeloberfläche", role: "gewölbt, man kann sie nicht glatt aufklappen", cnt: 1, col: QC[0], fig: { t: "sphere", r: ["r", r] },
        calc: [{ t: "Oberfläche", f: "O = 4 · π · r²", s: `O = 4 · π · ${n(r)}²`, x: O, d: 2 }], note: "Jede Farbe der Schale füllt genau einen Kreis mit dem Radius r. Es sind 4 Farben, also 4 Kreise." },
      C: { key: "kC", name: "Kreis mit dem Radius der Kugel", role: "einer von 4 gleichen Kreisen", cnt: 4, col: QC[1], fig: { t: "circle", r: ["r", r] },
        calc: [{ t: "Flächeninhalt eines Kreises", f: "A = π · r²", s: `A = π · ${n(r)}²`, x: PI * r * r, d: 2 }], note: "4 Kreise = 4 · πr². Genau so groß ist die Kugeloberfläche." },
      V: { key: "kV", name: "Volumen der Kugel", role: "Wasser aus der Kugel", cnt: 1, col: WATER,
        calc: [{ t: "Volumen", f: "V = ⁴⁄₃ · π · r³", s: `V = ⁴⁄₃ · π · ${n(r)}³`, x: V, d: 3 }] },
      Z: { key: "kZ", name: "Zylinder um die Kugel", role: "Radius r, Höhe 2r", cnt: 1, col: "ref",
        calc: [{ t: "Volumen des Zylinders", f: "V = π · r² · 2r", s: `V = π · ${n(r)}² · ${n(2 * r)}`, x: 2 * PI * r ** 3, d: 3 }, { t: "Die Kugel füllt ⅔ davon", f: "V = ⅔ · 2πr³ = ⁴⁄₃πr³", s: `V = ⅔ · ${fmtD(rnd(2 * PI * r ** 3, 3), 3)}`, x: V, d: 3 }] },
      P: { key: "kP", name: "eine kleine Pyramide", role: "Spitze im Mittelpunkt, Höhe h = r", cnt: 1, col: "c1",
        calc: [{ t: "Eine Pyramide", f: "V = ⅓ · G · r", s: "", x: 0, d: 3, noNum: true }, { t: "Alle Grundflächen zusammen sind die Oberfläche", f: "V = ⅓ · O · r = ⅓ · 4πr² · r", s: `V = ⅓ · 4 · π · ${n(r)}² · ${n(r)}`, x: V, d: 3 }],
        note: "Je mehr und je kleiner die Pyramiden sind, desto genauer füllen sie die Kugel." },
    };
  }
  topic({ id: "k-kugel", title: "Kugel", sub: "Oberfläche O = 4πr² · Volumen V = ⁴⁄₃πr³",
    top: `<div class="seg kview"><button data-v="O" aria-pressed="true">🍊 Oberfläche</button><button data-v="V" aria-pressed="false">💧 Volumen: Umfüllen</button><button data-v="P" aria-pressed="false">🔺 Volumen: Pyramiden</button></div>`,
    chipsOn: { r: true, eq: true, lab: true },
    init(T){
      T.r = 4; T.view = "O"; T.pO = 0; T.pV = 0; T.pP = 0;
      const KPRE = [{ l: "📗 Buch", r: 4 }, { l: "🎾 Tennis", r: 3.5 }, { l: "⚽ Fußball", r: 5.5 }, { l: "🏀 Korbball", r: 7 }];
      const A = T.pane("ani");
      const build = () => {
        $$(".kview button", T.sec).forEach(x => x.setAttribute("aria-pressed", x.dataset.v === T.view));
        A.innerHTML = `<div class="kpc"></div>
          <div class="kpre" role="group" aria-label="Alltagsbeispiele">${KPRE.map((p, i) => `<button class="btn" data-kpre="${i}">${p.l}</button>`).join("")}</div>
          <div class="kdims"></div><div class="hnote kinfo"></div><div class="formula kfx"></div><div class="results kres"></div>
          <details><summary>Rechenweg mit diesen Werten</summary><div class="steps kweg"></div></details>`;
        T.ph = T.view === "O"
          ? phaseCtl(T, A.querySelector(".kpc"), { title: "Orangen-Versuch: Schale auf 4 Kreise", names: ["Kugel", "1 Kreis", "2", "3", "4 Kreise"], sym: "🍊", get: () => T.pO, set: v => T.pO = v, speed: 0.7,
              hint: v => v < 0.03 ? "Die Schale hat 4 Farben. Alle Kreise haben denselben Radius r." : v < 3.97 ? `${fmt(v / 4 * 100, 0)} % abgelöst (${fmt(v, 1)} Kreise voll).` : "Ganze Schale = genau 4 Kreise: O = 4 · πr²." })
          : T.view === "V"
          ? phaseCtl(T, A.querySelector(".kpc"), { title: "Umfüllen: Kugel → Zylinder (h = 2r)", names: ["Kugel voll", "umgefüllt"], sym: "💧", get: () => T.pV, set: v => T.pV = v, speed: 0.35,
              hint: v => v < 0.03 ? "Die Kugel ist voll. Der Zylinder passt genau darum (h = 2r)." : v < 0.97 ? "Das Wasser läuft in den Zylinder …" : "Die Kugel füllt genau ⅔ des Zylinders." })
          : phaseCtl(T, A.querySelector(".kpc"), { title: "Kugel in kleine Pyramiden teilen", names: ["Kugel", "zerlegt"], sym: "🔺", get: () => T.pP, set: v => T.pP = v, speed: 0.6,
              hint: v => v < 0.03 ? "Viele kleine Pyramiden. Alle Spitzen im Mittelpunkt." : "Jede Pyramide: Höhe r, Boden auf der Kugeloberfläche." });
        T.dimc = [dimCtl(T, A.querySelector(".kdims"), { name: "r", label: `<span style="color:${col("c4")}">r</span>`, min: 1, max: 10, step: 0.5, get: () => T.r, set: v => T.r = clamp(v, 1, 10), hint: () => "" })];
        A.querySelector(".kinfo").innerHTML = T.view === "O"
          ? "🍊 <b>Versuch:</b> Die Schale einer Orange passt genau auf <b>4 Kreise</b> mit Radius r. Also: <b>O = 4 · πr²</b>."
          : T.view === "V"
          ? `💧 <b>Versuch:</b> Die Kugel füllt genau <b>${F23}</b> des Zylinders (r, h = 2r).<br>V = ${F23} · πr² · 2r = <b>${F43}πr³</b>`
          : `🔺 <b>Idee:</b><ol class="kol"><li>Viele kleine Pyramiden mit Spitze in der Mitte.</li><li>Jede hat Höhe <b>r</b>: V = ${F13} · G · r</li><li>Alle Böden zusammen = Oberfläche 4πr².</li><li>V = ${F13} · 4πr² · r = <b>${F43}πr³</b></li></ol>`;
        T.setChips([{ k: "r", label: "r", col: K.c4 }, { k: "eq", label: "⭕ Äquator", col: K.c1 }, { k: "lab", label: "beschriften", col: K.accent }]);
      };
      T.rebuild = build;
      A.addEventListener("click", e => {
        const pb = e.target.closest("[data-kpre]");
        if (pb){ T.stop(); T.r = KPRE[+pb.dataset.kpre].r; T.update(); }
      });
      T.q(".kview").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; T.view = b.dataset.v; T.stop(); build(); T.update(); });
      build();
      T.calcUI = calcUI(T, T.pane("rech"), { def: () => DEF.kugel, examples: [{ label: "📗 Buch: r = 4", v: { r: 4 } }, { label: "⚽ Fußball: d = 22", v: { d: 22 } }, { label: "🎾 Tennis: d = 6,7", v: { d: 6.7 } }, { label: "V gegeben", v: { V: 1000 } }, { label: "O gegeben", v: { O: 500 } }],
        need: "Gib r, d, O oder V ein.", onResult: R => { if ("r" in R.v) T.r = R.v.r; } });
    },
    update(T){
      if (T.mode !== "rech"){
        T.ph.show(); T.dimc[0].show(T.r);
        const KPRE_R = [4, 3.5, 5.5, 7];
        $$("[data-kpre]", T.pane("ani")).forEach((b, i) => b.setAttribute("aria-pressed", String(Math.abs(T.r - KPRE_R[i]) < 0.05)));
        const R = solve(DEF.kugel, { r: T.r });
        T.pane("ani").querySelector(".kfx").innerHTML = `<div class="gen">Oberfläche</div><div class="cur">O = 4πr² ≈ 4 · π · <b>${SQ(T.r)}</b> ≈ ${fmtD(R.v.O, 2)} cm²</div>
          <div class="gen">Volumen</div><div class="cur">V = ${F43}πr³ ≈ ${F43} · π · <b>${n(T.r)}³</b> ≈ ${fmtD(R.v.V, 3)} cm³</div>`;
        T.pane("ani").querySelector(".kres").innerHTML = resHTML(DEF.kugel, R, "cm", ["d", "O", "V"]);
        T.pane("ani").querySelector(".kweg").innerHTML = wegHTML(DEF.kugel, R, "cm");
      }
      T.cap(T.view === "O" ? "🍊 O = 4 Kreise" : T.view === "V" ? "💧 Kugel = ⅔ Zylinder" : "🔺 Pyramiden mit h = r");
    },
    draw(ctx, W, H, T){
      const r = T.r, I = kugelInfos(r), nums = T.nums, lab = T.chips.lab, polys = [], segs = [], labels = [], lines = [];
      const hl = q => {
        if (q.fi && q.fi.key === T.selKey) q.hl = true;
        else if (q.fi && q.fi.key === T.hoverKey) q.hov = true;
        return q;
      };
      const ft = c => nums ? calcNum(c) : c.f;
      if (T.view === "O"){
        const f = T.pO, c = v3(0, r, 0);
        /* Schale in 4 Farben; abgelöste Teile werden hell (Fruchtfleisch) */
        polys.push(...sphere(r, c, { nb: 16, nl: 32, fi: I.O, g: "kO", cf: (i, j, nb, nl) => { const q = Math.floor(j / (nl / 4)), fr = ((j % (nl / 4)) + 0.5) / (nl / 4);
          return clamp(f - q, 0, 1) >= fr ? { col: "#fde9c4", a: 0.6 } : { col: QC[q], a: 0.85 }; } }));
        for (let k = 0; k < 4; k++){
          const cx = r * 2.6 + (k % 2) * r * 2.25, cz = (k < 2 ? -1 : 1) * r * 1.15, fill = clamp(f - k, 0, 1);
          const ring = circleRing(r, 0, NR).slice(0, NR).map(p => add(p, v3(cx, 0, cz)));
          polys.push({ pts: ring, col: QC[k], a: 0.1, e: ring.map(() => true), lw: 2.5, fi: I.C, sc: col(QC[k], 0.9) });
          if (fill > 0){ const m = Math.max(2, Math.round(NR * fill)), wedge = [v3(cx, 0.001, cz)];
            for (let j = 0; j <= m; j++){ const t = 2 * Math.PI * fill * j / m; wedge.push(v3(cx + r * Math.cos(t), 0.001, cz + r * Math.sin(t))); }
            polys.push({ pts: wedge, col: QC[k], a: 0.8, e: wedge.map(() => false), dz: 0.01, fi: I.C }); }
          if (lab) labels.push({ p: v3(cx, 0, cz), t: nums ? calcNum(I.C.calc[0]) : "π · r²", col: QC[k], size: 17, border: true });
          if (T.chips.r && k === 0) segs.push({ a: v3(cx, 0.01, cz), b: v3(cx + r, 0.01, cz), col: "c4", w: 4, lab: nums ? cmT(r) : "r" });
        }
        if (T.chips.r) segs.push({ a: c, b: v3(r, r, 0), col: "c4", w: 4, lab: nums ? cmT(r) : "r", ends: true });
        if (T.chips.eq !== false){
          lines.push({ pts: circleRing(r * 1.004, r, NR), col: "c1", w: 2.5, dash: [8, 5], a: 0.95 });
          labels.push({ p: v3(-r * 0.25, r, r * 0.2), t: "M", col: "c1", size: 15 });
        }
        if (lab) labels.push({ p: v3(0, 2 * r * 1.12, 0), t: `Kugeloberfläche\n${ft(I.O.calc[0])}`, col: QC[0], size: 18, border: true, head: true });
      } else if (T.view === "V"){
        const f = T.pV, B = ngon(NR, r, Math.PI / 2), yc = 3.65 * r, c = v3(0, yc, 0), L = f * 4 / 3 * r;
        polys.push(...solidPolys(prism(B, 2 * r, { round: true }), { col: "ref", alpha: 0.07 }).map(q => Object.assign(q, { fi: I.Z })));
        if (L > 1e-3) polys.push(...frustumPolys(B, L, 1, { alpha: 0.5, fi: I.V }));
        const ring = ringAt(B, 4 / 3 * r, 1.004); lines.push({ pts: ring.concat([ring[0]]), col: "c1", w: 2, dash: [7, 6] });
        labels.push({ p: v3(-r * 1.15, 4 / 3 * r, r * 0.3), t: "⅔", col: "c1", size: 20 });
        segs.push({ a: v3(r * 1.2, 0, 0), b: v3(r * 1.2, 2 * r, 0), col: "c2", w: 3, lab: nums ? cmT(2 * r) : "2r", ends: true });
        polys.push(...sphere(r, c, { col: "accent", alpha: 0.1, fi: I.V }));
        if (T.chips.eq !== false) lines.push({ pts: circleRing(r * 1.004, yc, NR), col: "c1", w: 2, dash: [7, 5], a: 0.85 });
        const y = capHeight(r, 1 - f); if (y > 0.002 * r) polys.push(...sphereCap(r, c, y).map(q => Object.assign(q, { fi: I.V })));
        if (f > 0.004 && f < 0.996) segs.push({ a: v3(0, yc - r, 0), b: v3(0, L, 0), col: WATER, w: 6 });
        if (T.chips.r) segs.push({ a: c, b: v3(r, yc, 0), col: "c4", w: 4, lab: nums ? cmT(r) : "r", ends: true });
        if (lab){ labels.push({ p: v3(r * 1.25, yc + r * 0.6, 0), t: `Kugel\n${ft(I.V.calc[0])}`, col: WATER, size: 17, head: true, border: true });
          labels.push({ p: v3(-r * 1.3, r * 0.45, -r * 0.3), t: `Zylinder (h = 2r)\n${ft(I.Z.calc[0])}`, col: "ref", size: 17, head: true, border: true }); }
      } else {
        const e = ease(T.pP), nb = 8, nl = 16, c = v3(0, r, 0);
        const P = (i, j) => { const th = Math.PI * i / nb, ph = 2 * Math.PI * j / nl; return add(c, v3(r * Math.sin(th) * Math.cos(ph), -r * Math.cos(th), r * Math.sin(th) * Math.sin(ph))); };
        for (let i = 0; i < nb; i++) for (let j = 0; j < nl; j++){
          const sel = i === nb / 2 && j === 3, u = nrm(sub(P(i + 0.5, j + 0.5), c)), off = mul(u, e * r * (sel ? 1.1 : 0.32));
          const B4 = [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)].map(p => add(p, off)), ap = add(c, off), cl = sel ? "c1" : (i + j) % 2 ? "c3" : "accent";
          polys.push({ pts: B4, col: cl, a: sel ? 0.85 : 0.7, e: [true, true, true, true], lw: sel ? 2.5 : 1, n: u, fi: I.P });
          if (e > 0.02) for (let k = 0; k < 4; k++) polys.push({ pts: [B4[k], B4[(k + 1) % 4], ap], col: cl, a: sel ? 0.55 : 0.12 * e, e: [false, sel, sel], lw: 2, fi: I.P });
          if (sel && e > 0.3){ const bc = avg(B4); segs.push({ a: ap, b: bc, col: "c2", w: 3, dash: [8, 6], lab: nums ? `h = ${cmT(r)}` : "h = r", alpha: clamp((e - 0.3) / 0.3, 0, 1) });
            if (lab) labels.push({ p: add(bc, mul(u, r * 0.35)), t: "V = ⅓ · G · r", col: "c1", size: 17, border: true, alpha: clamp((e - 0.3) / 0.3, 0, 1) }); }
        }
        if (T.chips.r && e < 0.3) segs.push({ a: c, b: v3(r, r, 0), col: "c4", w: 4, lab: nums ? cmT(r) : "r", ends: true });
        if (lab) labels.push({ p: v3(0, -r * (0.2 + 0.35 * e), 0), t: `alle Pyramiden zusammen\n${ft(I.P.calc[1])}`, col: "text", size: 17, head: true, border: true });
      }
      polys.forEach(hl);
      T.C = render(ctx, W, H, T.cam, { polys, segs, labels, lines, floor: floorLines(r * (T.view === "O" ? 2.2 : 1.4), 0, 0.7) });
    },
    key(T, e){ if (e.key === " "){ e.preventDefault(); if (T.view === "O") T.ph.go(T.pO >= 3.99 ? 0 : 4); else if (T.view === "V") T.ph.go(T.pV >= 0.99 ? 0 : 1); else T.ph.go(T.pP >= 0.99 ? 0 : 1); } },
    plenum: T => {
      const set = (view, r, o = {}) => { if (T.view !== view){ T.q(`.kview [data-v="${view}"]`).click(); } T.r = r; if (o.pO !== undefined) T.pO = o.pO; if (o.pV !== undefined) T.pV = o.pV; if (o.pP !== undefined) T.pP = o.pP; };
      return [
        { q: "Kann man eine Kugel wie einen Würfel in ein ebenes Netz aufklappen?", choices: ["ja", "nein"], correct: 1, setup: T => set("O", 4, { pO: 0 }),
          steps: ["Die Kugel ist überall gewölbt.", "Man kann sie nicht glatt aufklappen – eine Orangenschale reißt.", "Deshalb gibt es <b>kein Netz</b>. Die Formel O = 4πr² kommt aus Versuchen."] },
        { q: "Mit der Schale einer Orange belegt man Kreise mit dem Radius der Orange. Wie viele Kreise werden voll?", choices: ["2", "3", "4", "6"], correct: 2, setup: T => set("O", 4, { pO: 0 }),
          steps: ["Seht zu: Jede Farbe der Schale wandert in einen Kreis.", "Die Schale füllt genau <b>4 Kreise</b>.", "Ein Kreis hat den Inhalt πr². Also <b>O = 4πr²</b>."], onStep: (T, s) => { if (s === 1) T.ph.go(4); } },
        { q: "Eine Kugel passt genau in einen Zylinder (Radius r, Höhe 2r). Welchen Teil des Zylinders füllt ihr Wasser?", choices: ["die Hälfte", "⅔", "¾"], correct: 1, setup: T => set("V", 4, { pV: 0 }),
          steps: ["Seht zu: Das Wasser der Kugel läuft in den Zylinder.", "Es füllt <b>⅔</b> des Zylinders.", "V = ⅔ · πr² · 2r = <b>⁴⁄₃πr³</b>"], onStep: (T, s) => { if (s === 1) T.ph.go(1); } },
        { q: "Die Kugel wird in viele kleine Pyramiden zerlegt. Wie hoch ist jede Pyramide?", choices: ["r", "2r", "d"], correct: 0, setup: T => set("P", 4, { pP: 0 }),
          steps: ["Seht zu: Die Pyramiden werden auseinandergezogen.", "Jede Spitze liegt im Mittelpunkt, jede Grundfläche auf der Kugel: Die Höhe ist <b>r</b>.", "V = ⅓ · (alle Grundflächen) · r = ⅓ · 4πr² · r = <b>⁴⁄₃πr³</b>"], onStep: (T, s) => { if (s === 1) T.ph.go(1); } },
        { q: "Der Radius wird <b>verdoppelt</b>. Was passiert mit der Oberfläche?", choices: ["verdoppelt sich", "vervierfacht sich", "verachtfacht sich"], correct: 1, setup: T => set("O", 3, { pO: 4 }),
          steps: ["In O = 4πr² steht r <b>im Quadrat</b>.", "2² = 4: Die Oberfläche wird <b>4-mal</b> so groß."], onStep: (T, s) => { if (s === 1) T.animate(() => T.r, v => T.r = v, 6, 2); } },
        { q: "Der Radius wird <b>verdoppelt</b>. Was passiert mit dem Volumen?", choices: ["verdoppelt sich", "vervierfacht sich", "verachtfacht sich"], correct: 2, setup: T => set("V", 3, { pV: 1 }),
          steps: ["In V = ⁴⁄₃πr³ steht r <b>hoch 3</b>.", "2³ = 2 · 2 · 2 = 8: Das Volumen wird <b>8-mal</b> so groß."], onStep: (T, s) => { if (s === 1) T.animate(() => T.r, v => T.r = v, 6, 2); } },
        { q: "Ein Ball hat den Durchmesser d = 8 cm. Welchen Wert setzt du in die Formel ein?", choices: ["r = 8 cm", "r = 4 cm", "r = 16 cm"], correct: 1, setup: T => set("O", 4, { pO: 0 }),
          steps: ["Die Formeln brauchen den <b>Radius</b> r.", "r = d : 2 = 8 : 2 = 4 cm", "O = 4 · π · 4² ≈ 201,1 cm²"] },
      ];
    },
  });

  /* ================= 2 Körper vergleichen ================= */
  const GAL = {
    wuerfel: { n: "Würfel", ic: "🎲", fam: "p", sh: "quader", d: { a: 4, b: 4, c: 4 }, typ: "Prisma", F: 6, E: 8, K: 12, spitz: "nein", G: "Quadrat", V: "V = a³", alltag: "Spielwürfel, Zuckerwürfel" },
    quader: { n: "Quader", ic: "📦", fam: "p", sh: "quader", d: { a: 5, b: 3, c: 4 }, typ: "Prisma", F: 6, E: 8, K: 12, spitz: "nein", G: "Rechteck", V: "V = a · b · c", alltag: "Schuhkarton, Ziegelstein" },
    prisma: { n: "Dreiecksprisma", ic: "🍫", fam: "p", sh: "prisma", d: { a: 3, b: 4, h: 6 }, typ: "Prisma", F: 5, E: 6, K: 9, spitz: "nein", G: "Dreieck", V: "V = G · h", alltag: "Toblerone, Dachboden" },
    zylinder: { n: "Zylinder", ic: "🥫", fam: "p", sh: "zylinder", d: { r: 3, h: 5 }, typ: "Prisma-artig (rund)", F: 3, E: 0, K: 2, spitz: "nein", G: "Kreis", V: "V = πr²h", alltag: "Dose, Rohr, Kerze" },
    pyramide: { n: "Pyramide", ic: "🏜️", fam: "s", sh: "pyramide", d: { a: 4, h: 6 }, typ: "spitzer Körper", F: 5, E: 5, K: 8, spitz: "ja", G: "Quadrat (oder Vieleck)", V: `V = ${F13}Gh`, alltag: "Pyramiden, Zeltdach, Kirchturm" },
    kegel: { n: "Kegel", ic: "🍦", fam: "s", sh: "kegel", d: { r: 2, h: 5 }, typ: "spitzer Körper (rund)", F: 2, E: "1 Spitze", K: 1, spitz: "ja", G: "Kreis", V: `V = ${F13}πr²h`, alltag: "Eistüte, Pylone, Trichter" },
    kugel: { n: "Kugel", ic: "⚽", fam: "k", sh: null, d: { r: 3 }, typ: "rund, ohne Kante", F: 1, E: 0, K: 0, spitz: "nein", G: "–", V: `V = ${F43}πr³`, alltag: "Ball, Globus, Murmel" },
  };
  topic({ id: "k-vergleich", title: "Körper vergleichen", sub: "Prismen: Grund- und Deckfläche (V = G·h). Spitze Körper: V = ⅓·G·h.", modes: ["ani", "ple"],
    chipsOn: { lab: true },
    init(T){
      T.k = "pyramide"; T.p = 2; T.cmp = false;
      const A = T.pane("ani");
      const btn = k => `<button class="btn" data-g="${k}"><span class="ic">${GAL[k].ic}</span>${GAL[k].n}</button>`;
      A.innerHTML = `<div class="kgal">
          <span class="kgl">Prismen &amp; Zylinder · V = G · h</span>${["wuerfel", "quader", "prisma", "zylinder"].map(btn).join("")}
          <span class="kgl">Spitze Körper · V = ⅓ · G · h</span>${["pyramide", "kegel"].map(btn).join("")}
          <span class="kgl">Kugel · V = ⁴⁄₃πr³</span>${btn("kugel")}
        </div>
        <div class="kcmp-row"><button class="btn" data-cmp="1" aria-pressed="false">⚖️ Direktvergleich (1 : ⅓)</button></div>
        <div class="kpc"></div><div class="kprop"></div>
        <div class="hnote ktap">👆 Tippe auf eine Fläche im Bild für Form &amp; Formel.</div>
        <details><summary>Prismen und spitze Körper</summary><div class="steps"><p><b>Prismen</b> (Quader, Würfel, Dreiecksprisma) und <b>Zylinder</b>: Grund- und Deckfläche sind gleich und parallel. <b>V = G · h</b></p>
        <p><b>Spitze Körper</b> (Pyramide, Kegel): nur eine Grundfläche, oben eine Spitze. <b>V = ${F13} · G · h</b>.</p><p>Die <b>Kugel</b> hat keine Ecken und keine Kanten.</p></div></details>`;
      T.ph = phaseCtl(T, A.querySelector(".kpc"), { get: () => T.p, set: v => T.p = v });
      A.querySelector(".kgal").addEventListener("click", e => { const b = e.target.closest("[data-g]"); if (b){ T.k = b.dataset.g; T.stop(); T.p = 2; T.update(); } });
      A.querySelector("[data-cmp]").addEventListener("click", () => { T.cmp = !T.cmp; T.stop(); T.p = 2; T.update(); });
      T.setChips([{ k: "lab", label: "Flächen", col: K.accent }]);
    },
    update(T){
      const g = GAL[T.k];
      if (g.sh){ const sh = SHAPES[g.sh], data = shapeData(sh, g.d);
        const cnt = {}; Object.keys(data.F).forEach(k => { const I = data.F[k]; cnt[I.name] = (cnt[I.name] || 0) + 1; });
        T.flist = Object.keys(cnt).map(k => `${cnt[k]} × ${k}`).join(", "); } else T.flist = "1 gewölbte Fläche";
      $$(".kgal [data-g]", T.sec).forEach(b => b.setAttribute("aria-pressed", b.dataset.g === T.k));
      const cb = T.q("[data-cmp]"); if (cb) cb.setAttribute("aria-pressed", String(!!T.cmp));
      T.ph.show(); T.q(".kpc").hidden = !g.sh || !!T.cmp;
      if (T.cmp){
        const isRound = T.k === "kegel" || T.k === "zylinder";
        const isBall = T.k === "kugel";
        T.q(".kprop").innerHTML = isBall
          ? `<table class="wt kt"><tr><th colspan="2">⚖️ Zylinder (h = 2r) vs. Kugel</th></tr><tr><td>Zylinder</td><td>V = πr² · 2r = <b>2πr³</b></td></tr><tr><td>Kugel</td><td>V = ⅔ · V<sub>Zylinder</sub> = <b>${F43}πr³</b></td></tr><tr><td>Merke</td><td>Die Kugel füllt <b>⅔</b> des Zylinders.</td></tr></table>`
          : isRound
          ? `<table class="wt kt"><tr><th colspan="2">⚖️ Zylinder vs. Kegel (gleich groß)</th></tr><tr><td>Zylinder</td><td>V = <b>πr²h</b> (voll)</td></tr><tr><td>Kegel</td><td>V = <b>${F13}πr²h</b> (ein Drittel)</td></tr><tr><td>Merke</td><td>3 Kegel = 1 Zylinder.</td></tr></table>`
          : `<table class="wt kt"><tr><th colspan="2">⚖️ Quader/Prisma vs. Pyramide</th></tr><tr><td>Prisma</td><td>V = <b>G · h</b> (voll)</td></tr><tr><td>Pyramide</td><td>V = <b>${F13} · G · h</b> (ein Drittel)</td></tr><tr><td>Merke</td><td>3 Pyramiden = 1 Prisma.</td></tr></table>`;
        T.cap(`⚖️ Direktvergleich: ${isBall ? "Zylinder vs. Kugel (⅔)" : isRound ? "Zylinder vs. Kegel (1 : ⅓)" : "Prisma vs. Pyramide (1 : ⅓)"}`);
      } else {
        T.q(".kprop").innerHTML = `<table class="wt kt"><tr><th colspan="2">${g.ic} ${g.n}</th></tr><tr><td>Art</td><td>${g.typ}</td></tr><tr><td>Flächen</td><td>${g.F}: ${T.flist}</td></tr><tr><td>Ecken</td><td>${g.E}</td></tr><tr><td>Kanten</td><td>${g.K}</td></tr>
          <tr><td>Spitze</td><td>${g.spitz}</td></tr><tr><td>Grundfläche</td><td>${g.G}</td></tr><tr><td>Volumen</td><td>${g.V}</td></tr><tr><td>Im Alltag</td><td>${g.alltag}</td></tr></table>`;
        T.cap(`${g.ic} ${g.n}${g.sh ? (T.p < 0.05 ? " · Einzelflächen" : T.p < 1.03 ? " · Netz" : "") : " · hat kein Netz"}`);
      }
    },
    draw(ctx, W, H, T){
      const g = GAL[T.k], hl = q => {
        if (q.fi && q.fi.key === T.selKey) q.hl = true;
        else if (q.fi && q.fi.key === T.hoverKey) q.hov = true;
        return q;
      };
      if (T.cmp){
        const polys = [], labels = [];
        if (T.k === "kugel"){
          const r = 3, off = r * 1.45, B = ngon(NR, r, Math.PI / 2);
          polys.push(...movePolys(solidPolys(prism(B, 2 * r, { round: true }), { col: "ref", alpha: 0.45 }), v3(-off, 0, 0)));
          polys.push(...sphere(r, v3(off, r, 0), { col: "accent", alpha: 0.72 }));
          if (T.chips.lab){
            labels.push({ p: v3(-off, 2 * r + 0.8, 0), t: "Zylinder (h = 2r)\nV = 2πr³", col: "ref", size: 17, border: true, head: true });
            labels.push({ p: v3(off, 2 * r + 0.8, 0), t: "Kugel\nV = ⅔ · V_Z = ⁴⁄₃πr³", col: "accent", size: 17, border: true, head: true });
          }
          T.C = render(ctx, W, H, T.cam, { polys, labels, floor: floorLines(r * 2.5, 0, 0.75) }); return;
        }
        const isRound = T.k === "kegel" || T.k === "zylinder";
        if (isRound){
          const r = 2.5, h = 6, off = r * 1.55, B = ngon(NR, r, Math.PI / 2);
          polys.push(...movePolys(solidPolys(prism(B, h, { round: true }), { col: "ref", alpha: 0.48 }), v3(-off, 0, 0)));
          polys.push(...movePolys(solidPolys(pyramid(B, h, { round: true }), { col: "accent", alpha: 0.68 }), v3(off, 0, 0)));
          if (T.chips.lab){
            labels.push({ p: v3(-off, h + 0.85, 0), t: "Zylinder\nV = πr²h (1×)", col: "ref", size: 17, border: true, head: true });
            labels.push({ p: v3(off, h + 0.85, 0), t: "Kegel\nV = ⅓πr²h (⅓×)", col: "accent", size: 17, border: true, head: true });
          }
          T.C = render(ctx, W, H, T.cam, { polys, labels, floor: floorLines(r * 2.5, 0, 0.75) }); return;
        }
        const a = 4, h = 6, off = a * 0.9, B = ngon(4, a / Math.SQRT2, Math.PI / 4);
        polys.push(...movePolys(solidPolys(prism(B, h), { col: "ref", alpha: 0.48 }), v3(-off, 0, 0)));
        polys.push(...movePolys(solidPolys(pyramid(B, h), { col: "accent", alpha: 0.68 }), v3(off, 0, 0)));
        if (T.chips.lab){
          labels.push({ p: v3(-off, h + 0.85, 0), t: "Prisma\nV = G · h (1×)", col: "ref", size: 17, border: true, head: true });
          labels.push({ p: v3(off, h + 0.85, 0), t: "Pyramide\nV = ⅓ · G · h (⅓×)", col: "accent", size: 17, border: true, head: true });
        }
        T.C = render(ctx, W, H, T.cam, { polys, labels, floor: floorLines(a * 1.9, 0, 0.75) }); return;
      }
      if (!g.sh){ const I = kugelInfos(g.d.r).O; I.name = "Kugel"; I.col = "accent";
        const polys = sphere(g.d.r, v3(0, g.d.r, 0), { col: "accent", alpha: 0.75, fi: I }).map(hl);
        T.C = render(ctx, W, H, T.cam, { polys, labels: T.chips.lab ? [{ p: v3(0, g.d.r * 2.25, 0), t: "Kugel: nur eine gewölbte Fläche\nkein Netz", col: "accent", size: 17, border: true }] : [], floor: floorLines(g.d.r * 1.4, 0, 0.75) }); return; }
      const sh = SHAPES[g.sh], data = shapeData(sh, g.d), { polys } = netPolys(data.S, T.p);
      polys.forEach(q => { q.col = data.FC[q.g]; q.fi = data.F[q.g]; hl(q); });
      let labels = [], segs = [];
      if (T.chips.lab){ const fl = faceLabels(polys, data, T.p, { nums: T.nums, edges: T.nums, text: I => I.name, size: 17 }); labels = fl.labels; segs = fl.segs; }
      const floorA = ease((T.p - 1.35) / 0.5);
      const fR = Math.max(...sh.base(g.d).map(([x, z]) => Math.hypot(x, z))) * 1.35;
      T.C = render(ctx, W, H, Object.assign({}, T.cam, { pitch: T.cam.pitch + (1.15 - T.cam.pitch) * (1 - ease(T.p - 1)) }), { polys, labels, segs, floor: floorA > 0.02 ? floorLines(fR, 0, floorA) : null });
    },
    plenum: T => {
      const pick = k => { T.k = k; T.p = 2; };
      return [
        { q: "Welche Körper haben eine <b>Spitze</b>?", choices: ["Pyramide und Kegel", "Zylinder und Kegel", "Prisma und Pyramide"], correct: 0, setup: () => pick("kegel"),
          steps: ["Pyramide: Die Seitenflächen treffen sich oben in einer Spitze.", "Kegel: Der Mantel läuft oben in einer Spitze zusammen.", "Beide heißen <b>spitze Körper</b>."] },
        { q: "Welcher Körper hat <b>keine Ecke und keine Kante</b>?", choices: ["Zylinder", "Kegel", "Kugel"], correct: 2, setup: () => pick("kugel"),
          steps: ["Zylinder: 2 Kanten (oben und unten).", "Kegel: 1 Kante und eine Spitze.", "Die <b>Kugel</b> ist überall rund: keine Ecke, keine Kante."] },
        { q: "Eine Eistüte hat die Form eines …", choices: ["Zylinders", "Kegels", "Prismas"], correct: 1, setup: () => pick("kegel"), steps: ["Unten spitz, oben ein Kreis.", "Das ist ein <b>Kegel</b>."] },
        { q: "Ein Zelt mit quadratischem Boden und einer Spitze in der Mitte ist eine …", choices: ["Pyramide", "Prisma", "Kegel"], correct: 0, setup: () => pick("pyramide"), steps: ["Quadrat als Grundfläche, vier Dreiecke als Seitenflächen.", "Das ist eine <b>quadratische Pyramide</b>."] },
        { q: "Pyramide und Prisma haben die gleiche Grundfläche G und die gleiche Höhe h. Wie verhalten sich die Volumen?", choices: ["gleich groß", "Pyramide = ½ Prisma", "Pyramide = ⅓ Prisma"], correct: 2, setup: () => pick("pyramide"),
          steps: ["Prisma: V = G · h.", "Pyramide: V = ⅓ · G · h.", "Die Pyramide hat nur <b>ein Drittel</b> des Volumens."] },
        { q: "Wie viele Ecken, Kanten und Flächen hat eine quadratische Pyramide?", setup: () => pick("pyramide"),
          steps: ["Ecken: 4 unten + 1 Spitze = <b>5</b>", "Kanten: 4 unten + 4 zur Spitze = <b>8</b>", "Flächen: 1 Quadrat + 4 Dreiecke = <b>5</b>"] },
      ];
    },
  });

  const STEPS = {
    qua: [
      d => `Zeichne die <b>vordere Fläche</b> als Rechteck in wahrer Größe: a = ${fmt(d.a)} cm breit (${fmt(d.a * 2)} Kästchen), c = ${fmt(d.c)} cm hoch (${fmt(d.c * 2)} Kästchen).`,
      d => `Zeichne die Kanten <b>nach hinten</b> an den drei sichtbaren Ecken: schräg und <b>halb so lang</b>. b = ${fmt(d.b)} cm → diagonal durch ${fmt(d.b)} Kästchen.`,
      d => `Verbinde die Enden: Das gibt die <b>obere</b> und die <b>rechte</b> Fläche.`,
      d => `Die Ecke hinten unten links ist verdeckt. Ihre drei Kanten zeichnest du <b>gestrichelt</b>. Beim Würfel gilt a = b = c.`,
    ],
    pri: [
      d => `Zeichne die <b>vordere Kathete</b> a = ${fmt(d.a)} cm waagerecht: ${fmt(d.a * 2)} Kästchen.`,
      d => `Die Kathete b = ${fmt(d.b)} cm läuft <b>nach hinten</b> (rechter Winkel vorne links): schräg und halb so lang, diagonal durch ${fmt(d.b)} Kästchen. Verbinde zur Hypotenuse.`,
      d => `Zeichne an allen drei Ecken die <b>Höhe</b> h = ${fmt(d.h)} cm senkrecht nach oben (${fmt(d.h * 2)} Kästchen, wahre Länge).`,
      d => `Verbinde oben zur <b>Deckfläche</b>. Die Grundfläche unten und die hintere Höhe sind verdeckt: <b>gestrichelt</b>.`,
    ],
    zyl: [
      d => `Zeichne den <b>Durchmesser</b> d = 2r = ${fmt(2 * d.r)} cm waagerecht (${fmt(4 * d.r)} Kästchen). Markiere den Mittelpunkt <b>M</b>.`,
      d => `Skizziere den <b>Grundkreis als Ellipse</b>: so breit wie der Durchmesser, aber nur <b>halb so hoch</b>.`,
      d => `Trage die <b>Höhe</b> h = ${fmt(d.h)} cm senkrecht über M ab (${fmt(d.h * 2)} Kästchen). Zeichne dort die <b>Deckfläche</b> als gleiche Ellipse.`,
      d => `Verbinde links und rechts mit <b>senkrechten Linien</b>. Sie berühren die Ellipsen ganz außen.`,
      d => `Der <b>hintere Bogen</b> der Grundfläche ist verdeckt: <b>gestrichelt</b>.`,
    ],
    pyr: [
      d => `Zeichne die <b>vordere Grundkante</b> a = ${fmt(d.a)} cm waagerecht: ${fmt(d.a * 2)} Kästchen.`,
      d => `Zeichne die Kanten <b>nach hinten</b>: schräg (diagonal durch die Kästchen) und <b>halb so lang</b>: diagonal durch ${fmt(d.a)} Kästchen.`,
      d => `Verbinde zur <b>hinteren Kante</b>. Verdeckte Kanten zeichnest du <b>gestrichelt</b>.`,
      d => `Zeichne die <b>Diagonalen</b> der Grundfläche. Ihr Schnittpunkt ist der Mittelpunkt <b>M</b>.`,
      d => `Trage die <b>Höhe</b> h = ${fmt(d.h)} cm senkrecht über M ab (${fmt(d.h * 2)} Kästchen, wahre Länge). Das ist die Spitze <b>S</b>.`,
      d => `Verbinde S mit allen Ecken. Die <b>verdeckte</b> Kante zur hinteren linken Ecke wird gestrichelt.`,
    ],
    keg: [
      d => `Zeichne den <b>Durchmesser</b> 2r = ${fmt(2 * d.r)} cm waagerecht (${fmt(4 * d.r)} Kästchen). Markiere den Mittelpunkt <b>M</b>.`,
      d => `Skizziere den <b>Grundkreis als Ellipse</b>: so breit wie der Durchmesser, aber nur <b>halb so hoch</b> (r = ${fmt(d.r)} cm).`,
      d => `Trage die <b>Höhe</b> h = ${fmt(d.h)} cm senkrecht über M ab (${fmt(d.h * 2)} Kästchen). Das ist die Spitze <b>S</b>.`,
      d => `Zeichne die beiden <b>Mantellinien</b> von S an die Ellipse. Sie <b>berühren</b> die Ellipse links und rechts.`,
      d => `Der <b>hintere Bogen</b> zwischen den Berührpunkten ist verdeckt: <b>gestrichelt</b>.`,
    ],
  };
  /* ================= 3 Schrägbild von Pyramide und Kegel ================= */
  const SB = { qua: { n: "Quader (Würfel)", dims: [["a", 1, 8, "c3"], ["b", 1, 8, "c1"], ["c", 1, 8, "c2"]], intro: d => `Wiederholung: ein Quader mit a = ${fmt(d.a)} cm, b = ${fmt(d.b)} cm und c = ${fmt(d.c)} cm.` },
    pri: { n: "Dreiecksprisma", dims: [["a", 1, 8, "c3"], ["b", 1, 8, "c3"], ["h", 1, 8, "c2"]], intro: d => `Wiederholung: ein Prisma mit rechtwinkligem Dreieck (a = ${fmt(d.a)} cm, b = ${fmt(d.b)} cm) und h = ${fmt(d.h)} cm.` },
    zyl: { n: "Zylinder", dims: [["r", 1, 5, "c4"], ["h", 1, 8, "c2"]], intro: d => `Wiederholung: ein Zylinder mit r = ${fmt(d.r)} cm und h = ${fmt(d.h)} cm.` },
    pyr: { n: "Pyramide", dims: [["a", 1, 8, "c3"], ["h", 1, 10, "c2"]], intro: d => `Gezeichnet wird eine quadratische Pyramide mit a = ${fmt(d.a)} cm und h = ${fmt(d.h)} cm.` },
    keg: { n: "Kegel", dims: [["r", 1, 5, "c4"], ["h", 1, 10, "c2"]], intro: d => `Gezeichnet wird ein Kegel mit r = ${fmt(d.r)} cm und h = ${fmt(d.h)} cm.` } };
  topic({ id: "k-schraeg", title: "Schrägbilder", sub: "Wiederholung & neu: Pyramide und Kegel. Karopapier: 1 cm = 2 Kästchen.", flat: true, modes: ["ani", "ple"],
    top: `<div class="kgal kschr"><span class="kgl">Wiederholung</span><button class="btn" data-v="qua">▭ Quader</button><button class="btn" data-v="pri">◺ Prisma</button><button class="btn" data-v="zyl">◯ Zylinder</button>
      <span class="kgl">Neu</span><button class="btn" data-v="pyr" aria-pressed="true">△ Pyramide</button><button class="btn" data-v="keg">▲ Kegel</button></div>`,
    init(T){
      T.k = "pyr"; T.step = 0; T.prog = 1; T.d = { qua: { a: 4, b: 3, c: 3 }, pri: { a: 4, b: 3, h: 4 }, zyl: { r: 2, h: 4 }, pyr: { a: 4, h: 5 }, keg: { r: 3, h: 6 } };
      const A = T.pane("ani");
      A.innerHTML = `<div class="ptop"><button class="btn" data-s="-1" aria-label="Schritt zurück">◀</button><span class="kstn"></span><button class="btn" data-s="1" aria-label="nächster Schritt">▶</button></div>
        <div class="ksteps-bar" role="group" aria-label="Schritte direkt wählen"></div>
        <div class="ctext kstx"></div><div class="row"><button class="btn primary" data-s="play">▶ Alle Schritte zeigen</button><button class="btn" data-s="0">↺ Von vorn</button></div><div class="kdims"></div>
        <div class="hnote">✏️ <b>4 Regeln fürs Schrägbild</b><br>• Nach hinten: <b>schräg</b> &amp; <b>halb so lang</b>.<br>• Breite &amp; Höhe: <b>wahre Länge</b>.<br>• Verdeckt: <b>gestrichelt</b>.<br>• Kreis: <b>Ellipse</b> (halb so hoch).</div>`;
      const dims = () => { const box = A.querySelector(".kdims"); box.innerHTML = "";
        const d = T.d[T.k], ks = SB[T.k].dims;
        T.dimc = ks.map(([k, mn, mx, c]) => dimCtl(T, box, { name: k, label: `<span style="color:${col(c)}">${k}</span>`, min: mn, max: mx, step: 0.5, get: () => d[k], set: v => d[k] = clamp(v, mn, mx), hint: () => `${fmt(d[k])} cm = ${fmt(d[k] * 2)} Kästchen` })); };
      T.dims = dims; dims();
      const setPlay = on => {
        T._sbPlaying = !!on;
        const pb = A.querySelector('[data-s="play"]');
        if (pb){ pb.textContent = on ? "⏸ Stopp" : "▶ Alle Schritte zeigen"; pb.setAttribute("aria-pressed", String(!!on)); }
      };
      T._sbPlay = setPlay;
      const go = s => { T.stop(); T.step = clamp(s, 0, STEPS[T.k].length); T.prog = 0; T.animate(() => T.prog, v => T.prog = v, 1, 1.3); T.update(); };
      T.go = go;
      A.addEventListener("click", e => {
        const jp = e.target.closest("[data-jump]");
        if (jp){ go(+jp.dataset.jump); return; }
        const b = e.target.closest("[data-s]"); if (!b) return; const s = b.dataset.s;
        if (s === "play"){
          if (T._sbPlaying){ T.stop(); return; }
          T.stop(); T.step = 0; setPlay(true);
          const next = () => {
            if (!T._sbPlaying) return;
            if (T.step < STEPS[T.k].length){
              T.step++; T.prog = 0;
              T.animate(() => T.prog, v => T.prog = v, 1, 0.8, () => {
                if (!T._sbPlaying) return;
                if (T.step < STEPS[T.k].length) T._sbTimer = setTimeout(() => { T._sbTimer = 0; if (T.visible && T._sbPlaying && !T.anim) next(); }, 500);
                else setPlay(false);
              });
              T.update();
            } else setPlay(false);
          };
          next();
        }
        else if (s === "0") go(0); else go(T.step + +s); });
      T.q(".kschr").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; T.k = b.dataset.v; $$(".kschr button", T.sec).forEach(x => x.setAttribute("aria-pressed", x === b)); T.stop(); T.step = 0; T.prog = 1; dims(); T.update(); });
    },
    update(T){
      const L = STEPS[T.k]; T.dimc.forEach((c, i) => c.show(T.d[T.k][SB[T.k].dims[i][0]]));
      T.q(".kstn").textContent = T.step ? `Schritt ${T.step} von ${L.length}` : "Start";
      const bar = T.q(".ksteps-bar");
      if (bar){
        bar.innerHTML = [`<button class="btn${T.step > 0 ? " is-done" : ""}" data-jump="0" aria-pressed="${T.step === 0}">Start</button>`]
          .concat(L.map((_, i) => { const n = i + 1; return `<button class="btn${T.step > n ? " is-done" : ""}" data-jump="${n}" aria-pressed="${T.step === n}">${n}</button>`; })).join("");
      }
      const d = T.d[T.k];
      T.q(".kstx").innerHTML = T.step ? L[T.step - 1](d) : SB[T.k].intro(d) + " Tippe auf ▶ oder auf eine Schritt-Nummer.";
      T.cap(`✏️ ${SB[T.k].n}${T.step ? ` · Schritt ${T.step}` : ""}`);
    },
    draw(ctx, W, H, T){ drawSchraeg(ctx, W, H, T); },
    key(T, e){ if (e.key === "ArrowRight" || e.key === " "){ e.preventDefault(); T.go(T.step + 1); } if (e.key === "ArrowLeft") T.go(T.step - 1); },
    plenum: T => {
      const set = (k, step) => { if (T.k !== k) T.q(`.kschr [data-v="${k}"]`).click(); T.step = step; T.prog = 1; };
      return [
        { q: "Wie zeichnet man im Schrägbild Kanten, die <b>nach hinten</b> laufen?", choices: ["schräg und halb so lang", "senkrecht und doppelt so lang", "waagerecht in wahrer Länge"], correct: 0, setup: () => set("pyr", 2),
          steps: ["Nach hinten laufende Kanten zeichnet man <b>schräg</b> (diagonal durch die Kästchen).", "Sie werden <b>halb so lang</b> gezeichnet.", "Beispiel: 4 cm nach hinten → diagonal durch 4 Kästchen."] },
        { q: "Wiederholung Quader: Welche Fläche zeichnet man in <b>wahrer Größe</b>?", choices: ["die vordere Fläche", "die obere Fläche", "die rechte Fläche"], correct: 0, setup: () => set("qua", 1),
          steps: ["Die vordere Fläche liegt genau zu uns hin.", "Sie wird als Rechteck in <b>wahrer Größe</b> gezeichnet.", "Obere und rechte Fläche werden schräg und verkürzt."], onStep: (T, s) => { if (s === 2) T.go(4); } },
        { q: "Wiederholung Zylinder: Welche Linien sieht man am Mantel?", choices: ["zwei senkrechte Linien außen", "eine Linie in der Mitte", "keine Linie"], correct: 0, setup: () => set("zyl", 3),
          steps: ["Grund- und Deckfläche werden Ellipsen.", "Links und rechts verbinden <b>senkrechte Linien</b> die Ellipsen.", "Der hintere Bogen unten ist verdeckt: gestrichelt."], onStep: (T, s) => { if (s === 2) T.go(5); } },
        { q: "Wie zeichnet man <b>verdeckte</b> Kanten?", choices: ["gar nicht", "gestrichelt", "dicker"], correct: 1, setup: () => set("pyr", 6), steps: ["Man sieht sie nicht, aber sie gehören zum Körper.", "Man zeichnet sie <b>gestrichelt</b>."] },
        { q: "Wo steht die Höhe h einer quadratischen Pyramide auf der Grundfläche?", choices: ["an einer Ecke", "im Schnittpunkt der Diagonalen", "in der Mitte einer Kante"], correct: 1, setup: () => set("pyr", 3),
          steps: ["Zeichnet die beiden Diagonalen der Grundfläche.", "Ihr Schnittpunkt ist der Mittelpunkt M.", "Dort steht die Höhe <b>senkrecht</b> nach oben."], onStep: (T, s) => { if (s === 1) T.go(4); if (s === 3) T.go(5); } },
        { q: "Die Höhe h = 5 cm. Wie lang zeichnest du sie im Schrägbild?", choices: ["2,5 cm", "5 cm", "10 cm"], correct: 1, setup: () => set("pyr", 4),
          steps: ["Die Höhe läuft nicht nach hinten, sondern nach oben.", "Sie wird in <b>wahrer Länge</b> gezeichnet: 5 cm = 10 Kästchen."], onStep: (T, s) => { if (s === 1) T.go(5); } },
        { q: "Wie sieht der Grundkreis eines Kegels im Schrägbild aus?", choices: ["wie ein Kreis", "wie eine Ellipse (flaches Oval)", "wie ein Quadrat"], correct: 1, setup: () => set("keg", 1),
          steps: ["Wir schauen schräg von oben auf den Kreis.", "Er wirkt flach gedrückt: eine <b>Ellipse</b>.", "Breite 2r, Höhe nur r."], onStep: (T, s) => { if (s === 1) T.go(2); } },
        { q: "Welcher Teil des Grundkreises ist beim Kegel verdeckt?", choices: ["der vordere Bogen", "der hintere Bogen", "nichts"], correct: 1, setup: () => set("keg", 4),
          steps: ["Die Mantellinien berühren die Ellipse links und rechts.", "Der <b>hintere Bogen</b> dazwischen ist vom Mantel verdeckt.", "Man zeichnet ihn gestrichelt."], onStep: (T, s) => { if (s === 1) T.go(5); } },
      ];
    },
  });
  function drawSchraeg(ctx, W, H, T){
    const d = T.d[T.k], st = T.step, pr = ease(T.prog);
    /* Karopapier: Maße in Kästchen (1 cm = 2 Kästchen) */
    const cw = { pyr: 3 * d.a, keg: 4 * d.r, zyl: 4 * d.r, qua: 2 * d.a + d.b, pri: Math.max(2 * d.a, d.b) }[T.k],
      ch = { pyr: Math.max(d.a, d.a / 2 + 2 * d.h), keg: d.r + 2 * d.h, zyl: 2 * d.r + 2 * d.h, qua: 2 * d.c + d.b, pri: d.b + 2 * d.h }[T.k];
    const s = Math.max(6, Math.min((W - 30) / (cw + 8), (H - 30) / (ch + 6)));
    const cols = Math.floor(W / s), rows = Math.floor(H / s), ox = (W - cols * s) / 2, oy = (H - rows * s) / 2;
    const placer = typeof createLabelPlacer === "function" ? createLabelPlacer(W, H, 5) : null;
    if (placer) placer.add(0, 0, Math.min(340, W * 0.45), 54);
    ctx.save(); ctx.fillStyle = K.bg || "#0c1013"; ctx.fillRect(0, 0, W, H);
    /* Authentisches Matheheft-Karopapier: feine 0,5-cm-Linien + stärkere 1-cm-Linien */
    ctx.strokeStyle = K.grid || "rgba(160,200,255,.11)"; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 0; i <= cols; i++){ if (i % 2 === 0) continue; const x = Math.round(ox + i * s) + .5; ctx.moveTo(x, oy); ctx.lineTo(x, oy + rows * s); }
    for (let j = 0; j <= rows; j++){ if (j % 2 === 0) continue; const y = Math.round(oy + j * s) + .5; ctx.moveTo(ox, y); ctx.lineTo(ox + cols * s, y); }
    ctx.stroke();
    ctx.strokeStyle = col("text", 0.14); ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 0; i <= cols; i += 2){ const x = Math.round(ox + i * s) + .5; ctx.moveTo(x, oy); ctx.lineTo(x, oy + rows * s); }
    for (let j = 0; j <= rows; j += 2){ const y = Math.round(oy + j * s) + .5; ctx.moveTo(ox, y); ctx.lineTo(ox + cols * s, y); }
    ctx.stroke();
    /* Maßstabs-Legende unten links */
    const lx0 = ox + s, ly0 = oy + (rows - 1) * s;
    ctx.strokeStyle = col("c1", 0.85); ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(lx0, ly0 - 5); ctx.lineTo(lx0, ly0); ctx.lineTo(lx0 + 2 * s, ly0); ctx.lineTo(lx0 + 2 * s, ly0 - 5); ctx.stroke();
    label(ctx, "1 cm = 2 Kästchen", lx0 + 2 * s + 74, ly0 - 6, "c1", { size: 13, W, H });
    /* Ursprung: unten links, auf Kästchen ausgerichtet */
    const gx = Math.round((cols - cw) / 2), gy = Math.round((rows + ch) / 2);
    const X = k => ox + (gx + k) * s, Y = k => oy + (gy - k) * s;
    const seg = (p, q, c, o = {}) => {
      const t = o.t ?? 1; if (t <= 0) return;
      const ex = X(p[0] + (q[0] - p[0]) * t), ey = Y(p[1] + (q[1] - p[1]) * t);
      const drawing = t > 0.01 && t < 0.995;
      if (drawing){
        ctx.strokeStyle = col("c1", 0.4); ctx.lineWidth = (o.w || 4) + 6; ctx.setLineDash([]); ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(X(p[0]), Y(p[1])); ctx.lineTo(ex, ey); ctx.stroke();
      }
      ctx.strokeStyle = col(c); ctx.lineWidth = o.w || 4; ctx.setLineDash(o.dash ? [s * 0.45, s * 0.3] : []); ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(X(p[0]), Y(p[1])); ctx.lineTo(ex, ey); ctx.stroke(); ctx.setLineDash([]);
      if (drawing){
        ctx.fillStyle = col("c1"); ctx.beginPath(); ctx.arc(ex, ey, 5.5, 0, 7); ctx.fill();
        ctx.strokeStyle = K.bg || "#0c1013"; ctx.lineWidth = 1.5; ctx.stroke();
      }
    };
    const pt = (p, name, c, dx = 0, dy = 0) => { ctx.fillStyle = col(c); ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), 5, 0, 7); ctx.fill(); if (name) label(ctx, name, X(p[0]) + dx, Y(p[1]) + dy, c, { size: 20, W, H, placer }); };
    const tt = k => st > k ? 1 : st === k ? pr : 0;   // Fortschritt von Schritt k (1-basiert)
    const ellC = (Mx, My, ea, eb, t0, t1, c, o = {}) => { ctx.strokeStyle = col(c); ctx.lineWidth = o.w || 4; ctx.setLineDash(o.dash ? [s * 0.45, s * 0.3] : []); ctx.beginPath();
      for (let i = 0; i <= 60; i++){ const t = t0 + (t1 - t0) * i / 60, x = X(Mx + ea * Math.cos(t)), y = Y(My + eb * Math.sin(t)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.setLineDash([]); };
    if (T.k === "qua"){
      const a = d.a * 2, b = d.b, c = d.c * 2, A = [0, 0], B = [a, 0], C = [a + b, b], D = [b, b], E = [0, c], F = [a, c], G = [a + b, b + c], Hh = [b, b + c];
      if (st >= 1){ [[A, B], [B, F], [F, E], [E, A]].forEach(([p, q]) => seg(p, q, "text", { t: tt(1) }));
        label(ctx, `a = ${fmt(d.a)} cm`, (X(0) + X(a)) / 2, Y(0) + 26, "c3", { size: 19, W, H, placer }); label(ctx, `c = ${fmt(d.c)} cm`, X(0) - 64, Y(c / 2), "c2", { size: 19, W, H, placer }); }
      if (st >= 2){ [[B, C], [F, G], [E, Hh]].forEach(([p, q]) => seg(p, q, "text", { t: tt(2) })); if (tt(2) > 0.9) label(ctx, `b: ${fmt(b)} Kästchen schräg`, X(a + b / 2) + 80, Y(b / 2), "c1", { size: 17, W, H, placer }); }
      if (st >= 3){ seg(C, G, "text", { t: tt(3) }); seg(G, Hh, "text", { t: tt(3) }); }
      if (st >= 4){ [[A, D], [D, C], [D, Hh]].forEach(([p, q]) => seg(p, q, "text", { t: tt(4), w: 3, dash: true })); }
    } else if (T.k === "pri"){
      const a = d.a * 2, b = d.b, h = d.h * 2, A = [0, 0], B = [a, 0], C = [b, b], A2 = [0, h], B2 = [a, h], C2 = [b, b + h], hid = st >= 4;
      if (st >= 1){ seg(A, B, "text", { t: tt(1) }); label(ctx, `a = ${fmt(d.a)} cm`, (X(0) + X(a)) / 2, Y(0) + 26, "c3", { size: 19, W, H, placer }); }
      if (st >= 2){ seg(A, C, "text", { t: tt(2), dash: hid, w: hid ? 3 : 4 }); seg(B, C, "text", { t: tt(2), dash: hid, w: hid ? 3 : 4 }); if (st === 2 && tt(2) > 0.9) label(ctx, `b: ${fmt(b)} Kästchen schräg`, X(b / 2) - 90, Y(b / 2) - 6, "c3", { size: 17, W, H, placer }); }
      if (st >= 3){ seg(A, A2, "text", { t: tt(3) }); seg(B, B2, "text", { t: tt(3) }); seg(C, C2, "text", { t: tt(3), dash: hid, w: hid ? 3 : 4 }); if (tt(3) > 0.9) label(ctx, `h = ${fmt(d.h)} cm`, X(a) + 60, Y(h / 2), "c2", { size: 19, W, H, placer }); }
      if (st >= 4){ [[A2, B2], [B2, C2], [C2, A2]].forEach(([p, q]) => seg(p, q, "text", { t: tt(4) })); }
    } else if (T.k === "zyl"){
      const R = d.r * 2, h = d.h * 2, ea = R, eb = R / 2, M = [R, eb], M2 = [R, eb + h];
      if (st >= 1){ seg([0, eb], [2 * R, eb], "c4", { t: tt(1), w: 2.5, dash: st >= 2 }); pt(M, "M", "c4", -10, 18); label(ctx, `d = ${fmt(2 * d.r)} cm`, X(R * 1.5), Y(eb) + 24, "c4", { size: 18, W, H, placer }); }
      if (st >= 2){ if (st < 5) ellC(M[0], M[1], ea, eb, 0, 2 * Math.PI * tt(2), "text", { w: 3.5 }); else { ellC(M[0], M[1], ea, eb, Math.PI, 2 * Math.PI, "text"); ellC(M[0], M[1], ea, eb, 0, Math.PI, "text", { dash: true, w: 3 }); } }
      if (st >= 3){ seg(M, M2, "c2", { t: tt(3), w: 3, dash: true }); if (tt(3) > 0.95){ ellC(M2[0], M2[1], ea, eb, 0, 2 * Math.PI, "text"); label(ctx, `h = ${fmt(d.h)} cm`, X(M[0]) + 70, Y(eb + h / 2), "c2", { size: 19, W, H, placer }); } }
      if (st >= 4){ seg([0, eb], [0, eb + h], "accent", { t: tt(4) }); seg([2 * R, eb], [2 * R, eb + h], "accent", { t: tt(4) }); }
    } else if (T.k === "pyr"){
      const a = d.a * 2, dd = d.a, h = d.h * 2;
      const A = [0, 0], B = [a, 0], C = [a + dd, dd], D = [dd, dd], M = [(a + dd) / 2, dd / 2], S = [M[0], M[1] + h];
      if (st >= 1){ seg(A, B, "text", { t: tt(1) }); label(ctx, `a = ${fmt(d.a)} cm`, (X(0) + X(a)) / 2, Y(0) + 26, "c3", { size: 19, W, H, placer }); }
      if (st >= 2){ seg(B, C, "text", { t: tt(2) }); seg(A, D, "text", { t: tt(2), dash: st >= 3 }); if (st === 2) label(ctx, `${fmt(dd)} Kästchen schräg`, X(B[0] + dd / 2) + 70, Y(dd / 2), "c1", { size: 17, W, H, placer }); }
      if (st >= 3) seg(D, C, "text", { t: tt(3), dash: true });
      if (st >= 4){ seg(A, C, "c3", { t: tt(4), w: 2, dash: true }); seg(B, D, "c3", { t: tt(4), w: 2, dash: true }); if (tt(4) > 0.9) pt(M, "M", "c3", -22, 14); }
      if (st >= 5){ seg(M, S, "c2", { t: tt(5), w: 3, dash: true }); if (tt(5) > 0.95){ pt(S, "S", "c2", 22, -14); label(ctx, `h = ${fmt(d.h)} cm`, X(M[0]) - 64, Y(M[1] + h / 2), "c2", { size: 19, W, H, placer }); } }
      if (st >= 6){ [A, B, C].forEach(P => seg(P, S, "accent", { t: tt(6), w: 4 })); seg(D, S, "accent", { t: tt(6), w: 3, dash: true }); }
      if (st >= 1){ pt(A, st >= 6 ? "A" : "", "text", -16, 14); pt(B, st >= 6 ? "B" : "", "text", 16, 14); }
      if (st >= 2){ pt(C, st >= 6 ? "C" : "", "text", 18, -8); pt(D, st >= 6 ? "D" : "", "text", -18, -10); }
    } else {
      const R = d.r * 2, h = d.h * 2, ea = R, eb = R / 2, M = [R, eb], S = [R, eb + h];
      const ell = (t0, t1, c, o = {}) => { ctx.strokeStyle = col(c); ctx.lineWidth = o.w || 4; ctx.setLineDash(o.dash ? [s * 0.45, s * 0.3] : []); ctx.beginPath();
        for (let i = 0; i <= 60; i++){ const t = t0 + (t1 - t0) * i / 60, x = X(M[0] + ea * Math.cos(t)), y = Y(M[1] + eb * Math.sin(t)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.setLineDash([]); };
      if (st >= 1){ seg([M[0] - R, M[1]], [M[0] + R, M[1]], "c4", { t: tt(1), w: 2.5, dash: st >= 2 }); pt(M, "M", "c4", -10, 18); label(ctx, `2r = ${fmt(2 * d.r)} cm`, X(M[0] + R / 2), Y(M[1]) + 24, "c4", { size: 18, W, H, placer }); }
      const yt = h > eb ? eb * eb / h : eb, tTan = Math.asin(clamp(yt / eb, -1, 1));   // Berührpunkte der Mantellinien
      if (st >= 2){ const p = tt(2);
        if (st < 5) ell(0, 2 * Math.PI * p, "text", { w: 3.5 });
        else { ell(Math.PI - tTan, 2 * Math.PI + tTan, "text"); ell(tTan, Math.PI - tTan, "text", { dash: true, w: 3 }); } }
      if (st >= 3){ seg(M, S, "c2", { t: tt(3), w: 3, dash: true }); if (tt(3) > 0.95){ pt(S, "S", "c2", 20, -14); label(ctx, `h = ${fmt(d.h)} cm`, X(M[0]) + 70, Y(M[1] + h / 2), "c2", { size: 19, W, H, placer }); } }
      if (st >= 4){ const xt = ea * Math.cos(tTan); seg(S, [M[0] - xt, M[1] + yt], "accent", { t: tt(4) }); seg(S, [M[0] + xt, M[1] + yt], "accent", { t: tt(4) }); }
    }
    ctx.restore();
  }

  /* ================= 8 Zusammengesetzte Körper ================= */
  const ZK = {
    wp: { n: "Würfel, Pyramide herausgearbeitet", ic: "⬚", inp: [["a", 6, "c3"], ["h", 4, "c2"]], buch: true,
      check: v => v.h > v.a ? "Die Pyramide darf nicht tiefer sein als der Würfel: h ≤ a." : "",
      calc(v){ const hs = R2(Math.sqrt(v.h ** 2 + (v.a / 2) ** 2)), hsAp = Math.abs(hs - Math.sqrt(v.h ** 2 + (v.a / 2) ** 2)) > 1e-9;
        const V = v.a ** 3 - v.a ** 2 * v.h / 3, O = 5 * v.a ** 2 + 2 * v.a * hs;
        return { vals: { hs, V: rnd(V, 3), O: rnd(O, 2) }, approx: { hs: hsAp, V: Math.abs(rnd(V, 3) - V) > 1e-9, O: hsAp },
          weg: [["Höhe der Seitenfläche h<sub>s</sub>", `${HS}² = h² + (${fr("a", 2)})²`, `${HS} = ${rt(`${SQ(v.h)} + ${n3(v.a / 2)}²`)}`, `${HS} ${hsAp ? "≈" : "="} ${n(hs)}`],
            ["Volumen: Würfel minus Pyramide", "V = V<sub>W</sub> − V<sub>P</sub>", `V = a³ − ${F13}a²h`, `V = ${n(v.a)}³ − ${F13} · ${SQ(v.a)} · ${n(v.h)}`, `V ${Math.abs(rnd(V, 3) - V) > 1e-9 ? "≈" : "="} ${fmtD(rnd(V, 3), 3)}`],
            ["Oberfläche: 5 Quadrate und der Mantel der Pyramide", `O = 5A<sub>Q</sub> + M<sub>P</sub>`, `O = 5a² + 2a${HS}`, `O ${hsAp ? "≈" : "="} 5 · ${SQ(v.a)} + 2 · ${n(v.a)} · ${n(hs)}`, `O ${hsAp ? "≈" : "="} ${fmtD(rnd(O, 2), 2)}`]] }; },
      res: [["hs", HS, 1, "c1"], ["V", "V", 3, "text"], ["O", "O", 2, "text"]],
      ocheck: { out: ["5 Quadrate (5a²)", "Mantel Pyramide (2ah_s)"], inn: ["oberes Quadrat (fehlt)"] },
      merke: "Das obere Quadrat fehlt. Dafür kommt der Mantel der Pyramide dazu." },
    qp: { n: "Turm: Quader mit Pyramidendach", ic: "⌂", inp: [["a", 4, "c3"], ["h₁", 6, "c2"], ["h₂", 3, "c1"]],
      calc(v){ const a = v.a, h1 = v["h₁"], h2 = v["h₂"], hs = R2(Math.sqrt(h2 ** 2 + (a / 2) ** 2)), ap = Math.abs(hs - Math.sqrt(h2 ** 2 + (a / 2) ** 2)) > 1e-9;
        const V = a * a * h1 + a * a * h2 / 3, O = a * a + 4 * a * h1 + 2 * a * hs;
        return { vals: { hs, V: rnd(V, 3), O: rnd(O, 2) }, approx: { hs: ap, V: Math.abs(rnd(V, 3) - V) > 1e-9, O: ap },
          weg: [["Höhe der Seitenfläche der Pyramide", `${HS}² = h₂² + (${fr("a", 2)})²`, `${HS} = ${rt(`${SQ(h2)} + ${n3(a / 2)}²`)}`, `${HS} ${ap ? "≈" : "="} ${n(hs)}`],
            ["Volumen: Quader plus Pyramide", "V = V<sub>Q</sub> + V<sub>P</sub>", `V = a²h₁ + ${F13}a²h₂`, `V = ${SQ(a)} · ${n(h1)} + ${F13} · ${SQ(a)} · ${n(h2)}`, `V ${Math.abs(rnd(V, 3) - V) > 1e-9 ? "≈" : "="} ${fmtD(rnd(V, 3), 3)}`],
            ["Oberfläche: Boden + 4 Seiten des Quaders + Mantel der Pyramide", "O = G + M<sub>Q</sub> + M<sub>P</sub>", `O = a² + 4ah₁ + 2a${HS}`, `O ${ap ? "≈" : "="} ${SQ(a)} + 4 · ${n(a)} · ${n(h1)} + 2 · ${n(a)} · ${n(hs)}`, `O ${ap ? "≈" : "="} ${fmtD(rnd(O, 2), 2)}`]] }; },
      res: [["hs", HS, 1, "c1"], ["V", "V", 3, "text"], ["O", "O", 2, "text"]],
      ocheck: { out: ["Boden (a²)", "4 Seiten Quader (4ah₁)", "Mantel Pyramide (2ah_s)"], inn: ["Deckel Quader & Boden Pyramide"] },
      merke: "Die Fläche zwischen Quader und Pyramide liegt innen: Sie zählt <b>nicht</b> zur Oberfläche." },
    zk: { n: "Silo: Zylinder mit Kegeldach", ic: "⛫", inp: [["r", 3, "c4"], ["h₁", 8, "c2"], ["h₂", 4, "c1"]],
      calc(v){ const r = v.r, h1 = v["h₁"], h2 = v["h₂"], s = R2(Math.hypot(h2, r)), ap = Math.abs(s - Math.hypot(h2, r)) > 1e-9;
        const V = Math.PI * r * r * h1 + Math.PI * r * r * h2 / 3, O = Math.PI * r * r + 2 * Math.PI * r * h1 + Math.PI * r * s;
        return { vals: { s, V: rnd(V, 3), O: rnd(O, 2) }, approx: { s: ap, V: true, O: true },
          weg: [["Mantellinie des Kegels", "s² = h₂² + r²", `s = ${rt(`${SQ(h2)} + ${SQ(r)}`)}`, `s ${ap ? "≈" : "="} ${n(s)}`],
            ["Volumen: Zylinder plus Kegel", "V = V<sub>Z</sub> + V<sub>K</sub>", `V = πr²h₁ + ${F13}πr²h₂`, `V = π · ${SQ(r)} · ${n(h1)} + ${F13} · π · ${SQ(r)} · ${n(h2)}`, `V ≈ ${fmtD(rnd(V, 3), 3)}`],
            ["Oberfläche: Boden + Mantel des Zylinders + Mantel des Kegels", "O = G + M<sub>Z</sub> + M<sub>K</sub>", "O = πr² + 2πrh₁ + πrs", `O ≈ π · ${SQ(r)} + 2 · π · ${n(r)} · ${n(h1)} + π · ${n(r)} · ${n(s)}`, `O ≈ ${fmtD(rnd(O, 2), 2)}`]] }; },
      res: [["s", "s", 1, "c1"], ["V", "V", 3, "text"], ["O", "O", 2, "text"]],
      ocheck: { out: ["Boden (πr²)", "Zylindermantel (2πrh₁)", "Kegelmantel (πrs)"], inn: ["Deckel Zylinder & Boden Kegel"] },
      merke: "Deckel des Zylinders und Boden des Kegels liegen innen: Sie zählen <b>nicht</b> zur Oberfläche." },
    kh: { n: "Eistüte: Kegel mit Halbkugel", ic: "🍦", inp: [["r", 3, "c4"], ["h", 10, "c2"]],
      calc(v){ const r = v.r, h = v.h, s = R2(Math.hypot(h, r)), ap = Math.abs(s - Math.hypot(h, r)) > 1e-9;
        const V = Math.PI * r * r * h / 3 + 2 / 3 * Math.PI * r ** 3, O = Math.PI * r * s + 2 * Math.PI * r * r;
        return { vals: { s, V: rnd(V, 3), O: rnd(O, 2) }, approx: { s: ap, V: true, O: true },
          weg: [["Mantellinie des Kegels", "s² = h² + r²", `s = ${rt(`${SQ(h)} + ${SQ(r)}`)}`, `s ${ap ? "≈" : "="} ${n(s)}`],
            ["Volumen: Kegel plus halbe Kugel", `V = V<sub>K</sub> + ${F12}V<sub>Ku</sub>`, `V = ${F13}πr²h + ${F12} · ${F43}πr³`, `V = ${F13} · π · ${SQ(r)} · ${n(h)} + ${F23} · π · ${n(r)}³`, `V ≈ ${fmtD(rnd(V, 3), 3)}`],
            ["Oberfläche: Mantel des Kegels + halbe Kugeloberfläche", `O = M<sub>K</sub> + ${F12}O<sub>Ku</sub>`, `O = πrs + ${F12} · 4πr² = πrs + 2πr²`, `O ≈ π · ${n(r)} · ${n(s)} + 2 · π · ${SQ(r)}`, `O ≈ ${fmtD(rnd(O, 2), 2)}`]] }; },
      res: [["s", "s", 1, "c1"], ["V", "V", 3, "text"], ["O", "O", 2, "text"]],
      ocheck: { out: ["Mantel Kegel (πrs)", "Halbkugel (2πr²)"], inn: ["Grundkreis Kegel (Klebefläche)"] },
      merke: "Der Grundkreis des Kegels liegt unter der Kugel: Er zählt <b>nicht</b> zur Oberfläche." },
    zh: { n: "Tank: Zylinder mit Halbkugel", ic: "⛽", inp: [["r", 2, "c4"], ["h", 5, "c2"]],
      calc(v){ const r = v.r, h = v.h;
        const V = Math.PI * r * r * h + 2 / 3 * Math.PI * r ** 3, O = Math.PI * r * r + 2 * Math.PI * r * h + 2 * Math.PI * r * r;
        return { vals: { V: rnd(V, 3), O: rnd(O, 2) }, approx: { V: true, O: true },
          weg: [["Volumen: Zylinder plus halbe Kugel", `V = V<sub>Z</sub> + ${F12}V<sub>Ku</sub>`, `V = πr²h + ${F23}πr³`, `V = π · ${SQ(r)} · ${n(h)} + ${F23} · π · ${n(r)}³`, `V ≈ ${fmtD(rnd(V, 3), 3)}`],
            ["Oberfläche: Boden + Zylindermantel + halbe Kugel", `O = G + M<sub>Z</sub> + ${F12}O<sub>Ku</sub>`, "O = πr² + 2πrh + 2πr² = 3πr² + 2πrh", `O ≈ 3 · π · ${SQ(r)} + 2 · π · ${n(r)} · ${n(h)}`, `O ≈ ${fmtD(rnd(O, 2), 2)}`]] }; },
      res: [["V", "V", 3, "text"], ["O", "O", 2, "text"]],
      ocheck: { out: ["Boden (πr²)", "Zylindermantel (2πrh)", "Halbkugel (2πr²)"], inn: ["Deckel Zylinder (Klebefläche)"] },
      merke: "Der Deckel des Zylinders liegt unter der Halbkugel: Er zählt <b>nicht</b> zur Oberfläche." },
  };
  const newell = P => { let s = v3(0, 0, 0); for (let i = 0; i < P.length; i++) s = add(s, crs(P[i], P[(i + 1) % P.length])); return nrm(s); };
  /** Beschriftung, die auf der zur Kamera zeigenden Fläche einer Gruppe sitzt (c: Punkt im Inneren des Teilkörpers) */
  const partLabel = (Q, c, t, cl, o = {}) => ({ cands: Q.map(q => { let nn = newell(q.pts); if (dot(nn, sub(avg(q.pts), c)) < 0) nn = mul(nn, -1); return { p: avg(q.pts), n: nn }; }), p: avg(Q[0].pts), t, col: cl, size: 16, border: true, head: true, alpha: o.alpha });
  function zkInfos(key, v){
    const sq = (a, role, cnt) => ({ name: "Quadrat", role, cnt, col: "c3", fig: { t: "rect", w: ["a", a], h: ["a", a] }, calc: [{ t: "ein Quadrat", f: "A_Q = a²", s: `A_Q = ${n(a)}²`, x: a * a, d: 2 }] });
    const tri = (a, hh, hs, hsym, cnt) => ({ name: "Dreieck", role: "Seitenfläche der Pyramide", cnt, col: "c1", fig: { t: "tri", g: ["a", a], hs: ["h_s", hs] },
      calc: [{ t: "Zuerst h_s mit Pythagoras", f: `h_s² = ${hsym}² + (a/2)²`, s: `h_s = √(${n(hh)}² + ${n(a / 2)}²)`, x: hs, d: 1 }, { t: "ein Dreieck", f: "A = ½ · a · h_s", s: `A = ½ · ${n(a)} · ${n(hs)}`, x: a * hs / 2, d: 2 }],
      note: `Alle ${cnt} Dreiecke zusammen: M<sub>P</sub> = 2ah<sub>s</sub>` });
    const sector = (r, hh, s, hsym) => ({ name: "Kreisausschnitt", role: "Mantel des Kegels (abgerollt)", cnt: 1, col: "c1", fig: { t: "sector", s: ["s", s], r, al: r / s * 360 },
      calc: [{ t: "Zuerst s mit Pythagoras", f: `s² = ${hsym}² + r²`, s: `s = √(${n(hh)}² + ${n(r)}²)`, x: s, d: 1 }, { t: "Mantel des Kegels", f: "M_K = π · r · s", s: `M_K = π · ${n(r)} · ${n(s)}`, x: PI * r * s, d: 2, ap: true }] });
    const circ = (r, role) => ({ name: "Kreis", role, cnt: 1, col: "c3", fig: { t: "circle", r: ["r", r] }, calc: [{ t: "Grundfläche", f: "G = π · r²", s: `G = π · ${n(r)}²`, x: PI * r * r, d: 2 }] });
    if (key === "wp"){ const hs = R2(Math.hypot(v.h, v.a / 2));
      return keyify({ Q: sq(v.a, "5 Quadrate des Würfels (das obere fehlt)", 5), M: tri(v.a, v.h, hs, "h", 4),
        P: { name: "herausgearbeitete Pyramide", role: "wird vom Würfel abgezogen", cnt: 1, col: "c2", calc: [{ t: "Würfel", f: "V_W = a³", s: `V_W = ${n(v.a)}³`, x: v.a ** 3, d: 3 }, { t: "Pyramide", f: "V_P = ⅓ · a² · h", s: `V_P = ⅓ · ${n(v.a)}² · ${n(v.h)}`, x: v.a ** 2 * v.h / 3, d: 3 }, { t: "Volumen des Körpers", f: "V = V_W − V_P", s: `V = ${fmtD(v.a ** 3, 3)} − ${fmtD(rnd(v.a ** 2 * v.h / 3, 3), 3)}`, x: v.a ** 3 - v.a ** 2 * v.h / 3, d: 3 }] } }, "zw"); }
    if (key === "qp"){ const a = v.a, h1 = v["h₁"], h2 = v["h₂"], hs = R2(Math.hypot(h2, a / 2));
      return keyify({ G: sq(a, "Boden des Quaders", 1), S: { name: sqName(a, h1), role: "4 Seitenflächen des Quaders", cnt: 4, col: "accent", fig: { t: "rect", w: ["a", a], h: ["h₁", h1] }, calc: [{ t: "eine Seitenfläche", f: "A = a · h₁", s: `A = ${n(a)} · ${n(h1)}`, x: a * h1, d: 2 }] },
        M: tri(a, h2, hs, "h₂", 4) }, "zq"); }
    if (key === "zk"){ const r = v.r, h1 = v["h₁"], h2 = v["h₂"], s = R2(Math.hypot(h2, r));
      return keyify({ G: circ(r, "Boden des Zylinders"), Z: { name: "Rechteck", role: "Mantel des Zylinders (abgerollt)", cnt: 1, col: "accent", fig: { t: "rect", w: ["u", R2(2 * PI * r)], h: ["h₁", h1], wl: "u = 2πr" },
        calc: [{ t: "Mantel des Zylinders", f: "M_Z = 2 · π · r · h₁", s: `M_Z = 2 · π · ${n(r)} · ${n(h1)}`, x: 2 * PI * r * h1, d: 2 }] }, K: sector(r, h2, s, "h₂") }, "zz"); }
    if (key === "zh"){ const r = v.r, h = v.h;
      return keyify({ G: circ(r, "Boden des Zylinders"), Z: { name: "Rechteck", role: "Mantel des Zylinders (abgerollt)", cnt: 1, col: "accent", fig: { t: "rect", w: ["u", R2(2 * PI * r)], h: ["h", h], wl: "u = 2πr" },
        calc: [{ t: "Mantel des Zylinders", f: "M_Z = 2 · π · r · h", s: `M_Z = 2 · π · ${n(r)} · ${n(h)}`, x: 2 * PI * r * h, d: 2 }] },
        H: { name: "Halbkugel", role: "halbe Kugeloberfläche", cnt: 1, col: "c1", fig: { t: "sphere", r: ["r", r] }, calc: [{ t: "halbe Kugeloberfläche", f: "½ · O_{Ku} = 2 · π · r²", s: `½ · O_{Ku} = 2 · π · ${n(r)}²`, x: 2 * PI * r * r, d: 2 }] } }, "zt"); }
    const r = v.r, s = R2(Math.hypot(v.h, r));
    return keyify({ K: sector(r, v.h, s, "h"), H: { name: "Halbkugel", role: "halbe Kugeloberfläche", cnt: 1, col: "accent", fig: { t: "sphere", r: ["r", r] }, calc: [{ t: "halbe Kugeloberfläche", f: "½ · O_{Ku} = ½ · 4 · π · r²", s: `½ · O_{Ku} = 2 · π · ${n(r)}²`, x: 2 * PI * r * r, d: 2 }] } }, "zh");
  }
  function zkScene(key, v, p, T){
    const polys = [], segs = [], labels = [], lines = [], lift = ease(p), I = zkInfos(key, v), nums = T.nums, lab = T.chips.lab !== false;
    const ft = J => { const c = J.calc[J.calc.length - 1]; return `${J.role}\n${nums ? calcNum(c) : c.f}`; };
    const tag = (Q, J) => Q.map(q => Object.assign(q, { fi: J }));
    if (key === "wp"){
      const a = v.a, h = Math.min(v.h, a), base = ngon(4, a / Math.SQRT2, Math.PI / 4), up = lift * a * 0.9;
      const cube = prism(base, a); cube.F.pop();   // Deckel fehlt
      const Qc = tag(solidPolys(cube, { col: "c3", alpha: 0.42 }), I.Q); polys.push(...Qc);
      const hollow = pyramid(base.map(([x, z]) => [x, z]), -h); hollow.V.forEach(P => P.y += a); hollow.F.shift();
      polys.push(...tag(solidPolys(hollow, { col: "c1", alpha: 0.55 }), I.M));
      if (p > 0.01){ const pyr = pyramid(base, -h); pyr.V.forEach(P => P.y += a + up); polys.push(...tag(solidPolys(pyr, { col: "c2", alpha: 0.5 }), I.P)); segs.push({ a: v3(0, a + 0.05, 0), b: v3(0, a + up - h * 0.05, 0), col: "c2", w: 2.5, dash: [6, 5], alpha: lift }); labels.push({ p: v3(0, a + up - h / 2, 0), t: "herausgearbeitete Pyramide", col: "c2", size: 17, dy: -10 }); }
      if (lab){ labels.push(partLabel(Qc, v3(0, a / 2, 0), ft(I.Q), "c3")); labels.push({ p: v3(0, a - h * 0.35, 0), t: `M_P: 4 Dreiecke\n${nums ? calcNum(I.M.calc[1]) : I.M.calc[1].f}`, col: "c1", size: 16, border: true, head: true, dy: 40 }); }
      segs.push({ a: v3(-a / 2, 0, a / 2), b: v3(a / 2, 0, a / 2), col: "c3", w: 4, lab: "a", val: a }, { a: v3(0, a, 0), b: v3(0, a - h, 0), col: "c2", w: 4, lab: "h", val: v.h, dx: -28, dy: -18, dash: [8, 6] });
    } else if (key === "qp"){
      const a = v.a, h1 = v["h₁"], h2 = v["h₂"], base = ngon(4, a / Math.SQRT2, Math.PI / 4), up = lift * h2 * 0.9;
      const qd = prism(base, h1), Qq = solidPolys(qd, { col: "accent", alpha: 0.42 });
      Qq.forEach(q => q.fi = q.g === "G" ? I.G : q.g === "D" ? null : I.S); Qq.forEach(q => { if (q.g === "G") q.col = "c3"; }); polys.push(...Qq);
      const pyr = pyramid(base, h2); pyr.V.forEach(P => P.y += h1 + up);
      const Qp = solidPolys(pyr, { col: "c1", alpha: 0.55 }).map((q, i) => i === 0 ? Object.assign(q, { col: p > 0.05 ? "c2" : "c1" }) : Object.assign(q, { fi: I.M })); polys.push(...Qp);
      if (p > 0.05){
        const rPts = ringAt(base, h1 + up, 1.01); lines.push({ pts: rPts.concat([rPts[0]]), col: "c2", w: 3, dash: [8, 5], a: lift });
        segs.push({ a: v3(0, h1, 0), b: v3(0, h1 + up, 0), col: "c2", w: 2.5, dash: [5, 5], alpha: lift });
        labels.push({ p: v3(0, h1 + up / 2, 0), t: "↕ Klebefläche zählt nicht", col: "c2", size: 17, alpha: lift });
      }
      if (lab){ labels.push(partLabel(Qq.filter(q => q.fi === I.S), v3(0, h1 / 2, 0), ft(I.S), "accent")); labels.push(partLabel(Qp.slice(1), v3(0, h1 + up + h2 / 3, 0), ft(I.M), "c1")); }
      segs.push({ a: v3(-a / 2, 0, a / 2), b: v3(a / 2, 0, a / 2), col: "c3", w: 4, lab: "a", val: a }, { a: v3(a / 2, 0, a / 2), b: v3(a / 2, h1, a / 2), col: "c2", w: 4, lab: "h₁", val: h1 }, { a: v3(0, h1 + up, 0), b: v3(0, h1 + up + h2, 0), col: "c1", w: 4, lab: "h₂", val: h2, dash: [8, 6] });
    } else if (key === "zk"){
      const r = v.r, h1 = v["h₁"], h2 = v["h₂"], base = ngon(NR, r, Math.PI / 2), up = lift * h2 * 0.9;
      const Qz = solidPolys(prism(base, h1, { round: true }), { col: "accent", alpha: 0.4 }); Qz.forEach(q => { q.fi = q.g === "G" ? I.G : q.g === "D" ? null : I.Z; if (q.g === "G") q.col = "c3"; }); polys.push(...Qz);
      const k = pyramid(base, h2, { round: true }); k.V.forEach(P => P.y += h1 + up);
      const Qk = solidPolys(k, { col: "c1", alpha: 0.55 }).map((q, i) => i === 0 ? Object.assign(q, { col: p > 0.05 ? "c2" : "c1" }) : Object.assign(q, { fi: I.K })); polys.push(...Qk);
      if (p > 0.05){
        const rPts = ringAt(base, h1 + up, 1.01); lines.push({ pts: rPts.concat([rPts[0]]), col: "c2", w: 3, dash: [8, 5], a: lift });
        segs.push({ a: v3(0, h1, 0), b: v3(0, h1 + up, 0), col: "c2", w: 2.5, dash: [5, 5], alpha: lift });
        labels.push({ p: v3(0, h1 + up / 2, 0), t: "↕ Klebefläche zählt nicht", col: "c2", size: 17, alpha: lift });
      }
      if (lab){ labels.push(partLabel(Qz.filter(q => q.fi === I.Z), v3(0, h1 / 2, 0), ft(I.Z), "accent")); labels.push(partLabel(Qk.slice(1), v3(0, h1 + up + h2 / 3, 0), ft(I.K), "c1")); }
      segs.push({ a: v3(0, 0, 0), b: v3(r, 0, 0), col: "c4", w: 4, lab: "r", val: r }, { a: v3(r, 0, 0), b: v3(r, h1, 0), col: "c2", w: 4, lab: "h₁", val: h1, dx: 22 }, { a: v3(0, h1 + up, 0), b: v3(0, h1 + up + h2, 0), col: "c1", w: 4, lab: "h₂", val: h2, dash: [8, 6] });
    } else if (key === "zh"){
      const r = v.r, h = v.h, base = ngon(NR, r, Math.PI / 2), up = lift * r * 0.9;
      const Qz = solidPolys(prism(base, h, { round: true }), { col: "accent", alpha: 0.42 });
      Qz.forEach(q => { q.fi = q.g === "G" ? I.G : q.g === "D" ? null : I.Z; if (q.g === "G") q.col = "c3"; if (q.g === "D" && p > 0.05) q.col = "c2"; });
      polys.push(...Qz);
      const Qh = sphere(r, v3(0, h + up, 0), { col: "c1", alpha: 0.58, half: 1, fi: I.H }); polys.push(...Qh);
      if (p > 0.05){
        const rPts = ringAt(base, h + up, 1.01); lines.push({ pts: rPts.concat([rPts[0]]), col: "c2", w: 3, dash: [8, 5], a: lift });
        segs.push({ a: v3(0, h, 0), b: v3(0, h + up, 0), col: "c2", w: 2.5, dash: [5, 5], alpha: lift });
        labels.push({ p: v3(0, h + up / 2, 0), t: "↕ Deckel zählt nicht", col: "c2", size: 17, alpha: lift });
      }
      if (lab){ labels.push(partLabel(Qz.filter(q => q.fi === I.Z), v3(0, h / 2, 0), ft(I.Z), "accent")); labels.push({ p: v3(0, h + up + r * 1.15, 0), t: ft(I.H), col: "c1", size: 16, border: true, head: true }); }
      segs.push({ a: v3(0, 0, 0), b: v3(r, 0, 0), col: "c4", w: 4, lab: "r", val: r }, { a: v3(r, 0, 0), b: v3(r, h, 0), col: "c2", w: 4, lab: "h", val: h, dx: 22 });
    } else {
      const r = v.r, h = v.h, base = ngon(NR, r, Math.PI / 2), up = lift * r * 0.9;
      const k = pyramid(base, -h, { round: true }); k.V.forEach(P => P.y += h);
      const Qk = solidPolys(k, { col: "c1", alpha: 0.5 }).map((q, i) => i === 0 ? Object.assign(q, { col: p > 0.05 ? "c2" : "c1", a: p > 0.05 ? 0.5 : 0.05 }) : Object.assign(q, { fi: I.K })); polys.push(...Qk);
      const Qh = sphere(r, v3(0, h + up, 0), { col: "accent", alpha: 0.55, half: 1, fi: I.H }); polys.push(...Qh);
      if (p > 0.05){
        const rPts = ringAt(base, h + up, 1.01); lines.push({ pts: rPts.concat([rPts[0]]), col: "c2", w: 3, dash: [8, 5], a: lift });
        segs.push({ a: v3(0, h, 0), b: v3(0, h + up, 0), col: "c2", w: 2.5, dash: [5, 5], alpha: lift });
        labels.push({ p: v3(0, h + up / 2, 0), t: "↕ Kreis zählt nicht", col: "c2", size: 17, alpha: lift });
      }
      if (lab){ labels.push(partLabel(Qk.slice(1), v3(0, h * 0.6, 0), ft(I.K), "c1")); labels.push({ p: v3(0, h + up + r * 1.15, 0), t: ft(I.H), col: "accent", size: 16, border: true, head: true }); }
      segs.push({ a: v3(0, h, 0), b: v3(r, h, 0), col: "c4", w: 4, lab: "r", val: r }, { a: v3(0, 0, 0), b: v3(0, h, 0), col: "c2", w: 4, lab: "h", val: h, dash: [8, 6] });
    }
    if (nums) segs.forEach(s => { if (s.val !== undefined) s.lab = cmT(s.val); });
    polys.forEach(q => {
      if (q.fi && q.fi.key === T.selKey) q.hl = true;
      else if (q.fi && q.fi.key === T.hoverKey) q.hov = true;
    });
    return { polys, segs, labels, lines, floor: floorLines(Math.max(v.a || v.r * 2 || 4, 4) * 1.1, 0, 0.7) };
  }
  topic({ id: "k-zusammen", title: "Zusammengesetzte Körper", sub: "V: Summe oder Differenz. O: Nur Flächen, die man außen sieht.",
    top: `<div class="kgal kzk">${Object.keys(ZK).map((k, i) => `<button class="btn" data-z="${k}" aria-pressed="${i === 0}"><span class="ic">${ZK[k].ic}</span>${ZK[k].n}${ZK[k].buch ? " 📗" : ""}</button>`).join("")}</div>`,
    init(T){
      T.k = "wp"; T.p = 0; T.v = {}; Object.keys(ZK).forEach(k => { T.v[k] = {}; ZK[k].inp.forEach(([n0, d]) => T.v[k][n0] = d); });
      const A = T.pane("ani"), C = T.pane("rech");
      A.innerHTML = `<div class="kpc"></div><div class="kdims"></div><div class="kocheck"></div><div class="hnote kmerke"></div><div class="results kres"></div><div class="hnote ktap">👆 Tippe auf eine Fläche im Bild für Form &amp; Formel.</div>`;
      T.chips.lab = true; T.setChips([{ k: "lab", label: "Flächen", col: K.accent }]);
      C.innerHTML = `<div class="hnote">🧮 Trage die Maße ein. Der Rechenweg folgt dem Buch.</div><div class="row3 kin"></div><div class="warn kwarn"></div><div class="results kres2"></div><details open><summary>Rechenweg</summary><div class="steps kweg"></div></details>`;
      T.ph = phaseCtl(T, A.querySelector(".kpc"), { title: "Teilkörper trennen", names: ["zusammen", "getrennt"], sym: "↕", get: () => T.p, set: v => T.p = v, speed: 0.8,
        hint: v => v < 0.03 ? "Der zusammengesetzte Körper." : "Getrennt. Rot gestrichelt: liegt innen (zählt nicht)." });
      const build = () => { const z = ZK[T.k], box = A.querySelector(".kdims"); box.innerHTML = "";
        T.dimc = z.inp.map(([k, , c]) => dimCtl(T, box, { name: k, label: `<span style="color:${col(c)}">${k}</span>`, min: 1, max: 12, step: 0.5, get: () => T.v[T.k][k], set: v => { T.v[T.k][k] = clamp(v, 1, 12); syncIn(); }, hint: () => "" }));
        const oc = z.ocheck;
        const ocEl = A.querySelector(".kocheck");
        if (ocEl && oc){
          ocEl.innerHTML = `<div class="kocheck-t">Checkliste Oberfläche O</div>`
            + oc.out.map(t => `<div class="kocheck-row is-out">✅ ${HT(t)}</div>`).join("")
            + oc.inn.map(t => `<div class="kocheck-row is-in">❌ ${HT(t)}</div>`).join("");
        }
        A.querySelector(".kmerke").innerHTML = "💡 " + z.merke;
        C.querySelector(".kin").innerHTML = z.inp.map(([k, , c]) => `<div class="fld"><label for="kz-${k}"><span style="color:${col(c)}">${k}</span> (cm)</label><input id="kz-${k}" data-k="${k}" class="is-geg" inputmode="decimal" value="${fmt(T.v[T.k][k])}"></div>`).join(""); };
      const syncIn = () => $$(".kin input", C).forEach(i => { if (document.activeElement !== i) i.value = fmt(T.v[T.k][i.dataset.k]); });
      T.rebuild = build;
      C.addEventListener("input", e => { const i = e.target.closest("input"); if (!i) return; const x = Number(i.value.replace(",", ".")); i.classList.toggle("bad", !(x > 0)); i.classList.toggle("is-geg", x > 0); if (x > 0){ T.v[T.k][i.dataset.k] = x; T.update(); } });
      T.q(".kzk").addEventListener("click", e => { const b = e.target.closest("[data-z]"); if (!b) return; T.k = b.dataset.z; $$(".kzk button", T.sec).forEach(x => x.setAttribute("aria-pressed", x === b)); T.stop(); T.p = 0; build(); T.update(); });
      build();
    },
    update(T){
      const z = ZK[T.k], v = T.v[T.k], R = z.calc(v), w = z.check ? z.check(v) : "";
      T.ph.show(); T.dimc.forEach((c, i) => c.show(v[z.inp[i][0]]));
      const rh = z.res.map(([k, t, d, c]) => {
        const cls = (k === "V" || k === "O") ? "is-final" : "is-mid";
        const html = res(col(c), { hs: "Höhe der Seitenfläche", s: "Mantellinie", V: "Volumen", O: "Oberfläche" }[k], `${t} ${R.approx[k] ? "≈" : "="} ${fmtD(R.vals[k], d)} ${unitOf(d, "cm")}`);
        return html.replace('class="res"', `class="res ${cls}"`);
      }).join("");
      T.pane("ani").querySelector(".kres").innerHTML = w ? `<div class="warn">${w}</div>` : rh;
      T.pane("rech").querySelector(".kwarn").innerHTML = w;
      T.pane("rech").querySelector(".kres2").innerHTML = w ? "" : rh;
      T.pane("rech").querySelector(".kweg").innerHTML = w ? "" : `<div class="kgeg"><b>Gegeben:</b> ${z.inp.map(([k]) => `${k} = ${fmt(v[k])} cm`).join("; ")}</div>` +
        R.weg.map((b, bi) => {
          const isFinal = bi > 0 || !z.res.some(([rk]) => rk === "hs" || rk === "s");
          const lcls = isFinal ? "kres-final" : "kres-mid";
          return `<div class="kblk"><h4>${b[0]}</h4>${b.slice(1).map((l, li) => `<div class="m${li === b.length - 2 ? " " + lcls : ""}">${l}</div>`).join("")}</div>`;
        }).join("") +
        `<div class="ksatz">V beträgt ${fmtD(R.vals.V, 3)} cm³.<br>O beträgt ${fmtD(R.vals.O, 2)} cm².</div>`;
      T.cap(`${z.ic} ${z.n}`);
    },
    draw(ctx, W, H, T){ T.C = render(ctx, W, H, T.cam, zkScene(T.k, T.v[T.k], T.p, T)); },
    key(T, e){ if (e.key === " "){ e.preventDefault(); T.ph.go(T.p >= 0.99 ? 0 : 1); } },
    plenum: T => {
      const set = (k, p = 0) => { if (T.k !== k) T.q(`.kzk [data-z="${k}"]`).click(); T.p = p; };
      return [
        { q: "Aus einem Würfel wurde eine Pyramide herausgearbeitet. Wie berechnet man das Volumen?", choices: ["V = V<sub>W</sub> + V<sub>P</sub>", "V = V<sub>W</sub> − V<sub>P</sub>", "V = V<sub>W</sub> · V<sub>P</sub>"], correct: 1, setup: () => set("wp", 0),
          steps: ["Seht zu: Die Pyramide wird herausgenommen.", "Was übrig bleibt: Würfel <b>minus</b> Pyramide.", "V = a³ − ⅓a²h"], onStep: (T, s) => { if (s === 1) T.ph.go(1); } },
        { q: "Warum steht bei diesem Körper <b>5</b>A<sub>Q</sub> in der Oberfläche und nicht 6A<sub>Q</sub>?", setup: () => set("wp", 0),
          steps: ["Der Würfel hat 6 Quadrate.", "Oben ist die Pyramide herausgearbeitet: Dieses Quadrat fehlt.", "Dafür sieht man innen die 4 Dreiecke der Pyramide: M<sub>P</sub>.", "O = 5A<sub>Q</sub> + M<sub>P</sub> = 5a² + 2ah<sub>s</sub>"] },
        { q: "Ein Turm: Quader mit Pyramidendach. Zählt die Fläche zwischen Quader und Dach zur Oberfläche?", choices: ["ja", "nein"], correct: 1, setup: () => set("qp", 0),
          steps: ["Seht zu: Wir heben das Dach ab.", "Die rote Fläche liegt innen. Man kann sie nicht anmalen.", "Sie zählt <b>nicht</b> zur Oberfläche."], onStep: (T, s) => { if (s === 1) T.ph.go(1); } },
        { q: "Silo: Zylinder (r = 3 m, h₁ = 8 m) mit Kegeldach (h₂ = 4 m). Wie viele Teilkörper musst du berechnen?", choices: ["1", "2", "3"], correct: 1, setup: () => set("zk", 0),
          steps: ["Zylinder und Kegel: <b>2 Teilkörper</b>.", "V = V<sub>Z</sub> + V<sub>K</sub>", "Beim Kegel brauchst du für M<sub>K</sub> = πrs zuerst s mit Pythagoras."], onStep: (T, s) => { if (s === 1) T.ph.go(1); } },
        { q: "Eistüte: Kegel mit Halbkugel. Welche Flächen gehören zur Oberfläche?", choices: ["Mantel des Kegels und halbe Kugel", "Grundkreis, Mantel und halbe Kugel", "nur die halbe Kugel"], correct: 0, setup: () => set("kh", 0),
          steps: ["Seht zu: Wir heben die Kugel ab.", "Der Grundkreis des Kegels liegt innen (rot).", "O = M<sub>K</sub> + ½ · O<sub>Ku</sub> = πrs + 2πr²"], onStep: (T, s) => { if (s === 1) T.ph.go(1); } },
      ];
    },
  });

  /* ---------- Für den Unterrichts-Knopf: direkt in eine Ansicht springen ---------- */
  function zeige(id, o = {}){
    const T = TOPICS[id]; if (!T) return;
    if (o.form && T.form !== o.form){ const b = T.q(`.kform [data-v="${o.form}"]`); if (b) b.click(); }
    if (o.k && T.k !== o.k){ const b = T.q(`.kschr [data-v="${o.k}"]`); if (b) b.click(); }
    if (o.mode) T.setMode(o.mode);
    if (o.mode === "rech" && T.p !== undefined) T.p = 2;
    if (o.calc && T.calcUI) T.calcUI.set(o.calc, o.unit);
    if (o.d && T.d){
      const ziel = T.form && T.d[T.form] ? T.d[T.form] : (T.k && T.d[T.k] ? T.d[T.k] : T.d);
      Object.assign(ziel, o.d);
      if (T.dims) T.dims();
    }
    if (o.r !== undefined && T.r !== undefined) T.r = o.r;
    if (o.p !== undefined) T.p = o.p;
    if (o.view && T.view !== o.view){ T.view = o.view; if (T.rebuild) T.rebuild(); }
    if (o.zk && T.k !== o.zk){ const b = T.q(`.kzk [data-z="${o.zk}"]`); if (b) b.click(); }
    if (o.zv && T.v){ Object.assign(T.v[T.k], o.zv); if (T.rebuild) T.rebuild(); }
    if (o.go !== undefined && T.ph) T.ph.go(o.go);
    T.update();
  }
  return { zeige, solve, DEF, TOPICS, POP, _netPolys: netPolys, _shapes: SHAPES };
})();
