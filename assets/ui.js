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

/* ================= Unterricht: 4-Phasen-Flow, Symbol-Auftrag, Vis-Beamer-Board & Buch-Board =================
   Standard (docs/vereinheitlichung/01-standard.md & 07-masterplan-v3.md):
   1 🔍 Animation · 2 👥 Plenum · 3 📒 Sicherung & Auftrag · 4 ✏️ Übung (Vis-Aufgaben oder Buch-Board) · 🔥 Knobel · ⚠️ Fehler
   Inhalte stehen in LERN[id] bzw. MODS[id].lern(). */
(() => {
  const TABS = [["plen", "👥 Plenum"], ["aufg", "✏️ Aufgaben<span class=\"lxl\"> ★ ★★ ★★★</span>"], ["kno", "🔥 Knobel<span class=\"lxl\">aufgabe</span>"], ["heft", "📒 Heft"], ["fehl", "⚠️ <span class=\"lxl\">Typische </span>Fehler"]];
  const LV = [["leicht", "l", "★ leicht"], ["mittel", "m", "★★ mittel"], ["schwer", "s", "★★★ schwer"]];
  const AUFTRAG_GRUPPEN = [
    ["Wer", ["👤 Allein", "👥 Zu zweit", "🗣️ Alle"]],
    ["Was", ["👀 Schauen", "✍️ Abschreiben", "✏️ Rechnen", "📐 Zeichnen", "📖 Buch"]],
    ["Womit", ["📒 Heft", "📖 Buch"]],
    ["Zeit", ["⏱ 3 Min", "⏱ 5 Min", "⏱ 10 Min", "⏱ 15 Min"]]
  ];

  const box = document.createElement("div"); box.className = "lern"; box.id = "lern"; box.hidden = true;
  box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-labelledby", "lern-t");
  box.innerHTML = `<div class="ld"><div class="lh"><h2 id="lern-t"></h2>
    <div class="seg" id="lern-tab">${TABS.map(([v, t], i) => `<button data-v="${v}" aria-pressed="${i === 0}">${t}</button>`).join("")}</div>
    <span id="lern-extra"></span><button class="btn x" id="lern-x" aria-label="Schließen">✕</button></div><div class="lb" id="lern-b"></div></div>`;
  document.body.appendChild(box);

  let btn = $("#lern-open");
  if (!btn){
    btn = document.createElement("button"); btn.className = "lbtn"; btn.id = "lern-open"; btn.innerHTML = "📚 Unterricht";
    btn.title = "Plenum, Aufgaben in 3 Niveaus, Knobelaufgabe, Heft und typische Fehler";
    document.body.appendChild(btn);
  }
  /* Angeheftete Aufgaben: bleiben über der Seite stehen, auch wenn das Fenster zu ist */
  const pin = document.createElement("aside"); pin.className = "lpin"; pin.id = "lern-pin"; pin.hidden = true;
  pin.setAttribute("aria-label", "Angeheftete Aufgaben"); document.body.appendChild(pin);

  const L = {
    id: null, key: null, tab: "plen", k: 0, step: 0,
    aufgMode: "vis", aufgLvl: "leicht", aufgAllSol: false, editBuch: false, editAuftrag: null,
    beamerAuftrag: "", beamerBuch: null, beamerRev: null
  };
  const body = $("#lern-b");
  const mod = id => (typeof MODS !== "undefined" && MODS[id]) || null;
  const klasse = () => (typeof ST !== "undefined" && ST.kl) || 0;
  const keyOf = id => { const m = mod(id); return (m && m.lernKey ? m.lernKey() : id) + "@" + klasse(); };
  const isBeamer = () => !!(window.BEAMER_UI && BEAMER_UI.isBeamer && BEAMER_UI.isBeamer());
  const isCockpit = () => !!(window.BEAMER_UI && BEAMER_UI.isCockpit && BEAMER_UI.isCockpit());
  const isSchueler = () => document.body.classList.contains("schueler") || (typeof EXPORT !== "undefined" && !!EXPORT);
  const escH = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" })[c]);
  let cache = null;

  const unitId = idOverride => {
    const id = idOverride || L.id || (typeof current !== "undefined" ? current : null);
    if (!id || id === "start") return "";
    try {
      if (typeof idVon === "function"){
        const m = mod(id);
        return idVon(id, klasse(), m && m.sub ? m.sub() : null) || id;
      }
    } catch (_) {}
    return id;
  };

  /** Buchseite aus dem Steckbrief der gezeigten Einheit */
  const buchJetzt = idOverride => {
    try {
      const id = idOverride || L.id || (typeof current !== "undefined" ? current : null);
      if (!id || id === "start") return null;
      const m = mod(id);
      return buchVon(id, klasse(), m && m.sub ? m.sub() : null);
    } catch (_) { return null; }
  };

  /** Alte und neue Form auf die Standard-Form bringen */
  const norm = r => {
    if (!r) return null;
    const k = r.kl && r.kl[klasse()];
    const d = k ? Object.assign({}, r, k) : r;
    let A = d.aufgaben;
    if (!A && d.ueben) A = Object.fromEntries(LV.map(([l], i) => [l, d.ueben[i] ? [{ q: d.ueben[i].q, fig: d.ueben[i].fig, tipp: d.ueben[i].tipp, wortHilfe: d.ueben[i].wortHilfe, a: d.ueben[i].loes }] : []]));
    return { titel: d.titel, plenum: d.plenum || d.beispiele || [], aufgaben: A || { leicht: [], mittel: [], schwer: [] },
      knobel: d.knobel || null, heft: d.heft ? Object.assign({}, d.heft, { buch: d.heft.buch || buchJetzt() }) : null, fehler: d.fehler || d.faelle || [] };
  };
  const data = () => { const m = mod(L.id); return m && m.lern ? cache : norm(LERN[L.id]); };
  const nameOf = id => katName(id);
  const leer = t => `<p class="phint">Für dieses Thema ${t} noch nicht eingetragen.</p>`;

  /* ---- Lokale Speicherung für Symbol-Aufträge & Buch-Board (nur Lehrkraft) ---- */
  const loadMap = key => { try { const r = JSON.parse(localStorage.getItem(key) || "{}"); return r && typeof r === "object" ? r : {}; } catch (_) { return {}; } };
  const saveMap = (key, obj) => { try { localStorage.setItem(key, JSON.stringify(obj)); } catch (_) {} };
  const getAuftrag = (ph, def) => {
    if (isBeamer()) return L.beamerAuftrag && L.beamerAuftrag.trim() ? L.beamerAuftrag : def;
    if (isSchueler()) return def;
    const all = loadMap("vis-auftrag-v3");
    const v = all[unitId() + ":" + ph];
    return v && v.trim() ? v : def;
  };
  const setAuftrag = (ph, val) => {
    const all = loadMap("vis-auftrag-v3"), k = unitId() + ":" + ph;
    if (val && val.trim()) all[k] = val.trim();
    else delete all[k];
    saveMap("vis-auftrag-v3", all);
  };
  const getBuchCfg = () => {
    if (isBeamer() && L.beamerBuch) return L.beamerBuch;
    const defBuch = buchJetzt() || "";
    const all = isSchueler() ? {} : loadMap("vis-buch-v3");
    const c = all[unitId()] || {};
    return { buch: c.buch !== undefined && c.buch !== "" ? c.buch : defBuch, leicht: c.leicht || "", mittel: c.mittel || "", schwer: c.schwer || "", hinweis: c.hinweis || "", qr: !!c.qr };
  };
  const saveBuchCfg = cfg => {
    const all = loadMap("vis-buch-v3"), uid = unitId();
    if (!uid) return;
    if (!cfg) delete all[uid];
    else all[uid] = cfg;
    saveMap("vis-buch-v3", all);
  };

  const renderAuftragBlock = (ph, def) => {
    const val = getAuftrag(ph, def);
    const parts = String(val).split("·").map(s => s.trim()).filter(Boolean);
    const tm = val.match(/⏱\s*(\d+)\s*Min/i);
    const canTimer = tm && typeof window.BOARD_UI !== "undefined" && typeof window.BOARD_UI.openTimer === "function";
    let h = `<div class="vis-auftrag">${parts.map(s => `<span class="vis-tag">${escH(s)}</span>`).join("")}
      <span class="auf-act">${canTimer ? `<button class="btn nurL" data-l="timer" data-min="${tm[1]}" title="Timer auf ${tm[1]} Minuten stellen">⏱ ${tm[1]} Min</button>` : ""}
      <button class="btn nurL" data-l="aedit" data-ph="${ph}" aria-pressed="${L.editAuftrag === ph}">✎ Auftrag</button></span></div>`;
    if (L.editAuftrag === ph && !isSchueler()){
      h += `<div class="auftrag-edit" data-ph="${ph}">
        ${AUFTRAG_GRUPPEN.map(([lbl, items], gi) => `<div class="ae-grp"><span class="ae-lbl">${lbl}:</span>${items.map(it => `<button class="btn" data-l="apill" data-gi="${gi}" data-val="${escH(it)}">${escH(it)}</button>`).join("")}</div>`).join("")}
        <div class="ae-grp"><input id="ae-inp" type="text" value="${escH(val)}" placeholder="z. B. 👤 Allein · ✏️ Rechnen · 📒 Heft · ⏱ 10 Min" aria-label="Arbeitsanweisung">
          <button class="btn primary" data-l="asave" data-ph="${ph}">✓ Speichern</button>
          <button class="btn" data-l="areset" data-ph="${ph}" title="Auf Standard zurücksetzen">↺</button></div>
      </div>`;
    }
    return h;
  };

  /** Aufgabe mit schrittweiser Lösung (für Plenum und Knobelaufgabe) */
  const renderStepItems = (all, count, n) => all.slice(0, count).map((s, i) => `<li class="${i === n - 1 ? "ans" : ""}">${i === n - 1 ? `<b>✓ Ergebnis:</b> <span class="sol-final">${s}</span>` : `<span class="sol-step">→ ${s}</span>`}</li>`).join("");
  const stepper = (ex, label, isPlen) => {
    const n = ex.steps.length + 1, all = ex.steps.concat([ex.a]);
    if (isBeamer()){
      const rev = Math.max(0, Math.min(n, L.step));
      return `<div class="lq"><small>${label}</small>${ex.q}</div>${ex.fig ? `<div class="lfig">${ex.fig}</div>` : ""}
        ${(ex.tipp || ex.wortHilfe) && !rev ? `<div class="vis-help-box" style="margin-bottom:8px"><div class="vis-help-row"><span class="q-badge">?</span><div>${ex.wortHilfe ? `<b>Wort:</b> ${ex.wortHilfe}${ex.tipp ? "<br>" : ""}` : ""}${ex.tipp || ""}</div></div></div>` : ""}
        ${ex.starter ? `<details class="lstart"><summary>💬 Satzstarter</summary><div>${ex.starter}</div></details>` : ""}
        ${rev ? `<ol class="lst beamer-sol">${renderStepItems(all, rev, n)}</ol>` : ""}`;
    }
    const preview = isCockpit() ? `<div class="cockpit-preview nurL"><div class="cp-hdr"><span>👁 Musterlösung (nur Laptop)</span><span class="cp-tag">Beamer: ${BEAMER_UI.beamerStep()}/${n}</span></div>${ex.steps.length ? `<ol>${ex.steps.map(s => `<li>${s}</li>`).join("")}</ol>` : ""}<div class="cp-ans">✓ <span class="sol-final">${ex.a}</span></div></div>` : "";
    return `<div class="lq"><small>${label}</small>${ex.q}</div>${ex.fig ? `<div class="lfig">${ex.fig}</div>` : ""}
      ${!isPlen && ex.zeige ? `<div class="lctl" style="margin-bottom:8px"><button class="btn" data-l="zeige">🔍 in der Animation zeigen</button></div>` : ""}
      ${(ex.tipp || ex.wortHilfe) && !L.step ? `<div class="vis-help-box" style="margin-bottom:8px"><div class="vis-help-row"><span class="q-badge">?</span><div>${ex.wortHilfe ? `<b>Wort:</b> ${ex.wortHilfe}${ex.tipp ? "<br>" : ""}` : ""}${ex.tipp || ""}</div></div></div>` : ""}
      ${ex.starter ? `<details class="lstart"><summary>💬 Satzstarter</summary><div>${ex.starter}</div></details>` : ""}
      <ol class="lst nurL">${renderStepItems(all, L.step, n)}</ol>
      <div class="lctl nurL"><button class="btn primary grow" data-l="step" ${L.step >= n ? "disabled" : ""}>${L.step ? "→ nächster Schritt" : "✓ Auflösung"} (${L.step}/${n})</button>
      <button class="btn" data-l="all" ${L.step >= n ? "disabled" : ""}>alles</button><button class="btn" data-l="back" ${L.step ? "" : "disabled"} title="Schritt zurück">◀</button><button class="btn" data-l="zero" ${L.step ? "" : "disabled"} title="Verdecken">↺</button></div>${preview}`;
  };

  /** Im Plenum: Animation automatisch auf die aktuelle Frage einstellen (ohne Panel zu schließen) */
  let inZeige = false;
  const runZeige = fn => {
    if (typeof fn !== "function") return;
    inZeige = true;
    try { fn(); } catch (_) {}
    finally { inZeige = false; }
  };
  const autoZeige = () => {
    if (L.tab !== "plen" || box.hidden) return;
    const d = data(), ex = d && d.plenum && d.plenum[L.k];
    if (ex) runZeige(ex.zeige);
  };
  const autoZeigeAufl = () => {
    if (isSchueler() || L.tab !== "plen" || box.hidden) return;
    const d = data(), ex = d && d.plenum && d.plenum[L.k];
    if (ex) runZeige(ex.zeigeAufl);
  };
  const syncDock = () => {
    const dock = !box.hidden && L.tab === "plen";
    box.classList.toggle("dock-plen", dock);
    if (dock && typeof window.setNavZu === "function") window.setNavZu(true);
  };
  const syncPhase = () => {
    const bar = $("#phase-bar");
    if (!bar) return;
    const akt = box.hidden ? "ani" : L.tab;
    bar.querySelectorAll("[data-phase]").forEach(b => b.setAttribute("aria-selected", String(b.dataset.phase === akt)));
    const pb = $("#phase-buch"), curId = typeof current !== "undefined" ? current : L.id;
    if (pb){
      const bTxt = curId && curId !== "start" ? buchJetzt(curId) : null;
      pb.hidden = !bTxt;
      if (bTxt) pb.textContent = "📖 " + bTxt;
    }
  };

  function renderAufgaben(d){
    const sch = isSchueler(), uid = unitId(), isBuch = L.aufgMode === "buch";
    const lvlInfo = LV.find(x => x[0] === L.aufgLvl);
    const bar = `<div class="aufg-bar">
      <div class="seg" role="group" aria-label="Übungsart">
        <button data-l="amode" data-v="vis" aria-pressed="${!isBuch}">✏️ Vis-Aufgaben</button>
        <button data-l="amode" data-v="buch" aria-pressed="${isBuch}">📖 Buch-Board</button>
      </div>
      ${!isBuch ? `<div class="seg" role="group" aria-label="Niveau">
        ${LV.map(([l, , t]) => `<button data-l="alvl" data-v="${l}" aria-pressed="${L.aufgLvl === l}">${t}</button>`).join("")}
        <button data-l="alvl" data-v="alle" aria-pressed="${L.aufgLvl === "alle"}">Alle</button>
      </div>` : ""}
      <div class="aufg-acts">
        ${!isBuch && L.aufgLvl !== "alle" && (d.aufgaben[L.aufgLvl] || []).length ? `<button class="btn" data-l="pin" data-v="${L.aufgLvl}" title="Aufgaben über der Animation anheften">📌 Anheften</button>` : ""}
        ${!isBuch && !sch ? `<button class="btn nurL" data-l="asols" aria-pressed="${L.aufgAllSol}">${L.aufgAllSol ? "👁 Lösungen aus" : "👁 Alle Lösungen"}</button>` : ""}
        ${isBuch && !sch ? `<button class="btn primary nurL" data-l="bedit" aria-pressed="${L.editBuch}">✎ Buch-Aufgaben</button>` : ""}
      </div>
    </div>`;

    if (isBuch){
      const cfg = getBuchCfg();
      const rows = [["leicht", "", "★ leicht"], ["mittel", "m", "★★ mittel"], ["schwer", "s", "★★★ schwer"]].filter(([k]) => cfg[k] && cfg[k].trim());
      const qrUrl = uid && typeof SCHUELER_BASE === "string" ? SCHUELER_BASE + uid + ".html" : "";
      const qrHtml = cfg.qr && qrUrl && typeof window.QR_SVG === "function"
        ? `<div class="buch-qr">${window.QR_SVG(qrUrl, { quiet: 3 })}<small>📱 Hilfe-Animation (iPad)</small></div>` : "";
      let h = bar + renderAuftragBlock("buch", "👤 Allein · 📖 Buch · 📒 Heft · ⏱ 15 Min");
      if (L.editBuch && !sch){
        h += `<div class="buch-edit nurL">
          <label>📖 Buch &amp; Seite<input id="be-buch" type="text" value="${escH(cfg.buch)}" placeholder="z. B. Schnittpunkt 6, S. 83"></label>
          <label>★ leicht (Nr.)<input id="be-l" type="text" value="${escH(cfg.leicht)}" placeholder="z. B. Nr. 1, 2"></label>
          <label>★★ mittel (Nr.)<input id="be-m" type="text" value="${escH(cfg.mittel)}" placeholder="z. B. Nr. 4, 5"></label>
          <label>★★★ schwer (Nr.)<input id="be-s" type="text" value="${escH(cfg.schwer)}" placeholder="z. B. Nr. 8"></label>
          <label style="grid-column:1/-1">Kurz-Hinweis (optional)<input id="be-hinw" type="text" value="${escH(cfg.hinweis)}" placeholder="z. B. Nur a) und b) lösen · Skizze nicht vergessen"></label>
          <div class="be-full">
            <label class="be-chk"><input id="be-qr" type="checkbox"${cfg.qr ? " checked" : ""}> 📱 Hilfe-QR fürs iPad am Board zeigen</label>
            <button class="btn primary" data-l="bsave">✓ Fertig</button>
            <button class="btn" data-l="bclr">↺ Leeren</button>
          </div>
        </div>`;
      }
      h += `<div class="buch-board">
        <div class="buch-main">
          <div class="buch-head">📖 ${escH(cfg.buch || "Schulbuch")}</div>
          ${rows.length ? `<div class="buch-rows">${rows.map(([k, cls, lbl]) => `<div class="buch-row ${cls}"><b>${lbl}</b><span>${escH(cfg[k])}</span></div>`).join("")}</div>`
            : `<p class="phint">${sch ? "Aufgabennummern nennt deine Lehrkraft." : "Noch keine Aufgabennummern eingetragen – oben „✎ Buch-Aufgaben“ antippen."}</p>`}
          ${cfg.hinweis ? `<div class="buch-note">📌 ${escH(cfg.hinweis)}</div>` : ""}
        </div>
        ${qrHtml}
      </div>`;
      return h;
    }

    const auftrag = renderAuftragBlock("aufg", "👤 Allein · ✏️ Rechnen · 📒 Heft · ⏱ 10 Min");
    const bm = isBeamer(), cp = isCockpit();
    const renderTaskItem = (u, l, i) => {
      const kKey = `l${l}${i}`, helpBtn = (u.tipp || u.wortHilfe) ? `<button class="btn" data-l="rv" data-t="t${l}${i}"><span class="q-badge">?</span> Hilfe</button>` : "";
      const helpBox = (u.tipp || u.wortHilfe) ? `<div class="rv t" data-r="t${l}${i}" hidden>${u.wortHilfe ? `<b>Wort:</b> ${u.wortHilfe}${u.tipp ? "<br>" : ""}` : ""}${u.tipp || ""}</div>` : "";
      if (bm){
        const rev = !!(L.beamerRev && L.beamerRev.has(kKey));
        return `<li><div class="q">${u.q}</div>${u.fig ? `<div class="lfig">${u.fig}</div>` : ""}${helpBtn ? `<div class="row">${helpBtn}</div>` : ""}${helpBox}${rev ? `<div class="rv beamer-sol">✓ <span class="sol-final">${u.a}</span></div>` : ""}</li>`;
      }
      const bBtn = cp ? `<button class="btn b-rev nurL" data-l="brev" data-t="${kKey}" aria-pressed="${BEAMER_UI.hasRevealed(kKey)}" title="Lösung am Beamer zeigen/verdecken">→ Beamer</button>` : "";
      return `<li><div class="q">${u.q}</div>${u.fig ? `<div class="lfig">${u.fig}</div>` : ""}
        <div class="row">${helpBtn}<button class="btn primary nurL" data-l="rv" data-t="${kKey}">✓ Lösung</button>${bBtn}</div>
        ${helpBox}<div class="rv nurL" data-r="${kKey}"${L.aufgAllSol && !sch ? "" : " hidden"}>✓ <span class="sol-final">${u.a}</span></div></li>`;
    };
    if (L.aufgLvl === "alle"){
      return bar + auftrag + `<div class="lev">${LV.map(([l, c, t]) => { const A = d.aufgaben[l] || [];
        return `<div class="lcard ${c}"><div class="lch"><h3>${t}</h3>${A.length ? `<button class="btn" data-l="pin" data-v="${l}" title="Aufgaben über der Seite stehen lassen">📌 Anheften</button>` : ""}</div>
          ${A.length ? `<ol class="lal">${A.map((u, i) => renderTaskItem(u, l, i)).join("")}</ol>` : `<p class="phint">Noch keine Aufgaben.</p>`}</div>`; }).join("")}</div>`;
    }

    const [l, c, t] = lvlInfo || LV[0], A = d.aufgaben[l] || [];
    return bar + auftrag + `<div class="aufg-board ${c}"><h3>${t}</h3>
      ${A.length ? `<ol class="lal">${A.map((u, i) => renderTaskItem(u, l, i)).join("")}</ol>` : `<p class="phint">Noch keine Aufgaben.</p>`}</div>`;
  }

  const notifyBeamer = () => { if (!isBeamer() && window.BEAMER_UI && BEAMER_UI.notify) BEAMER_UI.notify(); };

  function render(){
    const d = data(); $("#lern-t").textContent = "📚 " + nameOf(L.id) + (d && d.titel ? " · " + d.titel : "");
    $$("#lern-tab button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === L.tab));
    syncDock();
    syncPhase();
    if (!d){ body.innerHTML = leer("sind die Unterrichtsinhalte"); notifyBeamer(); return; }
    if (L.tab === "plen"){
      const B = d.plenum, ex = B[L.k];
      if (!ex){ body.innerHTML = leer("sind die Plenumsfragen"); notifyBeamer(); return; }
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
      body.innerHTML = renderAufgaben(d);
    } else if (L.tab === "kno"){
      body.innerHTML = d.knobel ? `<div class="lknob">${stepper(d.knobel, "🔥 Sehr schwer – für Profis", false)}</div>` : leer("ist die Knobelaufgabe");
    } else if (L.tab === "heft"){
      const h = d.heft;
      body.innerHTML = h ? `${renderAuftragBlock("heft", h.auftrag || "👤 Allein · ✍️ Abschreiben · 📒 Heft · ⏱ 5 Min")}<div class="tafel inl"><h3>📒 ${h.title}</h3><div class="tb"><div class="tt">${h.text}</div><div>${h.svg || ""}${h.tip ? `<div class="tip">${h.tip}</div>` : ""}</div></div>${h.buch ? `<div class="lbuch">📖 Buch: ${h.buch}</div>` : ""}</div>` : leer("ist das Tafelbild");
    } else {
      const F = d.fehler;
      body.innerHTML = F.length ? `<div class="lfl">${F.map((f, i) => `<div class="lcard"><h3>⚠️ ${f.title}</h3><div class="q">${f.problem}</div><div class="rv"><b>Merke:</b> ${f.merke}</div>${f.zeige ? `<button class="btn" data-l="fz" data-i="${i}">🔍 in der Animation zeigen</button>` : ""}</div>`).join("")}</div>` : leer("sind die typischen Fehler");
    }
    notifyBeamer();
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
    if (a === "brev"){ if (window.BEAMER_UI && BEAMER_UI.toggleRevealKey) BEAMER_UI.toggleRevealKey(b.dataset.t); return; }
    if (a === "pin"){ pinLevel(b.dataset.v); close(); return; }
    if (a === "zeige"){ const f = (L.tab === "kno" ? d.knobel : d.plenum[L.k]).zeige; if (L.tab !== "plen") close(); runZeige(f); return; }
    if (a === "fz"){ const f = d.fehler[+b.dataset.i].zeige; close(); if (f) f(); return; }
    if (a === "timer"){ if (window.BOARD_UI && window.BOARD_UI.openTimer) window.BOARD_UI.openTimer(+b.dataset.min || 5); return; }
    if (a === "aedit"){ L.editAuftrag = L.editAuftrag === b.dataset.ph ? null : b.dataset.ph; render(); return; }
    if (a === "apill"){
      const inp = $("#ae-inp"); if (!inp) return;
      const gi = +b.dataset.gi, val = b.dataset.val, opts = AUFTRAG_GRUPPEN[gi][1];
      let parts = inp.value.split("·").map(s => s.trim()).filter(Boolean);
      const idx = parts.findIndex(p => opts.includes(p));
      if (idx >= 0) parts[idx] = val; else parts.push(val);
      inp.value = parts.join(" · ");
      return;
    }
    if (a === "asave"){ const inp = $("#ae-inp"); if (inp) setAuftrag(b.dataset.ph, inp.value); L.editAuftrag = null; render(); return; }
    if (a === "areset"){ setAuftrag(b.dataset.ph, ""); L.editAuftrag = null; render(); return; }
    if (a === "amode"){ L.aufgMode = b.dataset.v; L.editBuch = false; L.editAuftrag = null; render(); return; }
    if (a === "alvl"){ L.aufgLvl = b.dataset.v; render(); return; }
    if (a === "asols"){ if (!isSchueler()) L.aufgAllSol = !L.aufgAllSol; render(); return; }
    if (a === "bedit"){ if (!isSchueler()) L.editBuch = !L.editBuch; render(); return; }
    if (a === "bsave"){
      if (!isSchueler()){
        saveBuchCfg({
          buch: ($("#be-buch") && $("#be-buch").value.trim()) || "",
          leicht: ($("#be-l") && $("#be-l").value.trim()) || "",
          mittel: ($("#be-m") && $("#be-m").value.trim()) || "",
          schwer: ($("#be-s") && $("#be-s").value.trim()) || "",
          hinweis: ($("#be-hinw") && $("#be-hinw").value.trim()) || "",
          qr: !!($("#be-qr") && $("#be-qr").checked)
        });
      }
      L.editBuch = false; render(); return;
    }
    if (a === "bclr"){ if (!isSchueler()) saveBuchCfg(null); L.editBuch = false; render(); return; }

    let qChanged = false;
    const prevStep = L.step;
    if (a === "go"){ L.k = +b.dataset.i; L.step = 0; qChanged = true; }
    if (a === "prev"){ L.k = (L.k - 1 + d.plenum.length) % d.plenum.length; L.step = 0; qChanged = true; }
    if (a === "next"){ L.k = (L.k + 1) % d.plenum.length; L.step = 0; qChanged = true; }
    if (a === "step") L.step = Math.min(L.step + 1, stepsOf());
    if (a === "all") L.step = stepsOf();
    if (a === "back") L.step = Math.max(0, L.step - 1);
    if (a === "zero") L.step = 0;
    render();
    if (qChanged || (a === "zero" && L.tab === "plen")) autoZeige();
    else if (L.tab === "plen" && (a === "step" || a === "all") && L.step >= stepsOf() && prevStep < stepsOf()) autoZeigeAufl();
    if (a === "step" || a === "all"){ const li = body.querySelector(".lst li:last-child"); if (li) li.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
  });

  $("#lern-tab").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    L.tab = b.dataset.v; L.step = 0; L.editAuftrag = null; L.editBuch = false;
    render(); autoZeige(); body.scrollTop = 0;
  });

  const open = (tab, opts) => {
    if (typeof current === "undefined" || current === "start") return;
    const kk = keyOf(current);
    if (L.id !== current || L.key !== kk){
      L.id = current; L.key = kk; L.k = 0; L.step = 0;
      L.aufgMode = "vis"; L.aufgAllSol = false; L.editBuch = false; L.editAuftrag = null;
      L.tab = "plen";
    }
    if (typeof tab === "string" && TABS.some(t => t[0] === tab)){
      if (L.tab !== tab) L.step = 0;
      L.tab = tab;
    }
    if (opts && opts.buch) L.aufgMode = "buch";
    L.editAuftrag = null; L.editBuch = false;
    const m = mod(L.id); if (m && m.lern) cache = norm(m.lern());
    box.hidden = false;
    render(); autoZeige();
    body.scrollTop = 0;
  };
  const close = () => {
    box.hidden = true; box.classList.remove("dock-plen");
    L.editAuftrag = null; L.editBuch = false;
    syncPhase();
    notifyBeamer();
  };

  const bar = $("#phase-bar");
  if (bar){
    bar.addEventListener("click", e => {
      const p = e.target.closest("[data-phase]");
      if (p){
        if (p.dataset.phase === "ani") close();
        else open(p.dataset.phase);
        p.blur(); return;
      }
      if (e.target.closest("#phase-buch")){ open("aufg", { buch: true }); return; }
      if (e.target.closest("#phase-druck")){ if (window.DRUCK) window.DRUCK.oeffne(); }
    });
  } else {
    btn.addEventListener("click", () => open("plen"));
  }
  $("#lern-x").addEventListener("click", () => { close(); btn.focus(); });
  box.addEventListener("click", e => { if (e.target === box && L.tab !== "plen") close(); });

  /* Tasten im Fenster: 1–4 Phasen, → / PageDown / Leertaste nächster Schritt, ← / PageUp zurück, Esc schließen. */
  document.addEventListener("keydown", e => {
    if (box.hidden) return;
    let handled = false;
    if (e.key === "Escape"){ close(); btn.focus(); handled = true; }
    else if (!e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && !(e.target && e.target.closest && e.target.closest("input,textarea,select"))){
      if (e.key === "1"){ close(); handled = true; }
      else if (e.key === "2"){ open("plen"); handled = true; }
      else if (e.key === "3"){ open("heft"); handled = true; }
      else if (e.key === "4"){ open("aufg"); handled = true; }
      else if (!isSchueler() && (L.tab === "plen" || L.tab === "kno") && data() && (L.tab === "kno" ? data().knobel : data().plenum[L.k]) && !(e.target && e.target.closest && e.target.closest("button,select,input") && (e.key === " " || e.key === "Enter"))){
        const isNext = e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ";
        const isPrev = e.key === "ArrowLeft" || e.key === "PageUp";
        if (isNext){
          const prev = L.step;
          if (isCockpit()){
            BEAMER_UI.revealStep("next");
            L.step = Math.max(L.step, BEAMER_UI.beamerStep());
          } else {
            L.step = Math.min(L.step + 1, stepsOf());
          }
          render();
          if (L.tab === "plen" && L.step >= stepsOf() && prev < stepsOf()) autoZeigeAufl();
          handled = true;
        } else if (isPrev){
          if (isCockpit()){
            BEAMER_UI.revealStep("prev");
            L.step = Math.min(L.step, BEAMER_UI.beamerStep());
          } else {
            L.step = Math.max(0, L.step - 1);
          }
          render();
          handled = true;
        }
      }
    }
    if (handled){
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);

  const getState = () => {
    const d = data();
    const aufgDef = L.tab === "heft" ? (d && d.heft && d.heft.auftrag) || "👤 Allein · ✍️ Abschreiben · 📒 Heft · ⏱ 5 Min"
      : L.aufgMode === "buch" ? "👤 Allein · 📖 Buch · 📒 Heft · ⏱ 15 Min"
      : "👤 Allein · ✏️ Rechnen · 📒 Heft · ⏱ 10 Min";
    const ph = L.tab === "heft" ? "heft" : L.aufgMode === "buch" ? "buch" : "aufg";
    return {
      open: !box.hidden,
      tab: L.tab,
      k: L.k,
      aufgMode: L.aufgMode,
      aufgLvl: L.aufgLvl,
      auftrag: (L.tab === "heft" || L.tab === "aufg") ? getAuftrag(ph, aufgDef) : "",
      buch: L.tab === "aufg" && L.aufgMode === "buch" ? getBuchCfg() : null
    };
  };
  const applyBeamer = st => {
    if (!st) return;
    L.beamerAuftrag = st.auftrag || "";
    L.beamerBuch = st.buch || null;
    L.beamerRev = new Set(Array.isArray(st.beamerRev) ? st.beamerRev : []);
    if (!st.open){
      if (!box.hidden) close();
      return;
    }
    if (typeof current === "undefined" || current === "start") return;
    const kk = keyOf(current);
    if (L.id !== current || L.key !== kk){
      L.id = current; L.key = kk;
      const m = mod(L.id); if (m && m.lern) cache = norm(m.lern());
    }
    L.tab = TABS.some(t => t[0] === st.tab) ? st.tab : "plen";
    L.k = typeof st.k === "number" ? st.k : 0;
    L.aufgMode = st.aufgMode || "vis";
    L.aufgLvl = st.aufgLvl || "leicht";
    L.step = typeof st.beamerStep === "number" ? st.beamerStep : 0;
    L.editAuftrag = null; L.editBuch = false; L.aufgAllSol = false;
    box.hidden = false;
    render();
    autoZeige();
  };

  syncPhase();
  window.LERN_UI = { open, close, closePin: () => { pin.hidden = true; }, isOpen: () => !box.hidden, inZeige: () => inZeige, norm, daten: () => data(), id: () => L.id, syncPhase, getState, applyBeamer, refreshCockpit: () => { if (!box.hidden) render(); } };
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
