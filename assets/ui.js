/* ================= Offline QR-Code-Generator (ISO/IEC 18004, Byte-Modus, EC-Stufe M, Version 1–10) =================
   Null externe Abhängigkeiten, funktioniert komplett offline.
   API: window.QR_SVG(text, opts?) → kompaktes Inline-<svg> mit 4 Modulen Ruhezone. */
(() => {
  const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  for (let i = 0, x = 1; i < 255; i++){ EXP[i] = EXP[i + 255] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
  const mul = (a, b) => a && b ? EXP[LOG[a] + LOG[b]] : 0;
  function rsPoly(deg){
    let p = [1];
    for (let i = 0; i < deg; i++){
      const q = new Array(p.length + 1).fill(0);
      for (let j = 0; j < p.length; j++){ q[j] ^= p[j]; q[j + 1] ^= mul(p[j], EXP[i]); }
      p = q;
    }
    return p;
  }
  function rsEncode(data, ecLen){
    const gen = rsPoly(ecLen), res = new Uint8Array(data.length + ecLen);
    res.set(data);
    for (let i = 0; i < data.length; i++){
      const f = res[i]; if (!f) continue;
      for (let j = 1; j < gen.length; j++) res[i + j] ^= mul(gen[j], f);
    }
    return res.slice(data.length);
  }
  /* Version 1..10, EC-Stufe M: [ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data, alignCoords] */
  const VER = [
    null,
    [10, 1, 16, 0, 0, []],
    [16, 1, 28, 0, 0, [6, 18]],
    [26, 1, 44, 0, 0, [6, 22]],
    [18, 2, 32, 0, 0, [6, 26]],
    [24, 2, 43, 0, 0, [6, 30]],
    [16, 4, 27, 0, 0, [6, 34]],
    [18, 4, 31, 0, 0, [6, 22, 38]],
    [22, 2, 38, 2, 39, [6, 24, 42]],
    [22, 3, 36, 2, 37, [6, 26, 46]],
    [26, 4, 43, 1, 44, [6, 28, 50]],
  ];
  const bchFormat = m => { let d = m << 10; for (let i = 4; i >= 0; i--) if (d & (1 << (i + 10))) d ^= 0x537 << i; return ((m << 10) | d) ^ 0x5412; };
  const bchVersion = v => { let d = v << 12; for (let i = 5; i >= 0; i--) if (d & (1 << (i + 12))) d ^= 0x1f25 << i; return (v << 12) | d; };

  function encode(text){
    const bytes = new TextEncoder().encode(String(text));
    let v = 0;
    for (let i = 1; i < VER.length; i++){
      const [, b1, d1, b2, d2] = VER[i], cap = b1 * d1 + b2 * d2, hdr = i < 10 ? 2 : 3;
      if (bytes.length + hdr <= cap){ v = i; break; }
    }
    if (!v) throw new Error("QR-Text zu lang (" + bytes.length + " Bytes)");
    const [ecLen, b1, d1, b2, d2, align] = VER[v], totalData = b1 * d1 + b2 * d2;
    /* Bitstream: Byte-Modus (0100), Länge (8/16 Bit), Nutzbytes, Terminator, Pad */
    const bits = [];
    const push = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
    push(0b0100, 4); push(bytes.length, v < 10 ? 8 : 16);
    for (const b of bytes) push(b, 8);
    for (let i = 0; i < 4 && bits.length < totalData * 8; i++) bits.push(0);
    while (bits.length % 8) bits.push(0);
    const data = new Uint8Array(totalData);
    for (let i = 0; i < bits.length / 8; i++){ let w = 0; for (let j = 0; j < 8; j++) w = (w << 1) | bits[i * 8 + j]; data[i] = w; }
    for (let i = bits.length / 8, k = 0; i < totalData; i++, k++) data[i] = k % 2 ? 0x11 : 0xec;

    /* Blöcke aufteilen, RS berechnen und verschachteln */
    const dBlocks = [], eBlocks = [];
    let pos = 0;
    for (let i = 0; i < b1; i++){ const bl = data.slice(pos, pos + d1); pos += d1; dBlocks.push(bl); eBlocks.push(rsEncode(bl, ecLen)); }
    for (let i = 0; i < b2; i++){ const bl = data.slice(pos, pos + d2); pos += d2; dBlocks.push(bl); eBlocks.push(rsEncode(bl, ecLen)); }
    const stream = [];
    const maxD = Math.max(d1, d2);
    for (let i = 0; i < maxD; i++) for (const bl of dBlocks) if (i < bl.length) stream.push(bl[i]);
    for (let i = 0; i < ecLen; i++) for (const bl of eBlocks) stream.push(bl[i]);

    /* Matrix aufbauen (0 = hell, 1 = dunkel, func = Funktionsmodul) */
    const N = v * 4 + 17;
    const mod = Array.from({ length: N }, () => new Uint8Array(N));
    const func = Array.from({ length: N }, () => new Uint8Array(N));
    const setF = (r, c, val) => { if (r >= 0 && r < N && c >= 0 && c < N){ mod[r][c] = val ? 1 : 0; func[r][c] = 1; } };
    const finder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) for (let dc = -1; dc <= 7; dc++){
        const d = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
        setF(r0 + dr, c0 + dc, d === 0 || d === 1 || d === 3);
      }
    };
    finder(0, 0); finder(0, N - 7); finder(N - 7, 0);
    for (let i = 8; i < N - 8; i++){ setF(6, i, i % 2 === 0); setF(i, 6, i % 2 === 0); }
    for (const r of align) for (const c of align){
      if ((r < 9 && c < 9) || (r < 9 && c > N - 10) || (r > N - 10 && c < 9)) continue;
      for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) setF(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
    }
    /* Format- & Versions-Bereiche reservieren */
    for (let i = 0; i < 9; i++){ if (i !== 6){ setF(8, i, 0); setF(i, 8, 0); } }
    for (let i = 0; i < 8; i++){ setF(8, N - 1 - i, 0); setF(N - 1 - i, 8, 0); }
    setF(N - 8, 8, 1);
    if (v >= 7){
      const vb = bchVersion(v);
      for (let i = 0; i < 18; i++){
        const bit = (vb >> i) & 1, a = Math.floor(i / 3), b = N - 11 + (i % 3);
        setF(a, b, bit); setF(b, a, bit);
      }
    }

    /* Datenbits im Zickzack eintragen */
    let bi = 0;
    for (let right = N - 1; right >= 1; right -= 2){
      if (right === 6) right = 5;
      const up = ((right + 1) & 2) === 0;
      for (let step = 0; step < N; step++){
        const r = up ? N - 1 - step : step;
        for (let k = 0; k < 2; k++){
          const c = right - k;
          if (!func[r][c]){
            const byte = stream[bi >> 3] || 0;
            mod[r][c] = (byte >> (7 - (bi & 7))) & 1;
            bi++;
          }
        }
      }
    }

    /* Beste der 8 Masken nach ISO-Strafpunkten wählen */
    const MASKS = [
      (r, c) => (r + c) % 2 === 0,
      (r, c) => r % 2 === 0,
      (r, c) => c % 3 === 0,
      (r, c) => (r + c) % 3 === 0,
      (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
      (r, c) => ((r * c) % 2 + (r * c) % 3) === 0,
      (r, c) => ((r * c) % 2 + (r * c) % 3) % 2 === 0,
      (r, c) => ((r + c) % 2 + (r * c) % 3) % 2 === 0,
    ];
    const applyMask = m => {
      const g = mod.map(row => row.slice());
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!func[r][c] && MASKS[m](r, c)) g[r][c] ^= 1;
      const fb = bchFormat(m); /* EC M = 00 -> 5-Bit-Wert = m */
      for (let i = 0; i < 6; i++) g[8][i] = (fb >> (14 - i)) & 1;
      g[8][7] = (fb >> 8) & 1; g[8][8] = (fb >> 7) & 1; g[7][8] = (fb >> 6) & 1;
      for (let i = 9; i < 15; i++) g[14 - i][8] = (fb >> (14 - i)) & 1;
      for (let i = 0; i < 8; i++) g[8][N - 1 - i] = (fb >> i) & 1;
      for (let i = 8; i < 15; i++) g[N - 15 + i][8] = (fb >> i) & 1;
      g[N - 8][8] = 1;
      return g;
    };
    const penalty = g => {
      let p = 0, dark = 0;
      for (let r = 0; r < N; r++){
        let rc = 1, cc = 1;
        for (let c = 0; c < N; c++){
          dark += g[r][c];
          if (c){ rc = g[r][c] === g[r][c - 1] ? rc + 1 : 1; if (rc === 5) p += 3; else if (rc > 5) p++; }
          if (c){ cc = g[c][r] === g[c - 1][r] ? cc + 1 : 1; if (cc === 5) p += 3; else if (cc > 5) p++; }
          if (r && c && g[r][c] === g[r - 1][c] && g[r][c] === g[r][c - 1] && g[r][c] === g[r - 1][c - 1]) p += 3;
        }
      }
      const k = Math.floor(Math.abs(dark * 100 / (N * N) - 50) / 5);
      return p + k * 10;
    };
    let best = null, bestP = 1e9;
    for (let m = 0; m < 8; m++){ const g = applyMask(m), s = penalty(g); if (s < bestP){ bestP = s; best = g; } }
    return best;
  }

  window.QR_SVG = function(text, opts = {}){
    const g = encode(text), N = g.length, q = opts.quiet ?? 4, sz = N + q * 2;
    let d = "";
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (g[r][c]) d += `M${c + q} ${r + q}h1v1h-1z`;
    const cls = opts.cls ? ` class="${opts.cls}"` : "";
    const aria = opts.aria ? ` role="img" aria-label="${String(opts.aria).replace(/"/g, "&quot;")}"` : ` aria-hidden="true"`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${sz} ${sz}" shape-rendering="crispEdges"${cls}${aria}><rect width="${sz}" height="${sz}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  };
})();

/* ================= Unterricht (gleicher Knopf auf jeder Seite, gleiche Teile in allen Fächern) =================
   Standard (docs/vereinheitlichung/00-bestandsaufnahme.md):  👥 Plenum · ✏️ Aufgaben ★/★★/★★★ · 🔥 Knobel · 📒 Heft · ⚠️ Typische Fehler
   Inhalte stehen in LERN[id] = {
     titel?,
     plenum:  [{ typ, q, fig?, steps:[], a, zeige? }]                (alt: beispiele)
     aufgaben:{ leicht:[{q, fig?, tipp?, a}], mittel:[…], schwer:[…] } (alt: ueben:[leicht, mittel, schwer] mit {q, tipp, loes}, je 1 Aufgabe)
     knobel:  { q, fig?, tipp?, steps:[], a }
     heft:    { title, text, svg, tip?, buch? }                       (buch = nur Fundstelle, z. B. "Schnittpunkt 6, S. 83")
     fehler:  [{ title, problem, merke, zeige? }]                     (alt: faelle)
     kl?:     { 7: { …dieselben Felder… } }   Inhalte nur für diese Klasse (ersetzen die Felder oben, wenn die Seite in dieser Klasse geöffnet ist)
   }
   Physik: Das Modul liefert dieselbe Form über MODS[id].lern() aus INHALT der gezeigten Animation. */
(() => {
  const TABS = [["plen", "👥 Plenum"], ["aufg", "✏️ Aufgaben<span class=\"lxl\"> ★ ★★ ★★★</span>"], ["kno", "🔥 Knobel<span class=\"lxl\">aufgabe</span>"], ["heft", "📒 Heft"], ["fehl", "⚠️ <span class=\"lxl\">Typische </span>Fehler"]];
  const LV = [["leicht", "l", "★ leicht"], ["mittel", "m", "★★ mittel"], ["schwer", "s", "★★★ schwer"]];
  const box = document.createElement("div"); box.className = "lern"; box.id = "lern"; box.hidden = true;
  box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-labelledby", "lern-t");
  box.innerHTML = `<div class="ld"><div class="lh"><h2 id="lern-t"></h2>
    <div class="seg" id="lern-tab">${TABS.map(([v, t], i) => `<button data-v="${v}" aria-pressed="${i === 0}">${t}</button>`).join("")}</div>
    <span id="lern-extra"></span><button class="btn x" id="lern-x" aria-label="Schließen">✕</button></div><div class="lb" id="lern-b"></div></div>`;
  document.body.appendChild(box);
  const btn = document.createElement("button"); btn.className = "lbtn"; btn.id = "lern-open"; btn.innerHTML = "📚 Unterricht";
  btn.title = "Plenum, Aufgaben in 3 Niveaus, Knobelaufgabe, Heft und typische Fehler"; document.body.appendChild(btn);
  /* Angeheftete Aufgaben: bleiben über der Seite stehen, auch wenn das Fenster zu ist */
  const pin = document.createElement("aside"); pin.className = "lpin"; pin.id = "lern-pin"; pin.hidden = true;
  pin.setAttribute("aria-label", "Angeheftete Aufgaben"); document.body.appendChild(pin);

  const L = { id: null, key: null, tab: "plen", k: 0, step: 0 };
  const body = $("#lern-b");
  const mod = id => (typeof MODS !== "undefined" && MODS[id]) || null;
  const klasse = () => (typeof ST !== "undefined" && ST.kl) || 0;
  const keyOf = id => { const m = mod(id); return (m && m.lernKey ? m.lernKey() : id) + "@" + klasse(); };
  let cache = null;

  /** Alte und neue Form auf die Standard-Form bringen */
  const norm = r => {
    if (!r) return null;
    const k = r.kl && r.kl[klasse()];
    const d = k ? Object.assign({}, r, k) : r;
    let A = d.aufgaben;
    if (!A && d.ueben) A = Object.fromEntries(LV.map(([l], i) => [l, d.ueben[i] ? [{ q: d.ueben[i].q, fig: d.ueben[i].fig, tipp: d.ueben[i].tipp, a: d.ueben[i].loes }] : []]));
    return { titel: d.titel, plenum: d.plenum || d.beispiele || [], aufgaben: A || { leicht: [], mittel: [], schwer: [] },
      knobel: d.knobel || null, heft: d.heft ? Object.assign({}, d.heft, { buch: d.heft.buch || buchJetzt() }) : null, fehler: d.fehler || d.faelle || [] };
  };
  /** Buchseite aus dem Steckbrief der gezeigten Einheit */
  const buchJetzt = () => { try { const m = mod(L.id); return buchVon(L.id, klasse(), m && m.sub ? m.sub() : null); } catch (_) { return null; } };
  const data = () => { const m = mod(L.id); return m && m.lern ? cache : norm(LERN[L.id]); };
  const nameOf = id => katName(id);
  const leer = t => `<p class="phint">Für dieses Thema ${t} noch nicht eingetragen.</p>`;

  /** Aufgabe mit schrittweiser Lösung (für Plenum und Knobelaufgabe) */
  const stepper = (ex, label, isPlen) => {
    const n = ex.steps.length + 1, all = ex.steps.concat([`<b>Ergebnis:</b> ${ex.a}`]);
    return `<div class="lq"><small>${label}</small>${ex.q}</div>${ex.fig ? `<div class="lfig">${ex.fig}</div>` : ""}
      ${!isPlen && ex.zeige ? `<div class="lctl" style="margin-bottom:8px"><button class="btn" data-l="zeige">🔍 in der Animation zeigen</button></div>` : ""}
      ${ex.tipp && !L.step ? `<p class="phint">💡 Tipp: ${ex.tipp}</p>` : ""}
      <ol class="lst nurL">${all.slice(0, L.step).map((s, i) => `<li class="${i === n - 1 ? "ans" : ""}">${s}</li>`).join("")}</ol>
      <div class="lctl nurL"><button class="btn primary grow" data-l="step" ${L.step >= n ? "disabled" : ""}>💡 ${L.step ? "nächster Schritt" : "Auflösung"} (${L.step}/${n})</button>
      <button class="btn" data-l="all" ${L.step >= n ? "disabled" : ""}>alles</button><button class="btn" data-l="back" ${L.step ? "" : "disabled"} title="Schritt zurück">◀</button><button class="btn" data-l="zero" ${L.step ? "" : "disabled"} title="Verdecken">↺</button></div>`;
  };
  /** Im Plenum: Animation automatisch auf die aktuelle Frage einstellen (ohne Panel zu schließen) */
  const autoZeige = () => {
    if (L.tab !== "plen" || box.hidden) return;
    const d = data(), ex = d && d.plenum && d.plenum[L.k];
    if (ex && typeof ex.zeige === "function") try { ex.zeige(); } catch (_) {}
  };
  const syncDock = () => {
    const dock = !box.hidden && L.tab === "plen";
    box.classList.toggle("dock-plen", dock);
    if (dock && typeof window.setNavZu === "function") window.setNavZu(true);
  };
  function render(){
    const d = data(); $("#lern-t").textContent = "📚 " + nameOf(L.id) + (d && d.titel ? " · " + d.titel : "");
    $$("#lern-tab button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === L.tab));
    syncDock();
    if (!d){ body.innerHTML = leer("sind die Unterrichtsinhalte"); return; }
    if (L.tab === "plen"){
      const B = d.plenum, ex = B[L.k];
      if (!ex){ body.innerHTML = leer("sind die Plenumsfragen"); return; }
      body.innerHTML = `<div class="lnav">
          <button class="btn" data-l="prev" aria-label="vorige Frage">◀</button>
          <select id="lern-qsel" aria-label="Plenumsfrage wählen">${B.map((b, i) => `<option value="${i}"${i === L.k ? " selected" : ""}>${i + 1}/${B.length} · ${b.typ}</option>`).join("")}</select>
          <button class="btn" data-l="next" aria-label="nächste Frage">▶</button>
          ${ex.zeige ? `<button class="btn" data-l="zeige" title="Szene dieser Frage neu laden">↺</button>` : ""}
        </div>
        ${stepper(ex, ex.typ, true)}`;
      const qs = $("#lern-qsel");
      if (qs) qs.addEventListener("change", () => { L.k = +qs.value; L.step = 0; render(); autoZeige(); });
    } else if (L.tab === "aufg"){
      body.innerHTML = `<div class="lev">${LV.map(([l, c, t]) => { const A = d.aufgaben[l] || [];
        return `<div class="lcard ${c}"><div class="lch"><h3>${t}</h3>${A.length ? `<button class="btn" data-l="pin" data-v="${l}" title="Aufgaben über der Seite stehen lassen">📌 Anheften</button>` : ""}</div>
          ${A.length ? `<ol class="lal">${A.map((u, i) => `<li><div class="q">${u.q}</div>${u.fig ? `<div class="lfig">${u.fig}</div>` : ""}
            <div class="row">${u.tipp ? `<button class="btn" data-l="rv" data-t="t${l}${i}">💡 Tipp</button>` : ""}<button class="btn primary nurL" data-l="rv" data-t="l${l}${i}">✓ Lösung</button></div>
            ${u.tipp ? `<div class="rv t" data-r="t${l}${i}" hidden>${u.tipp}</div>` : ""}<div class="rv nurL" data-r="l${l}${i}" hidden>${u.a}</div></li>`).join("")}</ol>` : `<p class="phint">Noch keine Aufgaben.</p>`}</div>`; }).join("")}</div>`;
    } else if (L.tab === "kno"){
      body.innerHTML = d.knobel ? `<div class="lknob">${stepper(d.knobel, "🔥 Sehr schwer – für Profis", false)}</div>` : leer("ist die Knobelaufgabe");
    } else if (L.tab === "heft"){
      const h = d.heft;
      body.innerHTML = h ? `<div class="tafel inl"><h3>📒 ${h.title}</h3><div class="tb"><div class="tt">${h.text}</div><div>${h.svg || ""}${h.tip ? `<div class="tip">${h.tip}</div>` : ""}</div></div>${h.buch ? `<div class="lbuch">📖 Buch: ${h.buch}</div>` : ""}</div>` : leer("ist das Tafelbild");
    } else {
      const F = d.fehler;
      body.innerHTML = F.length ? `<div class="lfl">${F.map((f, i) => `<div class="lcard"><h3>⚠️ ${f.title}</h3><div class="q">${f.problem}</div><div class="rv"><b>Merke:</b> ${f.merke}</div>${f.zeige ? `<button class="btn" data-l="fz" data-i="${i}">🔍 in der Animation zeigen</button>` : ""}</div>`).join("")}</div>` : leer("sind die typischen Fehler");
    }
  }
  /** Aufgaben eines Niveaus anheften (ohne Lösungen) */
  function pinLevel(l){
    const d = data(), A = d.aufgaben[l] || [], t = LV.find(x => x[0] === l);
    pin.className = "lpin " + t[1];
    pin.innerHTML = `<div class="lph"><b>✏️ ${t[2]} · ${nameOf(L.id)}</b><button class="btn" data-p="min" aria-label="Verkleinern">–</button><button class="btn" data-p="x" aria-label="Aufgaben entfernen">✕</button></div>
      <ol class="lal">${A.map(u => `<li><div class="q">${u.q}</div>${u.fig ? `<div class="lfig">${u.fig}</div>` : ""}</li>`).join("")}</ol>`;
    pin.hidden = false; pin.classList.remove("klein");
  }
  pin.addEventListener("click", e => { const b = e.target.closest("[data-p]"); if (!b) return;
    if (b.dataset.p === "x") pin.hidden = true; else pin.classList.toggle("klein"); });
  const stepsOf = () => (L.tab === "kno" ? data().knobel : data().plenum[L.k]).steps.length + 1;
  body.addEventListener("click", e => {
    const b = e.target.closest("[data-l]"); if (!b || b.disabled) return; const a = b.dataset.l, d = data();
    if (a === "rv"){ const r = body.querySelector(`[data-r="${b.dataset.t}"]`); r.hidden = !r.hidden; return; }
    if (a === "pin"){ pinLevel(b.dataset.v); close(); return; }
    if (a === "zeige"){ const f = (L.tab === "kno" ? d.knobel : d.plenum[L.k]).zeige; if (L.tab !== "plen") close(); if (f) f(); return; }
    if (a === "fz"){ const f = d.fehler[+b.dataset.i].zeige; close(); if (f) f(); return; }
    let qChanged = false;
    if (a === "go"){ L.k = +b.dataset.i; L.step = 0; qChanged = true; }
    if (a === "prev"){ L.k = (L.k - 1 + d.plenum.length) % d.plenum.length; L.step = 0; qChanged = true; }
    if (a === "next"){ L.k = (L.k + 1) % d.plenum.length; L.step = 0; qChanged = true; }
    if (a === "step") L.step = Math.min(L.step + 1, stepsOf());
    if (a === "all") L.step = stepsOf();
    if (a === "back") L.step = Math.max(0, L.step - 1);
    if (a === "zero") L.step = 0;
    render();
    if (qChanged) autoZeige();
    if (a === "step" || a === "all"){ const li = body.querySelector(".lst li:last-child"); if (li) li.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
  });
  $("#lern-tab").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; L.tab = b.dataset.v; L.step = 0; render(); autoZeige(); body.scrollTop = 0; });
  const open = () => { const kk = keyOf(current); if (L.id !== current || L.key !== kk){ L.id = current; L.key = kk; L.k = 0; L.step = 0; L.tab = "plen"; }
    const m = mod(L.id); if (m && m.lern) cache = norm(m.lern());
    box.hidden = false; render(); autoZeige(); $("#lern-x").focus(); };
  const close = () => { box.hidden = true; box.classList.remove("dock-plen"); btn.focus(); };
  btn.addEventListener("click", open); $("#lern-x").addEventListener("click", close);
  box.addEventListener("click", e => { if (e.target === box && L.tab !== "plen") close(); });
  /* Tasten im Fenster: → / Leertaste nächster Schritt, ← zurück, Esc schließen. Das Thema dahinter bekommt keine Tasten. */
  document.addEventListener("keydown", e => {
    if (box.hidden) return;
    if (e.key === "Escape"){ close(); e.preventDefault(); }
    else if (!document.body.classList.contains("schueler") && (L.tab === "plen" || L.tab === "kno") && data() && (L.tab === "kno" ? data().knobel : data().plenum[L.k]) && !(e.target.closest && e.target.closest("button,select,input") && (e.key === " " || e.key === "Enter"))){
      if (e.key === "ArrowRight" || e.key === " "){ L.step = Math.min(L.step + 1, stepsOf()); render(); e.preventDefault(); }
      else if (e.key === "ArrowLeft"){ L.step = Math.max(0, L.step - 1); render(); e.preventDefault(); }
    }
    e.stopImmediatePropagation();
  }, true);
  window.LERN_UI = { open, close, closePin: () => { pin.hidden = true; }, isOpen: () => !box.hidden, norm, daten: () => data(), id: () => L.id };
})();

/* ================= Druck: 🖨 Arbeitsblatt und Lösungsblatt (A4) aus den Unterrichtsinhalten =================
   Daten: LERN_UI.daten() (Standard-Form aus lern.js). Optionale Felder je Aufgabe/Knobel: papier, platz, feld (02-struktur.md Abschnitt 6a).
   API: window.DRUCK = { html(opts), liste(opts), drucken(opts), oeffne(), schuelerAb(), seiten() }
   opts = { blatt: "ab"|"loes", modus: "ani"|"papier", niveau: "alle"|"leicht"|"mittel"|"schwer", platz: "ohne"|"normal"|"viel", knobel: true, qr: true } */
(() => {
  const NIV = [["leicht", "★ leicht", "★"], ["mittel", "★★ mittel", "★★"], ["schwer", "★★★ schwer", "★★★"]];
  const DEF = { blatt: "ab", modus: "ani", niveau: "alle", platz: "normal", knobel: true, qr: true };
  const FARBE = { mathe: "--fach-ma", physik: "--fach-ph", informatik: "--fach-in" };
  const WEG = /Animation|Schieberegler|Regler/;
  const HEFT_TIPP = /in dein Heft|ins Heft|in euer Heft/i;
  const mathe = () => { const e = katById(LERN_UI.id()); return !e || e.fach === "mathe"; };
  const wahl = o => Object.assign({}, DEF, o || {});
  const daten = () => { if (!LERN_UI.isOpen()){ LERN_UI.open(); LERN_UI.close(); } return LERN_UI.daten(); };
  const kurz = h => { const t = document.createElement("div"); t.innerHTML = h || ""; return (t.textContent || "").replace(/\s+/g, " ").trim(); };

  /** Text einer Aufgabe je Modus: „ani“ behält alle Animationsaufgaben (t.q); „papier“ nutzt papier-Ersatztext bzw. lässt reine Animationsaufgaben weg */
  const papierText = (t, modus) => {
    if (modus === "ani") return t.q;
    return t.papier === false ? null : typeof t.papier === "string" ? t.papier : WEG.test(kurz(t.q)) ? null : t.q;
  };
  /** Alle Aufgaben durchnummeriert (über alle Niveaus), Auswahl nach Niveau */
  function alle(o, d){
    const out = []; let nr = 0;
    NIV.forEach(([l, , st]) => (d.aufgaben[l] || []).forEach((t, i) => { nr++; out.push({ nr, l, st, i, t, text: papierText(t, o.modus) }); }));
    return out.filter(x => o.niveau === "alle" || o.niveau === x.l);
  }
  function liste(opts){
    const o = wahl(opts), d = daten(), A = alle(o, d);
    const weg = A.filter(x => x.text == null).map(x => ({ nr: x.nr, niveau: x.l, st: x.st, i: x.i, q: x.t.q }));
    if (o.knobel && d.knobel && papierText(d.knobel, o.modus) == null) weg.push({ nr: 0, niveau: "knobel", st: "🔥", i: 0, q: d.knobel.q });
    return { gedruckt: A.filter(x => x.text != null).map(x => ({ nr: x.nr, niveau: x.l, text: x.text })), weg };
  }

  /** Schreibfeld: Zeilen nach Wahl, Art nach t.feld */
  function feld(t, o, std, W = 182){
    if (o.platz === "ohne" || t.feld === "ohne") return `<div class="db-feld abst"></div>`;
    const z0 = t.platz || std, z = o.platz === "viel" ? Math.ceil(z0 * 1.5) : z0, art = t.feld || (mathe() ? "kaestchen" : "linien");
    if (art === "zeichnen") return `<div class="db-feld rahmen" style="height:${z * 8}mm"></div>`;
    if (art === "kaestchen"){
      const H = z * 10; let p = "";
      for (let y = 0; y <= H; y += 5) p += `M0 ${y}H${W}`;
      for (let x = 0; x <= W; x += 5) p += `M${x} 0V${H}`;
      return `<div class="db-feld kae"><svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><path d="${p}" fill="none" stroke="#bbb" stroke-width=".25"/></svg></div>`;
    }
    return `<div class="db-feld">${'<div class="zeile"></div>'.repeat(z)}</div>`;
  }

  function html(opts, mitSeite = true){
    const o = wahl(opts), d = daten(), id = LERN_UI.id(), e = katById(id), fach = e ? FAECHER[e.fach] : "";
    if (!d) return `<div class="db"><p>Keine Unterrichtsinhalte vorhanden.</p></div>`;
    const m = typeof MODS !== "undefined" && MODS[id], sub = m && m.sub ? m.sub() : null, kl = ST.kl;
    const fid = (kl && idVon(id, kl, sub)) || id, buch = (d.heft && d.heft.buch) || (kl && buchVon(id, kl, sub)) || "";
    const titel = katName(id) + (d.titel ? " – " + d.titel : "");
    const farbe = (getComputedStyle(document.documentElement).getPropertyValue(FARBE[e && e.fach] || "--fach-ma") || "#000").trim();
    const loes = o.blatt === "loes" && !document.body.classList.contains("schueler");
    const A = alle(o, d).filter(x => x.text != null);
    const nv = NIV.find(n => n[0] === o.niveau);
    const qrUrl = (typeof SCHUELER_BASE === "string" ? SCHUELER_BASE : "https://tos-vis.github.io/s/") + fid + ".html";
    let qrHtml = "";
    if (!loes && o.qr && typeof window.QR_SVG === "function"){
      try { qrHtml = `<div class="db-qr">${window.QR_SVG(qrUrl, { quiet: 2 })}<span>Animation</span></div>`; } catch (_) {}
    }
    let h = `<div class="db${loes ? " db-loes" : ""}"><div class="db-kopf" style="--fk:${farbe}"><div><small>${fach}${kl ? " · Kl. " + kl : ""}</small><h1>${titel}${loes ? " – Lösungen" : ""}</h1></div><div class="db-kopf-r">${buch ? `<div class="buch">📖 ${buch}</div>` : ""}${qrHtml}</div></div>`;
    if (!loes){
      h += `<div class="db-name"><span>Name: <span class="l"></span></span><span>Datum: <span class="l d"></span></span>${nv ? `<span class="niv">Niveau: ${nv[1]}</span>` : ""}</div>`;
      const k = d.heft;
      const tip = k && k.tip && !HEFT_TIPP.test(kurz(k.tip)) ? k.tip : "";
      if (k) h += `<div class="db-merk"><h2>Merke: ${k.title}</h2><div class="raster${k.svg ? "" : " nur"}"><div>${k.text}</div>${k.svg ? `<div class="mk-svg">${k.svg}</div>` : ""}</div>${tip ? `<div class="tip">${tip}</div>` : ""}</div>`;
    }
    NIV.filter(([l]) => A.some(x => x.l === l)).forEach(([l, t]) => {
      h += `<h3>${t}</h3>`;
      A.filter(x => x.l === l).forEach(x => {
        h += loes ? `<div class="db-auf"><div class="q grau"><b class="nr">${x.nr}.</b>${x.text}</div><div class="a"><b>Lösung:</b> ${x.t.a}</div></div>`
          : `<div class="db-auf"><div class="q"><b class="nr">${x.nr}.</b>${x.text}</div>${x.t.fig ? `<div class="fig">${x.t.fig}</div>` : ""}${feld(x.t, o, 3)}</div>`;
      });
    });
    const kn = d.knobel;
    if (o.knobel && kn && papierText(kn, o.modus) != null){
      h += `<div class="db-knob"><h3>🔥 Knobelaufgabe</h3>`;
      if (loes) h += `<div class="q grau">${papierText(kn, o.modus)}</div>${kn.steps && kn.steps.length ? `<ol>${kn.steps.map(s => `<li>${s}</li>`).join("")}</ol>` : ""}<div class="a"><b>Ergebnis:</b> ${kn.a}</div>`;
      else h += `<div>${papierText(kn, o.modus)}</div>${kn.fig ? `<div class="fig">${kn.fig}</div>` : ""}${feld(kn, o, 5, 170)}`;
      h += `</div>`;
    }
    const kt = e ? (kl ? " › Kl. " + kl : "") : "";
    const fuss = `${fid} · Animation: Vis-App › ${fach}${kt} › ${titel}`, fussTxt = fuss.replace(/<[^>]*>/g, "").replace(/["\\]/g, "\\$&");
    const hatMarginBox = typeof navigator !== "undefined" && /(?:Chrom(?:e|ium)|Edg)\/(\d+)/.test(navigator.userAgent) && +RegExp.$1 >= 131;
    const seiteCss = mitSeite && hatMarginBox ? `<style>@page{@bottom-left{content:"${fussTxt}";font:9pt "IBM Plex Sans",sans-serif;color:#666;vertical-align:top;padding-top:3mm}}@media print{#druck-blatt .fuss{display:none}}</style>` : "";
    return h + `<div class="fuss">${fuss}</div>${seiteCss}</div>`;
  }

  /* ----- Drucken ----- */
  const blatt = document.createElement("div"); blatt.id = "druck-blatt"; document.body.appendChild(blatt);
  const ende = () => { if (!document.body.classList.contains("druckt")) return; document.body.classList.remove("druckt"); blatt.innerHTML = ""; };
  function drucken(opts){
    blatt.innerHTML = html(opts, true); document.body.classList.add("druckt");
    window.print();
  }
  window.addEventListener("afterprint", ende);
  if (window.matchMedia){ const mq = window.matchMedia("print"); if (mq.addEventListener) mq.addEventListener("change", e => { if (!e.matches) ende(); }); }

  /* ----- Druckfenster (Lehrkraft + schüler-sicherer Arbeitsblatt-Modus) ----- */
  const box = document.createElement("div"); box.className = "lern"; box.id = "druck"; box.hidden = true;
  box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-labelledby", "druck-t");
  const SEG = [["blatt", "Blatt", [["ab", "📄 Arbeitsblatt"], ["loes", "✅ Lösungen"]], "nurL"],
    ["modus", "Einsatz", [["ani", "📱 Mit Animation (iPad)"], ["papier", "📄 Nur Papier"]], "nurL"],
    ["niveau", "Niveau", [["alle", "Alle"], ["leicht", "★"], ["mittel", "★★"], ["schwer", "★★★"]], ""],
    ["platz", "Schreibplatz", [["ohne", "ohne"], ["normal", "normal"], ["viel", "viel"]], ""]];
  box.innerHTML = `<div class="ld"><div class="lh"><h2 id="druck-t">🖨 Drucken</h2><button class="btn x" id="druck-x" aria-label="Schließen">✕</button></div>
    <div class="lb"><div class="dctl">${SEG.map(([k, t, v, cl]) => `<div class="drow${cl ? " " + cl : ""}"><span class="dl">${t}</span><div class="seg" data-k="${k}">${v.map(([x, l]) => `<button data-v="${x}" aria-pressed="false">${l}</button>`).join("")}</div></div>`).join("")}
      <div class="dchk-row"><label class="dchk"><input type="checkbox" id="druck-kn"> 🔥 Knobel</label><label class="dchk nurL"><input type="checkbox" id="druck-qr"> 📱 QR-Code zur Animation</label></div></div>
      <p class="phint" id="druck-seiten"></p><p class="phint" id="druck-weg" hidden></p><div class="dvor"><div class="dvor-in" id="druck-vor"><div class="db-sheet" id="druck-sheet"></div></div></div></div>
    <div class="dfoot"><button class="btn primary" id="druck-go">📄 Als PDF speichern / drucken</button><button class="btn" id="druck-zu">✕ Schließen</button>
      <small>Am iPad: Drucken → mit zwei Fingern auf die Vorschau zoomen → Teilen (z. B. GoodNotes / Dateien). Am PC: „Als PDF speichern“.</small></div></div>`;
  document.body.appendChild(box);
  let O = wahl(null);
  try { const sv = JSON.parse(localStorage.getItem("vis-druck")); if (sv) O = wahl(Object.assign({}, sv, { blatt: "ab" })); } catch (_) {}
  const speichern = () => { try { localStorage.setItem("vis-druck", JSON.stringify({ modus: O.modus, niveau: O.niveau, platz: O.platz, knobel: O.knobel, qr: O.qr })); } catch (_) {} };
  const skala = () => { const vor = $("#druck-vor"), s = $("#druck-sheet"); if (box.hidden) return;
    const w = vor.clientWidth, f = Math.min(1, w / s.offsetWidth); s.style.transform = `scale(${f})`; vor.style.height = Math.ceil(s.offsetHeight * f) + "px"; };
  function zeige(){
    if (document.body.classList.contains("schueler")){ O.blatt = "ab"; O.modus = "ani"; O.qr = false; }
    $$("#druck .seg").forEach(sg => $$("button", sg).forEach(b => b.setAttribute("aria-pressed", b.dataset.v === O[sg.dataset.k])));
    $("#druck-kn").checked = !!O.knobel;
    $("#druck-qr").checked = !!O.qr;
    $("#druck-sheet").innerHTML = html(O, false);
    const w = liste(O).weg, p = $("#druck-weg");
    p.hidden = !w.length;
    p.textContent = w.length ? "Im Papier-Modus weggelassen (braucht Animation): " + w.map(x => (x.nr ? `Nr. ${x.nr} (${x.st} ${x.i + 1})` : "🔥 Knobel") + " „" + kurz(x.q).slice(0, 40) + "…“").join(" · ") : "";
    skala(); seitenInfo();
  }
  /** Seitenzahl schätzen: Blöcke der Vorschau (unteilbar) auf A4-Nutzhöhe 271 mm packen; Überschrift bleibt bei der nächsten Aufgabe */
  function seiten(ohneKnobel){
    const s = $("#druck-sheet"), mm = s.offsetWidth / 210, H = 271, db = s.querySelector(".db"); if (!db || !mm) return 0;
    const hoehe = el => { const c = getComputedStyle(el); return (el.offsetHeight + parseFloat(c.marginTop) + parseFloat(c.marginBottom)) / mm; };
    const B = []; let vor = 0;
    [...db.children].forEach(el => { if (el.matches(".fuss,style") || (ohneKnobel && el.matches(".db-knob"))) return;
      if (el.matches("h3")){ vor += hoehe(el); return; } B.push(hoehe(el) + vor); vor = 0; });
    let n = 1, rest = H; B.forEach(h => { if (h > rest && rest < H){ n++; rest = H; } rest -= h; });
    return n;
  }
  function seitenInfo(){
    const p = $("#druck-seiten"), n = seiten(false), k = O.knobel && $("#druck-sheet .db-knob") ? seiten(true) : n;
    p.textContent = `Etwa ${n} Seite${n > 1 ? "n" : ""} A4.` + (k < n ? ` Ohne 🔥 Knobel: ${k}.` : "") + (n > 2 && O.platz !== "ohne" ? " Tipp: Schreibplatz „ohne“ (im Heft lösen) oder ein Niveau wählen." : "");
  }
  const oeffne = () => { O.blatt = "ab"; $("#druck-t").textContent = document.body.classList.contains("schueler") ? "📄 Arbeitsblatt" : "🖨 Arbeitsblatt & Drucken"; box.hidden = false; zeige(); $("#druck-go").focus(); };
  const schuelerAb = () => { O.blatt = "ab"; O.modus = "ani"; O.qr = false; $("#druck-t").textContent = "📄 Arbeitsblatt"; box.hidden = false; zeige(); $("#druck-go").focus(); };
  const zu = () => { box.hidden = true; const b = $("#druck-open"); if (b && b.offsetParent) b.focus(); };
  box.addEventListener("click", e => {
    if (e.target === box) return zu();
    const b = e.target.closest(".seg button"); if (b){ const k = b.parentNode.dataset.k; if (k === "blatt" && document.body.classList.contains("schueler")) return; O[k] = b.dataset.v; speichern(); zeige(); }
  });
  $("#druck-kn").addEventListener("change", e => { O.knobel = e.target.checked; speichern(); zeige(); });
  $("#druck-qr").addEventListener("change", e => { O.qr = e.target.checked; speichern(); zeige(); });
  $("#druck-x").addEventListener("click", zu); $("#druck-zu").addEventListener("click", zu);
  $("#druck-go").addEventListener("click", () => drucken(O));
  window.addEventListener("resize", skala);
  /* Esc schließt nur das Druckfenster; Fensterphase vor lern.js, damit dessen Tastenfang nichts davon abfängt */
  window.addEventListener("keydown", e => { if (box.hidden) return;
    if (e.key === "Escape"){ zu(); e.preventDefault(); }
    e.stopImmediatePropagation(); }, true);

  /* Knopf im Kopf des 📚-Fensters (nur Lehrermodus) */
  const ex = $("#lern-extra"), kn = document.createElement("button");
  kn.className = "btn nurL"; kn.id = "druck-open"; kn.title = "Arbeitsblatt oder Lösungsblatt drucken"; kn.setAttribute("aria-label", "Drucken");
  kn.innerHTML = `🖨<span class="lxl"> Drucken</span>`; kn.addEventListener("click", oeffne); ex.appendChild(kn);

  window.DRUCK = { html, liste, drucken, oeffne, schuelerAb, seiten: () => seiten(false) };
})();
