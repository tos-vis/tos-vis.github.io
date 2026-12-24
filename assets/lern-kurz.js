/* ================= Unterrichtsinhalte je Thema ================= */
const fr = (z, n) => `<span class="fr"><i>${z}</i><i>${n}</i></span>`;
/* Kleine Skizzen im Heft-Stil (dunkle Tinte auf hellem Papier) */
const INK = "#16202a", BLU = "#1d4ed8", RED = "#c81e3a";
const svgW = (vb, inner) => `<svg viewBox="${vb}"><g font-family="system-ui,sans-serif" font-weight="700" font-size="18" stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>`;
/** Zahlenstrahl-Skizze: von a bis b, Striche alle t, beschriftet alle lt; Markierungen [{v, txt, col}] */
function zsSvg(a, b, t, lt, marks = [], W = 560){
  const x = v => 30 + (v - a) / (b - a) * (W - 60), n = Math.round((b - a) / t);
  let s = `<line x1="16" y1="70" x2="${W - 8}" y2="70" stroke="${INK}" stroke-width="3"/><path d="M${W - 8} 70l-12-7v14z" fill="${INK}"/>`;
  for (let i = 0; i <= n; i++){ const v = +(a + i * t).toFixed(6), big = Math.abs(v / lt - Math.round(v / lt)) < 1e-6;
    s += `<line x1="${x(v)}" y1="${big ? 58 : 63}" x2="${x(v)}" y2="${big ? 82 : 77}" stroke="${INK}" stroke-width="${big ? 2.5 : 1.5}"/>`;
    if (big) s += `<text x="${x(v)}" y="104" text-anchor="middle" fill="${INK}" font-size="16">${String(v).replace(".", ",").replace("-", "−")}</text>`; }
  marks.forEach(m => { s += `<path d="M${x(m.v)} 52l-8-14h16z" fill="${m.col || RED}"/>`; if (m.txt) s += `<text x="${x(m.v)}" y="30" text-anchor="middle" fill="${m.col || RED}">${m.txt}</text>`; });
  return svgW(`0 0 ${W} 115`, s);
}
/** Name eines Themas ohne Symbol */
const navLabel = nb => [...nb.childNodes].filter(n => !(n.classList && n.classList.contains("ic"))).map(n => n.textContent).join("").trim();
const GEOHEFT_OF = id => GEOHEFT[id];
/** „🔍 In der Animation zeigen“ für Werkstatt-Seiten: drückt erst die Knöpfe (CSS-Selektoren), setzt dann die Felder.
    Beispiel: zeige: ZG(["#z-snap [data-v='0.5']"], { "#z-min": -5, "#z-max": 5, "#z-mark": -2.5 }) */
const ZG = (knoepfe = [], felder = {}) => () => voreinstellen(ST.id, { klick: knoepfe, felder });
const MZ = (patch, simPatch) => () => { try { const f = document.querySelector("#v-elektromotor iframe"); if (f && f.contentWindow && typeof f.contentWindow.setScene === "function") f.contentWindow.setScene(patch, simPatch); } catch (_) {} };

/* Unterrichtsinhalte der Mathe-Seiten: je Einheit eine Datei in lern/<id>.js (docs/vereinheitlichung/04-anleitung-mathe-inhalte.md). Hier nur noch Elektromotor. */
const LERN = {
/* ---------------- Elektromotor (Physik) ---------------- */
elektromotor: {
  plenum: [
    { typ: "Bauteile benennen", q: "Aus welchen Teilen besteht ein einfacher Gleichstrommotor?", zeige: MZ({ U: 6, comm: true, slow: true }), starter: "Ein Motor hat einen ___ und einen ___.",
      steps: [], a: "" },
    { typ: "Warum dreht er sich?", q: "Warum dreht sich die Spule?", zeige: MZ({ U: 6, comm: true, show: { field: true, current: true, poles: true, force: true } }), starter: "Die Spule dreht sich, weil ___.",
      steps: [], a: "" },
    { typ: "Kommutator", q: "Welche Aufgabe hat der Kommutator?", zeige: MZ({ U: 6, comm: true, slow: true }), starter: "Der Kommutator sorgt dafür, dass ___.",
      steps: [], a: "" },
    { typ: "Drehrichtung ändern", q: "Wie kann man die Drehrichtung umkehren?", zeige: MZ({ U: 6, p: -1, comm: true }), starter: "Die Drehrichtung ändert sich, wenn ___.",
      steps: [], a: "" },
    { typ: "Totpunkt", q: "Was ist der Totpunkt? Wie kommt der Motor darüber?", zeige: MZ({ U: 6, comm: true, slow: true }, { th: 0, om: 0 }), starter: "Am Totpunkt fließt ___.",
      steps: [], a: "" },
    { typ: "Energieumwandlung", q: "Welche Energieumwandlung findet im Motor statt?", zeige: MZ({ U: 9, comm: true }), starter: "Aus elektrischer Energie wird ___.",
      steps: [], a: "" },
  ],
  aufgaben: {
    leicht: [
      { q: "Was passiert, wenn sich zwei Nordpole gegenüberstehen?", wortHilfe: "Nordpol = ein Ende des Magneten", tipp: "Gleich oder ungleich?", a: "" },
      { q: "Nenne drei Bauteile eines einfachen Gleichstrom-Elektromotors.", tipp: "Denke an den feststehenden und den drehbaren Teil.", a: "" },
      { q: "Welche Energieumwandlung findet im Elektromotor statt?", wortHilfe: "Umwandlung = aus A wird B", tipp: "Welche Energie geht hinein, welche kommt heraus?", a: "" },
    ],
    mittel: [
      { q: "Man polt die Batterie <b>und</b> den Magneten um. Wie dreht sich der Motor?", wortHilfe: "umpolen = Plus und Minus tauschen", tipp: "Zweimal umpolen …", a: "" },
      { q: "Welche Aufgabe hat der Kommutator im Elektromotor?", wortHilfe: "Kommutator = Stromwender", tipp: "Wann wechseln die Pole der Spule?", a: "" },
      { q: "Ein Motor macht 12 Umdrehungen. Wie oft polt der Kommutator dabei um?", tipp: "Bei jeder halben Umdrehung polt er einmal um.", a: "" },
    ],
    schwer: [
      { q: "Ein Motor nimmt 200 J elektrische Energie auf und gibt 150 J Bewegungsenergie ab. Wie groß ist der Wirkungsgrad? Wo bleibt der Rest?", wortHilfe: "J = Joule, Einheit der Energie", tipp: "Wirkungsgrad = nutzbare Energie : zugeführte Energie", a: "" },
      { q: "Der Kommutator hat 30-mal umgepolt. Wie viele volle Umdrehungen hat die Spule gemacht?", tipp: "2 Umpolungen = 1 Umdrehung.", a: "" },
      { q: "<b>Erkläre:</b> Was passiert am Totpunkt?<br>Warum läuft der Motor trotzdem weiter?", tipp: "Was berühren die Bürsten am Totpunkt?", platz: 4, a: "" },
    ],
  },
  knobel: { q: "Ein Motor hat <b>Schleifringe</b> statt Kommutator. Warum läuft er nicht dauerhaft? Erkläre mit den Polen.",
    tipp: "Der Spulen-Nordpol erreicht den Magnet-Südpol. Was passiert dann?",
    steps: [], a: "" },
  heft: { title: "Der Elektromotor", auftrag: "👤 Allein · 📐 Zeichnen · 📒 Heft · ⏱ 8 Min",
    text: `<p>Spule mit Strom = <b>Elektromagnet</b>.</p><p>Gleiche Pole <span class="mk">stoßen sich ab</span>, ungleiche <span class="mk">ziehen sich an</span>.</p>
      <p>Der <b>Kommutator</b> polt den Strom jede halbe Drehung um.</p><p>Energie: elektrisch → Bewegung (+ Wärme).</p>`,
    svg: svgW("0 0 320 200", `<rect x="10" y="50" width="60" height="100" fill="#fecaca" stroke="${INK}" stroke-width="2.5"/><rect x="250" y="50" width="60" height="100" fill="#bfdbfe" stroke="${INK}" stroke-width="2.5"/><text x="32" y="108" fill="${INK}" font-size="26">N</text><text x="272" y="108" fill="${INK}" font-size="26">S</text>
      <rect x="110" y="85" width="100" height="30" rx="6" fill="#e5e7eb" stroke="${INK}" stroke-width="2.5"/><path d="M125 85v30M140 85v30M155 85v30M170 85v30M185 85v30M200 85v30" stroke="${INK}" stroke-width="1.5"/><text x="128" y="78" fill="${BLU}" font-size="14">Spule (Rotor)</text>
      <path d="M150 140a10 10 0 0 1 0 20M170 140a10 10 0 0 0 0 20" fill="none" stroke="${RED}" stroke-width="3"/><text x="122" y="185" fill="${RED}" font-size="14">Kommutator</text><path d="M160 30a60 60 0 0 1 50 30" fill="none" stroke="${INK}" stroke-width="2"/><path d="M210 60l-2-12 10 4z" fill="${INK}"/>`), tip: "Beschrifte: Stator, Rotor, Kommutator, Bürsten." },
  fehler: [
    { title: "„Ohne Kommutator dreht er einfach rückwärts.“", problem: "Viele glauben, der Motor läuft ohne Kommutator nur andersherum.", merke: "Ohne Umpolen bleibt die Spule beim Gegenpol des Magneten stehen." },
    { title: "Batterie und Magnet zusammen umpolen", problem: "Viele erwarten, dass sich die Drehrichtung umkehrt.", merke: "Zwei Umkehrungen heben sich auf – der Motor dreht wie vorher." },
    { title: "„Die Spule ist immer magnetisch.“", problem: "Spule und Dauermagnet werden verwechselt.", merke: "Die Spule ist nur ein Magnet, solange Strom fließt (Elektromagnet)." },
    { title: "„Am Totpunkt bleibt der Motor immer stehen.“", problem: "Viele denken, ohne Strom stoppt der Rotor sofort.", merke: "Schwung trägt den Rotor über die Kommutator-Lücke." },
    { title: "„Der Motor verbraucht den Strom.“", problem: "Energie und elektrischer Strom werden verwechselt.", merke: "Der Strom fließt im Kreis zurück. Umgewandelt wird die elektrische Energie." },
  ],
},

};
/* Klasse 9 (Elektrische Energieversorgung, PRISMA 9/10 S. 14–17, 24–25): Motor wiederholen und mit dem Generator vergleichen */
LERN.elektromotor.kl = { 9: {
  plenum: [
    { typ: "Wiederholung", q: "Aus welchen Teilen besteht ein Elektromotor?", zeige: MZ({ U: 6, comm: true, slow: true }), starter: "Der Elektromotor besteht aus ___.",
      steps: [], a: "" },
    { typ: "Kraft im Magnetfeld", q: "Warum dreht sich die Spule, wenn Strom fließt?", zeige: MZ({ U: 6, comm: true, show: { field: true, current: true, poles: true, force: true } }), starter: "Die Spule dreht sich, weil ___.",
      steps: [], a: "" },
    { typ: "Kommutator", q: "Welche Aufgabe hat der Kommutator im Motor?", zeige: MZ({ U: 6, comm: true, slow: true }), starter: "Der Kommutator polt den Strom um, damit ___.",
      steps: [], a: "" },
    { typ: "Motor und Generator", q: "Motor und Generator sehen fast gleich aus. Was ist der Unterschied?", zeige: MZ({ U: 6, comm: true }), starter: "Beim Generator geht ___ hinein.",
      steps: [], a: "" },
    { typ: "Versuch", q: "Du drehst einen kleinen Elektromotor schnell von Hand.<br>An den Anschlüssen hängt eine Lampe. Was passiert?", zeige: MZ({ U: 0, comm: true }), starter: "Wenn ich die Achse drehe, dann ___.",
      steps: [], a: "" },
    { typ: "Alltag", q: "Ein Hybridauto rollt den Berg hinunter. Wozu nutzt es dabei seinen Elektromotor?", zeige: MZ({ U: 9, p: -1, comm: true }), starter: "Beim Bergabfahren arbeitet der Motor als ___.",
      steps: [], a: "" },
  ],
  aufgaben: {
    leicht: [
      { q: "Nenne die Energieumwandlung im Elektromotor.", wortHilfe: "Umwandlung = aus A wird B", a: "" },
      { q: "Nenne die Energieumwandlung im Generator.", wortHilfe: "Generator = erzeugt Spannung", a: "" },
      { q: "Nenne drei Geräte mit Elektromotor.", a: "" },
    ],
    mittel: [
      { q: "Wie kann man die Drehrichtung eines Elektromotors umkehren? Nenne zwei Möglichkeiten.", a: "" },
      { q: "Ein Motor hat Schleifringe statt Kommutator. Warum bleibt er stehen?", wortHilfe: "Schleifringe = ganze Ringe, ungeteilt", a: "" },
      { q: "Ein Motor nimmt 200 J elektrische Energie auf und gibt 150 J Bewegungsenergie ab. Berechne den Wirkungsgrad.", wortHilfe: "Wirkungsgrad = Anteil genutzter Energie", tipp: "Wirkungsgrad = genutzte Energie : eingesetzte Energie", a: "" },
    ],
    schwer: [
      { q: "Du drehst den Motor. Die Lampe leuchtet.<br><b>Erkläre</b> das mit dem Begriff Induktion.", a: "" },
      { q: "Ein Elektroauto hat 60 kWh im Akku. Beim Bremsen gewinnt es 2 kWh zurück. Wie viel Prozent der Akkuladung sind das?", wortHilfe: "kWh = Einheit der Energie", a: "" },
      { q: "<b>Vergleiche</b> Motor und Generator: Was geht hinein? Was kommt heraus? Welches Bauteil leitet den Strom?", platz: 4, a: "" },
    ],
  },
  knobel: { q: "Ein Elektromotor braucht eine Stromquelle, ein Generator nicht. Macht ein Fahrrad-Dynamo auch ohne Treten Licht? Begründe mit der Energie.",
    tipp: "Woher bekommt der Dynamo seine Energie?",
    steps: [], a: "" },
  heft: { title: "Motor und Generator", auftrag: "👤 Allein · ✍️ Abschreiben · 📐 Zeichnen · 📒 Heft · ⏱ 8 Min",
    text: `<p><b>Motor:</b> elektrische Energie → Bewegungsenergie.</p><p>Im Magnetfeld wirkt auf die Stromspule eine Kraft.</p>
      <p><b>Generator:</b> Bewegungsenergie → elektrische Energie (<b>Induktion</b>).</p>
      <p><span class="mk">Merke:</span> Der Generator ist die Umkehrung des Motors.</p>`,
    svg: svgW("0 0 340 190", `<rect x="10" y="30" width="130" height="60" rx="8" fill="none" stroke="${INK}" stroke-width="2.5"/><text x="75" y="67" text-anchor="middle" fill="${INK}">Motor</text>
      <rect x="200" y="30" width="130" height="60" rx="8" fill="none" stroke="${INK}" stroke-width="2.5"/><text x="265" y="67" text-anchor="middle" fill="${INK}">Generator</text>
      <text x="75" y="20" text-anchor="middle" fill="${BLU}" font-size="13">elektrische Energie ↓</text><text x="75" y="115" text-anchor="middle" fill="${RED}" font-size="13">↓ Bewegung</text>
      <text x="265" y="20" text-anchor="middle" fill="${RED}" font-size="13">Bewegung ↓</text><text x="265" y="115" text-anchor="middle" fill="${BLU}" font-size="13">↓ elektrische Energie</text>
      <path d="M150 150h40M190 150l-10-6v12z" stroke="${INK}" stroke-width="2.5" fill="${INK}"/><text x="170" y="180" text-anchor="middle" fill="${INK}" font-size="14">Umkehrung</text>`),
    tip: "Schreibe die beiden Energieketten untereinander." },
  fehler: [
    { title: "„Motor und Generator sind ganz verschiedene Maschinen.“", problem: "Viele denken, die beiden Geräte haben nichts miteinander zu tun.", merke: "Gleicher Aufbau: Spule, Magnet, Achse. Nur die Energieumwandlung läuft andersherum." },
    { title: "„Der Motor verbraucht den Strom.“", problem: "Viele denken, im Motor wird der Strom aufgebraucht.", merke: "Der Strom fließt zurück zur Quelle. Umgewandelt wird die elektrische Energie." },
    { title: "Batterie und Magnet umgepolt", problem: "Viele erwarten, dass sich die Drehrichtung umkehrt.", merke: "Zwei Umkehrungen heben sich auf. Die Drehrichtung bleibt gleich." },
    { title: "„Die ganze Energie wird zu Bewegung.“", problem: "Viele denken, ein Motor nutzt 100 % der Energie.", merke: "Ein Teil wird zu Wärme. Der Wirkungsgrad ist immer kleiner als 100 %." },
    { title: "„Ein Magnet in der Spule macht immer Spannung.“", problem: "Viele denken, ein ruhender Magnet reicht.", merke: "Nur ein änderndes Magnetfeld induziert eine Spannung." },
  ],
} };
LERN.motor = LERN.elektromotor;

/* Unterricht: Brüche – Kl. 5, 6, 7 (Schnittpunkt 5, S. 172–178; Schnittpunkt 6, S. 37–46, 56–61; Schnittpunkt 7, S. 8–19) */
LERN["brueche"] = (() => {
  const FILL = "#bcd0fb";
  /* Rechteckstreifen: z von n Teilen gefärbt (innerer SVG-Text ab Höhe y) */
  const balI = (z, n, y = 10, w = 280) => { let s = ""; for (let i = 0; i < n; i++) s += `<rect x="${10 + i * w / n}" y="${y}" width="${w / n}" height="40" fill="${i < z ? FILL : "#fff"}" stroke="${INK}" stroke-width="2"/>`; return s; };
  const bal = (z, n) => svgW("0 0 300 60", balI(z, n));
  const bal2 = (z1, n1, z2, n2) => svgW("0 0 300 110", balI(z1, n1, 8) + balI(z2, n2, 62));
  /* Kreise: z Teile von je n gefärbt, bei z > n mehrere Kreise */
  const kreis = (z, n) => {
    const c = Math.max(1, Math.ceil(z / n)); let s = "";
    for (let k = 0; k < c; k++) {
      const cx = 50 + k * 100, cy = 50, r = 40, f = Math.max(0, Math.min(n, z - k * n));
      if (n === 1) { s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f ? FILL : "#fff"}" stroke="${INK}" stroke-width="2"/>`; continue; }
      for (let j = 0; j < n; j++) {
        const a1 = -Math.PI / 2 + j * 2 * Math.PI / n, a2 = -Math.PI / 2 + (j + 1) * 2 * Math.PI / n;
        s += `<path d="M${cx} ${cy}L${(cx + r * Math.cos(a1)).toFixed(1)} ${(cy + r * Math.sin(a1)).toFixed(1)}A${r} ${r} 0 0 1 ${(cx + r * Math.cos(a2)).toFixed(1)} ${(cy + r * Math.sin(a2)).toFixed(1)}Z" fill="${j < f ? FILL : "#fff"}" stroke="${INK}" stroke-width="2"/>`;
      }
    }
    return svgW(`0 0 ${c * 100 + 5} 100`, s);
  };
  const heft5 = svgW("0 0 300 100", balI(3, 4, 6) + `<text x="150" y="68" text-anchor="middle" fill="${RED}">3 von 4 Teilen</text><text x="150" y="92" text-anchor="middle" fill="${INK}">Zähler 3, Nenner 4</text>`);
  const heft6 = svgW("0 0 300 125", balI(1, 2, 6) + balI(3, 6, 60) + `<text x="150" y="56" text-anchor="middle" fill="${RED}">· 3</text><text x="150" y="119" text-anchor="middle" fill="${BLU}">1/2 = 3/6</text>`);
  /* Rechteckmodell: Quadrat, senkrecht n Streifen (z gelb), waagerecht m Streifen (z2 blau), Überlappung grün */
  const rm = (n, z, m, z2, big) => {
    const s = 100, x = 10, y = 8; let g = `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="#fff"/>`;
    g += `<rect x="${x}" y="${y}" width="${z * s / n}" height="${s}" fill="#ffe9a8"/><rect x="${x}" y="${y}" width="${s}" height="${z2 * s / m}" fill="#bcd0fb"/><rect x="${x}" y="${y}" width="${z * s / n}" height="${z2 * s / m}" fill="#9ddcae"/>`;
    for (let i = 1; i < n; i++) g += `<line x1="${x + i * s / n}" y1="${y}" x2="${x + i * s / n}" y2="${y + s}" stroke="${INK}" stroke-width="1"/>`;
    for (let j = 1; j < m; j++) g += `<line x1="${x}" y1="${y + j * s / m}" x2="${x + s}" y2="${y + j * s / m}" stroke="${INK}" stroke-width="1"/>`;
    g += `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="none" stroke="${INK}" stroke-width="2"/>`;
    if (big) g += `<text x="130" y="40" fill="${INK}">senkrecht ${z}/${n}</text><text x="130" y="66" fill="${BLU}">waagerecht ${z2}/${m}</text><text x="130" y="92" fill="${RED}">Überlappung ${z * z2}/${n * m}</text>`;
    return svgW(big ? "0 0 300 116" : "0 0 120 116", g);
  };
  return { kl: {

5: {
  plenum: [
    { typ: "Bruchteil", starter: "Der Nenner ist ___, der Zähler ___.", q: "Eine Pizza ist in 8 gleich große Stücke geteilt. 3 Stücke sind gegessen. Welcher Bruchteil ist das?", fig: kreis(3, 8),
      steps: [],
      a: "", zeige: ZG(["#br-op [data-v='bruch']", "#br-form [data-v='kreis']"], { "#br-z": 3, "#br-n": 8 }) },
    { typ: "Zähler und Nenner", starter: "Der Nenner sagt ___.", q: "Was bedeuten Zähler und Nenner bei 2/5?", fig: bal(2, 5),
      steps: [],
      a: "", zeige: ZG(["#br-op [data-v='bruch']", "#br-form [data-v='balken']"], { "#br-z": 2, "#br-n": 5 }) },
    { typ: "Bruch ablesen", starter: "Gefärbt sind ___ von ___ Teilen.", q: "Welcher Bruchteil des Streifens ist gefärbt, welcher nicht?", fig: bal(5, 8),
      steps: [],
      a: "", zeige: ZG(["#br-op [data-v='bruch']", "#br-form [data-v='balken']"], { "#br-z": 5, "#br-n": 8 }) },
    { typ: "Bruchteil einer Größe", starter: "Zuerst teile ich durch ___.", q: `Berechne ${fr(3, 4)} von 20 €.`, fig: bal(3, 4),
      steps: [],
      a: "", zeige: ZG(["#br-op [data-v='bruch']", "#br-form [data-v='balken']"], { "#br-z": 3, "#br-n": 4 }) },
    { typ: "Bruchteil einer Zeit", starter: "Eine Stunde hat ___ Minuten.", q: `Wie viele Minuten sind ${fr(2, 3)} einer Stunde?`,
      steps: [],
      a: "", zeige: ZG(["#br-op [data-v='bruch']", "#br-form [data-v='kreis']"], { "#br-z": 2, "#br-n": 3 }) },
    { typ: "Größen mit Bruch", starter: "Ein ganzer Meter hat ___ cm.", q: `Schreibe 2 ${fr(1, 2)} m in cm.`,
      steps: [],
      a: "", zeige: ZG(["#br-op [data-v='bruch']", "#br-form [data-v='balken']"], { "#br-z": 5, "#br-n": 2 }) }
  ],
  aufgaben: {
    leicht: [
      { q: "Schreibe den gefärbten Bruchteil als Bruch. Nenne Zähler und Nenner.", fig: kreis(5, 6), tipp: "Zähle erst alle Teile, dann die gefärbten.", wortHilfe: "Nenner = Zahl unten", a: "" },
      { q: "Wie viele Teile sind nicht gefärbt? Schreibe den Bruch.", fig: bal(3, 7), tipp: "Der Streifen hat 7 gleich große Teile.", a: "" },
      { q: `Berechne ${fr(1, 5)} von 30 €.`, tipp: "Teile durch den Nenner.", wortHilfe: "Bruchteil = Teil vom Ganzen", a: "" }
    ],
    mittel: [
      { q: `Berechne ${fr(3, 4)} von 36 kg.`, tipp: "Erst : 4, dann · 3.", wortHilfe: "von = Anteil an etwas", a: "" },
      { q: `Von 24 Kindern fahren ${fr(5, 8)} mit dem Bus. Wie viele sind das? Wie viele fahren nicht mit dem Bus?`, tipp: "Berechne erst ein Achtel.", a: "" },
      { q: `Schreibe 3 ${fr(1, 4)} m in cm.`, tipp: `${fr(1, 4)} m = 100 cm : 4.`, wortHilfe: "1 m = 100 cm", a: "" }
    ],
    schwer: [
      { q: `Was ist mehr: ${fr(1, 2)} von 40 € oder ${fr(1, 4)} von 100 €? Begründe.`, tipp: "Rechne beide Beträge aus.", wortHilfe: "begründen = sagen, warum", a: "" },
      { q: "Ben teilt einen Streifen in 5 ungleich große Teile. Er färbt 3 Stücke. Er sagt: „Das sind 3/5.“ Stimmt das?", tipp: "Was gehört zu einem Bruchteil?", wortHilfe: "ungleich = nicht gleich groß", a: "" },
      { q: `Max hat ${fr(3, 5)} seines Taschengeldes ausgegeben: 18 €. Wie viel Taschengeld hatte er? Wie viel ist übrig?`, tipp: `Aus ${fr(3, 5)} erst ${fr(1, 5)} berechnen.`, a: "" }
    ]
  },
  knobel: { q: `Anna hat 60 €. Für ein Buch gibt sie ${fr(1, 3)} aus. Vom Rest gibt sie ${fr(1, 4)} für ein Eis aus. Wie viel Geld bleibt?`, tipp: "Der zweite Bruchteil bezieht sich auf den Rest.",
    steps: [], a: "" },
  heft: { auftrag: "👤 Allein · 📐 Zeichnen · 📒 Heft · ⏱ 8 Min", title: "Bruchteile",
    text: `<p>Teile ein Ganzes in gleich große Teile.<br>So entsteht ein <span class="mk">Bruchteil</span>.</p><p><span class="mk">Nenner</span>: So viele Teile gibt es.<br><span class="mk">Zähler</span>: So viele sind gemeint: ${fr(3, 4)}.</p><p>Bruchteil einer Größe: durch Nenner, mal Zähler. ${fr(3, 4)} von 20 € = 20 € : 4 · 3 = 15 €.</p>`,
    svg: heft5,
    tip: "Streifen oder Kreis: Alle Teile sind gleich groß." },
  fehler: [
    { title: "Teile nicht gleich groß", problem: "Ein Streifen wird in 5 verschieden große Stücke geteilt. 3 sind gefärbt: 3/5.", merke: "Bruchteile brauchen gleich große Teile." },
    { title: "Zähler und Nenner vertauscht", problem: "3 von 8 Teilen sind gefärbt. Er schreibt 8/3.", merke: "Der Nenner steht unten und zählt alle Teile: 3/8.", zeige: ZG(["#br-op [data-v='bruch']", "#br-form [data-v='kreis']"], { "#br-z": 3, "#br-n": 8 }) },
    { title: "Ungefärbte Teile als Nenner", problem: "5 Teile gefärbt, 3 nicht gefärbt. Er schreibt 5/3.", merke: "Der Nenner ist die Zahl aller Teile, also 8: gefärbt sind 5/8.", zeige: ZG(["#br-op [data-v='bruch']", "#br-form [data-v='balken']"], { "#br-z": 5, "#br-n": 8 }) },
    { title: "Bruchteil falsch berechnet", problem: "3/4 von 20 € = 20 € : 3 · 4", merke: "Erst durch den Nenner, dann mal Zähler: 20 € : 4 · 3 = 15 €." },
    { title: "Größe falsch umgewandelt", problem: "2 1/2 m = 205 cm", merke: "1/2 m sind 50 cm, nicht 5 cm: 2 1/2 m = 250 cm." }
  ]
},

6: {
  plenum: [
    { typ: "Unechter Bruch", starter: "Das sind ___ Ganze und ___ Viertel.", q: "<b>Schreibe</b> 7/4 als gemischte Zahl.", fig: kreis(7, 4),
      steps: [],
      a: "", zeige: ZG(["#br-op [data-v='bruch']", "#br-form [data-v='kreis']"], { "#br-z": 7, "#br-n": 4 }) },
    { typ: "Erweitern", starter: "Ich rechne Zähler und Nenner mal ___.", q: `<b>Erweitere</b> ${fr(1, 2)} mit 3.`, fig: bal(1, 2),
      steps: [],
      a: "", zeige: ZG(["#br-op [data-v='bruch']", "#br-form [data-v='balken']"], { "#br-z": 3, "#br-n": 6 }) },
    { typ: "Kürzen", starter: "Ich teile Zähler und Nenner durch ___.", q: `<b>Kürze</b> ${fr(8, 12)} so weit wie möglich.`, fig: bal(8, 12),
      steps: [],
      a: "", zeige: ZG(["#br-op [data-v='bruch']", "#br-form [data-v='balken']"], { "#br-z": 8, "#br-n": 12 }) },
    { typ: "Brüche ordnen", starter: "Der gemeinsame Nenner ist ___.", q: `Welcher Bruch ist größer: ${fr(2, 3)} oder ${fr(3, 4)}?`,
      steps: [],
      a: "", zeige: ZG(["#br-op [data-v='bruch']", "#br-form [data-v='balken']"], { "#br-z": 3, "#br-n": 4 }) },
    { typ: "Addieren, gleichnamig", starter: "Der Nenner bleibt ___, die Zähler ___.", q: `<b>Berechne</b> ${fr(2, 7)} + ${fr(3, 7)}.`, fig: bal2(2, 7, 3, 7),
      steps: [],
      a: "", zeige: ZG(["#br-op [data-v='add']", "#br-pm [data-v='plus']"], { "#br-z": 2, "#br-n": 7, "#br-z2": 3, "#br-n2": 7 }) },
    { typ: "Addieren, ungleichnamig", starter: "Der gemeinsame Nenner ist ___, weil ___.", q: `<b>Berechne</b> ${fr(1, 2)} + ${fr(1, 3)}.`, fig: bal2(1, 2, 1, 3),
      steps: [],
      a: "", zeige: ZG(["#br-op [data-v='add']", "#br-pm [data-v='plus']"], { "#br-z": 1, "#br-n": 2, "#br-z2": 1, "#br-n2": 3 }) }
  ],
  aufgaben: {
    leicht: [
      { q: `<b>Schreibe</b> ${fr(11, 4)} als gemischte Zahl.`, tipp: "Wie oft passt 4 in 11?", wortHilfe: "gemischte Zahl = Ganze plus Bruch", a: "" },
      { q: `<b>Erweitere</b> ${fr(2, 3)} mit 4.`, tipp: "Zähler und Nenner mal 4.", wortHilfe: "erweitern = feiner einteilen", a: "" },
      { q: `<b>Kürze</b> ${fr(6, 9)}.`, tipp: "Durch welche Zahl sind 6 und 9 teilbar?", wortHilfe: "kürzen = gröber einteilen", a: "" }
    ],
    mittel: [
      { q: `<b>Ordne</b> der Größe nach: ${fr(3, 4)}, ${fr(5, 8)}, ${fr(1, 2)}, ${fr(7, 8)}.`, tipp: "Gemeinsamer Nenner 8.", wortHilfe: "ordnen = von klein nach groß", a: "" },
      { q: `Lena trinkt ${fr(1, 2)} l Saft, Tom ${fr(1, 4)} l. Wie viel trinken sie zusammen?`, tipp: `${fr(1, 2)} = ${fr(2, 4)}`, a: "" },
      { q: `<b>Berechne</b> ${fr(7, 8)} − ${fr(1, 4)} und 1 − ${fr(3, 5)}.`, tipp: "Erst gleichnamig machen. 1 = 5/5.", wortHilfe: "gleichnamig = gleicher Nenner", a: "" }
    ],
    schwer: [
      { q: `Paul rechnet ${fr(3, 4)} − ${fr(1, 2)} = ${fr(2, 2)} = 1. <b>Finde</b> den Fehler und rechne richtig.`, tipp: "Beim Subtrahieren bleibt der Nenner gleich.", a: "" },
      { q: `${fr(18, 30)} ergibt gekürzt ${fr(3, 5)}. Durch welche Zahl? Kann man ${fr(3, 5)} weiter kürzen?`, tipp: "Teile 18 durch 3.", a: "" },
      { q: `Im Beet wachsen auf ${fr(2, 5)} Tomaten und auf ${fr(1, 3)} Salat. Welcher Teil bleibt frei?`, tipp: "Gemeinsamer Nenner 15.", a: "" }
    ]
  },
  knobel: { q: `Ein Bruch hat den Nenner 12. Er liegt zwischen ${fr(1, 3)} und ${fr(1, 2)}. Man kann ihn nicht kürzen. Wie viel fehlt ihm bis ${fr(3, 4)}?`, tipp: "Erweitere 1/3 und 1/2 auf Zwölftel.",
    steps: [],
    a: "" },
  heft: { auftrag: "👤 Allein · 📐 Zeichnen · 📒 Heft · ⏱ 8 Min", title: "Erweitern und Kürzen",
    text: `<p><span class="mk">Erweitern</span>: Zähler und Nenner mit derselben Zahl multiplizieren. <span class="mk">Kürzen</span>: durch dieselbe Zahl dividieren. Der Wert bleibt gleich.</p><p>Ordnen und Rechnen: erst <span class="mk">gleichnamig</span> machen.<br>Dazu auf einen gemeinsamen Nenner erweitern.</p><p>Gleichnamig: Zähler addieren, Nenner bleibt. ${fr(2, 7)} + ${fr(3, 7)} = ${fr(5, 7)}.</p>`,
    svg: heft6,
    tip: "Gemischte Zahl: 1 3/4 = 7/4 (1 Ganzes = 4/4)." },
  fehler: [
    { title: "Nur den Zähler erweitert", problem: "2/3 mit 2 erweitert: 4/3.", merke: "Zähler und Nenner mit derselben Zahl: 2/3 = 4/6." },
    { title: "Nenner addiert", problem: "3/8 + 2/8 = 5/16", merke: "Bei gleichem Nenner bleibt der Nenner: 3/8 + 2/8 = 5/8.", zeige: ZG(["#br-op [data-v='add']", "#br-pm [data-v='plus']"], { "#br-z": 3, "#br-n": 8, "#br-z2": 2, "#br-n2": 8 }) },
    { title: "Zähler und Nenner einzeln addiert", problem: "1/2 + 1/3 = 2/5", merke: "Erst gleichnamig machen: 3/6 + 2/6 = 5/6.", zeige: ZG(["#br-op [data-v='add']", "#br-pm [data-v='plus']"], { "#br-z": 1, "#br-n": 2, "#br-z2": 1, "#br-n2": 3 }) },
    { title: "Großer Nenner, großer Bruch", problem: "1/8 &gt; 1/4, weil 8 &gt; 4.", merke: "Je mehr Teile, desto kleiner jedes Teil: 1/8 &lt; 1/4." },
    { title: "Gemischte Zahl falsch umgewandelt", problem: "2 3/4 = 5/4", merke: "2 Ganze sind 8/4. Dazu 3/4: 2 3/4 = 11/4.", zeige: ZG(["#br-op [data-v='bruch']", "#br-form [data-v='kreis']"], { "#br-z": 11, "#br-n": 4 }) },
    { title: "Nur den Zähler gekürzt", problem: "8/12 = 2/12", merke: "Zähler und Nenner durch dieselbe Zahl: 8/12 = 2/3.", zeige: ZG(["#br-op [data-v='bruch']", "#br-form [data-v='balken']"], { "#br-z": 8, "#br-n": 12 }) }
  ]
},

7: {
  plenum: [
    { typ: "Bruchteil von einem Bruchteil", q: `Berechne ${fr(1, 2)} von ${fr(1, 3)}.`, fig: rm(2, 1, 3, 1),
      steps: [],
      a: "", zeige: ZG(["#br-op [data-v='mul']"], { "#br-z": 1, "#br-n": 2, "#br-z2": 1, "#br-n2": 3 }) },
    { typ: "Brüche multiplizieren", q: `Berechne ${fr(2, 3)} von ${fr(4, 5)}.`, fig: rm(3, 2, 5, 4),
      steps: [],
      a: "", zeige: ZG(["#br-op [data-v='mul']"], { "#br-z": 2, "#br-n": 3, "#br-z2": 4, "#br-n2": 5 }) },
    { typ: "Vor dem Multiplizieren kürzen", q: `Berechne ${fr(3, 4)} · ${fr(2, 9)}. Kürze vorher.`,
      steps: [],
      a: "", zeige: ZG(["#br-op [data-v='mul']"], { "#br-z": 3, "#br-n": 4, "#br-z2": 2, "#br-n2": 9 }) },
    { typ: "Natürliche Zahl als Bruch", q: `Berechne 4 · ${fr(3, 8)}.`,
      steps: [],
      a: "", zeige: ZG(["#br-op [data-v='mul']"], { "#br-z": 4, "#br-n": 1, "#br-z2": 3, "#br-n2": 8 }) },
    { typ: "Wie oft passt …?", q: `Wie oft passt ${fr(1, 6)} in ${fr(2, 3)}?`,
      steps: [],
      a: "", zeige: ZG(["#br-op [data-v='div']"], { "#br-z": 2, "#br-n": 3, "#br-z2": 1, "#br-n2": 6 }) },
    { typ: "Brüche dividieren", q: `Berechne ${fr(3, 4)} : ${fr(2, 5)}. Nutze den Kehrbruch.`,
      steps: [],
      a: "", zeige: ZG(["#br-op [data-v='div']"], { "#br-z": 3, "#br-n": 4, "#br-z2": 2, "#br-n2": 5 }) }
  ],
  aufgaben: {
    leicht: [
      { q: `Berechne ${fr(1, 2)} · ${fr(3, 5)}.`, tipp: "Zähler mal Zähler, Nenner mal Nenner.", a: "" },
      { q: `Berechne ${fr(2, 3)} · ${fr(1, 4)} und kürze.`, tipp: "Das Ergebnis lässt sich durch 2 kürzen.", a: "" },
      { q: `Nenne den Kehrbruch von ${fr(5, 7)}, von 9 und von ${fr(1, 3)}.`, tipp: "Zähler und Nenner vertauschen. 9 = 9/1.", a: "" }
    ],
    mittel: [
      { q: `Berechne ${fr(5, 6)} · ${fr(3, 10)}. Kürze vor dem Multiplizieren.`, tipp: "5 und 10, 3 und 6 über Kreuz kürzen.", a: "" },
      { q: `Ein Garten ist zu ${fr(3, 4)} Rasen. ${fr(2, 3)} des Rasens werden gemäht. Welcher Teil des Gartens ist gemäht?`, tipp: `Rechne ${fr(2, 3)} von ${fr(3, 4)}.`, a: "" },
      { q: `Berechne ${fr(5, 8)} : ${fr(3, 4)} und 6 : ${fr(2, 3)}.`, tipp: "Mit dem Kehrbruch multiplizieren. 6 = 6/1.", a: "" }
    ],
    schwer: [
      { q: `Tim rechnet ${fr(2, 3)} : ${fr(4, 5)} = ${fr(3, 2)} · ${fr(4, 5)}. Finde den Fehler und rechne richtig.`, tipp: "Welcher Bruch wird umgedreht?", a: "" },
      { q: `Mit welchem Bruch muss man ${fr(3, 4)} multiplizieren, um ${fr(1, 2)} zu erhalten?`, tipp: "Das ist die Aufgabe " + "1/2 : 3/4.", a: "" },
      { q: `Beide Faktoren sind kleiner als 1. Ist das Produkt dann kleiner als jeder Faktor? Begründe mit ${fr(2, 3)} · ${fr(3, 4)}.`, tipp: "Rechne das Produkt aus und vergleiche.", a: "" }
    ]
  },
  knobel: { q: `Eine Schnur ist ${fr(15, 4)} m lang. Sie wird in Stücke zu je ${fr(5, 8)} m geschnitten. Wie viele Stücke sind das? Wie lang sind ${fr(2, 3)} der Stücke zusammen?`, tipp: "Erst teilen, dann einen Bruchteil von der Anzahl nehmen.",
    steps: [],
    a: "" },
  heft: { title: "Brüche multiplizieren und dividieren",
    text: `<p><span class="mk">Multiplizieren</span>: Zähler mal Zähler, Nenner mal Nenner. ${fr(2, 3)} · ${fr(4, 5)} = ${fr(8, 15)}. Vorher kürzen spart Arbeit.</p><p>Natürliche Zahl als Bruch: 4 = ${fr(4, 1)}.</p><p><span class="mk">Dividieren</span>: mit dem <span class="mk">Kehrbruch</span> des zweiten Bruches multiplizieren. ${fr(2, 3)} : ${fr(4, 5)} = ${fr(2, 3)} · ${fr(5, 4)} = ${fr(5, 6)}.</p>`,
    svg: rm(3, 2, 5, 4, true),
    tip: "Kehrbruch: Zähler und Nenner vertauschen. „Wie oft passt 2/5 in 3/4?“ ist dieselbe Aufgabe wie 3/4 : 2/5." },
  fehler: [
    { title: "Nenner nicht multipliziert", problem: "2/3 · 4/5 = 8/5, weil der Nenner „bleibt“.", merke: "Beim Multiplizieren gilt: Zähler mal Zähler und Nenner mal Nenner: 8/15.", zeige: ZG(["#br-op [data-v='mul']"], { "#br-z": 2, "#br-n": 3, "#br-z2": 4, "#br-n2": 5 }) },
    { title: "Falschen Bruch umgedreht", problem: "2/3 : 4/5 = 3/2 · 4/5", merke: "Nur der zweite Bruch (der Teiler) wird zum Kehrbruch: 2/3 · 5/4 = 5/6.", zeige: ZG(["#br-op [data-v='div']"], { "#br-z": 2, "#br-n": 3, "#br-z2": 4, "#br-n2": 5 }) },
    { title: "Beim Dividieren nicht umgedreht", problem: "1/2 : 1/4 = 1/2 · 1/4 = 1/8", merke: "Dividieren heißt: mit dem Kehrbruch multiplizieren: 1/2 · 4/1 = 2.", zeige: ZG(["#br-op [data-v='div']"], { "#br-z": 1, "#br-n": 2, "#br-z2": 1, "#br-n2": 4 }) },
    { title: "„Mal“ macht immer größer", problem: "3/4 · 2/3 muss größer als 3/4 sein, weil man mal rechnet.", merke: "Ist ein Faktor kleiner als 1, wird das Produkt kleiner: 3/4 · 2/3 = 1/2.", zeige: ZG(["#br-op [data-v='mul']"], { "#br-z": 3, "#br-n": 4, "#br-z2": 2, "#br-n2": 3 }) },
    { title: "Natürliche Zahl falsch eingesetzt", problem: "3 · 2/5 = 6/15", merke: "3 = 3/1, der Nenner bleibt 5: 3 · 2/5 = 6/5 = 1 1/5.", zeige: ZG(["#br-op [data-v='mul']"], { "#br-z": 3, "#br-n": 1, "#br-z2": 2, "#br-n2": 5 }) }
  ]
}


  } };
})();

/* Unterricht: Flächen – Kl. 6, 8 und 9 (Schnittpunkt 6, S. 78–86; Schnittpunkt 8, S. 80–95; Schnittpunkt 9, S. 128–134) */
LERN["flaechen"] = { kl: {
6: {
  plenum: [
    { typ: `Rechteck: A und u`, starter: "Für A rechne ich ___ mal ___.", q: `Ein Rechteck ist a = 8 cm lang und b = 5 cm breit. <b>Berechne</b> Flächeninhalt und Umfang.`,
      fig: svgW("0 0 220 130", `<rect x="30" y="25" width="140" height="80" fill="#dbeafe" stroke="${INK}" stroke-width="3"/><text x="94" y="20" fill="${BLU}">a = 8 cm</text><text x="176" y="70" fill="${RED}">b = 5 cm</text>`),
      steps: [],
      a: "",
      zeige: ZG([`#fl-type [data-v="rect"]`], { "#fl-given": "ab", "#fl-in1": 8, "#fl-in2": 5, "#fl-unit": "cm" }) },
    { typ: `Quadrat`, starter: "Beim Quadrat sind alle Seiten ___.", q: `Ein Quadrat hat die Seitenlänge a = 6 cm. <b>Berechne</b> Flächeninhalt und Umfang.`,
      steps: [],
      a: "",
      zeige: ZG([`#fl-type [data-v="rect"]`], { "#fl-given": "ab", "#fl-in1": 6, "#fl-in2": 6, "#fl-unit": "cm" }) },
    { typ: `Einheiten umrechnen`, starter: "Die Umrechnungszahl ist ___.", q: `<b>Rechne</b> um: 3,5 m² in dm² und 4 500 cm² in dm².`,
      steps: [],
      a: "",
      zeige: ZG([`#fl-type [data-v="rect"]`], { "#fl-given": "ab", "#fl-in1": 3.5, "#fl-in2": 1, "#fl-unit": "m" }) },
    { typ: `Seite gesucht`, starter: "Für b teile ich ___ durch ___.", q: `Ein Rechteck hat den Flächeninhalt A = 72 m² und die Länge a = 9 m. Wie breit ist es?`,
      steps: [],
      a: "",
      zeige: ZG([`#fl-type [data-v="rect"]`], { "#fl-given": "Aa", "#fl-in1": 72, "#fl-in2": 9, "#fl-unit": "m" }) },
    { typ: `Umfang und Seite gegeben`, starter: "Zuerst ziehe ich ___ ab.", q: `Ein Rechteck hat den Umfang u = 30 cm und die Länge a = 9 cm. <b>Berechne</b> b und A.`,
      steps: [],
      a: "",
      zeige: ZG([`#fl-type [data-v="rect"]`], { "#fl-given": "ua", "#fl-in1": 30, "#fl-in2": 9, "#fl-unit": "cm" }) },
    { typ: `Verschiedene Einheiten`, starter: "Beide Maße brauchen dieselbe ___.", q: `Ein Rechteck ist 2 m lang und 50 cm breit. <b>Berechne</b> den Flächeninhalt in m².`,
      steps: [],
      a: "",
      zeige: ZG([`#fl-type [data-v="rect"]`], { "#fl-given": "ab", "#fl-in1": 2, "#fl-in2": 0.5, "#fl-unit": "m" }) },
  ],
  aufgaben: {
    leicht: [
      { q: `Ein Rechteck ist 12 cm lang und 5 cm breit. <b>Berechne</b> den Flächeninhalt.`, tipp: `A = a · b`, wortHilfe: "Flächeninhalt = Größe der Fläche", a: "" },
      { q: `Ein Quadrat hat die Seitenlänge 9 m. <b>Berechne</b> den Umfang.`, tipp: `Alle vier Seiten sind gleich lang.`, wortHilfe: "Umfang = Länge vom Rand", a: "" },
      { q: `<b>Rechne</b> um: 4 m² in dm².`, tipp: `Umrechnungszahl 100.`, wortHilfe: "umrechnen = andere Einheit nehmen", a: "" },
    ],
    mittel: [
      { q: `Ein Rechteck hat u = 28 cm und a = 9 cm. <b>Berechne</b> b und A.`, tipp: `Erst 2 · a vom Umfang abziehen.`, a: "" },
      { q: `Ein Zimmer ist 4 m lang und 3,5 m breit. Laminat kostet 12 € je m². Was kostet der Boden?`, tipp: `Erst die Fläche, dann den Preis.`, wortHilfe: "je m² = für jeden Quadratmeter", a: "" },
      { q: `Eine Weide ist 80 m lang und 50 m breit. <b>Gib</b> die Fläche in m², a und ha an.`, tipp: `1 a = 100 m², 1 ha = 100 a.`, wortHilfe: "a = Ar, ha = Hektar", a: "" },
    ],
    schwer: [
      { q: `<b>Fehler finden</b>: Ein Rechteck ist 3 m lang und 40 cm breit. Tom rechnet 3 · 40 = 120 m². Was stimmt nicht?`, tipp: `Stehen beide Maße in derselben Einheit?`, a: "" },
      { q: `Ein Rechteck hat u = 20 cm und A = 24 cm². <b>Finde</b> die ganzzahligen Seiten.`, tipp: `a + b = 10. Probiere Paare.`, wortHilfe: "ganzzahlig = ohne Komma", a: "" },
      { q: `Du verdoppelst beide Seiten eines Rechtecks. Wie ändern sich Umfang und Flächeninhalt? <b>Begründe</b>.`, tipp: `Probiere a = 3 cm, b = 2 cm.`, a: "" },
    ],
  },
  knobel: { q: `Ein Rechteck hat den Umfang 36 cm. Die Seiten sind ganze Zahlen in cm. Welches Rechteck hat den größten Flächeninhalt?`,
    tipp: `Es gilt a + b = 18. Probiere Paare.`,
    steps: [],
    a: "" },
  heft: { auftrag: "👤 Allein · 📐 Zeichnen · 📒 Heft · ⏱ 8 Min", title: `Rechteck: Umfang und Flächeninhalt`,
    text: `<p>Rechteck mit <span class="mk">Länge a</span> und <span class="mk">Breite b</span>:</p><p><b>u = 2 · a + 2 · b</b> &nbsp; <b>A = a · b</b></p><p>Quadrat: a = b. Beide Maße in <b>derselben Einheit</b>.</p><p>Flächeneinheiten: mm², cm², dm², m², a, ha, km². Umrechnungszahl <span class="mk">100</span>.</p>`,
    svg: svgW("0 0 300 150", `<rect x="40" y="30" width="170" height="90" fill="#dbeafe" stroke="${INK}" stroke-width="3"/><text x="118" y="22" fill="${BLU}">a</text><text x="220" y="80" fill="${RED}">b</text><text x="95" y="82" fill="${INK}">A = a · b</text>`),
    tip: `Fläche in cm², Umfang in cm.<br>Die Einheit zeigt, was du berechnest.` },
  fehler: [
    { title: `Umfang und Fläche verwechselt`, problem: `a = 6 cm, b = 4 cm. Der Umfang: u = 6 · 4 = 24 cm.`, merke: `Der Umfang ist die Länge der Randlinie.<br>u = 2 · a + 2 · b.<br>a · b ist der Flächeninhalt.` },
    { title: `Verschiedene Einheiten`, problem: `a = 2 m, b = 50 cm. A = 2 · 50 = 100 m².`, merke: `Erst beide Maße in dieselbe Einheit umrechnen, dann multiplizieren.`,
      zeige: ZG([`#fl-type [data-v="rect"]`], { "#fl-given": "ab", "#fl-in1": 2, "#fl-in2": 0.5, "#fl-unit": "m" }) },
    { title: `Falsche Umrechnungszahl`, problem: `3 m² = 30 dm², weil 1 m = 10 dm.`, merke: `Bei Flächen ist die Umrechnungszahl 100 (nicht 10): 3 m² = 300 dm².` },
    { title: `Nur zwei Seiten im Umfang`, problem: `a = 8 cm, b = 5 cm. u = a + b = 13 cm.`, merke: `Ein Rechteck hat vier Seiten: u = 2 · a + 2 · b = 26 cm.`,
      zeige: ZG([`#fl-type [data-v="rect"]`], { "#fl-given": "ab", "#fl-in1": 8, "#fl-in2": 5, "#fl-unit": "cm" }) },
    { title: `Falsche Einheit beim Ergebnis`, problem: `A = 8 cm · 5 cm = 40 cm.`, merke: `Flächeninhalte haben Quadrateinheiten: cm · cm = cm².` },
  ],
},
8: {
  plenum: [
    { typ: `Parallelogramm: A und u`, q: `Ein Parallelogramm hat die Grundseite a = 8 cm, die Höhe h_a = 5 cm und die Seite b = 6 cm. Berechne Flächeninhalt und Umfang.`,
      fig: svgW("0 0 240 130", `<polygon points="30,105 150,105 195,35 75,35" fill="#dbeafe" stroke="${INK}" stroke-width="3"/><line x1="75" y1="35" x2="75" y2="105" stroke="${RED}" stroke-width="2.5" stroke-dasharray="6 4"/><text x="60" y="124" fill="${BLU}">a = 8 cm</text><text x="80" y="74" fill="${RED}">h_a = 5 cm</text><text x="178" y="76" fill="${INK}">b = 6 cm</text>`),
      steps: [],
      a: "",
      zeige: ZG([`#fl-type [data-v="para"]`], { "#fl-given": "ahb", "#fl-in1": 8, "#fl-in2": 5, "#fl-in3": 6, "#fl-unit": "cm" }) },
    { typ: `Parallelogramm: zwei Höhen`, q: `Ein Parallelogramm hat a = 9 cm, h_a = 4 cm und b = 6 cm. Berechne A und die Höhe h_b.`,
      steps: [],
      a: "",
      zeige: ZG([`#fl-type [data-v="para"]`], { "#fl-given": "ahb", "#fl-in1": 9, "#fl-in2": 4, "#fl-in3": 6, "#fl-unit": "cm" }) },
    { typ: `Dreieck: A und u`, q: `Ein Dreieck hat die Seiten a = 6 cm, b = 5 cm, c = 5 cm. Die Höhe zu a ist h_a = 4 cm. Berechne A und u.`,
      fig: svgW("0 0 220 130", `<polygon points="30,105 150,105 90,25" fill="#dbeafe" stroke="${INK}" stroke-width="3"/><line x1="90" y1="25" x2="90" y2="105" stroke="${RED}" stroke-width="2.5" stroke-dasharray="6 4"/><text x="86" y="124" fill="${BLU}">a</text><text x="96" y="70" fill="${RED}">h_a</text><text x="44" y="60" fill="${INK}">b</text><text x="124" y="60" fill="${INK}">c</text>`),
      steps: [],
      a: "",
      zeige: ZG([`#fl-type [data-v="drei"]`], { "#fl-given": "gh", "#fl-in1": 6, "#fl-in2": 4, "#fl-in3": 5, "#fl-in4": 5, "#fl-unit": "cm" }) },
    { typ: `Rechtwinkliges Dreieck`, q: `Ein Dreieck hat einen rechten Winkel. Die Seiten am rechten Winkel sind a = 6 cm und b = 8 cm, die längste Seite ist c = 10 cm. Berechne A und u.`,
      steps: [],
      a: "",
      zeige: ZG([`#fl-type [data-v="drei"]`], { "#fl-given": "ab", "#fl-in1": 6, "#fl-in2": 8, "#fl-in3": 10, "#fl-unit": "cm" }) },
    { typ: `Trapez: A und u`, q: `Ein Trapez hat die parallelen Seiten a = 12 cm und c = 6 cm, die Höhe h = 4 cm und die Seiten b = d = 5 cm. Berechne A und u.`,
      fig: svgW("0 0 240 130", `<polygon points="20,105 200,105 155,35 65,35" fill="#dbeafe" stroke="${INK}" stroke-width="3"/><line x1="65" y1="35" x2="65" y2="105" stroke="${RED}" stroke-width="2.5" stroke-dasharray="6 4"/><text x="105" y="124" fill="${BLU}">a</text><text x="105" y="28" fill="${BLU}">c</text><text x="70" y="74" fill="${RED}">h</text><text x="28" y="74" fill="${INK}">d</text><text x="182" y="74" fill="${INK}">b</text>`),
      steps: [],
      a: "",
      zeige: ZG([`#fl-type [data-v="trapez"]`], { "#fl-given": "ach", "#fl-in1": 12, "#fl-in2": 6, "#fl-in3": 4, "#fl-in4": 5, "#fl-in5": 5, "#fl-unit": "cm" }) },
    { typ: `Zusammengesetzte Figur`, q: `Ein Haus von der Seite: unten ein Rechteck, 6 m breit und 4 m hoch. Darauf sitzt das Giebeldreieck mit der Grundseite 6 m und der Höhe 2 m. Wie groß ist die Fläche?`,
      fig: svgW("0 0 220 165", `<rect x="40" y="70" width="120" height="70" fill="#dbeafe" stroke="${INK}" stroke-width="3"/><polygon points="40,70 160,70 100,25" fill="#fde68a" stroke="${INK}" stroke-width="3"/><text x="86" y="108" fill="${INK}">A₁</text><text x="86" y="62" fill="${INK}" font-size="15">A₂</text><text x="168" y="108" fill="${RED}">4 m</text><text x="86" y="160" fill="${BLU}" font-size="15">6 m</text><line x1="100" y1="25" x2="100" y2="70" stroke="${RED}" stroke-width="2" stroke-dasharray="5 4"/><text x="106" y="52" fill="${RED}" font-size="14">2 m</text>`),
      steps: [],
      a: "",
      zeige: ZG([`#fl-type [data-v="drei"]`], { "#fl-given": "gh", "#fl-in1": 6, "#fl-in2": 2, "#fl-in3": "", "#fl-in4": "", "#fl-unit": "m" }) },
  ],
  aufgaben: {
    leicht: [
      { q: `Ein Parallelogramm hat die Grundseite a = 7 cm und die Höhe h_a = 4 cm. Berechne den Flächeninhalt.`, tipp: `A = a · h_a`, a: "" },
      { q: `Ein Dreieck hat die Grundseite g = 10 cm und die Höhe h = 6 cm. Berechne den Flächeninhalt.`, tipp: `Durch 2 teilen.`, a: "" },
      { q: `Ein Trapez hat die parallelen Seiten a = 9 cm und c = 5 cm und die Höhe h = 4 cm. Berechne den Flächeninhalt.`, tipp: `Erst die Mittellinie m.`, a: "" },
    ],
    mittel: [
      { q: `Ein Parallelogramm hat a = 12 cm, b = 5 cm und h_a = 4 cm. Berechne Umfang und Flächeninhalt.`, tipp: `u = 2 · (a + b). In A steckt die Höhe, nicht b.`, a: "" },
      { q: `Ein Dreieck hat den Flächeninhalt 36 cm² und die Grundseite g = 9 cm. Wie groß ist die Höhe?`, tipp: `Umstellen: h = 2 · A : g.`, a: "" },
      { q: `Ein Trapez hat den Flächeninhalt 60 cm² und die parallelen Seiten a = 11 cm und c = 9 cm. Wie groß ist die Höhe?`, tipp: `Erst m, dann h = A : m.`, a: "" },
    ],
    schwer: [
      { q: `Ein Dreieck hat einen rechten Winkel. Die Seiten daran sind 5 cm und 12 cm lang. Die längste Seite misst 13 cm. <b>Berechne</b> Flächeninhalt und Umfang.`, tipp: `Eine Seite am rechten Winkel ist die Höhe der anderen.`, a: "" },
      { q: `Fehler finden: Ein Trapez hat a = 8 cm, c = 4 cm, h = 5 cm. Tom rechnet 8 + 4 : 2 · 5 = 18 cm². Was ist falsch?`, tipp: `Was muss zuerst gerechnet werden?`, a: "" },
      { q: `Ein Grundstück besteht aus einem Rechteck (20 m lang, 12 m breit) und einem rechtwinkligen Dreieck. Das Dreieck hat die Seiten 12 m (an der Rechteckseite) und 9 m am rechten Winkel. Rasen kostet 3 € je m². Was kostet der Rasen für das ganze Grundstück?`, tipp: `A = A₁ + A₂. Dann mal 3 €.`, a: "" },
    ],
  },
  knobel: { q: `Ein Trapez hat den Flächeninhalt 40 cm² und die Höhe 5 cm. Die parallelen Seiten a und c sind ganze Zahlen in cm, und a ist länger als c. Welche Paare für a und c gibt es? Was bleibt bei allen Paaren gleich?`,
    tipp: `Berechne zuerst die Mittellinie m.`,
    steps: [],
    a: "" },
  heft: { title: `Parallelogramm, Dreieck, Trapez`,
    text: `<p>Die <span class="mk">Höhe</span> steht senkrecht auf der Grundseite.</p><p><b>Parallelogramm:</b> A = a · h_a (= b · h_b), u = 2 · (a + b). Raute: alle Seiten gleich lang.</p><p><b>Dreieck:</b> A = ${fr("a · h_a", 2)} (auch ${fr("g · h", 2)}), u = a + b + c. Rechtwinklig: A = ${fr("a · b", 2)}.</p><p><b>Trapez:</b> A = ${fr("a + c", 2)} · h = m · h mit der <span class="mk">Mittellinie m</span>, u = a + b + c + d.</p><p><b>Zusammengesetzte Figur:</b> in Teile zerlegen, A = A₁ + A₂ + …</p>`,
    svg: svgW("0 0 400 150", `<polygon points="10,115 90,115 115,45 35,45" fill="#dbeafe" stroke="${INK}" stroke-width="3"/><line x1="35" y1="45" x2="35" y2="115" stroke="${RED}" stroke-width="2.5" stroke-dasharray="6 4"/><text x="44" y="135" fill="${BLU}">a</text><text x="40" y="84" fill="${RED}" font-size="15">h_a</text><polygon points="150,115 230,115 190,45" fill="#dbeafe" stroke="${INK}" stroke-width="3"/><line x1="190" y1="45" x2="190" y2="115" stroke="${RED}" stroke-width="2.5" stroke-dasharray="6 4"/><text x="185" y="135" fill="${BLU}">a</text><text x="195" y="106" fill="${RED}" font-size="15">h_a</text><polygon points="270,115 380,115 350,45 295,45" fill="#dbeafe" stroke="${INK}" stroke-width="3"/><line x1="295" y1="45" x2="295" y2="115" stroke="${RED}" stroke-width="2.5" stroke-dasharray="6 4"/><text x="320" y="135" fill="${BLU}">a</text><text x="318" y="37" fill="${BLU}">c</text><text x="300" y="84" fill="${RED}" font-size="15">h</text>`),
    tip: `Beim Dreieck und Trapez: erst die Höhe einzeichnen, dann rechnen.` },
  fehler: [
    { title: `Dreieck: Halbieren vergessen`, problem: `a = 6 cm, h_a = 4 cm. A = 6 · 4 = 24 cm².`, merke: `Das Dreieck ist ein halbes Parallelogramm: A = a · h_a : 2 = 12 cm².`,
      zeige: ZG([`#fl-type [data-v="drei"]`], { "#fl-given": "gh", "#fl-in1": 6, "#fl-in2": 4, "#fl-in3": 5, "#fl-in4": 5, "#fl-unit": "cm" }) },
    { title: `Schräge Seite statt Höhe`, problem: `a = 8 cm, b = 6 cm, h_a = 5 cm. A = 8 · 6 = 48 cm².`, merke: `Die Höhe steht senkrecht auf a. Die Seite b ist schräg. Richtig: A = a · h_a = 8 cm · 5 cm = 40 cm².`,
      zeige: ZG([`#fl-type [data-v="para"]`], { "#fl-given": "ahb", "#fl-in1": 8, "#fl-in2": 5, "#fl-in3": 6, "#fl-unit": "cm" }) },
    { title: `Trapez: Klammer vergessen`, problem: `a = 12 cm, c = 6 cm, h = 4 cm. A = 12 + 6 : 2 · 4 = 24 cm².`, merke: `Erst die Klammer: (12 + 6) : 2 · 4 = 9 · 4 = 36 cm².`,
      zeige: ZG([`#fl-type [data-v="trapez"]`], { "#fl-given": "ach", "#fl-in1": 12, "#fl-in2": 6, "#fl-in3": 4, "#fl-in4": 5, "#fl-in5": 5, "#fl-unit": "cm" }) },
    { title: `Höhe im Umfang`, problem: `a = 9 cm, b = 6 cm, h_a = 4 cm. u = 2 · (9 + 4) = 26 cm.`, merke: `Der Umfang ist die Länge des Randes. Die Höhe liegt im Inneren. Richtig: u = 2 · (a + b) = 2 · (9 cm + 6 cm) = 30 cm.`,
      zeige: ZG([`#fl-type [data-v="para"]`], { "#fl-given": "ahb", "#fl-in1": 9, "#fl-in2": 4, "#fl-in3": 6, "#fl-unit": "cm" }) },
    { title: `Trapez: Schenkel statt Höhe`, problem: `a = 12 cm, c = 6 cm, Schenkel b = 5 cm, h = 4 cm. A = (12 + 6) : 2 · 5 = 45 cm².`, merke: `Die Höhe steht senkrecht auf a und c. Der Schenkel b ist schräg. Richtig: A = 9 cm · 4 cm = 36 cm².`,
      zeige: ZG([`#fl-type [data-v="trapez"]`], { "#fl-given": "ach", "#fl-in1": 12, "#fl-in2": 6, "#fl-in3": 4, "#fl-in4": 5, "#fl-in5": 5, "#fl-unit": "cm" }) },
  ],
},
9: {
  plenum: [
    { typ: `Kreis: u und A`, q: `Ein Kreis hat den Radius r = 5 cm. Berechne Umfang und Flächeninhalt.`,
      fig: svgW("0 0 200 140", `<circle cx="100" cy="70" r="55" fill="#dbeafe" stroke="${INK}" stroke-width="3"/><line x1="100" y1="70" x2="155" y2="70" stroke="${RED}" stroke-width="3"/><circle cx="100" cy="70" r="4" fill="${INK}"/><text x="118" y="62" fill="${RED}">r</text>`),
      steps: [],
      a: "",
      zeige: ZG([`#fl-type [data-v="circle"]`], { "#fl-given": "r", "#fl-in1": 5, "#fl-unit": "cm" }) },
    { typ: `Durchmesser gegeben`, q: `Ein Kreis hat den Durchmesser d = 12 cm. Berechne u und A.`,
      steps: [],
      a: "",
      zeige: ZG([`#fl-type [data-v="circle"]`], { "#fl-given": "d", "#fl-in1": 12, "#fl-unit": "cm" }) },
    { typ: `Radius aus dem Umfang`, q: `Ein Kreis hat den Umfang u = 50 cm. Wie groß ist der Radius?`,
      steps: [],
      a: "",
      zeige: ZG([`#fl-type [data-v="circle"]`], { "#fl-given": "u", "#fl-in1": 50, "#fl-unit": "cm" }) },
    { typ: `Radius aus der Fläche`, q: `Ein Kreis hat den Flächeninhalt A = 100 cm². Wie groß ist der Radius?`,
      steps: [],
      a: "",
      zeige: ZG([`#fl-type [data-v="circle"]`], { "#fl-given": "A", "#fl-in1": 100, "#fl-unit": "cm" }) },
    { typ: `Kreisbogen`, q: `Ein Kreisausschnitt hat r = 6 cm und den Mittelpunktswinkel α = 60°. Wie lang ist der Kreisbogen?`,
      steps: [],
      a: "",
      zeige: ZG([`#fl-type [data-v="circle"]`], { "#fl-given": "r", "#fl-in1": 6, "#fl-unit": "cm" }) },
    { typ: `Kreisausschnitt`, q: `Wie groß ist der Flächeninhalt des Kreisausschnitts mit r = 6 cm und α = 60°?`,
      steps: [],
      a: "",
      zeige: ZG([`#fl-type [data-v="circle"]`], { "#fl-given": "r", "#fl-in1": 6, "#fl-unit": "cm" }) },
  ],
  aufgaben: {
    leicht: [
      { q: `Ein Kreis hat den Radius 4 cm. Berechne den Umfang.`, tipp: `u = 2 · π · r`, a: "" },
      { q: `Ein Kreis hat den Durchmesser 10 m. Berechne den Flächeninhalt.`, tipp: `Erst den Radius bestimmen.`, a: "" },
      { q: `Ein Fahrradreifen hat den Durchmesser 70 cm. Wie weit rollt das Rad bei einer Umdrehung?`, tipp: `Die Strecke ist der Umfang.`, a: "" },
    ],
    mittel: [
      { q: `Ein rundes Beet hat den Umfang 30 m. Wie groß ist seine Fläche?`, tipp: `Erst r aus dem Umfang, dann A.`, a: "" },
      { q: `Eine Pizza hat d = 30 cm, zwei kleine haben je d = 20 cm. Was ergibt mehr Pizza?`, tipp: `Vergleiche die Flächen.`, a: "" },
      { q: `Berechne die Länge des Kreisbogens für r = 9 cm und α = 120°.`, tipp: `120° : 360° = ${fr(1, 3)}`, a: "" },
    ],
    schwer: [
      { q: `Ein Kreis hat den Flächeninhalt 50 cm². Wie groß ist sein Umfang?`, tipp: `Erst r aus A bestimmen.`, a: "" },
      { q: `Fehler finden: Kreis mit d = 8 cm. Anna rechnet A = π · 8² ≈ 201,06 cm². Was ist falsch?`, tipp: `Welche Größe gehört in die Formel?`, a: "" },
      { q: `Der Radius eines Kreises wird verdoppelt. Wie ändern sich Umfang und Flächeninhalt? Begründe.`, tipp: `Probiere r = 3 cm und r = 6 cm.`, a: "" },
    ],
  },
  knobel: { q: `Ein Quadrat und ein Kreis haben beide den Umfang 40 cm. Welche Figur hat die größere Fläche und um wie viel?`,
    tipp: `Berechne zuerst die Quadratseite und den Radius.`,
    steps: [],
    a: "" },
  heft: { title: `Kreis: Umfang und Flächeninhalt`,
    text: `<p><span class="mk">Kreiszahl π</span> ≈ 3,14. Radius r, Durchmesser d = 2 · r.</p><p><b>u = π · d = 2 · π · r</b></p><p><b>A = π · r²</b> &nbsp; (auch A = π · d² : 4)</p><p>Kreisbogen: <b>b = 2 · π · r · α : 360°</b>. Kreisausschnitt: A = π · r² · α : 360°.</p>`,
    svg: svgW("0 0 280 150", `<circle cx="100" cy="75" r="55" fill="#dbeafe" stroke="${INK}" stroke-width="3"/><line x1="45" y1="75" x2="155" y2="75" stroke="${BLU}" stroke-width="2.5" stroke-dasharray="6 4"/><line x1="100" y1="75" x2="139" y2="36" stroke="${RED}" stroke-width="3"/><circle cx="100" cy="75" r="4" fill="${INK}"/><text x="124" y="64" fill="${RED}">r</text><text x="60" y="92" fill="${BLU}">d</text><text x="175" y="70" fill="${INK}">u = 2 · π · r</text><text x="175" y="98" fill="${INK}">A = π · r²</text>`),
    tip: `Rechne mit dem π-Knopf des Taschenrechners und runde erst am Ende.` },
  fehler: [
    { title: `Durchmesser statt Radius`, problem: `d = 8 cm. A = π · 8² ≈ 201,06 cm².`, merke: `In A = π · r² steht der Radius: r = 4 cm, also A ≈ 50,27 cm².`,
      zeige: ZG([`#fl-type [data-v="circle"]`], { "#fl-given": "d", "#fl-in1": 8, "#fl-unit": "cm" }) },
    { title: `Umfang und Fläche vermischt`, problem: `r = 3 cm. u = π · r² ≈ 28,27 cm.`, merke: `Umfang: u = 2 · π · r (nur r). Fläche: A = π · r² (r zum Quadrat).` },
    { title: `Falsche Einheit`, problem: `r = 5 cm: A ≈ 78,54 cm.`, merke: `Der Flächeninhalt hat die Einheit cm², nur der Umfang hat cm.` },
    { title: `π zu grob oder zu früh gerundet`, problem: `Mit π = 3 gerechnet: r = 5 cm, u = 30 cm.`, merke: `Nimm π ≈ 3,14 oder die π-Taste und runde erst am Ende.`,
      zeige: ZG([`#fl-type [data-v="circle"]`], { "#fl-given": "r", "#fl-in1": 5, "#fl-unit": "cm" }) },
    { title: `Falscher Bruchteil beim Kreisbogen`, problem: `α = 90°: b = 2 · π · r · 90° : 180°.`, merke: `Der Vollwinkel ist 360°. 90° : 360° = ${fr(1, 4)}: ein Viertel des Umfangs.` },
  ],
},
} };

/* Unterricht: Funktionen – Kl. 8, 9, 10 (Schnittpunkt 8, S. 120–141; Schnittpunkt 9, S. 8–29; Schnittpunkt 10, S. 8–39) */
LERN["funktionen"] = { kl: {

/* ====================== Klasse 8 ====================== */
8: {
  plenum: [
    { typ: "Funktion erkennen", q: "Eingabe: 1 | 2 | 2. Ausgabe: 4 | 6 | 8. Ist diese Zuordnung eine Funktion?",
      steps: [],
      a: "",
      zeige: ZG(["#fn-type [data-v='lin']"], { "#fn-m": "2", "#fn-n": "0" }) },
    { typ: "Wertetabelle", q: "Erstelle die Wertetabelle zu f(x) = 2 · x + 1 für x = 0; 1; 2; 3.",
      steps: [],
      a: "",
      zeige: ZG(["#fn-type [data-v='lin']"], { "#fn-m": "2", "#fn-n": "1" }) },
    { typ: "Proportionale Funktion", q: "Zeichne den Graphen zu f(x) = 1,5 · x. Wie verläuft er?",
      steps: [],
      a: "",
      zeige: ZG(["#fn-type [data-v='lin']"], { "#fn-m": "1.5", "#fn-n": "0" }) },
    { typ: "m und b ablesen", q: "f(x) = −2 · x + 3. Nenne die Steigung, den y-Achsenabschnitt und den Schnittpunkt mit der y-Achse.",
      steps: [],
      a: "",
      zeige: ZG(["#fn-type [data-v='lin']"], { "#fn-m": "-2", "#fn-n": "3" }) },
    { typ: "Gerade durch zwei Punkte", q: "Bestimme die Funktionsgleichung der Geraden durch P(1 | 2) und Q(3 | 8).",
      steps: [],
      a: "",
      zeige: ZG(["#fn-type [data-v='lin']"], { "#fn-m": "3", "#fn-n": "-1" }) },
    { typ: "Schnittpunkt mit der x-Achse", q: "Wo schneidet der Graph von f(x) = 0,5 · x − 2 die x-Achse?",
      steps: [],
      a: "",
      zeige: ZG(["#fn-type [data-v='lin']"], { "#fn-m": "0.5", "#fn-n": "-2" }) },
  ],
  aufgaben: {
    leicht: [
      { q: "Liegt P(2 | 7) auf dem Graphen von f(x) = 3 · x + 1?", tipp: "Setze x = 2 ein.", a: "" },
      { q: "Erstelle die Wertetabelle zu f(x) = −x + 4 für x = −1; 0; 2.", tipp: "Setze jeden x-Wert ein.", a: "" },
      { q: "Gib bei f(x) = 0,5 · x − 3 die Steigung und den y-Achsenabschnitt an.", tipp: "Vergleiche mit f(x) = m · x + b.", a: "" },
    ],
    mittel: [
      { q: "Taxi: 4 € Grundpreis und 2 € je km. Stelle die Funktionsgleichung auf. Wie viel kostet eine Fahrt von 7 km?", tipp: "Der Grundpreis ist das b.", a: "" },
      { q: "Bestimme die Funktionsgleichung der Geraden durch P(0 | −1) und Q(4 | 7).", tipp: "P liegt auf der y-Achse.", a: "" },
      { q: "Berechne die Nullstelle von f(x) = −2 · x + 6. Gib den Schnittpunkt mit der x-Achse an.", tipp: "Setze f(x) = 0.", a: "" },
    ],
    schwer: [
      { q: "Eine Kerze ist 20 cm hoch und brennt 2,5 cm je Stunde ab. Wann ist sie noch 5 cm hoch?", tipp: "Die Höhe sinkt: Die Steigung ist negativ.", a: "" },
      { q: "Eine Gerade hat die Steigung m = −1 und geht durch P(2 | 5). Bestimme b. Liegt Q(4 | 3) auf ihr?", tipp: "Setze P in f(x) = −1 · x + b ein.", a: "" },
      { q: "Lena sagt: „f(x) = 3 · x − 2 schneidet die y-Achse in P(0 | 2).“ Prüfe ihre Aussage.", tipp: "Rechne f(0) aus.", a: "" },
    ],
  },
  knobel: { q: "Kerze A ist 24 cm hoch und brennt 3 cm je Stunde ab. Kerze B ist 18 cm hoch und brennt 1,5 cm je Stunde ab. Wann sind beide gleich hoch?",
    tipp: "Stelle für jede Kerze eine Funktionsgleichung auf und setze sie gleich.",
    steps: [],
    a: "" },
  heft: { title: "Lineare Funktionen",
    text: `<p>Eine <span class="mk">Funktion</span> ordnet jeder Eingabegröße genau eine Ausgabegröße zu.</p>
      <p><b>Proportionale Funktion:</b> f(x) = <span class="mk">m</span> · x. Der Graph ist eine Gerade durch den Ursprung.</p>
      <p><b>Lineare Funktion:</b> f(x) = <span class="mk">m</span> · x + <span class="mk">b</span>. m ist die Steigung, b der y-Achsenabschnitt, P(0 | b).</p>`,
    svg: svgW("0 0 300 220", `<path d="M20 180H290M60 210V10" stroke="${INK}" stroke-width="2"/><path d="M40 200L240 40" stroke="${BLU}" stroke-width="3.5"/><path d="M120 136H170V96" fill="none" stroke="${RED}" stroke-width="2.5"/>
      <text x="135" y="155" fill="${RED}" font-size="15">1</text><text x="176" y="122" fill="${RED}" font-size="15">m</text><circle cx="60" cy="184" r="5" fill="${RED}"/><text x="68" y="206" fill="${RED}" font-size="15">b</text>`),
    tip: "Steigungsdreieck: 1 nach rechts, m nach oben (bei negativem m nach unten)." },
  fehler: [
    { title: "Negative Steigung", problem: "f(x) = −2 · x + 1: Ein Schüler geht 1 nach rechts und 2 nach <b>oben</b>.", merke: "Bei negativem m geht das Steigungsdreieck nach unten: Der Graph fällt.",
      zeige: ZG(["#fn-type [data-v='lin']"], { "#fn-m": "-2", "#fn-n": "1" }) },
    { title: "m und b vertauscht", problem: "f(x) = 4 · x + 1: „Der y-Achsenabschnitt ist 4.“", merke: "Der y-Achsenabschnitt b steht allein, ohne x: Hier ist b = 1 und der Graph geht durch P(0 | 1).",
      zeige: ZG(["#fn-type [data-v='lin']"], { "#fn-m": "4", "#fn-n": "1" }) },
    { title: "Vorzeichen von b", problem: "f(x) = 2 · x − 3: „Der Graph schneidet die y-Achse in P(0 | 3).“", merke: "Das Vorzeichen gehört zu b: Hier ist b = −3, also P(0 | −3).",
      zeige: ZG(["#fn-type [data-v='lin']"], { "#fn-m": "2", "#fn-n": "-3" }) },
    { title: "Nullstelle falsch gesucht", problem: "f(x) = 2 · x − 6: Ein Schüler setzt x = 0, rechnet f(0) = −6 und sagt „Nullstelle −6“.", merke: "Für die Nullstelle setzt du f(x) = 0 und suchst x: 2 · x = 6, also x = 3.",
      zeige: ZG(["#fn-type [data-v='lin']"], { "#fn-m": "2", "#fn-n": "-6" }) },
    { title: "Steigung falsch berechnet", problem: "P(1 | 2), Q(3 | 8): Ein Schüler rechnet m = (3 − 1) : (8 − 2) = 1 : 3.", merke: "Die Steigung ist Unterschied der y-Werte : Unterschied der x-Werte. Hier m = 6 : 2 = 3." },
  ],
},

/* ====================== Klasse 9 ====================== */
9: {
  plenum: [
    { typ: "Gleichung aus zwei Punkten", q: "Eine Gerade geht durch A(0 | 1) und B(2 | 5). Wie lautet die Funktionsgleichung?",
      steps: [],
      a: "",
      zeige: ZG(["#fn-type [data-v='lin']"], { "#fn-m": "2", "#fn-n": "1" }) },
    { typ: "Gleichung mit zwei Variablen", q: "Die Gleichung 2 · x + y = 4 hat viele Lösungen. Wie sieht ihr Bild im Koordinatensystem aus?",
      steps: [],
      a: "",
      zeige: ZG(["#fn-type [data-v='lin']"], { "#fn-m": "-2", "#fn-n": "4" }) },
    { typ: "Gleichungssystem zeichnen", q: "I y = x + 1 und II y = −x + 5. Wo schneiden sich die Geraden?",
      steps: [],
      a: "",
      zeige: ZG(["#fn-type [data-v='lin']"], { "#fn-m": "1", "#fn-n": "1" }) },
    { typ: "Gleichsetzungsverfahren", q: "I y = 2 · x − 1 und II y = x + 3. Löse das Gleichungssystem.",
      steps: [],
      a: "",
      zeige: ZG(["#fn-type [data-v='lin']"], { "#fn-m": "2", "#fn-n": "-1" }) },
    { typ: "Keine Lösung", q: "I y = 2 · x + 1 und II y = 2 · x − 3. Wie viele Lösungen hat das System?",
      steps: [],
      a: "",
      zeige: ZG(["#fn-type [data-v='lin']"], { "#fn-m": "2", "#fn-n": "1" }) },
    { typ: "Unendlich viele Lösungen", q: "I y = 2 · x + 1 und II 2 · y = 4 · x + 2. Wie viele Lösungen hat das System?",
      steps: [],
      a: "",
      zeige: ZG(["#fn-type [data-v='lin']"], { "#fn-m": "2", "#fn-n": "1" }) },
  ],
  aufgaben: {
    leicht: [
      { q: "Liegt P(1 | 4) auf der Geraden y = 3 · x + 1?", tipp: "Setze x = 1 ein.", a: "" },
      { q: "Löse 2 · x + y = 6 nach y auf. Nenne m und b.", tipp: "Subtrahiere auf beiden Seiten 2 · x.", a: "" },
      { q: "Ist (3 | 1) Lösung von I y = x − 2 und II y = −x + 4?", tipp: "Setze in beide Gleichungen ein.", a: "" },
    ],
    mittel: [
      { q: "Löse mit dem Gleichsetzungsverfahren: I y = 3 · x − 2 und II y = x + 4.", tipp: "Setze 3 · x − 2 = x + 4.", a: "" },
      { q: "Bestimme die Gleichung der Geraden durch A(−1 | 1) und B(3 | 9).", tipp: "Erst m, dann A einsetzen.", a: "" },
      { q: "Tarif A: 4 € + 0,10 € je Minute. Tarif B: 10 € + 0,04 € je Minute. Ab wann ist B günstiger?", tipp: "Setze 4 + 0,10 · x = 10 + 0,04 · x.", a: "" },
    ],
    schwer: [
      { q: "Die Geraden y = 2 · x + b und y = −x + 4 schneiden sich bei x = 1. Bestimme b.", tipp: "Berechne zuerst den y-Wert des Schnittpunkts.", a: "" },
      { q: "Begründe: I y = 3 · x − 1 und II y = 3 · x + 2 haben keine gemeinsame Lösung.", tipp: "Vergleiche m und b.", a: "" },
      { q: "Tim löst y = 2 · x + 1 und y = −x + 7. Er rechnet x = 2 und gibt L = {2} an. Finde den Fehler.", tipp: "Was gehört zu einer Lösung?", a: "" },
    ],
  },
  knobel: { q: "Anna läuft mit 3 m/s los. Ben hat 20 m Vorsprung und läuft mit 2 m/s. Wann und wo holt Anna Ben ein?",
    tipp: "Stelle für beide den Weg y in Abhängigkeit von der Zeit x auf.",
    steps: [],
    a: "" },
  heft: { title: "Lineare Gleichungssysteme",
    text: `<p>Eine lineare Gleichung mit zwei Variablen, z. B. y = 2 · x + 1, ist eine <span class="mk">Gerade</span>.</p>
      <p>Der <span class="mk">Schnittpunkt</span> zweier Geraden ist die Lösung des Gleichungssystems.</p>
      <p><b>Gleichsetzungsverfahren:</b> rechte Seiten gleichsetzen, x berechnen, dann y.</p>
      <p>Eine Lösung · keine Lösung (parallel) · unendlich viele Lösungen (gleiche Gerade).</p>`,
    svg: svgW("0 0 300 220", `<path d="M20 190H290M40 210V10" stroke="${INK}" stroke-width="2"/><path d="M50 170L270 40" stroke="${BLU}" stroke-width="3.5"/><path d="M50 40L270 170" stroke="${RED}" stroke-width="3.5"/>
      <circle cx="160" cy="105" r="6" fill="${INK}"/><text x="170" y="98" fill="${INK}" font-size="16">S</text><text x="236" y="38" fill="${BLU}" font-size="15">I</text><text x="236" y="190" fill="${RED}" font-size="15">II</text>`),
    tip: "Zum Schluss immer die Probe in beiden Gleichungen." },
  fehler: [
    { title: "Nur x angegeben", problem: "Ein Schüler löst I und II, erhält x = 2 und schreibt L = {2}.", merke: "Die Lösung ist ein Wertepaar: Berechne auch y und schreibe L = {(x | y)}." },
    { title: "Probe nur in einer Gleichung", problem: "Ein Schüler prüft (3 | 4) nur in I und sagt „stimmt“.", merke: "Eine Lösung muss beide Gleichungen erfüllen: Mache die Probe in I und in II." },
    { title: "Parallele Geraden", problem: "I y = 2 · x + 1, II y = 2 · x − 3. Gleichsetzen gibt 1 = −3. Ein Schüler sucht seinen Rechenfehler.", merke: "Eine falsche Aussage wie 1 = −3 heißt: keine Lösung. Die Geraden sind parallel.",
      zeige: ZG(["#fn-type [data-v='lin']"], { "#fn-m": "2", "#fn-n": "1" }) },
    { title: "Vorzeichen beim Umformen", problem: "2 · x + y = 6. Ein Schüler schreibt y = 2 · x + 6.", merke: "Wer 2 · x auf die andere Seite bringt, ändert das Vorzeichen: y = −2 · x + 6.",
      zeige: ZG(["#fn-type [data-v='lin']"], { "#fn-m": "-2", "#fn-n": "6" }) },
    { title: "Wahre Aussage heißt nicht „keine Lösung“", problem: "Gleichsetzen ergibt 2 · x + 1 = 2 · x + 1, also 0 = 0. Ein Schüler schreibt: keine Lösung.", merke: "Eine wahre Aussage wie 0 = 0 heißt: unendlich viele Lösungen. Die Geraden sind gleich.",
      zeige: ZG(["#fn-type [data-v='lin']"], { "#fn-m": "2", "#fn-n": "1" }) },
  ],
},

/* ====================== Klasse 10 ====================== */
10: {
  plenum: [
    { typ: "Normalparabel", q: "Erstelle die Wertetabelle zu f(x) = x² für x = −2; −1; 0; 1; 2. Was fällt auf?",
      steps: [],
      a: "",
      zeige: ZG(["#fn-type [data-v='quad']", "#fn-form [data-v='ac']"], { "#fn-qa": "1", "#fn-qc": "0" }),
      starter: "Für x und −x ist y ___." },
    { typ: "f(x) = a · x² + c", q: "Beschreibe die Parabel zu f(x) = 0,5 · x² − 2: Öffnung, Form, Scheitelpunkt.",
      steps: [],
      a: "",
      zeige: ZG(["#fn-type [data-v='quad']", "#fn-form [data-v='ac']"], { "#fn-qa": "0.5", "#fn-qc": "-2" }),
      starter: "Die Parabel ist nach ___ geöffnet." },
    { typ: "Scheitelpunktform", q: "f(x) = (x − 2)² − 1. Lies den Scheitelpunkt ab.",
      steps: [],
      a: "",
      zeige: ZG(["#fn-type [data-v='quad']", "#fn-form [data-v='sp']"], { "#fn-d": "-2", "#fn-e": "-1" }),
      starter: "Der Scheitelpunkt ist S(___ | ___)." },
    { typ: "Scheitelpunktform", q: "f(x) = (x + 1)² + 3. Lies den Scheitelpunkt ab.",
      steps: [],
      a: "",
      zeige: ZG(["#fn-type [data-v='quad']", "#fn-form [data-v='sp']"], { "#fn-d": "1", "#fn-e": "3" }),
      starter: "In der Klammer lese ich d = ___." },
    { typ: "Rein quadratische Gleichung", q: "Löse x² − 9 = 0. Wo schneidet die Parabel die x-Achse?",
      steps: [],
      a: "",
      zeige: ZG(["#fn-type [data-v='quad']", "#fn-form [data-v='ac']"], { "#fn-qa": "1", "#fn-qc": "-9" }),
      starter: "Die Parabel schneidet die x-Achse bei ___." },
    { typ: "p-q-Formel", q: "Löse x² − 4 · x − 5 = 0.",
      steps: [],
      a: "",
      zeige: ZG(["#fn-type [data-v='quad']", "#fn-form [data-v='nf']"], { "#fn-p": "-4", "#fn-q": "-5" }),
      starter: "Zuerst lese ich p = ___, q = ___." },
  ],
  aufgaben: {
    leicht: [
      { q: "Lies bei f(x) = (x − 3)² + 2 den Scheitelpunkt ab.", tipp: "S(−d | e), und aus „x − 3“ wird d = −3.", wortHilfe: "Scheitelpunkt = tiefster oder höchster Punkt", a: "" },
      { q: "f(x) = −2 · x² + 3. Wie ist die Parabel geöffnet? Wo liegt S?", tipp: "Achte auf das Vorzeichen von a.", wortHilfe: "S = Scheitelpunkt der Parabel", a: "" },
      { q: "Löse x² = 25.", tipp: "Es gibt zwei Lösungen.", a: "" },
    ],
    mittel: [
      { q: "Löse x² + 6 · x + 5 = 0 mit der p-q-Formel.", tipp: "p = 6 und q = 5.", wortHilfe: "p = Zahl vor x", a: "" },
      { q: "Eine nach oben geöffnete Normalparabel hat den Scheitelpunkt S(−2 | −5). Gib die Scheitelpunktform an.", tipp: "S(−d | e): Aus −d = −2 folgt d = 2.", wortHilfe: "Normalparabel = Form von x²", a: "" },
      { q: "Ein Rechteck ist 3 cm länger als breit. Sein Flächeninhalt ist 40 cm². <b>Berechne</b> die Seiten.", tipp: "Breite x, Länge x + 3: x · (x + 3) = 40.", a: "" },
    ],
    schwer: [
      { q: "Für welches q hat x² + 4 · x + q = 0 genau eine Lösung?", tipp: "Die Diskriminante muss 0 sein.", wortHilfe: "Diskriminante = Term unter der Wurzel", a: "" },
      { q: "Jan sagt: „f(x) = (x + 3)² − 1 hat den Scheitelpunkt S(3 | −1).“ Prüfe die Aussage.", tipp: "Vergleiche mit (x + d)² + e.", a: "" },
      { q: "Die Normalparabel hat den Scheitelpunkt S(1 | −4). Gib die Scheitelpunktform an und berechne die Nullstellen.", tipp: "Nullstellen: (x − 1)² = 4.", wortHilfe: "Nullstellen = x-Werte mit y = 0", a: "" },
    ],
  },
  knobel: { q: "Verschiebe die Normalparabel. Sie schneidet die x-Achse bei 1 und 5. <b>Gib</b> die Scheitelpunktform an.",
    tipp: "S liegt auf der Symmetrieachse. Das ist die Mitte der Nullstellen.",
    steps: [],
    a: "",
    zeige: ZG(["#fn-type [data-v='quad']", "#fn-form [data-v='sp']"], { "#fn-d": "-3", "#fn-e": "-4" }) },
  heft: { auftrag: "👤 Allein · ✍️ Abschreiben · 📐 Zeichnen · 📒 Heft · ⏱ 8 Min", title: "Quadratische Funktionen",
    text: `<p><b>Scheitelpunktform:</b> f(x) = <span class="mk">(x + d)² + e</span> hat den Scheitelpunkt <b>S(−d | e)</b>.</p>
      <p><b>Normalparabel</b> f(x) = x²: S(0 | 0).</p>
      <p>f(x) = a · x² + c: S(0 | c).<br>a &gt; 1 schmaler, 0 &lt; a &lt; 1 breiter.</p>
      <p><b>Normalform:</b> f(x) = x² + <span class="mk">p</span> · x + <span class="mk">q</span>.<br><b>Ergänzung:</b> (x + p/2)² − (p/2)² + q.<br>S(−p/2 | q − (p/2)²).</p>
      <p><b>p-q-Formel</b> für x² + p · x + q = 0: x₁,₂ = −p/2 ± √((p/2)² − q)</p>
      <p><b>Diskriminante</b> D = (p/2)² − q: D &gt; 0 zwei · D = 0 eine · D &lt; 0 keine Lösung.</p>`,
    svg: svgW("0 0 300 220", `<path d="M20 150H290M150 210V10" stroke="${INK}" stroke-width="2"/><path d="M70 30Q150 270 230 30" fill="none" stroke="${BLU}" stroke-width="3.5"/>
      <circle cx="150" cy="150" r="5" fill="${RED}"/><text x="158" y="170" fill="${RED}" font-size="16">S</text><path d="M90 150H210" stroke="${RED}" stroke-width="2" stroke-dasharray="5 5"/>`),
    tip: "Aus „x − 2“ wird d = −2 und der Scheitelpunkt hat x = +2." },
  fehler: [
    { title: "Vorzeichen von d", problem: "f(x) = (x + 3)² − 1: Ein Schüler liest S(3 | −1) ab.", merke: "Bei (x + d)² + e ist S(−d | e): Das Vorzeichen der Zahl in der Klammer dreht sich. Hier S(−3 | −1).",
      zeige: ZG(["#fn-type [data-v='quad']", "#fn-form [data-v='sp']"], { "#fn-d": "3", "#fn-e": "-1" }) },
    { title: "Nur eine Wurzel", problem: "x² = 4. Ein Schüler schreibt x = 2.", merke: "Bei x² = 4 gibt es zwei Lösungen: x₁ = −2 und x₂ = 2.",
      zeige: ZG(["#fn-type [data-v='quad']", "#fn-form [data-v='ac']"], { "#fn-qa": "1", "#fn-qc": "-4" }) },
    { title: "Vorzeichen von p", problem: "x² − 6 · x + 5 = 0: Ein Schüler nimmt p = 6.", merke: "Das Vorzeichen gehört zu p: Hier ist p = −6, also −p/2 = 3. Lösungen x₁ = 5; x₂ = 1.",
      zeige: ZG(["#fn-type [data-v='quad']", "#fn-form [data-v='nf']"], { "#fn-p": "-6", "#fn-q": "5" }) },
    { title: "Quadrat vergessen", problem: "x² − 4 · x + 3 = 0: Ein Schüler rechnet x = 2 ± √(2 − 3).", merke: "Unter der Wurzel steht (p/2)² − q, hier 4 − 3 = 1. Also x = 2 ± 1: x₁ = 3; x₂ = 1.",
      zeige: ZG(["#fn-type [data-v='quad']", "#fn-form [data-v='nf']"], { "#fn-p": "-4", "#fn-q": "3" }) },
    { title: "Negative Diskriminante", problem: "x² + 2 · x + 5 = 0: D = 1 − 5 = −4. Ein Schüler schreibt √(−4) = −2.", merke: "Aus einer negativen Zahl gibt es keine Wurzel. D &lt; 0 heißt: keine Lösung, die Parabel schneidet die x-Achse nicht.",
      zeige: ZG(["#fn-type [data-v='quad']", "#fn-form [data-v='nf']"], { "#fn-p": "2", "#fn-q": "5" }) },
    { title: "Breiter oder schmaler", problem: "f(x) = 3 · x²: Ein Schüler sagt, die Parabel sei breiter als die Normalparabel.", merke: "a &gt; 1 macht die Parabel schmaler, 0 &lt; a &lt; 1 macht sie breiter.",
      zeige: ZG(["#fn-type [data-v='quad']", "#fn-form [data-v='ac']"], { "#fn-qa": "3", "#fn-qc": "0" }) },
  ],
},

} };

/* Unterricht: Abstand und Entfernung – Kl. 5 (Schnittpunkt 5, S. 105–107) */
const GA = (o) => () => window.MODS && MODS["g-abstand"] && MODS["g-abstand"].zeige(o);
LERN["g-abstand"] = {
  plenum: [
    { typ: "Entfernung zweier Punkte", starter: "Ein Kästchen ist ___ cm, also ___.", q: "A und B liegen 7 Kästchen auseinander (waagerecht). Ein Kästchen ist 0,5 cm. Wie groß ist die Entfernung?",
      steps: [],
      a: "", zeige: GA({ mode: "ple", task: 4 }) },
    { typ: "Abstand Punkt – Gerade", starter: "Ich zeichne die ___ zu g durch P.", q: "Wie misst man den Abstand von P zu g?",
      steps: [],
      a: "", zeige: GA({ mode: "ent", reset: true, chips: { show: true } }) },
    { typ: "Abstand paralleler Geraden", starter: "Ich messe den Abstand ___ zu g.", q: "g ∥ h. Wie misst man den Abstand der beiden Geraden?",
      steps: [],
      a: "", zeige: GA({ mode: "ple", task: 2 }) },
    { typ: "Kürzester Weg", starter: "Der kürzeste Weg steht ___ auf g.", q: "Ein Kind steht bei P. Es will schnell zum geraden Bach g.<br>Welchen Weg nimmt es?",
      steps: [],
      a: "", zeige: GA({ mode: "ple", task: 0 }) },
    { typ: "Im Quadratgitter", starter: "Ich zähle von P nach unten ___.", q: "g ist die waagerechte Gitterlinie durch (0 | 1). P liegt bei (4 | 5). Ein Kästchen ist 1 cm. Wie groß ist der Abstand von P zu g?",
      steps: [],
      a: "", zeige: GA({ mode: "ple", task: 1 }) },
    { typ: "Punkte mit festem Abstand", starter: "Die Punkte liegen auf ___.", q: "Welche Punkte haben von g 2 cm Abstand?",
      steps: [],
      a: "", zeige: GA({ mode: "ent", reset: true, chips: { show: true } }) },
  ],
  aufgaben: {
    leicht: [
      { q: "A(1 | 2) und B(6 | 2). Ein Kästchen ist 1 cm. Wie groß ist die Entfernung von A und B?", tipp: "Zähle die Kästchen.", wortHilfe: "Entfernung = Länge der Strecke", a: "" },
      { q: "Zeichne eine Gerade g und einen Punkt P.<br>P hat 2,5 cm Abstand zu g.", tipp: "Erst Senkrechte, dann 2,5 cm abmessen.", wortHilfe: "Abstand = kürzester Weg, senkrecht", a: "" },
      { q: "g ∥ h haben den Abstand 3 cm. Wie groß ist der Abstand an einer anderen Stelle?", tipp: "Bei Parallelen ändert er sich nicht.", a: "" },
    ],
    mittel: [
      { q: "Zeichne alle Punkte, die von g genau 1 cm Abstand haben.", tipp: "Es sind unendlich viele.", wortHilfe: "genau = nicht mehr, nicht weniger", a: "" },
      { q: "Vom Haus senkrecht zum Fluss sind es 80 m.<br>Ein schräger Weg ist 100 m lang. Was ist der Abstand?", tipp: "Der Abstand wird senkrecht gemessen.", a: "" },
      { q: "g ∥ h haben 6 cm Abstand. k liegt in der Mitte dazwischen. Wie weit ist k von g entfernt?", tipp: "Halbiere den Abstand.", a: "" },
    ],
    schwer: [
      { q: "g ⊥ h. Gesucht: Punkte mit 3 cm Abstand zu g.<br>Sie haben auch 2 cm Abstand zu h. Wie viele?", tipp: "Zeichne die Parallelen zu g und zu h.", wortHilfe: "⊥ = senkrecht zueinander", a: "" },
      { q: "Mia misst schräg von P zu g: 5 cm. Senkrecht sind es 4 cm. Wer hat recht?", tipp: "Der Abstand ist die kürzeste Entfernung.", a: "" },
      { q: "P hat von g den Abstand 3 cm. Wie viele Punkte auf g sind 3 cm entfernt?", tipp: "Welcher Punkt auf g ist am nächsten an P?", wortHilfe: "Fußpunkt = Ende der Senkrechten", a: "" },
    ],
  },
  knobel: { q: "g ∥ h haben 6 cm Abstand. Welche Punkte sind von g und h gleich weit? Wie weit?",
    tipp: "Zeichne es und probiere Punkte aus.",
    steps: [],
    a: "" },
  heft: Object.assign({}, GEOHEFT_OF("g-abstand"), { auftrag: "👤 Allein · 📐 Zeichnen · 📒 Heft · ⏱ 8 Min" }),
  fehler: [
    { title: "Schräg gemessen", problem: "Man misst schräg von P zu g. Man nennt 5 cm Abstand.", merke: "Abstand Punkt–Gerade: die kürzeste Entfernung. Miss senkrecht." },
    { title: "Lineal nicht bei 0", problem: "Das Lineal beginnt bei 1 cm. Man liest 6 statt 5 cm.", merke: "Der Anfang der Strecke liegt genau bei 0." },
    { title: "Einheit vergessen", problem: "Antwort: „Der Abstand ist 4.“", merke: "Ohne Einheit ist die Antwort unvollständig: Der Abstand beträgt 4 cm." },
    { title: "Kästchen statt Zentimeter", problem: "Ein Kästchen ist 0,5 cm. Man schreibt für 6 Kästchen: |AB| = 6 cm.", merke: "Erst die Kästchenlänge beachten: 6 · 0,5 cm = 3 cm." },
    { title: "Entfernung und Abstand verwechselt", problem: "Man sagt „Abstand von A und B“. Man misst senkrecht zu einer Geraden.", merke: "Zwei Punkte haben eine Entfernung (Länge von <span class='ol'>AB</span>). Ein Punkt hat einen Abstand zu einer Geraden." },
  ],
};

/* Unterricht: Achsensymmetrie und Verschieben – Kl. 5 (Schnittpunkt 5, S. 108–112) */
const GAC = (o) => () => window.MODS && MODS["g-achse"] && MODS["g-achse"].zeige(o);
LERN["g-achse"] = {
  plenum: [
    { typ: "Achsen zählen", starter: "Ein Quadrat hat ___ Symmetrieachsen.", q: "Wie viele Symmetrieachsen haben Rechteck, Quadrat und Kreis?",
      steps: [],
      a: "", zeige: GAC({ mode: "ent", reset: true, seg: { axis: "v" } }) },
    { typ: "Bildpunkt zeichnen", starter: "P′ hat von s denselben ___.", q: "Spiegle den Punkt P an der Symmetrieachse s.",
      steps: [],
      a: "", zeige: GAC({ mode: "ent", reset: true, act: ["probe"] }) },
    { typ: "Spiegeln im Quadratgitter", starter: "P ist ___ Kästchen von s entfernt.", q: "Spiegle P(2 | 3) an der senkrechten Gitterlinie s durch den Rechtswert 5. Wie heißt P′?",
      steps: [],
      a: "", zeige: GAC({ mode: "ple", task: 0 }) },
    { typ: "Figur ergänzen", starter: "Ich spiegle zuerst jeden ___.", q: "Die linke Hälfte einer Figur ist gezeichnet. Wie ergänzt du sie zu einer achsensymmetrischen Figur?",
      steps: [],
      a: "", zeige: GAC({ mode: "ple", task: 2 }) },
    { typ: "Buchstaben", starter: "Der Buchstabe ___ hat eine Achse, weil ___.", q: "A, B, C, F, H, L: Welche sind achsensymmetrisch?",
      steps: [],
      a: "", zeige: GAC({ mode: "ple", task: 1 }) },
    { typ: "Verschieben", starter: "Beim Verschieben ändert sich ___.", q: "Dreieck: A(1 | 1), B(3 | 1), C(2 | 3).<br>Verschiebe: 4 nach rechts, 2 nach oben.<br>Wie heißen die Bildpunkte?",
      steps: [],
      a: "", zeige: GAC({ mode: "ent", reset: true }) },
  ],
  aufgaben: {
    leicht: [
      { q: "Wie viele Symmetrieachsen hat ein Quadrat?", tipp: "Vergiss die Diagonalen nicht.", wortHilfe: "Symmetrieachse = Faltlinie", a: "" },
      { q: "Spiegle P(1 | 4) an der senkrechten Gitterlinie s durch den Rechtswert 4. Gib P′ an.", tipp: "P ist 3 Kästchen links von s.", wortHilfe: "P′ = Bildpunkt von P", a: "" },
      { q: "Wie viele Symmetrieachsen hat ein gleichseitiges Dreieck?", tipp: "Durch jede Ecke geht eine.", wortHilfe: "gleichseitig = alle Seiten gleich", a: "" },
    ],
    mittel: [
      { q: "A(2 | 1), B(4 | 1), C(3 | 4).<br>s ist senkrecht beim Rechtswert 5.<br><b>Spiegle</b> an s.", tipp: "Rechne den Abstand zu s und trage ihn rechts ab.", a: "" },
      { q: "Strecke <span class='ol'>AB</span>: A(1 | 2), B(4 | 2).<br><b>Verschiebe</b> 3 nach rechts und 1 nach oben.", tipp: "Beide Punkte werden gleich verschoben.", wortHilfe: "verschieben = gleich weit weiterrücken", a: "" },
      { q: "Wie viele Symmetrieachsen hat ein regelmäßiges Sechseck?", tipp: "Durch Ecken und durch Seitenmitten.", wortHilfe: "regelmäßig = alles gleich groß", a: "" },
    ],
    schwer: [
      { q: "Nico spiegelt P(2 | 3).<br>Die Achse ist waagerecht beim Hochwert 5.<br>Er erhält P′(8 | 3). Finde den Fehler.", tipp: "Welcher Wert ändert sich bei einer waagerechten Achse?", a: "" },
      { q: "P(3 | 2) wird an einer senkrechten Gitterlinie s gespiegelt, P′(9 | 2). Wo liegt s?", tipp: "s liegt in der Mitte zwischen P und P′.", a: "" },
      { q: "Anna faltet ein Rechteck (6 cm × 2 cm) entlang einer Diagonalen. Die Ecken passen nicht. Warum?", tipp: "Zeichne die gespiegelte Ecke.", a: "" },
    ],
  },
  knobel: { q: "Welche Ziffern 0 bis 9 in Digitalschrift (wie beim Wecker) sind achsensymmetrisch?",
    tipp: "Prüfe senkrechte und waagerechte Achsen.",
    steps: [],
    a: "" },
  heft: Object.assign({}, GEOHEFT_OF("g-achse"), { auftrag: "👤 Allein · 📐 Zeichnen · 📒 Heft · ⏱ 8 Min" }),
  fehler: [
    { title: "Diagonale als Achse", problem: "Beim Rechteck zählt man die Diagonalen als Symmetrieachsen: 4 Achsen.", merke: "Das Rechteck hat nur 2 Symmetrieachsen. Beim Quadrat sind die Diagonalen Achsen." },
    { title: "Abstand zur Achse falsch", problem: "Der Bildpunkt P′ liegt näher an s als P.", merke: "P und P′ haben von der Symmetrieachse denselben Abstand." },
    { title: "Nicht senkrecht zur Achse", problem: "Man verbindet P schräg mit s und trägt dort ab.", merke: "Die Strecke <span class='ol'>PP′</span> steht senkrecht auf der Symmetrieachse." },
    { title: "Falsche Koordinate geändert", problem: "Bei einer waagerechten Achse ändert man den Rechtswert.", merke: "Senkrechte Achse: Der Rechtswert ändert sich.<br>Waagerechte Achse: Der Hochwert ändert sich." },
    { title: "Verschieben und Spiegeln verwechselt", problem: "Man verschiebt die Figur 4 nach rechts und nennt das Spiegeln.", merke: "Verschieben: Die Figur bleibt gleich ausgerichtet.<br>Spiegeln: Die Figur wird umgeklappt." },
    { title: "Bildpunkt nicht bezeichnet", problem: "Das Bild eines Punktes heißt wieder A.", merke: "Der Bildpunkt von A heißt A′ (gesprochen: A Strich)." },
  ],
};

/* Unterricht: Quadratgitter und Koordinaten – Kl. 5 (Schnittpunkt 5, S. 102–104) */
const GK = (o) => () => window.MODS && MODS["g-koord"] && MODS["g-koord"].zeige(o);
LERN["g-koord"] = {
  plenum: [
    { typ: "Ablesen", starter: "Zuerst kommt der ___, dann der ___.", q: "Ein Punkt liegt im Quadratgitter 5 nach rechts und 3 nach oben. Wie heißt er?",
      steps: [],
      a: "", zeige: GK({ mode: "ple", task: 0 }) },
    { typ: "Eintragen", starter: "Ich gehe ___ nach rechts und ___ hoch.", q: "Trage Q(2 | 6) ein.",
      steps: [],
      a: "", zeige: GK({ mode: "ent", reset: true, chips: { walk: true } }) },
    { typ: "Reihenfolge", starter: "P und R sind ___, weil ___.", q: "Liegen P(3 | 7) und R(7 | 3) am selben Ort?",
      steps: [],
      a: "", zeige: GK({ mode: "ple", task: 1 }) },
    { typ: "Figur vervollständigen", starter: "D hat den Rechtswert von ___.", q: "A(1 | 1), B(6 | 1) und C(6 | 4) sind Ecken eines Rechtecks. Wo liegt D?",
      steps: [],
      a: "", zeige: GK({ mode: "ple", task: 3 }) },
    { typ: "Mitte", starter: "Die Mitte liegt ___ Kästchen neben A.", q: "A(2 | 3), B(8 | 3). Wo liegt die Mitte M von <span class='ol'>AB</span>?",
      steps: [],
      a: "", zeige: GK({ mode: "ent", reset: true, act: ["house"], chips: { connect: true } }) },
    { typ: "Quadrat", starter: "Die Seite AB ist ___ Kästchen lang.", q: "A(2 | 2) und B(5 | 2) sind Ecken eines Quadrats. Es liegt oberhalb von <span class='ol'>AB</span>. Wo liegen C und D?",
      steps: [],
      a: "", zeige: GK({ mode: "ple", task: 4 }) },
  ],
  aufgaben: {
    leicht: [
      { q: "Ein Punkt liegt 4 nach rechts und 2 nach oben. Gib seine Koordinaten an.", tipp: "Erst rechts, dann oben.", wortHilfe: "Koordinaten = (Rechtswert | Hochwert)", a: "" },
      { q: "Beschreibe, wie du P(3 | 5) im Quadratgitter findest.", tipp: "Starte im Nullpunkt.", a: "" },
      { q: "Wie heißen Rechtswert und Hochwert von Q(7 | 2)?", tipp: "Der erste Wert gehört nach rechts.", wortHilfe: "Rechtswert = Schritte nach rechts", a: "" },
    ],
    mittel: [
      { q: "Quadrat ABCD mit A(2 | 1), B(5 | 1), C(5 | 4). Wo liegt D?", tipp: "Zeichne es ins Quadratgitter.", a: "" },
      { q: "Parallelogramm ABCD mit A(1 | 1), B(6 | 1), C(8 | 4). Wo liegt D?", tipp: "Von B nach C: 2 rechts, 3 hoch. Dasselbe von A aus.", wortHilfe: "Parallelogramm = Gegenseiten parallel", a: "" },
      { q: "A(1 | 2) und B(7 | 2). Ein Kästchen ist 1 cm. Wie lang ist die Strecke <span class='ol'>AB</span>?", tipp: "Zähle die Kästchen.", a: "" },
    ],
    schwer: [
      { q: "Jonas trägt Q(6 | 2) ein: 2 nach rechts, 6 nach oben. Finde den Fehler.", tipp: "Welcher Wert kommt zuerst?", a: "" },
      { q: "A(2 | 1) und C(6 | 4) sind gegenüberliegende Ecken.<br>Die Rechteckseiten liegen auf Gitterlinien. <b>Gib</b> B und D an.", tipp: "B und D: je ein Wert von A, C.", wortHilfe: "gegenüberliegend = schräg gegenüber", a: "" },
      { q: "Alle Punkte haben den Rechtswert 4. Wo liegen sie?", tipp: "Zeichne (4 | 0), (4 | 1), (4 | 2).", wortHilfe: "Gitterlinie = Linie im Gitter", a: "" },
    ],
  },
  knobel: { q: "A(1 | 2) und B(5 | 2) sind Ecken eines Quadrats.<br>Alle Ecken liegen auf Gitterpunkten. Alle Werte sind mindestens 0. Gib alle möglichen Quadrate an.",
    tipp: "<span class='ol'>AB</span> kann Seite oder Diagonale sein.",
    steps: [],
    a: "" },
  heft: Object.assign({}, GEOHEFT_OF("g-koord"), { auftrag: "👤 Allein · 📐 Zeichnen · 📒 Heft · ⏱ 8 Min" }),
  fehler: [
    { title: "Reihenfolge vertauscht", problem: "P(3 | 7): Man geht 7 nach rechts und 3 nach oben.", merke: "Erst der Rechtswert (nach rechts), dann der Hochwert (nach oben)." },
    { title: "Kästchen statt Linien", problem: "Man zählt Kästchen. Der Punkt landet mitten im Kästchen.", merke: "Punkte liegen auf den Kreuzungen der Gitterlinien." },
    { title: "Nullpunkt vergessen", problem: "Man zählt ab 1. Der Punkt liegt zu weit rechts.", merke: "Zähle ab dem Nullpunkt. Rechtswert 0 ist die erste Linie." },
    { title: "Falsche Schreibweise", problem: "Man schreibt P(8, 3) oder P = 8 | 3.", merke: "Richtig ist P(8 | 3), Rechtswert und Hochwert durch | getrennt." },
    { title: "Rechtswert und Hochwert vermischt", problem: "Bei D über A nimmt man den Hochwert von A.", merke: "Liegen Punkte übereinander? Dann ist der Rechtswert gleich." },
  ],
};

/* Unterricht: Linien – Kl. 5 (Schnittpunkt 5, S. 94–96) */
const GL = (o) => () => window.MODS && MODS["g-linien"] && MODS["g-linien"].zeige(o);
LERN["g-linien"] = {
  plenum: [
    { typ: "Benennen", starter: "Eine Linie mit zwei Endpunkten heißt ___.", q: "Wie heißen die Linien? (a) zwei Endpunkte, (b) ein Anfangspunkt, (c) kein Endpunkt.",
      steps: [],
      a: "", zeige: GL({ mode: "ent", reset: true, seg: { kind: "seg" } }) },
    { typ: "Schreibweise", starter: "Der Überstrich bedeutet ___, die Striche ___.", q: "Was bedeuten <span class='ol'>AB</span> und |AB|?",
      steps: [],
      a: "", zeige: GL({ mode: "ple", task: 2 }) },
    { typ: "Länge umrechnen", starter: "1 cm sind ___ mm, also rechne ich ___.", q: "Die Strecke <span class='ol'>AB</span> ist 4,5 cm lang. Wie viele mm sind das?",
      steps: [],
      a: "", zeige: GL({ mode: "ent", reset: true, seg: { kind: "seg" } }) },
    { typ: "Liegt der Punkt darauf?", starter: "P liegt auf ___, weil ___.", q: "P liegt hinter B auf der Verlängerung von <span class='ol'>AB</span>. Liegt P auf der Strecke? Auf der Geraden AB?",
      steps: [],
      a: "", zeige: GL({ mode: "ent", reset: true, seg: { kind: "line" }, chips: { test: true } }) },
    { typ: "Schnittpunkt", starter: "Zwei Geraden treffen sich höchstens ___.", q: "Zwei verschiedene Geraden g und h schneiden sich. Wie viele Schnittpunkte haben sie höchstens?",
      steps: [],
      a: "", zeige: GL({ mode: "ent", reset: true, seg: { kind: "ray" } }) },
    { typ: "Strecken zählen", starter: "Von A aus zeichne ich ___ Strecken.", q: "4 Punkte: A, B, C, D. Wie viele Strecken kannst du zeichnen? Keine drei liegen auf einer Linie.",
      steps: [],
      a: "", zeige: GL({ mode: "ple", task: 4 }) },
  ],
  aufgaben: {
    leicht: [
      { q: "Zeichne die Strecke <span class='ol'>AB</span> mit |AB| = 6 cm. Wie viele mm sind das?", tipp: "1 cm sind 10 mm.", a: "" },
      { q: "Wie viele Endpunkte haben Strecke, Halbgerade und Gerade?", tipp: "Endpunkt = Stelle, an der die Linie aufhört.", wortHilfe: "Endpunkt = hier endet die Linie", a: "" },
      { q: "Zeichne eine Halbgerade durch D. Sie beginnt in C.", tipp: "Sie beginnt in C und läuft über D hinaus.", wortHilfe: "Halbgerade = Strahl", a: "" },
    ],
    mittel: [
      { q: "5 Punkte, keine drei auf einer Linie. Wie viele Strecken gibt es zwischen ihnen?", tipp: "Rechne 4 + 3 + 2 + 1.", a: "" },
      { q: "Es gilt |AB| = 7 cm. M liegt auf <span class='ol'>AB</span> genau in der Mitte. Wie lang ist <span class='ol'>AM</span>?", tipp: "Halbiere die Länge.", wortHilfe: "Mitte = beide Teile gleich", a: "" },
      { q: "Zwei Geraden schneiden sich in S.<br>Wie viele Halbgeraden mit Anfangspunkt S entstehen?", tipp: "Jede Gerade wird in S in zwei Halbgeraden geteilt.", a: "" },
    ],
    schwer: [
      { q: "Zeichne alle Geraden durch 6 Punkte. Keine drei liegen auf einer Linie. Wie viele Geraden sind es?", tipp: "Durch je zwei Punkte geht genau eine Gerade.", a: "" },
      { q: "Lena sagt: „Die Strecke <span class='ol'>AB</span> ist unendlich lang.“ Finde den Fehler.", tipp: "Welche Linie ist unbegrenzt?", wortHilfe: "unendlich = ohne Ende", a: "" },
      { q: "Wie viele Schnittpunkte können 4 Geraden höchstens haben?", tipp: "Jede neue Gerade schneidet alle alten.", wortHilfe: "höchstens = nicht mehr als", a: "" },
    ],
  },
  knobel: { q: "Wie viele Schnittpunkte können 5 Geraden höchstens haben?",
    tipp: "Jede neue Gerade kann alle alten Geraden schneiden.",
    steps: [],
    a: "" },
  heft: Object.assign({}, GEOHEFT_OF("g-linien"), { auftrag: "👤 Allein · 📐 Zeichnen · 📒 Heft · ⏱ 8 Min" }),
  fehler: [
    { title: "Strecke und Gerade verwechselt", problem: "Man zeichnet <span class='ol'>AB</span> über A und B hinaus. Man nennt die Linie Strecke.", merke: "Eine Strecke endet in A und B. Eine Gerade hat keine Endpunkte." },
    { title: "<span class='ol'>AB</span> und |AB| verwechselt", problem: "„<span class='ol'>AB</span> = 5 cm“ ist falsch geschrieben.", merke: "Die Länge schreibt man |AB| = 5 cm, die Strecke selbst <span class='ol'>AB</span>." },
    { title: "Lineal nicht bei 0 angelegt", problem: "Man legt das Lineal bei 1 an und liest 7 cm ab. Die Strecke ist aber nur 6 cm lang.", merke: "Der Anfang der Strecke muss genau bei 0 liegen." },
    { title: "Halbgerade ohne Anfangspunkt", problem: "Man zeichnet Pfeile an beide Enden. Man nennt die Linie Halbgerade.", merke: "Eine Halbgerade beginnt in einem Punkt. Nur eine Seite ist unbegrenzt." },
    { title: "Drei Punkte auf einer Linie", problem: "A, B, C liegen auf einer Linie. Man zählt 3 Geraden: AB, BC, AC.", merke: "Liegen Punkte auf einer Linie, ist es dieselbe Gerade. Strecken gibt es hier 3, Geraden nur 1." },
  ],
};

/* Unterricht: Parallele Geraden – Kl. 5 (Schnittpunkt 5, S. 99–101) */
const GPA = (o) => () => window.MODS && MODS["g-parallel"] && MODS["g-parallel"].zeige(o);
LERN["g-parallel"] = {
  plenum: [
    { typ: "Prüfen", starter: "g und h sind parallel, wenn ___.", q: "Wie prüft man mit dem Geodreieck, ob g ∥ h gilt?",
      steps: [],
      a: "", zeige: GPA({ mode: "ent", reset: true }) },
    { typ: "Parallele durch P", starter: "Ich lege eine ___ auf g.", q: "Zeichne die Parallele zu g durch den Punkt P.",
      steps: [],
      a: "", zeige: GPA({ mode: "ple", task: 1 }) },
    { typ: "Parallele im Abstand", starter: "Zuerst zeichne ich eine ___ zu g.", q: "Zeichne eine Parallele zu g im Abstand 2 cm.",
      steps: [],
      a: "", zeige: GPA({ mode: "ent", reset: true, act: ["knext", "knext"] }) },
    { typ: "Buchregel", starter: "Beide Geraden stehen ___ auf k.", q: "g und h stehen beide senkrecht auf k. Was gilt für g und h?",
      steps: [],
      a: "", zeige: GPA({ mode: "ple", task: 4 }) },
    { typ: "Parallele Seiten", starter: "Gegenüber von AB liegt ___.", q: "Welche Seiten des Rechtecks ABCD sind parallel?",
      steps: [],
      a: "", zeige: GPA({ mode: "ple", task: 0 }) },
    { typ: "Wie viele Parallelen?", starter: "Ich zeichne ___ Parallelen, weil ___.", q: "Wie viele Parallelen zu g gibt es im Abstand 1,5 cm?",
      steps: [],
      a: "", zeige: GPA({ mode: "ple", task: 2 }) },
  ],
  aufgaben: {
    leicht: [
      { q: "Schreibe mit Zeichen: „g ist parallel zu h.“", tipp: "Zwei senkrechte Striche.", wortHilfe: "∥ = ist parallel zu", a: "" },
      { q: "Nenne drei Beispiele für parallele Linien. Schau in die Klasse oder auf die Straße.", tipp: "Denke an Schienen oder Heftlinien.", wortHilfe: "parallel = überall gleicher Abstand", a: "" },
      { q: "Welche Seite des Rechtecks ABCD ist parallel zu <span class='ol'>AB</span>?", tipp: "Gegenüberliegende Seite.", wortHilfe: "gegenüber = auf der anderen Seite", a: "" },
    ],
    mittel: [
      { q: "Zeichne zwei parallele Geraden mit 3 cm Abstand. Wie kontrollierst du?", tipp: "Erst eine Senkrechte, dann 3 cm abmessen.", a: "" },
      { q: "g ∥ h und h ∥ k. Was gilt für g und k?", tipp: "Alle laufen in die Richtung von h.", a: "" },
      { q: "Zeichne ein Parallelogramm ABCD mit A(1 | 1), B(5 | 1), C(7 | 3). Wo liegt D?", platz: 5, tipp: "Gegenüberliegende Seiten sind parallel und gleich lang.", wortHilfe: "Parallelogramm = Gegenseiten parallel", a: "" },
    ],
    schwer: [
      { q: "Max sagt: „Sie schneiden sich nicht auf dem Blatt. Also sind sie parallel.“ Stimmt das?", tipp: "Verlängere die Geraden in Gedanken.", a: "" },
      { q: "Begründe: Warum sind gegenüberliegende Seiten eines Rechtecks parallel?", tipp: "Denke an die rechten Winkel.", wortHilfe: "begründen = sagen, warum", a: "" },
      { q: "g ∥ h haben 5 cm Abstand. k ∥ g liegt zwischen ihnen, 2 cm von g entfernt. Wie weit ist k von h entfernt?", tipp: "Zeichne eine Senkrechte.", a: "" },
    ],
  },
  knobel: { q: "Vier parallele Geraden werden von drei anderen parallelen Geraden geschnitten. Wie viele Parallelogramme entstehen (alle Größen)?",
    tipp: "Ein Parallelogramm braucht 2 Geraden aus jeder Gruppe.",
    steps: [],
    a: "" },
  heft: Object.assign({}, GEOHEFT_OF("g-parallel"), { auftrag: "👤 Allein · 📐 Zeichnen · 📒 Heft · ⏱ 8 Min" }),
  fehler: [
    { title: "Parallel heißt gleich lang", problem: "„Die Strecken sind beide 4 cm lang, also parallel.“", merke: "Parallel meint die Richtung, nicht die Länge." },
    { title: "Abstand schräg gemessen", problem: "Man misst den Abstand schräg. Man bekommt 4,1 cm statt 3,5 cm.", merke: "Den Abstand misst man immer senkrecht." },
    { title: "Hilfslinie rutscht weg", problem: "Beim Verschieben des Geodreiecks löst sich die Hilfslinie von g.", merke: "Die Hilfslinie bleibt auf g liegen. Schiebe, bis die Kante durch P geht." },
    { title: "Parallelen schneiden sich irgendwann", problem: "„Verlängert man weit genug, treffen sie sich.“", merke: "Parallele Geraden haben überall denselben Abstand und schneiden sich nie." },
    { title: "Zeichen verwechselt", problem: "Man schreibt g ⊥ h für zwei parallele Geraden.", merke: "∥ heißt parallel, ⊥ heißt senkrecht." },
  ],
};

/* Unterricht: Punktsymmetrie und Drehsymmetrie – Kl. 5 (Schnittpunkt 5, S. 108–112) */
const GPK = (o) => () => window.MODS && MODS["g-punkt"] && MODS["g-punkt"].zeige(o);
LERN["g-punkt"] = {
  plenum: [
    { typ: "Drehprobe", starter: "Ich drehe die Figur um ___.", q: "Wie prüft man, ob eine Figur punktsymmetrisch ist?",
      steps: [],
      a: "", zeige: GPK({ mode: "ent", reset: true, act: ["probe"] }) },
    { typ: "Bildpunkt zeichnen", starter: "D liegt genau in der ___.", q: "Spiegle P am Drehpunkt D. Wo liegt der Bildpunkt P′?",
      steps: [],
      a: "", zeige: GPK({ mode: "ple", task: 0 }) },
    { typ: "Figuren", starter: "Nach der Halbdrehung sieht die Figur ___.", q: "Welche Figuren sind punktsymmetrisch: Parallelogramm, Dreieck, Rechteck, Kreis?",
      steps: [],
      a: "", zeige: GPK({ mode: "ple", task: 1 }) },
    { typ: "Buchstaben", starter: "Der Buchstabe ___ sieht gedreht ___ aus.", q: "N, S, Z, A, H, O: Welche sind punktsymmetrisch?",
      steps: [],
      a: "", zeige: GPK({ mode: "ple", task: 2 }) },
    { typ: "Im Quadratgitter", starter: "Von P nach D gehe ich ___.", q: "D(4 | 4), P(2 | 3). Wo liegt P′?",
      steps: [],
      a: "", zeige: GPK({ mode: "ent", reset: true }) },
    { typ: "Drehsymmetrie", starter: "Nach 90° passt das Quadrat ___.", q: "Ein Quadrat wird um 90° um den Drehpunkt D gedreht. Passt es auf sich? Ist es auch punktsymmetrisch?",
      steps: [],
      a: "", zeige: GPK({ mode: "ent", reset: true, act: ["probe"] }) },
  ],
  aufgaben: {
    leicht: [
      { q: "Ist ein Rechteck punktsymmetrisch? Wo liegt der Drehpunkt D?", tipp: "Drehe dein Heft um 180°.", wortHilfe: "Drehpunkt = Punkt zum Drehen", a: "" },
      { q: "Zeichne P und D mit |PD| = 2 cm. Zeichne P′. Wie lang ist <span class='ol'>PP′</span>?", tipp: "D liegt in der Mitte von <span class='ol'>PP′</span>.", wortHilfe: "P′ = Bildpunkt von P", a: "" },
      { q: "Welche der Buchstaben A, H, O sind punktsymmetrisch?", tipp: "Auf dem Kopf stehend betrachten.", a: "" },
    ],
    mittel: [
      { q: "D(3 | 3), P(5 | 2), Q(4 | 5). Gib P′ und Q′ an.", tipp: "Von P nach D gehen, dann noch einmal.", wortHilfe: "Halbdrehung = Drehung um 180°", a: "" },
      { q: "Es gilt |PD| = 3,5 cm. Halbdrehung um D: P′ ist das Bild. Wie lang ist <span class='ol'>PP′</span>?", tipp: "D ist die Mitte von <span class='ol'>PP′</span>.", a: "" },
      { q: "Zeichne ein Parallelogramm. Wo liegt der Drehpunkt D?", platz: 5, tipp: "Zeichne beide Diagonalen.", wortHilfe: "Diagonale = Ecke zu Gegenecke", a: "" },
    ],
    schwer: [
      { q: "Lea dreht P(1 | 2) um D(3 | 3) um 180° und erhält P′(5 | 3). Finde den Fehler.", tipp: "Rechne beide Werte einzeln.", a: "" },
      { q: "P(2 | 1) und das Bild P′(8 | 5). Wo liegt der Drehpunkt D?", tipp: "D ist die Mitte von <span class='ol'>PP′</span>.", a: "" },
      { q: "Nenne eine Figur, die punktsymmetrisch, aber nicht achsensymmetrisch ist.", tipp: "Ein schiefes Viereck.", wortHilfe: "achsensymmetrisch = passt beim Falten", a: "" },
    ],
  },
  knobel: { q: "Drehe das Blatt um 180°.<br>Welche zweistelligen Zahlen sehen dann gleich aus? Benutze die Ziffern 0, 1, 6, 8, 9.",
    tipp: "Beim Drehen wird 6 zu 9 und 9 zu 6. Die Stellen tauschen.",
    steps: [],
    a: "" },
  heft: Object.assign({}, GEOHEFT_OF("g-punkt"), { auftrag: "👤 Allein · 📐 Zeichnen · 📒 Heft · ⏱ 8 Min" }),
  fehler: [
    { title: "Spiegeln an einer Achse statt Halbdrehung", problem: "Man klappt P an einer Geraden um. Das ist keine Halbdrehung.", merke: "Halbdrehung heißt: um den Punkt D drehen.<br>P′ liegt gegenüber von P." },
    { title: "Dreieck punktsymmetrisch", problem: "„Das gleichseitige Dreieck ist punktsymmetrisch, weil es 3 Achsen hat.“", merke: "Nach der Halbdrehung steht das Dreieck kopf.<br>Es ist nicht punktsymmetrisch." },
    { title: "D liegt nicht in der Mitte", problem: "|PD| = 2 cm, aber |DP′| = 3 cm.", merke: "D ist die Mitte von <span class='ol'>PP′</span>.<br>Beide Abstände sind gleich." },
    { title: "Punkt- und Achsensymmetrie gleichgesetzt", problem: "„Das Parallelogramm ist punktsymmetrisch, also auch achsensymmetrisch.“", merke: "Das sind zwei verschiedene Eigenschaften. Ein Parallelogramm ist nur punktsymmetrisch." },
    { title: "Nur eine Koordinate gedreht", problem: "Bei D(3 | 3) und P(1 | 2) schreibt man P′(5 | 3).", merke: "Beide Werte ändern sich: P′ hat Rechtswert 5 und Hochwert 4." },
  ],
};

/* Unterricht: Senkrechte Geraden – Kl. 5 (Schnittpunkt 5, S. 97–98) */
const GS = (o) => () => window.MODS && MODS["g-senkrecht"] && MODS["g-senkrecht"].zeige(o);
LERN["g-senkrecht"] = {
  plenum: [
    { typ: "Prüfen", starter: "Ich lege die ___ genau auf g.", q: "Wie prüft man mit dem Geodreieck, ob g ⊥ h gilt?",
      steps: [],
      a: "", zeige: GS({ mode: "ent", reset: true, act: ["knext"] }) },
    { typ: "Senkrechte durch P auf g", starter: "P muss an der ___ liegen.", q: "P liegt auf g. Zeichne die Senkrechte zu g durch P.",
      steps: [],
      a: "", zeige: GS({ mode: "ent", reset: true, act: ["knext", "knext"] }) },
    { typ: "Senkrechte durch P außerhalb", starter: "Ich schiebe, bis ___ durch P geht.", q: "P liegt nicht auf g. Zeichne die Senkrechte zu g durch P.",
      steps: [],
      a: "", zeige: GS({ mode: "ple", task: 4 }) },
    { typ: "Wie viele Senkrechte?", starter: "Durch P gibt es genau ___ Senkrechte.", q: "Durch P: Wie viele Senkrechte zu g gibt es?",
      steps: [],
      a: "", zeige: GS({ mode: "ple", task: 1 }) },
    { typ: "Rechte Winkel zählen", starter: "In jeder Ecke ist ein ___.", q: "Wie viele rechte Winkel hat ein Rechteck?",
      steps: [],
      a: "", zeige: GS({ mode: "ple", task: 0 }) },
    { typ: "Uhr", starter: "Auch um ___ Uhr ist es ein rechter Winkel.", q: "Um 3 Uhr bilden die Zeiger einen rechten Winkel. Um welche Uhrzeit noch?",
      steps: [],
      a: "", zeige: GS({ mode: "ple", task: 3 }) },
  ],
  aufgaben: {
    leicht: [
      { q: "Nenne drei Beispiele für senkrechte Linien im Klassenraum.", tipp: "Schau auf Tafel, Fenster und Tische.", wortHilfe: "senkrecht = mit rechtem Winkel", a: "" },
      { q: "Schreibe mit Zeichen: „Die Gerade h steht senkrecht auf g.“", tipp: "Das Zeichen sieht aus wie ein umgekehrtes T.", wortHilfe: "⊥ = steht senkrecht auf", a: "" },
      { q: "Zeichne eine Gerade g und einen Punkt P auf g. Zeichne die Senkrechte zu g durch P.", tipp: "Mittellinie auf g legen.", a: "" },
    ],
    mittel: [
      { q: "Zeichne ein Rechteck ABCD mit |AB| = 5 cm und |BC| = 3 cm. Beschreibe die Schritte.", platz: 5, tipp: "Du brauchst Senkrechte und Abmessen.", wortHilfe: "Senkrechte = Gerade mit 90°", a: "" },
      { q: "Zwei Geraden stehen senkrecht aufeinander. Wie viele rechte Winkel entstehen im Schnittpunkt?", tipp: "Zeichne die Geraden.", a: "" },
      { q: "Welche Seiten des Quadrats ABCD stehen senkrecht auf <span class='ol'>AB</span>?", tipp: "Welche Seiten gehören zu A und B?", a: "" },
    ],
    schwer: [
      { q: "Tom sagt: „Es sieht senkrecht aus, also gilt g ⊥ h.“ Was fehlt?", tipp: "Auf den Augenschein ist kein Verlass.", a: "" },
      { q: "g ⊥ h und h ⊥ k. Was gilt für g und k? Begründe.", tipp: "Zeichne die drei Geraden.", wortHilfe: "∥ = parallel zu", a: "" },
      { q: "Ein Winkel im Schnittpunkt zweier Geraden ist ein rechter Winkel. Was gilt für die drei anderen?", tipp: "Zwei Winkel nebeneinander ergeben zusammen eine gerade Linie (180°).", wortHilfe: "rechter Winkel = 90°", a: "" },
    ],
  },
  knobel: { q: "Zeichne ein Quadrat mit 4 cm Seitenlänge. Nimm nur das Geodreieck, keine Karos. Beschreibe die Schritte.", feld: "zeichnen", platz: 7,
    tipp: "Du brauchst nur Senkrechte und Abmessen.",
    steps: [],
    a: "" },
  heft: Object.assign({}, GEOHEFT_OF("g-senkrecht"), { auftrag: "👤 Allein · 📐 Zeichnen · 📒 Heft · ⏱ 8 Min" }),
  fehler: [
    { title: "Mittellinie nicht auf g", problem: "Man legt eine Kante an g. So prüft man den rechten Winkel.", merke: "Die Mittellinie des Geodreiecks muss genau auf g liegen." },
    { title: "Nur waagerecht und senkrecht", problem: "„Die schräge Linie kann nicht senkrecht zu g sein.“", merke: "Senkrecht hängt nicht von der Lage ab. Auch schräge Geraden können senkrecht sein (g ⊥ h)." },
    { title: "Linie geht nicht durch P", problem: "Man verschiebt das Geodreieck. Die lange Kante liegt neben P.", merke: "Erst geht die lange Kante durch P. Dann zeichnet man." },
    { title: "Rechten Winkel nicht markiert", problem: "Man zeichnet die Senkrechte, aber ohne Zeichen im Winkel.", merke: "Markiere den rechten Winkel: kleiner Viertelkreis mit Punkt." },
    { title: "Senkrecht und parallel verwechselt", problem: "Man schreibt g ∥ h, obwohl die Geraden aufeinander senkrecht stehen.", merke: "⊥ heißt senkrecht (rechter Winkel), ∥ heißt parallel (gleicher Abstand)." },
  ],
};

/* Unterricht: Verschieben – Kl. 5 (Mathe-Lehrplan S. 14; Schnittpunkt 5, Kap. 4, kein eigener Abschnitt) */
/* „zeige“: erst Entdecken-Modus, Figur wählen, Verschiebung auf Null, dann Pfeil-Knöpfe (→ ← ↑ ↓) so oft drücken, wie nötig. */
const VZ = (fig, dx, dy, extra = []) => ZG([".gmode [data-v='ent']", `[data-k='fig'] [data-v='${fig}']`, "[data-act='v0']",
  ...Array(Math.abs(dx)).fill(`[data-act='${dx > 0 ? "r" : "l"}']`), ...Array(Math.abs(dy)).fill(`[data-act='${dy > 0 ? "u" : "d"}']`), ...extra]);
LERN["g-verschieben"] = {
  plenum: [
    { typ: "Begriffe", starter: "Die Figur vorher heißt ___.", q: "Ein Dreieck wird verschoben. Wie heißen die Figur vorher und die Figur nachher? Wie heißt der neue Punkt zu A?",
      steps: [],
      a: "", zeige: VZ("dreieck", 4, 1) },
    { typ: "Im Quadratgitter", starter: "Von A gehe ich zuerst ___.", q: "Verschiebe das Dreieck: 3 Kästchen rechts, 2 hoch. Wie findest du A′?",
      steps: [],
      a: "", zeige: VZ("dreieck", 3, 2, [".chips .chip:nth-child(3)"]) },
    { typ: "Verschiebungspfeil", starter: "Der Pfeil zeigt ___ und ___.", q: "Was zeigt der Verschiebungspfeil von A nach A′?",
      steps: [],
      a: "", zeige: VZ("viereck", 5, 2) },
    { typ: "Eigenschaften", starter: "Die Strecken sind ___ und ___.", q: "Was gilt für die Strecken AA′, BB′ und CC′?",
      steps: [],
      a: "", zeige: VZ("dreieck", 6, 2) },
    { typ: "Deckungsgleich", starter: "Form und Größe bleiben ___.", q: "Die Figur wird 4 Kästchen nach rechts und 2 nach oben verschoben. Ändern sich Form und Größe?",
      steps: [],
      a: "", zeige: VZ("fahne", 4, 2) },
    { typ: "Links und unten", starter: "Von A gehe ich ___, dann ___.", q: "Verschiebe die Fahne: 2 Kästchen links, 1 runter. Beschreibe den Weg von A nach A′.",
      steps: [],
      a: "", zeige: VZ("fahne", -2, -1) },
  ],
  aufgaben: {
    leicht: [
      { q: "A wird 4 Kästchen nach rechts und 2 Kästchen nach oben verschoben. Wie viele Kästchen gehst du dabei insgesamt?", tipp: "Zähle erst nach rechts, dann nach oben.", a: "" },
      { q: "Das Dreieck ABC wird 5 Kästchen nach rechts verschoben. Wie weit ist B′ von B entfernt? (1 Kästchen = 0,5 cm)", tipp: "Alle Punkte wandern gleich weit.", wortHilfe: "B′ = Bildpunkt von B", a: "" },
      { q: "Zeichne ein Dreieck ABC ins Heft. Verschiebe es 3 Kästchen nach rechts und 1 Kästchen nach oben.", papier: "Zeichne ein Dreieck ABC in das Kästchenfeld. Verschiebe es 3 Kästchen nach rechts und 1 Kästchen nach oben.", platz: 5, tipp: "Verschiebe jede Ecke einzeln.", a: "" },
    ],
    mittel: [
      { q: "Eine Verschiebung geht 3 nach links, 2 nach oben. Wie lautet die Verschiebung zurück zur Originalfigur?", tipp: "Gehe den Weg rückwärts.", wortHilfe: "Originalfigur = Figur vorher", a: "" },
      { q: "Die Strecke <span class='ol'>AA′</span> ist 8 Kästchen lang und waagerecht. Wie lang sind <span class='ol'>BB′</span> und <span class='ol'>CC′</span> in cm? (1 Kästchen = 0,5 cm)", tipp: "Bei einer Verschiebung sind alle Strecken gleich lang.", wortHilfe: "waagerecht = von links nach rechts", a: "" },
      { q: "Ein Quadrat hat 3 Kästchen Seitenlänge.<br>Verschiebe es 3 Kästchen nach rechts. Was für eine Figur bilden Original und Bild zusammen?", tipp: "Zeichne beide Quadrate nebeneinander.", wortHilfe: "Bild = die verschobene Figur", a: "" },
    ],
    schwer: [
      { q: "Lena verschiebt A um 3 nach rechts und 2 nach oben. Bei B geht sie 3 nach rechts und 3 nach oben. Was ist falsch?", tipp: "Vergleiche die Wege von A und B.", a: "" },
      { q: "Verschiebe eine Figur: erst 3 Kästchen rechts, dann 2 hoch, dann 1 links. <b>Gib</b> die gesamte Verschiebung an.", tipp: "Rechne rechts und links zusammen.", wortHilfe: "gesamt = alles zusammen", a: "" },
      { q: "Von A′ aus liegt A 5 Kästchen links.<br>A liegt auch 4 Kästchen tiefer. Wie lautet die Verschiebung von A nach A′?", tipp: "Der Pfeil geht von A nach A′.", a: "" },
    ],
  },
  knobel: { q: "Eine Figur wird dreimal um dieselbe Verschiebung verschoben. Zusammen ergibt das 9 Kästchen nach rechts und 6 Kästchen nach oben. Wie lautet eine einzelne Verschiebung? Du zählst alle drei Verschiebungen einzeln (rechts plus oben). Wie viele Kästchen ergeben sich?",
    tipp: "Teile die Gesamtverschiebung durch 3.",
    steps: [],
    a: "" },
  heft: Object.assign({}, GEOHEFT_OF("g-verschieben"), { auftrag: "👤 Allein · 📐 Zeichnen · 📒 Heft · ⏱ 8 Min" }),
  fehler: [
    { title: "Nur einen Punkt verschoben", problem: "Man verschiebt A, aber B und C bleiben liegen.", merke: "Bei einer Verschiebung wird jeder Punkt der Figur verschoben.", zeige: VZ("dreieck", 4, 1) },
    { title: "Richtung vertauscht", problem: "Verlangt ist „4 nach rechts“.<br>Man zählt 4 Kästchen nach links.", merke: "Rechts bleibt rechts, oben bleibt oben. Lies die Richtung genau.", zeige: VZ("viereck", 4, 2) },
    { title: "Gitterlinien statt Kästchen zählen", problem: "Von der 3. bis zur 7. Gitterlinie zählt man 5 und sagt „5 Kästchen“.", merke: "Zähle die Kästchen zwischen den Linien.<br>Von 3 bis 7 sind es 4.", zeige: VZ("dreieck", 4, 0, [".chips .chip:nth-child(3)"]) },
    { title: "Bildfigur gedreht oder verzerrt", problem: "Das Dreieck steht nach dem „Verschieben“ auf dem Kopf.", merke: "Eine Verschiebung dreht nicht. Original und Bildfigur sind deckungsgleich." },
    { title: "Wege sind verschieden lang", problem: "A geht 4 nach rechts, 2 nach oben. B geht 4 nach rechts, 3 nach oben.", merke: "Alle Punkte gehen denselben Weg. <span class='ol'>AA′</span> und <span class='ol'>BB′</span> sind parallel und gleich lang.", zeige: VZ("viereck", 4, 2) },
    { title: "Strich beim Bildpunkt vergessen", problem: "Man schreibt für den Bildpunkt wieder A.", merke: "Der Bildpunkt heißt A′ (mit Strich). Das Original heißt A." },
  ],
};

/* Unterricht: Satz des Pythagoras – Kl. 9 (Schnittpunkt 9, S. 108–120) */
LERN["pythagoras"] = {
  plenum: [
    { typ: `Hypotenuse berechnen`, q: `Ein rechtwinkliges Dreieck hat die Katheten a = 3 cm und b = 4 cm. Wie lang ist die Hypotenuse c?`,
      fig: svgW("0 0 200 130", `<path d="M30 105H160V35Z" fill="#dbeafe" stroke="${INK}" stroke-width="3"/><path d="M146 105v-14h14" fill="none" stroke="${INK}" stroke-width="2"/><text x="90" y="124" fill="${BLU}">b</text><text x="166" y="74" fill="${BLU}">a</text><text x="80" y="58" fill="${RED}">c</text>`),
      steps: [],
      a: "",
      zeige: ZG([`#py-find [data-v="c"]`], { "#py-a": 3, "#py-b": 4 }) },
    { typ: `Kathete berechnen`, q: `Gegeben sind c = 13 cm und b = 5 cm. Wie lang ist die Kathete a?`,
      steps: [],
      a: "",
      zeige: ZG([`#py-find [data-v="a"]`], { "#py-b": 5, "#py-c": 13 }) },
    { typ: `Ergebnis mit Wurzel`, q: `Katheten a = 5 cm und b = 7 cm. Berechne c.`,
      steps: [],
      a: "",
      zeige: ZG([`#py-find [data-v="c"]`], { "#py-a": 5, "#py-b": 7 }) },
    { typ: `Rechteckdiagonale`, q: `Ein Rechteck ist 12 cm lang und 5 cm breit. Wie lang ist die Diagonale d?`,
      steps: [],
      a: "",
      zeige: ZG([`#py-find [data-v="c"]`], { "#py-a": 12, "#py-b": 5 }) },
    { typ: `Rechtwinklig prüfen`, q: `Ist ein Dreieck mit den Seiten 6 cm, 8 cm und 10 cm rechtwinklig? Und eines mit 4 cm, 5 cm, 7 cm?`,
      steps: [],
      a: "",
      zeige: ZG([`#py-find [data-v="c"]`], { "#py-a": 6, "#py-b": 8 }) },
    { typ: `Raumdiagonale`, q: `Ein Quader ist 3 cm lang, 4 cm breit und 12 cm hoch. Wie lang ist die Raumdiagonale?`,
      steps: [],
      a: "",
      zeige: ZG([`#py-find [data-v="c"]`], { "#py-a": 3, "#py-b": 4 }) },
  ],
  aufgaben: {
    leicht: [
      { q: `Katheten a = 6 cm und b = 8 cm. Berechne c.`, tipp: `c² = a² + b²`, a: "" },
      { q: `Ein Rechteck ist 9 cm lang und 12 cm breit. Wie lang ist die Diagonale?`, tipp: `Die Diagonale ist die Hypotenuse.`, a: "" },
      { q: `Hypotenuse c = 17 cm, Kathete a = 8 cm. Berechne b.`, tipp: `b² = c² − a²`, a: "" },
    ],
    mittel: [
      { q: `Eine 5 m lange Leiter steht 1,4 m von der Wand entfernt. Wie hoch reicht sie?`, tipp: `Leiter = Hypotenuse.`, a: "" },
      { q: `Gleichschenkliges Dreieck: Basis 10 cm, Schenkel 13 cm. Berechne Höhe und Flächeninhalt.`, tipp: `Die Höhe halbiert die Basis.`, a: "" },
      { q: `Ein Bildschirm ist 48 cm breit und 36 cm hoch. Wie lang ist die Diagonale?`, tipp: `Breite und Höhe sind die Katheten.`, a: "" },
    ],
    schwer: [
      { q: `Ist ein Dreieck mit den Seiten 7 cm, 24 cm und 25 cm rechtwinklig? Welche Seite ist die Hypotenuse?`, tipp: `Prüfe a² + b² = c² mit der längsten Seite.`, a: "" },
      { q: `Ein Würfel hat die Kante 6 cm. Wie lang ist die Raumdiagonale?`, tipp: `Erst die Flächendiagonale.`, a: "" },
      { q: `Fehler finden: a = 6 cm, c = 10 cm. Lena rechnet b² = 10² + 6² = 136, b ≈ 11,7 cm. Was ist falsch?`, tipp: `Welche Seite ist die längste?`, a: "" },
    ],
  },
  knobel: { q: `Die Diagonale eines Rechtecks ist 25 cm lang, eine Seite 7 cm. Berechne Umfang und Flächeninhalt.`,
    tipp: `Diagonale und eine Seite geben die andere Seite.`,
    steps: [],
    a: "" },
  heft: { title: `Satz des Pythagoras`,
    text: `<p>Im <span class="mk">rechtwinkligen Dreieck</span> sind a und b die <b>Katheten</b>, c ist die <b>Hypotenuse</b> (gegenüber dem rechten Winkel).</p><p><b>c² = a² + b²</b></p><p>Die beiden Kathetenquadrate haben zusammen die Fläche des Hypotenusenquadrats! Umstellen: a² = c² − b².</p>`,
    svg: svgW("0 0 260 195", `<rect x="70" y="80" width="40" height="40" fill="#dbeafe" stroke="${INK}" stroke-width="2.5"/><rect x="110" y="120" width="60" height="60" fill="#fde2e4" stroke="${INK}" stroke-width="2.5"/><path d="M110 80L170 120L210 60L150 20Z" fill="#dcfce7" stroke="${INK}" stroke-width="2.5"/><path d="M110 120V80L170 120Z" fill="#fff" stroke="${INK}" stroke-width="3"/><text x="90" y="106" text-anchor="middle" fill="${INK}" font-size="15">a²</text><text x="140" y="156" text-anchor="middle" fill="${INK}" font-size="15">b²</text><text x="160" y="68" text-anchor="middle" fill="${INK}" font-size="15">c²</text>`),
    tip: `Erst zuordnen: Welche Seite liegt dem rechten Winkel gegenüber? Das ist c.` },
  fehler: [
    { title: `Hypotenuse nicht erkannt`, problem: `a = 6, c = 10: b² = 10² + 6².`, merke: `c ist die längste Seite, gegenüber dem rechten Winkel. Gesucht Kathete: b² = c² − a².`,
      zeige: ZG([`#py-find [data-v="b"]`], { "#py-a": 6, "#py-c": 10 }) },
    { title: `Seiten statt Quadrate addiert`, problem: `a = 3, b = 4: c = 3 + 4 = 7.`, merke: `Addiert werden die Quadrate (Flächen): c² = 9 + 16 = 25, danach die Wurzel: c = 5.`,
      zeige: ZG([`#py-find [data-v="c"]`], { "#py-a": 3, "#py-b": 4 }) },
    { title: `Wurzel vergessen`, problem: `c² = 25, also c = 25 cm.`, merke: `Am Ende die Wurzel ziehen: c = √25 = 5 cm.` },
    { title: `Dreieck nicht rechtwinklig`, problem: `Dreieck mit 5 cm, 6 cm, 7 cm: c² = 5² + 6².`, merke: `Der Satz gilt nur im rechtwinkligen Dreieck. Prüfe: 25 + 36 = 61, aber 7² = 49. Nicht rechtwinklig.` },
    { title: `Raumdiagonale in einem Schritt`, problem: `Würfel, Kante 6 cm: d = √(6² + 6²) ≈ 8,49 cm.`, merke: `Erst die Flächendiagonale, dann das zweite Dreieck mit der Kante: d² = 6² + 6² + 6² = 108, d ≈ 10,39 cm.` },
  ],
};

/* Unterricht: Schriftlich rechnen – Kl. 5 (Schnittpunkt 5, S. 34–45, 64–76) */
LERN["schriftlich"] = (() => {
  /* Rechenschema: Ziffern stellengerecht in Spalten. Zeile = "Text" oder [Text, Einrückung nach links, Farbe, klein]; "-" = Strich */
  const sp = (rows, W = 250) => {
    const cw = 13.2; let y = 26, s = "";
    rows.forEach(r => {
      if (r === "-") { s += `<line x1="16" y1="${y - 14}" x2="${W - 12}" y2="${y - 14}" stroke="${INK}" stroke-width="2.5"/>`; y += 6; return; }
      const [t, sh = 0, c = INK, sm = 0] = Array.isArray(r) ? r : [r], L = t.length;
      [...t].forEach((ch, i) => { if (ch !== " ") s += `<text x="${W - 20 - (L - 1 - i + sh) * cw - cw / 2}" y="${y}" text-anchor="middle" font-family="monospace" font-size="${sm ? 15 : 22}" fill="${c}">${ch}</text>`; });
      y += sm ? 20 : 28;
    });
    return svgW(`0 0 ${W} ${y + 4}`, s);
  };
  const add = sp(["456", "+ 278", "-", "734", ["11", 1, RED, 1]]);
  const SZ = (op, nums) => () => { try { const f = document.querySelector("#v-schriftlich iframe"); if (f && f.contentWindow && typeof f.contentWindow.setTask === "function") f.contentWindow.setTask({ op, nums }); } catch (_) {} };
  const addQ = sp(["456", "+ 278", "-", ["???", 0, BLU]]);
  const mulQ = sp(["346 · 23", "-", ["?", 0, BLU]]);
  return {
  plenum: [
    { typ: "Addieren", starter: "Zuerst addiere ich die ___.", q: "Rechne schriftlich: 456 + 278. Nenne die Fachbegriffe.", fig: addQ, zeige: SZ("add", [456, 278]),
      steps: [],
      a: "" },
    { typ: "Überschlag", starter: "Ich runde auf ___, dann rechne ich ___.", q: "Schätze 4987 + 3012 mit einem Überschlag. Rechne dann genau.", zeige: SZ("add", [4987, 3012]),
      steps: [],
      a: "" },
    { typ: "Subtrahieren", starter: "Der Minuend ist ___, der Subtrahend ___.", q: "Rechne schriftlich: 702 − 458. Nenne Minuend und Subtrahend.", zeige: SZ("sub", [702, 458]),
      steps: [],
      a: "" },
    { typ: "Multiplizieren", starter: "Die Faktoren sind ___ und ___.", q: "Rechne schriftlich: 346 · 23. Nenne die Faktoren.", fig: mulQ, zeige: SZ("mul", [346, 23]),
      steps: [],
      a: "" },
    { typ: "Dividieren", starter: "Der Dividend ist ___, der Divisor ___.", q: "Rechne schriftlich: 4536 : 8. Nenne Dividend und Divisor. Mache die Probe.", zeige: SZ("div", [4536, 8]),
      steps: [],
      a: "" },
    { typ: "Sachaufgabe", starter: "Ich teile ___ durch ___, weil ___.", q: "Ein Bus hat 48 Plätze. 1056 Gäste sollen fahren. Wie viele Busse braucht man?", zeige: SZ("div", [1056, 48]),
      steps: [],
      a: "" }
  ],
  aufgaben: {
    leicht: [
      { q: "Rechne schriftlich: 3476 + 2589.", tipp: "Einer unter Einer. Übertrag nicht vergessen.", wortHilfe: "Übertrag = gemerkte Zehnerzahl", a: "" },
      { q: "Rechne schriftlich: 5000 − 2748.", tipp: "Ergänze 2748 bis 5000 Stelle für Stelle.", a: "" },
      { q: "Rechne schriftlich: 418 · 6.", tipp: "Multipliziere von rechts, notiere den Übertrag.", wortHilfe: "multiplizieren = malnehmen", a: "" }
    ],
    mittel: [
      { q: "Rechne schriftlich: 45 · 29.", tipp: "Rechne 45 · 2 (eingerückt) und 45 · 9, dann addiere.", a: "" },
      { q: "Ein Fahrrad kostet 487 €, ein Helm 29 €. Familie Aydin zahlt mit 600 €. Wie viel Rückgeld gibt es?", tipp: "Erst die Summe, dann die Differenz.", wortHilfe: "Rückgeld = bezahlt minus Preis", a: "" },
      { q: "Rechne schriftlich: 7524 : 12. Mache die Probe.", tipp: "75 : 12 = 6, denn 6 · 12 = 72.", a: "" }
    ],
    schwer: [
      { q: "Mia rechnet 3205 − 1468 = 1837. Mache die Probe und finde den Fehler.", tipp: "Addiere zur Probe das Ergebnis und den Subtrahenden.", wortHilfe: "Probe = Rechnung zur Kontrolle", a: "" },
      { q: "Das Produkt zweier Zahlen ist 2184.<br>Ein Faktor ist 52.<br>Wie heißt der andere?", tipp: "Mit welcher Rechenart findest du einen Faktor?", wortHilfe: "Faktor = Zahl beim Malnehmen", a: "" },
      { q: "Jan sagt: „487 · 62 = 3019.“ Widerlege ihn mit einem Überschlag. Wie lautet das richtige Ergebnis?", tipp: "Runde 487 auf 500 und 62 auf 60.", wortHilfe: "widerlegen = zeigen, dass falsch", a: "" }
    ]
  },
  knobel: { q: "Die Summe zweier Zahlen ist 1000.<br>Ihre Differenz ist 246.<br>Wie heißen die Zahlen?", tipp: "Zieh die Differenz von der Summe ab. Was bleibt?",
    steps: [],
    a: "" },
  heft: { auftrag: "👤 Allein · ✏️ Rechnen · 📒 Heft · ⏱ 8 Min", title: "Schriftlich rechnen",
    text: `<p>Zahlen <span class="mk">stellengerecht</span> untereinander schreiben: Einer unter Einer, Zehner unter Zehner.</p><p>Immer <b>rechts</b> bei den Einern anfangen. Den <span class="mk">Übertrag</span> klein unter die Zeile schreiben.</p><p>Erst Überschlag, dann Rechnung, dann Probe.</p>`,
    svg: add,
    tip: "Mal: Teilprodukte stellengerecht, dann addieren.<br>Geteilt: Schritt für Schritt subtrahieren." },
  fehler: [
    { title: "Nicht stellengerecht", problem: "345 + 28: Die 28 steht unter 3 und 4. Ergebnis 625.", merke: "Einer unter Einer, Zehner unter Zehner: 345 + 28 = 373." },
    { title: "Übertrag vergessen", problem: "278 + 156 = 424", merke: "Der Übertrag gehört zur nächsten Stelle: 8 + 6 = 14, Übertrag 1. Richtig: 434." },
    { title: "Kleinere von größerer Ziffer abgezogen", problem: "602 − 135: Bei den Einern rechnet jemand 5 − 2 = 3. Ergebnis 533.", merke: "Ergänze mit Übertrag. Vertausche nie die Ziffern. Richtig: 467." },
    { title: "Null im Quotienten vergessen", problem: "3618 : 6 = 63", merke: "Passt der Divisor nicht hinein? Schreibe 0! Beispiel: 3618 : 6 = 603. Die Probe zeigt den Fehler." },
    { title: "Teilprodukt nicht eingerückt", problem: "346 · 23: Die Teilprodukte 692 und 1038 stehen beide rechts bündig. Summe 1730.", merke: "Das Teilprodukt für die Zehnerziffer rückt eine Stelle ein: 6920 + 1038 = 7958." },
    { title: "Kein Überschlag", problem: "1248 · 5 = 62 400", merke: "Überschlag: 1000 · 5 = 5000. 62 400 ist viel zu groß. Richtig: 6240." }
  ]
  };
})();

/* Unterricht: Trigonometrie – Kl. 10 (Schnittpunkt 10, S. 88–108) */
const TZ = (ang, opts) => () => window.MODS && MODS.trigonometrie && MODS.trigonometrie.set(ang, opts);
LERN["trigonometrie"] = {
  plenum: [
    { typ: "Seiten benennen", q: "Im rechtwinkligen Dreieck liegt der Winkel α bei A. Welche Seite (a, b oder c) ist Gegenkathete, Ankathete, Hypotenuse?",
      fig: svgW("0 0 280 190", `<path d="M30 160H240V40Z" fill="#dbeafe" stroke="${INK}" stroke-width="3"/><path d="M220 160V140H240" fill="none" stroke="${INK}" stroke-width="2"/><text x="44" y="150" fill="${RED}">α</text><text x="12" y="178" fill="${INK}">A</text>
        <text x="130" y="182" fill="${INK}">b</text><text x="250" y="106" fill="${BLU}">a</text><text x="115" y="90" fill="${RED}">c</text>`),
      steps: [], a: "",
      zeige: TZ(30, { cos: true, tan: false }),
      starter: "Die Hypotenuse liegt gegenüber dem ___." },
    { typ: "Sinus: Seite berechnen", q: "α = 35°, Hypotenuse c = 12 cm. Wie lang ist die Gegenkathete a?",
      steps: [], a: "",
      zeige: TZ(35, { cos: false, tan: false }),
      starter: "Gesucht ist die ___, also nutze ich ___." },
    { typ: "Kosinus: Seite berechnen", q: "α = 40°, Hypotenuse c = 8 cm. Wie lang ist die Ankathete b?",
      steps: [], a: "",
      zeige: TZ(40, { cos: true, tan: false }),
      starter: "Ich nutze cos, weil ___." },
    { typ: "Tangens: Winkel berechnen", q: "Gegenkathete 3 cm, Ankathete 4 cm. Wie groß ist α?",
      steps: [], a: "",
      zeige: TZ(37, { cos: true, tan: true }),
      starter: "Gegeben sind ___ und ___, also ___." },
    { typ: "Steigungswinkel", q: "Eine Straße steigt auf 100 m waagerecht um 8 m. Wie groß ist der Steigungswinkel?",
      steps: [], a: "",
      zeige: TZ(5, { cos: true, tan: true }),
      starter: "Die Gegenkathete ist hier ___." },
    { typ: "Einheitskreis", q: "Bestimme sin 150° und cos 150° am Einheitskreis, P(cos α | sin α).",
      steps: [], a: "",
      zeige: TZ(150, { cos: true, tan: false }),
      starter: "150° liegt im ___ Viertel." },
  ],
  aufgaben: {
    leicht: [
      { q: "c = 10 cm, α = 30°. Berechne die Gegenkathete a.", tipp: "sin 30° = 0,5", wortHilfe: "Gegenkathete = Seite gegenüber von α", a: "" },
      { q: "Gegenkathete und Ankathete sind beide 5 cm lang. Wie groß ist α?", tipp: "tan α = 5 : 5", a: "" },
      { q: "Hypotenuse 13 cm, Gegenkathete 5 cm. Berechne α.", tipp: "sin α = Gegenkathete : Hypotenuse", wortHilfe: "Hypotenuse = längste Seite", a: "" },
    ],
    mittel: [
      { q: "Eine 6 m lange Leiter lehnt mit 70° zum Boden an der Wand. Wie hoch reicht sie? Wie weit steht sie von der Wand?", tipp: "Höhe mit sin, Abstand mit cos.", a: "" },
      { q: "Du stehst 20 m vom Baum entfernt. Du siehst die Spitze unter 35°. Deine Augenhöhe ist 1,6 m. Wie hoch ist der Baum?", tipp: "Der Höhenwinkel gehört zur Gegenkathete 20 m · tan 35°. Dann Augenhöhe addieren.", wortHilfe: "Höhenwinkel = Blickwinkel nach oben", a: "" },
      { q: "Eine 5 m lange Rampe steigt mit 12° an. Wie hoch liegt das obere Ende?", tipp: "Die Rampe ist die Hypotenuse.", wortHilfe: "Rampe = schräge Fahrbahn", a: "" },
    ],
    schwer: [
      { q: "Im Dreieck ABC ist c = 10 cm, b = 8 cm und α = 50° (bei A). Berechne den Flächeninhalt.", tipp: "Zerlege mit der Höhe h auf c: h = b · sin α.", wortHilfe: "Flächeninhalt = Größe der Fläche", a: "" },
      { q: "Mia rechnet bei α = 30° und c = 10 cm: sin 30° = −0,988, also a = −9,88 cm. Finde den Fehler.", tipp: "Eine Länge kann nicht negativ sein. Prüfe die Einstellung.", a: "" },
      { q: "Ein Dach hat 8 m Spannweite (waagerecht) und 30° Neigung. Wie lang ist ein Sparren?", tipp: "Skizze: Halbe Spannweite 4 m ist die Ankathete des Neigungswinkels.", wortHilfe: "Sparren = schräger Dachbalken", a: "" },
    ],
  },
  knobel: { q: "Ein Turm ist 30 m hoch. Von oben siehst du ein Boot. Der Tiefenwinkel ist 25°. Wie weit ist das Boot vom Fuß des Turms entfernt?",
    tipp: "Tiefenwinkel oben = Höhenwinkel unten beim Boot.",
    steps: [],
    a: "" },
  heft: { auftrag: "👤 Allein · ✍️ Abschreiben · 📐 Zeichnen · 📒 Heft · ⏱ 8 Min", title: "Sinus, Kosinus, Tangens",
    text: `<p>Rechtwinkliges Dreieck, Winkel α:</p>
      <p><b>sin α</b> = ${fr("<span class='mk'>Gegenkathete</span> von α", "Hypotenuse")}</p>
      <p><b>cos α</b> = ${fr("<span class='mk'>Ankathete</span> von α", "Hypotenuse")}</p>
      <p><b>tan α</b> = ${fr("Gegenkathete von α", "Ankathete von α")}</p>`,
    svg: svgW("0 0 300 190", `<path d="M30 160H250V40Z" fill="#dbeafe" stroke="${INK}" stroke-width="3"/><path d="M230 160V140H250" fill="none" stroke="${INK}" stroke-width="2"/><text x="42" y="150" fill="${RED}">α</text>
      <text x="110" y="182" fill="${INK}" font-size="15">Ankathete</text><text x="258" y="108" fill="${BLU}" font-size="15">Gegenkathete</text><text x="90" y="88" fill="${RED}" font-size="15">Hypotenuse</text>`),
    tip: "Taschenrechner im Gradmaß (DEG)! Winkel mit sin⁻¹, cos⁻¹, tan⁻¹ berechnen." },
  fehler: [
    { title: "Taschenrechner im falschen Maß", problem: "sin 30° ergibt −0,988 statt 0,5.", merke: "Stelle den Taschenrechner auf Gradmaß (DEG). Bogenmaß (RAD) ist hier falsch." },
    { title: "Gegen- und Ankathete vertauscht", problem: "Ein Schüler wechselt von α zu β. Er behält dieselbe Gegenkathete.", merke: "Gegenkathete und Ankathete hängen vom Winkel ab. Zeichne den Winkel ein und benenne die Seiten neu." },
    { title: "sin und cos verwechselt", problem: "a liegt α gegenüber, aber ein Schüler rechnet a = c · cos α.", merke: "Gegenkathete: a = c · sin α. Ankathete: b = c · cos α." },
    { title: "Winkel ohne Umkehrtaste", problem: "tan α = 0,75: Ein Schüler tippt „tan 0,75“ und erhält 0,013.", merke: "Der Winkel kommt mit der Umkehrfunktion: α = tan⁻¹(0,75) ≈ 36,9°." },
    { title: "Falsch umgestellt", problem: "sin α = a : c. Gesucht ist c. Ein Schüler rechnet c = a · sin α.", merke: "Gesucht ist die Hypotenuse: c = a : sin α. Gesucht ist die Gegenkathete: a = c · sin α." },
  ],
};

/* Unterricht: Zahlenstrahl – Kl. 5, 6, 7 (Schnittpunkt 5, S. 14–15; Schnittpunkt 6, S. 40–41, 104–108; Schnittpunkt 7, S. 48–49) */
LERN["zahlenstrahl"] = { kl: {

5: {
  plenum: [
    { typ: "Zahl ablesen", starter: "Ein Abschnitt ist ___ groß.", q: "Welche Zahl zeigt der Pfeil?", fig: zsSvg(0, 50, 5, 10, [{ v: 35, txt: "?" }]),
      steps: [],
      a: "", zeige: ZG(["#z-snap [data-v='1']"], { "#z-min": 0, "#z-max": 50, "#z-mark": 35 }) },
    { typ: "Vorgänger und Nachfolger", starter: "Der Nachfolger ist um ___ größer.", q: "Nenne Vorgänger und Nachfolger von 399.",
      steps: [],
      a: "", zeige: ZG(["#z-snap [data-v='1']"], { "#z-min": 395, "#z-max": 405, "#z-mark": 399 }) },
    { typ: "Zahlen vergleichen", starter: "___ ist kleiner, weil es ___ liegt.", q: "Welche Zahl ist kleiner: 48 oder 84? Schreibe mit dem Zeichen &lt;.", fig: zsSvg(0, 100, 10, 20, [{ v: 48, txt: "48" }, { v: 84, txt: "84", col: BLU }]),
      steps: [],
      a: "", zeige: ZG(["#z-snap [data-v='1']"], { "#z-min": 0, "#z-max": 100, "#z-mark": 48 }) },
    { typ: "Einteilung bestimmen", starter: "Zwischen 0 und 200 sind ___ Abschnitte.", q: "Der Strahl ist von 0 bis 1 000 beschriftet. Welche Zahl zeigt der Pfeil?", fig: zsSvg(0, 1000, 100, 200, [{ v: 700, txt: "?" }]),
      steps: [],
      a: "", zeige: ZG(["#z-snap [data-v='1']"], { "#z-min": 0, "#z-max": 1000, "#z-mark": 700 }) },
    { typ: "Große Zahl ablesen", starter: "Ein Abschnitt ist ___, also zeigt er ___.", q: "Der Pfeil steht zwischen 3000 und 4000. Welche Zahl zeigt er?", fig: zsSvg(3000, 4000, 100, 500, [{ v: 3600, txt: "?" }]),
      steps: [],
      a: "", zeige: ZG(["#z-snap [data-v='1']"], { "#z-min": 3000, "#z-max": 4000, "#z-mark": 3600 }) },
    { typ: "Runden am Zahlenstrahl", starter: "Ich runde ___, weil rechts ___ steht.", q: "Runde 463 auf Zehner. Nimm den Zahlenstrahl zu Hilfe.", fig: zsSvg(460, 470, 1, 5, [{ v: 463, txt: "463" }]),
      steps: [],
      a: "", zeige: ZG(["#z-snap [data-v='1']"], { "#z-min": 460, "#z-max": 470, "#z-mark": 463 }) }
  ],
  aufgaben: {
    leicht: [
      { q: "Nenne Vorgänger und Nachfolger von 2099.", tipp: "Vorgänger: einen Schritt zurück. Nachfolger: einen Schritt vor.", wortHilfe: "Nachfolger = nächste Zahl", a: "" },
      { q: "Setze das Zeichen &lt; oder &gt; ein: 58 ○ 85 und 1204 ○ 1024.", tipp: "Vergleiche von links die erste Stelle, die verschieden ist.", wortHilfe: "&lt; = ist kleiner als", a: "" },
      { q: "Wie groß ist ein Abschnitt? Welche Zahl zeigt der Pfeil?", fig: zsSvg(0, 100, 5, 20, [{ v: 35, txt: "?" }]), tipp: "Zähle die Abschnitte zwischen 0 und 20.", a: "" }
    ],
    mittel: [
      { q: "Runde 3748 auf Hunderter. Zeichne den Zahlenstrahl von 3700 bis 3800.", fig: zsSvg(3700, 3800, 10, 50, [{ v: 3748, txt: "3748" }]), tipp: "Welche Ziffer steht rechts von der Hunderterstelle?", wortHilfe: "runden = ungefähre Zahl finden", a: "" },
      { q: "Der Strahl geht von 0 bis 600 m, ein Abschnitt ist 100 m. Lina läuft 4 Abschnitte. Wie weit noch bis 600 m?", tipp: "Erst die Strecke bis Lina, dann bis 600 m.", a: "" },
      { q: "Ordne der Größe nach, beginne mit der kleinsten: 4053, 4530, 4035, 4305.", tipp: "Vergleiche zuerst die Hunderter, dann die Zehner.", wortHilfe: "ordnen = sortieren", a: "" }
    ],
    schwer: [
      { q: "Wie viele natürliche Zahlen liegen zwischen 120 und 130? Begründe.", tipp: "Schreibe die Zahlen auf. Zähle 120 und 130 nicht mit.", wortHilfe: "natürliche Zahlen = 0, 1, 2, …", a: "" },
      { q: "Du rundest eine Zahl auf Zehner.<br>Das Ergebnis ist 350.<br>Welche natürlichen Zahlen kommen infrage?", tipp: "Welche Zahlen rundet man ab, welche auf?", a: "" },
      { q: "Tim liest den ersten Strich als 10. Stimmt das?", fig: zsSvg(0, 100, 25, 100, [{ v: 25, txt: "?" }]), tipp: "Zähle die Abschnitte zwischen 0 und 100.", a: "" }
    ]
  },
  knobel: { q: "Gerundet auf Hunderter: 500!<br>Gerundet auf Zehner: 460! Ihr Nachfolger endet auf 0! Welche Zahl ist es?", tipp: "Rundung auf Zehner 460 heißt: 455 bis 464.",
    steps: [], a: "" },
  heft: { auftrag: "👤 Allein · 📐 Zeichnen · 📒 Heft · ⏱ 8 Min", title: "Natürliche Zahlen am Zahlenstrahl",
    text: `<p>Die <span class="mk">natürlichen Zahlen</span> ℕ = {0; 1; 2; …} liegen auf dem <span class="mk">Zahlenstrahl</span>. Weiter rechts bedeutet größer.</p><p>3 &lt; 7, gelesen: 3 ist kleiner als 7. Vorgänger: Zahl − 1, Nachfolger: Zahl + 1.</p><p>Abschnitt = Unterschied zweier Zahlen : Anzahl <span class="mk">Abschnitte</span>.</p>`,
    svg: zsSvg(0, 10, 1, 1, [{ v: 3, txt: "3" }, { v: 7, txt: "7", col: BLU }]),
    tip: "Runden: Ziffer rechts von der Rundungsstelle ansehen. 0 bis 4 abrunden, 5 bis 9 aufrunden." },
  fehler: [
    { title: "Striche statt Abschnitte gezählt", problem: "Zwischen 0 und 100 stehen 3 Striche. Also ist ein Schritt 100 : 3.", merke: "Zähle die Abschnitte, nicht die Striche: 3 Striche ergeben 4 Abschnitte, also 25.", zeige: ZG(["#z-snap [data-v='1']"], { "#z-min": 0, "#z-max": 100, "#z-mark": 25 }) },
    { title: "Zeichen verdreht", problem: "8 &lt; 5, weil die Spitze zur 8 zeigt.", merke: "Die Spitze des Zeichens zeigt immer zur kleineren Zahl: 5 &lt; 8.", zeige: ZG(["#z-snap [data-v='1']"], { "#z-min": 0, "#z-max": 10, "#z-mark": 5 }) },
    { title: "Schrittweite nicht beachtet", problem: "Der Strahl hat Schritt 5. Der Strich nach 40 heißt 41.", merke: "Der nächste Strich ist 40 + Schrittweite, also 45.", zeige: ZG(["#z-snap [data-v='1']"], { "#z-min": 0, "#z-max": 100, "#z-mark": 45 }) },
    { title: "Falsch gerundet", problem: "2349 auf Hunderter: 49 ist fast 50, also 2400.", merke: "Nur die Ziffer rechts der Rundungsstelle zählt. Hier ist es die 4, also abrunden: 2300." },
    { title: "Vorgänger falsch", problem: "Der Vorgänger von 1000 ist 900.", merke: "Der Vorgänger ist immer Zahl − 1: 999." }
  ]
},

6: {
  plenum: [
    { typ: "Bruch am Zahlenstrahl", starter: "Ein Abschnitt ist ___ groß.", q: "Welche Bruchzahl zeigt der Pfeil?", fig: zsSvg(0, 2, 0.1, 1, [{ v: 0.7, txt: "?" }]),
      steps: [],
      a: "", zeige: ZG(["#z-snap [data-v='0.1']"], { "#z-min": 0, "#z-max": 2, "#z-mark": 0.7 }) },
    { typ: "Dieselbe Stelle", starter: "Beide Markierungen liegen ___.", q: `<b>Zeige</b>: ${fr(1, 2)} und ${fr(2, 4)} sind dieselbe Bruchzahl.`, fig: zsSvg(0, 1, 0.25, 1, [{ v: 0.5, txt: "?" }]),
      steps: [],
      a: "", zeige: ZG(["#z-snap [data-v='0.5']"], { "#z-min": 0, "#z-max": 2, "#z-mark": 0.5 }) },
    { typ: "Gemischte Zahl", starter: "Rechts von der 1 sind es ___.", q: "<b>Lies</b> die Markierung ab. <b>Schreibe</b> als gemischte Zahl und als unechten Bruch.", fig: zsSvg(0, 2, 0.5, 1, [{ v: 1.5, txt: "?" }]),
      steps: [],
      a: "", zeige: ZG(["#z-snap [data-v='0.5']"], { "#z-min": 0, "#z-max": 2, "#z-mark": 1.5 }) },
    { typ: "Dezimalbruch", starter: "Nach dem Komma stehen zuerst die ___.", q: `<b>Schreibe</b> ${fr(3, 10)} und ${fr(25, 100)} als Dezimalbruch.`,
      steps: [],
      a: "", zeige: ZG(["#z-snap [data-v='0.1']"], { "#z-min": 0, "#z-max": 1, "#z-mark": 0.3 }) },
    { typ: "Vergleichen", starter: "___ liegt weiter rechts, also ___.", q: `Was ist größer: ${fr(3, 5)} oder 0,7?`, fig: zsSvg(0, 1, 0.1, 1, [{ v: 0.7, txt: "0,7", col: BLU }]),
      steps: [],
      a: "", zeige: ZG(["#z-snap [data-v='0.1']"], { "#z-min": 0, "#z-max": 1, "#z-mark": 0.6 }) },
    { typ: "Ordnen", starter: "Zuerst schreibe ich alle als ___.", q: `<b>Ordne</b> der Größe nach: ${fr(3, 4)}; 0,5; 1 ${fr(1, 4)}; ${fr(7, 10)}.`,
      steps: [],
      a: "", zeige: ZG(["#z-snap [data-v='0.1']"], { "#z-min": 0, "#z-max": 2, "#z-mark": 0.75 }) }
  ],
  aufgaben: {
    leicht: [
      { q: "<b>Lies</b> die Markierung ab. <b>Schreibe</b> als gemischte Zahl und als unechten Bruch.", fig: zsSvg(0, 2, 0.5, 1, [{ v: 1.5, txt: "?" }]), tipp: "Wie viele Halbe liegen links von der Markierung?", wortHilfe: "unecht = Zähler größer als Nenner", a: "" },
      { q: `<b>Schreibe</b> als Dezimalbruch: ${fr(3, 10)}, ${fr(7, 100)}, ${fr(1, 2)}.`, tipp: `${fr(1, 2)} = ${fr(5, 10)}.`, wortHilfe: "Dezimalbruch = Zahl mit Komma", a: "" },
      { q: `<b>Nenne</b> zwei Brüche, die an derselben Stelle liegen wie ${fr(2, 4)}.`, tipp: "Teile die Einheit feiner: in 8 oder 10 Teile.", a: "" }
    ],
    mittel: [
      { q: "Die Einheit ist in 5 Teile geteilt. <b>Lies</b> die Markierung als Bruch und als Dezimalbruch ab.", fig: zsSvg(0, 1, 0.2, 1, [{ v: 0.6, txt: "?" }]), tipp: "Schreibe den Bruch als Zehntel.", wortHilfe: "Einheit = Strecke von 0 bis 1", a: "" },
      { q: `<b>Ordne</b> der Größe nach: 0,4; ${fr(1, 4)}; ${fr(3, 10)}; ${fr(1, 2)}.`, tipp: "Schreibe alle als Dezimalbruch.", a: "" },
      { q: `Zwischen welchen ganzen Zahlen liegt ${fr(7, 4)}? <b>Schreibe</b> auch ${fr(11, 3)} als gemischte Zahl.`, tipp: "Wie oft passt der Nenner in den Zähler?", wortHilfe: "ganze Zahlen hier: 0, 1, 2, …", a: "" }
    ],
    schwer: [
      { q: "Max sagt: „0,5 ist kleiner als 0,25, weil 5 &lt; 25.“ <b>Finde</b> den Fehler.", tipp: "Schreibe beide als Hundertstel.", a: "" },
      { q: "<b>Nenne</b> drei Zahlen zwischen 0,3 und 0,4.", tipp: "Teile den Abschnitt in Hundertstel.", a: "" },
      { q: "<b>Lies</b> A und B als Bruchzahl ab. Wie viele Zehntel liegen zwischen A und B?", fig: zsSvg(0, 2, 0.1, 1, [{ v: 0.8, txt: "A" }, { v: 1.1, txt: "B", col: BLU }]), tipp: "Schreibe beide Zahlen als Zehntel.", a: "" }
    ]
  },
  knobel: { q: `Ein Bruch mit Nenner 20 liegt zwischen 0,3 und 0,5! Er steht an derselben Stelle wie ein Zehntelbruch. Welcher?`, tipp: `Ein Zwanzigstel ist ${fr(5, 100)} = 0,05.`,
    steps: [],
    a: "" },
  heft: { auftrag: "👤 Allein · 📐 Zeichnen · 📒 Heft · ⏱ 8 Min", title: "Brüche am Zahlenstrahl",
    text: `<p>Der Nenner teilt die Einheit (0 bis 1) in gleich große Teile.</p><p>An derselben Stelle liegt dieselbe <span class="mk">Bruchzahl</span>: ${fr(1, 2)} = ${fr(2, 4)}.</p><p>Gemischte Zahl: 1 ${fr(1, 2)} = ${fr(3, 2)} (<span class="mk">unechter Bruch</span>). Dezimalbruch: ${fr(3, 10)} = 0,3.</p>`,
    svg: zsSvg(0, 2, 0.25, 1, [{ v: 0.5, txt: "1/2 = 2/4" }, { v: 1.5, txt: "1 1/2", col: BLU }]),
    tip: "Zum Vergleichen: beide Zahlen als Dezimalbruch schreiben." },
  fehler: [
    { title: "Stellen nicht beachtet", problem: "0,5 &lt; 0,25, weil 5 &lt; 25.", merke: "Vergleiche Stelle für Stelle von links: 0,5 = 0,50 &gt; 0,25." },
    { title: "Großer Nenner, großer Bruch", problem: `${fr(1, 8)} &gt; ${fr(1, 4)}, weil 8 &gt; 4.`, merke: "Je mehr Teile, desto kleiner ist jedes Teil: 1/8 &lt; 1/4." },
    { title: "Ganze vergessen", problem: "Tim liest die Markierung bei 1,5 als 1/2.", merke: "Hinter der 1 gehört die Ganze dazu: 1 1/2.", zeige: ZG(["#z-snap [data-v='0.5']"], { "#z-min": 0, "#z-max": 2, "#z-mark": 1.5 }) },
    { title: "Hundertstel falsch geschrieben", problem: `${fr(3, 100)} = 0,3`, merke: "Hundertstel stehen an der zweiten Stelle: 3/100 = 0,03." },
    { title: "Striche statt Abschnitte", problem: "Zwischen 0 und 1 stehen 4 Striche, also ist der Nenner 4.", merke: "Der Nenner ist die Zahl der Abschnitte. 4 Striche ergeben 5 Abschnitte: Fünftel." }
  ]
},

7: {
  plenum: [
    { typ: "Negative Zahl ablesen", q: "Welche Zahl zeigt der Pfeil?", fig: zsSvg(-5, 5, 1, 5, [{ v: -3, txt: "?" }]),
      steps: [],
      a: "", zeige: ZG(["#z-snap [data-v='1']"], { "#z-min": -5, "#z-max": 5, "#z-mark": -3 }) },
    { typ: "Gegenzahl", q: "Nenne die Gegenzahl von 2,5 und von −4.", fig: zsSvg(-5, 5, 0.5, 1, [{ v: -4, txt: "−4" }, { v: 2.5, txt: "2,5", col: BLU }]),
      steps: [],
      a: "", zeige: ZG(["#z-snap [data-v='0.5']"], { "#z-min": -5, "#z-max": 5, "#z-mark": -2.5 }) },
    { typ: "Ordnen", q: "Welche Zahl ist größer: −3 oder −1?", fig: zsSvg(-5, 5, 1, 1, [{ v: -3, txt: "−3" }, { v: -1, txt: "−1", col: BLU }]),
      steps: [],
      a: "", zeige: ZG(["#z-snap [data-v='1']"], { "#z-min": -5, "#z-max": 5, "#z-mark": -3 }) },
    { typ: "Betrag", q: "Bestimme |−3,5| und |3,5|.",
      steps: [],
      a: "", zeige: ZG(["#z-snap [data-v='0.5']"], { "#z-min": -5, "#z-max": 5, "#z-mark": -3.5 }) },
    { typ: "Temperatur", q: "Es sind −4 °C. Die Temperatur steigt um 7 Grad. Wie warm ist es dann?", fig: zsSvg(-5, 5, 1, 1, [{ v: -4, txt: "−4" }]),
      steps: [],
      a: "", zeige: ZG(["#z-snap [data-v='1']"], { "#z-min": -5, "#z-max": 5, "#z-mark": -4 }) },
    { typ: "Abstand zweier Zahlen", q: "Wie groß ist der Abstand von −2 und 3,5?", fig: zsSvg(-5, 5, 0.5, 1, [{ v: -2, txt: "−2" }, { v: 3.5, txt: "3,5", col: BLU }]),
      steps: [],
      a: "", zeige: ZG(["#z-snap [data-v='0.5']"], { "#z-min": -5, "#z-max": 5, "#z-mark": -2 }) }
  ],
  aufgaben: {
    leicht: [
      { q: "Nenne die Gegenzahl und den Betrag von −7.", tipp: "Der Betrag ist der Abstand von 0.", a: "" },
      { q: "Setze &lt; oder &gt; ein: −8 ○ −3; −0,5 ○ −0,05; 2 ○ −10.", tipp: "Welche Zahl liegt weiter rechts?", a: "" },
      { q: "Lies A und B ab.", fig: zsSvg(-4, 4, 1, 2, [{ v: -3, txt: "A" }, { v: 1, txt: "B", col: BLU }]), tipp: "Links von 0 sind die Zahlen negativ.", a: "" }
    ],
    mittel: [
      { q: "Morgens −6 °C, mittags 9 °C, abends −2 °C. Um wie viel Grad steigt und fällt die Temperatur?", tipp: "Rechne den Abstand der beiden Werte.", a: "" },
      { q: "Kontostand −45 €. Es werden 30 € eingezahlt, dann 20 € abgebucht. Wie hoch ist der Kontostand?", tipp: "Einzahlen: nach rechts. Abbuchen: nach links.", a: "" },
      { q: `Ordne der Größe nach: −2,5; ${fr(1, 2)}; −3; 0; −${fr(1, 4)}.`, tipp: "Schreibe alle als Dezimalbruch.", a: "" }
    ],
    schwer: [
      { q: "Welche Zahlen haben den Betrag 4,5? Wie groß ist ihr Abstand?", tipp: "Zwei Zahlen sind 4,5 von 0 entfernt.", a: "" },
      { q: "Eine Zahl hat von −2 den Abstand 3. Welche Zahlen kommen infrage?", tipp: "Gehe von −2 drei Schritte nach rechts und nach links.", a: "" },
      { q: "Lea sagt: „−7 &gt; −2, weil 7 &gt; 2.“ Finde den Fehler.", tipp: "Zeichne eine Zahlengerade.", a: "" }
    ]
  },
  knobel: { q: "Eine Zahl hat von −3 den Abstand 5! Ihr Betrag ist größer als 4! Welche Zahl ist es?", tipp: "Es gibt zwei Zahlen mit Abstand 5.",
    steps: [], a: "" },
  heft: { title: "Rationale Zahlen",
    text: `<p>Positive und negative Bruchzahlen und die 0 heißen <span class="mk">rationale Zahlen</span>. Sie liegen auf der <span class="mk">Zahlengeraden</span>.</p><p><span class="mk">Gegenzahlen</span> haben gleichen Abstand von 0: 3 und −3. Der <span class="mk">Betrag</span> ist der Abstand von 0: |−3| = 3.</p><p>Ordnen: Je weiter rechts, desto größer. −3 &lt; −1.</p>`,
    svg: zsSvg(-5, 5, 1, 1, [{ v: -3, txt: "−3" }, { v: 3, txt: "3", col: BLU }]),
    tip: "Abstand zweier Zahlen auf verschiedenen Seiten von 0: Beträge addieren." },
  fehler: [
    { title: "Größeren Betrag für größer gehalten", problem: "−7 &gt; −2, weil 7 &gt; 2.", merke: "Bei negativen Zahlen ist die Zahl mit dem größeren Betrag die kleinere: −7 &lt; −2.", zeige: ZG(["#z-snap [data-v='1']"], { "#z-min": -5, "#z-max": 5, "#z-mark": -2 }) },
    { title: "Betrag negativ", problem: "|−5| = −5", merke: "Der Betrag ist ein Abstand und nie negativ: |−5| = 5." },
    { title: "Gegenzahl falsch", problem: "Die Gegenzahl von −4 ist −4.", merke: "Gegenzahlen unterscheiden sich im Vorzeichen: Gegenzahl von −4 ist 4.", zeige: ZG(["#z-snap [data-v='1']"], { "#z-min": -5, "#z-max": 5, "#z-mark": -4 }) },
    { title: "Abstand falsch berechnet", problem: "Abstand von −2 und 5: 5 − 2 = 3.", merke: "Liegen die Zahlen auf verschiedenen Seiten von 0, addiere die Beträge: 2 + 5 = 7.", zeige: ZG(["#z-snap [data-v='1']"], { "#z-min": -5, "#z-max": 5, "#z-mark": -2 }) },
    { title: "Kälter gerechnet wie wärmer", problem: "Bei −3 °C wird es 5 Grad kälter: −3 + 5 = 2 °C.", merke: "Kälter heißt nach links: −3 − 5 = −8 °C." }
  ]
}

} };

/* Unterricht: Zufall und Wahrscheinlichkeit – Kl. 7 (Schnittpunkt 7, S. 152–160), Kl. 9 (Schnittpunkt 9, S. 30–45) */
LERN["zufall"] = { kl: {
  7: {
    plenum: [
      { typ: `Münze`, q: `Eine Münze wird geworfen. Wie groß ist die Wahrscheinlichkeit für „Zahl“?`,
        steps: [],
        a: "",
        zeige: ZG([`#wf-mode [data-v="ein"]`, "#wf-reset", `#wf-type [data-v="2"]`, `#wf-btns [data-n="100"]`]) },
      { typ: `Würfel: gerade Zahl`, q: `Ein Würfel wird geworfen. Wie wahrscheinlich ist eine gerade Zahl?`,
        fig: svgW("0 0 300 70", [1, 2, 3, 4, 5, 6].map((v, i) => `<rect x="${12 + i * 46}" y="10" width="40" height="40" rx="5" fill="none" stroke="${INK}" stroke-width="2.5"/><text x="${32 + i * 46}" y="38" text-anchor="middle" fill="${INK}">${v}</text>`).join("")),
        steps: [],
        a: "",
        zeige: ZG([`#wf-mode [data-v="ein"]`, "#wf-reset", `#wf-type [data-v="6"]`, `#wf-btns [data-n="100"]`]) },
      { typ: `Würfel: größer als 4`, q: `Wie wahrscheinlich ist beim Würfeln eine Zahl größer als 4?`,
        steps: [],
        a: "",
        zeige: ZG([`#wf-mode [data-v="ein"]`, "#wf-reset", `#wf-type [data-v="6"]`, `#wf-btns [data-n="1000"]`]) },
      { typ: `Urne`, q: `In einer Urne liegen 5 rote, 3 blaue und 2 gelbe Kugeln. Wie wahrscheinlich ist es, eine blaue zu ziehen?`,
        steps: [],
        a: "",
        zeige: ZG([`#wf-mode [data-v="baum"]`, `#bd-geraet [data-v="urne"]`, `#bd-zurueck [data-v="ohne"]`], { "#bd-r": 5, "#bd-b": 3, "#bd-g": 2 }) },
      { typ: `Zehnerwürfel`, q: `Ein Zufallsgerät hat die Zahlen 1 bis 10 (W10). Wie wahrscheinlich ist ein Vielfaches von 3?`,
        steps: [],
        a: "",
        zeige: ZG([`#wf-mode [data-v="ein"]`, "#wf-reset", `#wf-type [data-v="10"]`, `#wf-btns [data-n="100"]`]) },
      { typ: `Schätzwert aus Versuchen`, q: `Bei 1 000 Würfen fiel die Sechs 158-mal. Gib die relative Häufigkeit an. Was sagt sie über P(6)?`,
        steps: [],
        a: "",
        zeige: ZG([`#wf-mode [data-v="ein"]`, "#wf-reset", `#wf-type [data-v="6"]`, `#wf-btns [data-n="1000"]`]) },
    ],
    aufgaben: {
      leicht: [
        { q: `Ein Würfel wird geworfen. Wie wahrscheinlich ist eine 5?`, tipp: `1 günstiges von 6 möglichen Ergebnissen.`, a: "" },
        { q: `Eine Urne enthält 4 rote und 6 blaue Kugeln. Wie wahrscheinlich ist rot?`, tipp: `Wie viele Kugeln insgesamt?`, a: "" },
        { q: `Ein Glücksrad hat 8 gleich große Felder, 3 davon gewinnen. Wie wahrscheinlich ist ein Gewinn?`, tipp: `P = günstige : mögliche`, a: "" },
      ],
      mittel: [
        { q: `Karten mit den Zahlen 1 bis 20. Eine Karte wird gezogen. Wie wahrscheinlich ist ein Vielfaches von 5?`, tipp: `Schreibe die günstigen Zahlen auf.`, a: "" },
        { q: `Eine Urne hat 12 Kugeln: 5 rote, 4 grüne, der Rest gelb. Wie wahrscheinlich ist gelb?`, tipp: `Erst die Anzahl der gelben Kugeln.`, a: "" },
        { q: `Eine Münze wird 50-mal geworfen, 28-mal fällt Zahl. Gib absolute und relative Häufigkeit an.`, tipp: `Relative Häufigkeit = absolut : Anzahl der Versuche.`, a: "" },
      ],
      schwer: [
        { q: `In einer Urne sind 20 Kugeln. P(rot) = 35 %. Wie viele Kugeln sind rot?`, tipp: `35 % von 20 berechnen.`, a: "" },
        { q: `Eine Münze ist fünfmal hintereinander auf Zahl gefallen. Ist beim sechsten Wurf Wappen wahrscheinlicher? Begründe.`, tipp: `Hat die Münze ein Gedächtnis?`, a: "" },
        { q: `Fehler finden: In einer Urne liegen 2 rote und 3 blaue Kugeln. Mia sagt: P(rot) = ${fr(1, 2)}, denn es gibt zwei Farben.`, tipp: `Zähle günstige und mögliche Ergebnisse.`, a: "" },
      ],
    },
    knobel: { q: `In einer Urne liegen rote und blaue Kugeln, 8 blaue mehr als rote. Die Wahrscheinlichkeit für rot ist ${fr(1, 3)}. Wie viele Kugeln sind es?`,
      tipp: `Wenn P(rot) = ${fr(1, 3)} ist, wie verhalten sich rote und blaue Kugeln?`,
      steps: [],
      a: "" },
    heft: { title: `Wahrscheinlichkeit`,
      text: `<p>Ein <span class="mk">Zufallsversuch</span> hat <b>mögliche Ergebnisse</b>. Ein <span class="mk">Ereignis</span> E besteht aus den <b>günstigen Ergebnissen</b>.</p><p><b>P(E) = Anzahl der günstigen Ergebnisse : Anzahl der möglichen Ergebnisse = m/n</b></p><p>Angabe als Bruch oder in Prozent. Nach vielen Versuchen ist die relative Häufigkeit ein <span class="mk">Schätzwert</span> für P(E).</p>`,
      svg: svgW("0 0 300 110", [1, 2, 3, 4, 5, 6].map((v, i) => `<rect x="${12 + i * 46}" y="10" width="40" height="40" rx="5" fill="${v % 2 ? "none" : "#dbeafe"}" stroke="${INK}" stroke-width="2.5"/><text x="${32 + i * 46}" y="38" text-anchor="middle" fill="${INK}">${v}</text>`).join("") + `<text x="12" y="85" fill="${BLU}">P(gerade) = 3/6 = 50 %</text>`),
      tip: `Zähle zuerst alle möglichen, dann die günstigen Ergebnisse.` },
    fehler: [
      { title: `Zwei Farben, also ${fr(1, 2)}`, problem: `Urne mit 2 roten und 3 blauen Kugeln: P(rot) = ${fr(1, 2)}.`, merke: `Es zählt die Anzahl der Kugeln, nicht der Farben: P(rot) = ${fr(2, 5)}.` },
      { title: `Günstige durch übrige geteilt`, problem: `Würfel: P(Sechs) = 1 : 5.`, merke: `Geteilt wird durch alle möglichen Ergebnisse: P(Sechs) = ${fr(1, 6)}.` },
      { title: `Falsche Prozentumrechnung`, problem: `P = ${fr(3, 4)} = 3,4 %.`, merke: `${fr(3, 4)} = 0,75 = 75 %. Eine Wahrscheinlichkeit liegt immer zwischen 0 und 1 (0 % bis 100 %).` },
      { title: `Wenige Versuche, sichere Aussage`, problem: `In 6 Würfen kam keine Sechs, also kommt im nächsten Wurf sicher eine.`, merke: `Der Würfel hat kein Gedächtnis. Erst bei vielen Versuchen nähert sich die relative Häufigkeit der Wahrscheinlichkeit.`,
        zeige: ZG([`#wf-mode [data-v="ein"]`, "#wf-reset", `#wf-type [data-v="6"]`, `#wf-btns [data-n="10"]`]) },
      { title: `Absolute und relative Häufigkeit verwechselt`, problem: `35 von 50 Würfen Zahl: P(Zahl) = 35.`, merke: `Relative Häufigkeit = absolute Häufigkeit : Anzahl der Versuche = 35 : 50 = 0,7 = 70 %.` },
    ],
  },
  9: {
    plenum: [
      { typ: `Münze zweimal`, q: `Eine Münze wird zweimal geworfen. Zeichne das Baumdiagramm. Wie wahrscheinlich ist das Ergebnis (W, Z)?`,
        steps: [],
        a: "",
        zeige: ZG([`#wf-mode [data-v="baum"]`, `#bd-geraet [data-v="muenze"]`, `#bd-ereignis [data-v="keins"]`]) },
      { typ: `Kugeln mit Zurücklegen`, q: `Urne: 2 rote und 3 blaue Kugeln. Zweimal ziehen, mit Zurücklegen. Wie wahrscheinlich ist (R, B)?`,
        steps: [],
        a: "",
        zeige: ZG([`#wf-mode [data-v="baum"]`, `#bd-geraet [data-v="urne"]`, `#bd-zurueck [data-v="mit"]`, `#bd-ereignis [data-v="keins"]`], { "#bd-r": 2, "#bd-b": 3, "#bd-g": 0 }) },
      { typ: `Gleiche Farbe`, q: `Gleiche Urne, mit Zurücklegen. Wie wahrscheinlich ist „beide Kugeln haben die gleiche Farbe“?`,
        steps: [],
        a: "",
        zeige: ZG([`#wf-mode [data-v="baum"]`, `#bd-geraet [data-v="urne"]`, `#bd-zurueck [data-v="mit"]`, `#bd-ereignis [data-v="gleich"]`], { "#bd-r": 2, "#bd-b": 3, "#bd-g": 0 }) },
      { typ: `Ohne Zurücklegen`, q: `Gleiche Urne, aber ohne Zurücklegen. Wie wahrscheinlich ist (R, B)? Was ändert sich im Baum?`,
        steps: [],
        a: "",
        zeige: ZG([`#wf-mode [data-v="baum"]`, `#bd-geraet [data-v="urne"]`, `#bd-zurueck [data-v="ohne"]`, `#bd-ereignis [data-v="keins"]`], { "#bd-r": 2, "#bd-b": 3, "#bd-g": 0 }) },
      { typ: `Mindestens einmal Rot`, q: `Mit Zurücklegen, 2 rote und 3 blaue Kugeln. Wie wahrscheinlich ist „mindestens einmal Rot“?`,
        steps: [],
        a: "",
        zeige: ZG([`#wf-mode [data-v="baum"]`, `#bd-geraet [data-v="urne"]`, `#bd-zurueck [data-v="mit"]`, `#bd-ereignis [data-v="mind"]`], { "#bd-r": 2, "#bd-b": 3, "#bd-g": 0 }) },
      { typ: `Gegenereignis`, q: `Ohne Zurücklegen, 2 rote und 3 blaue Kugeln. Berechne „mindestens eine rote Kugel“ mit dem Gegenereignis.`,
        steps: [],
        a: "",
        zeige: ZG([`#wf-mode [data-v="baum"]`, `#bd-geraet [data-v="urne"]`, `#bd-zurueck [data-v="ohne"]`, `#bd-ereignis [data-v="mind"]`, `#bd-gegen`], { "#bd-r": 2, "#bd-b": 3, "#bd-g": 0 }) },
    ],
    aufgaben: {
      leicht: [
        { q: `Eine Münze wird zweimal geworfen. Wie wahrscheinlich ist (Z, Z)?`, tipp: `Produktregel entlang des Pfades.`, a: "" },
        { q: `Urne: 4 rote, 1 blaue Kugel. Zweimal ziehen mit Zurücklegen. Wie wahrscheinlich ist (R, R)?`, tipp: `Vor jedem Zug liegen 5 Kugeln in der Urne.`, a: "" },
        { q: `Urne: 1 rote, 4 blaue Kugeln. Mit Zurücklegen. Wie wahrscheinlich ist (R, B)?`, tipp: `Erst P(R), dann P(B), dann multiplizieren.`, a: "" },
      ],
      mittel: [
        { q: `Urne: 1 rote, 3 blaue Kugeln. Mit Zurücklegen. Wie wahrscheinlich haben beide Kugeln die gleiche Farbe?`, tipp: `Zwei günstige Pfade, dann addieren.`, a: "" },
        { q: `Urne: 3 rote, 2 blaue Kugeln. Ohne Zurücklegen. Wie wahrscheinlich sind zwei verschiedene Farben?`, tipp: `(R, B) und (B, R) sind verschiedene Pfade.`, a: "" },
        { q: `Eine Tombola hat 4 Lose: 1 Gewinn, 3 Nieten. Zwei Lose werden ohne Zurücklegen gezogen. Wie wahrscheinlich ist mindestens ein Gewinn?`, tipp: `Pfade: (G, N), (N, G), (N, N). Den Pfad (G, G) gibt es nicht.`, a: "" },
      ],
      schwer: [
        { q: `Fehler finden: Tom berechnet P(R, B) für 2 rote und 3 blaue Kugeln (mit Zurücklegen) so: ${fr(2, 5)} + ${fr(3, 5)} = 1.`, tipp: `Wird entlang des Pfades addiert oder multipliziert?`, a: "" },
        { q: `Urne mit 1 roten und n blauen Kugeln. Mit Zurücklegen gilt P(R, R) = ${fr(1, 25)}. Wie viele blaue Kugeln sind es?`, tipp: `Wie viele Kugeln liegen insgesamt in der Urne?`, a: "" },
        { q: `Urne: 2 rote, 2 blaue Kugeln, ohne Zurücklegen. Berechne alle 4 Pfadwahrscheinlichkeiten. Was ergibt ihre Summe? Warum?`, tipp: `Nach dem 1. Zug liegen 3 Kugeln in der Urne.`, a: "" },
      ],
    },
    knobel: { q: `Eine Urne enthält 6 Kugeln, rote und blaue. Zweimal ziehen ohne Zurücklegen: P(R, R) = ${fr(1, 5)}. Wie viele Kugeln sind rot?`,
      tipp: `Nenne die Anzahl der roten Kugeln r. Wie lautet P(R, R) in r?`,
      steps: [],
      a: "" },
    heft: { title: `Baumdiagramm und Pfadregeln`,
      text: `<p>Ein <span class="mk">zweistufiger Zufallsversuch</span> wird im <b>Baumdiagramm</b> dargestellt. An jedem Ast steht die Wahrscheinlichkeit.</p><p><span class="mk">Produktregel</span>: Entlang eines Pfades wird <b>multipliziert</b>.</p><p><span class="mk">Summenregel</span>: Die Pfadwahrscheinlichkeiten der günstigen Ergebnisse werden <b>addiert</b>.</p><p>Gegenereignis: <b>P(Ē) = 1 − P(E)</b>. Ohne Zurücklegen ändern sich die Zahlen in der 2. Stufe.</p>`,
      svg: svgW("0 0 320 210", (() => {
        const L = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="2.5"/>`;
        const T = (x, y, t, c = INK, a = "middle", s = 14) => `<text x="${x}" y="${y}" fill="${c}" font-size="${s}" text-anchor="${a}">${t}</text>`;
        const res = [["R, R", "4/25"], ["R, B", "6/25"], ["B, R", "6/25"], ["B, B", "9/25"]], ys = [30, 80, 130, 180];
        let s = L(20, 105, 100, 55) + L(20, 105, 100, 155) + T(48, 68, "2/5", BLU, "end") + T(48, 156, "3/5", BLU, "end") + T(110, 60, "R", RED, "middle", 17) + T(110, 160, "B", BLU, "middle", 17);
        [[55, 30, 80], [155, 130, 180]].forEach(([y, a, b], q) => { s += L(120, y, 195, a) + L(120, y, 195, b) + T(150, a + (y - a) * 0.35 - 4, q ? "2/5" : "2/5", INK, "end") + T(150, b + (y - b) * 0.35 + 14, "3/5", INK, "end"); });
        ys.forEach((y, i) => { s += T(205, y + 5, res[i][0], i < 2 ? RED : BLU, "start", 15) + T(250, y + 5, res[i][1], INK, "start", 15); });
        return s + T(205, 18, "Ergebnis · P", INK, "start", 13);
      })()),
      tip: `Zuerst den Baum zeichnen, dann Pfade markieren, multiplizieren, addieren.` },
    fehler: [
      { title: `Entlang des Pfades addiert`, problem: `P(R, B) = ${fr(2, 5)} + ${fr(3, 5)} = 1.`, merke: `Entlang eines Pfades wird multipliziert: P(R, B) = ${fr(2, 5)} · ${fr(3, 5)} = ${fr(6, 25)}.`,
        zeige: ZG([`#wf-mode [data-v="baum"]`, `#bd-geraet [data-v="urne"]`, `#bd-zurueck [data-v="mit"]`, `#bd-ereignis [data-v="keins"]`], { "#bd-r": 2, "#bd-b": 3, "#bd-g": 0 }) },
      { title: `Ohne Zurücklegen: Nenner bleibt`, problem: `2 rote, 3 blaue Kugeln ohne Zurücklegen: P(R, R) = ${fr(2, 5)} · ${fr(2, 5)}.`, merke: `Nach dem 1. Zug fehlt eine Kugel: P(R, R) = ${fr(2, 5)} · ${fr(1, 4)} = ${fr(2, 20)}.`,
        zeige: ZG([`#wf-mode [data-v="baum"]`, `#bd-geraet [data-v="urne"]`, `#bd-zurueck [data-v="ohne"]`, `#bd-ereignis [data-v="keins"]`], { "#bd-r": 2, "#bd-b": 3, "#bd-g": 0 }) },
      { title: `Pfade ergeben nicht 1`, problem: `Mit Zurücklegen, 2 rote und 3 blaue: ${fr(4, 25)} + ${fr(6, 25)} + ${fr(9, 25)} = ${fr(19, 25)}.`, merke: `Alle Pfade zusammen ergeben 1. Hier fehlt der Pfad (B, R) mit ${fr(6, 25)}.` },
      { title: `(R, B) und (B, R) verwechselt`, problem: `„Zwei verschiedene Farben“: Nur (R, B) wird gezählt.`, merke: `Die Reihenfolge zählt: (R, B) und (B, R) sind zwei Pfade. Beide sind günstig und werden addiert.` },
      { title: `Gegenereignis falsch`, problem: `P(E) = ${fr(13, 25)}, also P(Ē) = ${fr(13, 25)} − 1.`, merke: `P(Ē) = 1 − P(E) = 1 − ${fr(13, 25)} = ${fr(12, 25)}. Eine Wahrscheinlichkeit ist nie negativ.`,
        zeige: ZG([`#wf-mode [data-v="baum"]`, `#bd-geraet [data-v="urne"]`, `#bd-zurueck [data-v="mit"]`, `#bd-ereignis [data-v="gleich"]`, `#bd-gegen`], { "#bd-r": 2, "#bd-b": 3, "#bd-g": 0 }) },
      { title: `Pfade multipliziert statt addiert`, problem: `Gleiche Farbe: P = ${fr(4, 25)} · ${fr(9, 25)}.`, merke: `Verschiedene günstige Pfade werden addiert (Summenregel): ${fr(4, 25)} + ${fr(9, 25)} = ${fr(13, 25)}.` },
    ],
  },
} };

/* Unterricht: Zuordnungen – Kl. 7 (Schnittpunkt 7, S. 26–38) */
LERN["zuordnungen"] = {
  plenum: [
    { typ: `Proportional erkennen`, q: `3 kg Äpfel kosten 6 €. Was kosten 6 kg? Ist die Zuordnung proportional?`,
      steps: [],
      a: "",
      zeige: ZG([`#zu-mode [data-v="prop"]`], { "#zu-x": 3, "#zu-y": 6 }) },
    { typ: `Rechenvorschrift`, q: `Ein Radfahrer fährt 4 km in jeder Stunde. Gib die Rechenvorschrift an. Wie weit kommt er in 2,5 Stunden?`,
      steps: [],
      a: "",
      zeige: ZG([`#zu-mode [data-v="prop"]`], { "#zu-x": 2, "#zu-y": 8 }) },
    { typ: `Dreisatz (proportional)`, q: `5 Brötchen kosten 2,50 €. Was kosten 8 Brötchen?`,
      steps: [],
      a: "",
      zeige: ZG([`#zu-mode [data-v="prop"]`], { "#zu-x": 5, "#zu-y": 2.5, "#zu-x2": 8 }) },
    { typ: `Nicht proportional`, q: `Mit 2 Jahren ist Lena 90 cm groß, mit 4 Jahren 105 cm. Ist die Zuordnung Alter → Größe proportional?`,
      steps: [],
      a: "",
      zeige: ZG([`#zu-mode [data-v="prop"]`], { "#zu-x": 2, "#zu-y": 90, "#zu-x2": 4 }) },
    { typ: `Umgekehrt proportional`, q: `4 Arbeiter brauchen für ein Dach 6 Tage. Wie lange brauchen 8 Arbeiter?`,
      steps: [],
      a: "",
      zeige: ZG([`#zu-mode [data-v="anti"]`], { "#zu-x": 4, "#zu-y": 6 }) },
    { typ: `Dreisatz (umgekehrt proportional)`, q: `6 Pumpen leeren ein Becken in 8 Stunden. Wie lange brauchen 4 Pumpen?`,
      steps: [],
      a: "",
      zeige: ZG([`#zu-mode [data-v="anti"]`], { "#zu-x": 6, "#zu-y": 8, "#zu-x2": 4 }) },
  ],
  aufgaben: {
    leicht: [
      { q: `2 Hefte kosten 3 €. Was kosten 6 Hefte?`, tipp: `6 ist das Dreifache von 2.`, a: "" },
      { q: `Ein Auto fährt 90 km in 1 Stunde. Wie weit kommt es in 4 Stunden? Gib die Rechenvorschrift an.`, tipp: `Weg = 90 · Anzahl der Stunden.`, a: "" },
      { q: `3 Bagger brauchen 8 Tage. Wie lange brauchen 6 Bagger?`, tipp: `Doppelt so viele Bagger, halbe Zeit.`, a: "" },
    ],
    mittel: [
      { q: `7 Bleistifte kosten 4,20 €. Was kosten 12 Bleistifte? Rechne mit dem Dreisatz.`, tipp: `Erst der Preis für 1 Bleistift.`, a: "" },
      { q: `Das Futter reicht für 12 Hühner 15 Tage. Wie lange reicht es für 20 Hühner?`, tipp: `Erst das Produkt 12 · 15.`, a: "" },
      { q: `Tabelle x: 1; 2; 4; 5 und y: 12; 6; 3; ?. Ergänze y. Welche Zuordnung liegt vor?`, tipp: `Berechne die Produkte x · y.`, a: "" },
    ],
    schwer: [
      { q: `Handytarif: 5 € Grundgebühr plus 0,10 € je Minute. Ist Minuten → Kosten proportional? Begründe.`, tipp: `Vergleiche 10 und 20 Minuten.`, a: "" },
      { q: `Ein Zug fährt mit 120 km/h in 3 Stunden zum Ziel. Wie lange braucht er mit 90 km/h?`, tipp: `Berechne zuerst die Strecke.`, a: "" },
      { q: `Fehler finden: 5 Maler brauchen 12 Tage. Tim rechnet für 10 Maler: 12 · 2 = 24 Tage. Was stimmt nicht?`, tipp: `Je mehr Maler, desto …?`, a: "" },
    ],
  },
  knobel: { q: `6 Arbeiter schaffen eine Arbeit in 10 Tagen. Nach 4 Tagen fallen 2 Arbeiter aus. Wie viele Tage dauert die Arbeit insgesamt?`,
    tipp: `Rechne in Arbeitertagen: Produkt aus Arbeitern und Tagen.`,
    steps: [],
    a: "" },
  heft: { title: `Proportional und umgekehrt proportional`,
    text: `<p><span class="mk">Proportionale Zuordnung</span>: zum Doppelten das Doppelte, <b>quotientengleich</b>. Schaubild: Gerade durch den Ursprung. Beispiel: Weg = 4 · Anzahl der Stunden.</p><p><span class="mk">Umgekehrt proportionale (antiproportionale) Zuordnung</span>: zum Doppelten die Hälfte, <b>produktgleich</b>. Die Punkte liegen auf einer <span class="mk">Hyperbel</span>.</p><p>Dreisatz: erst den Wert für 1, dann hochrechnen.</p>`,
    svg: svgW("0 0 320 300", `<path d="M20 15V150H150M20 15l-5 10h10zM150 150l-10-5v10z" fill="none" stroke="${INK}" stroke-width="2"/><line x1="20" y1="150" x2="140" y2="40" stroke="${BLU}" stroke-width="3"/><text x="40" y="30" fill="${BLU}" font-size="14">proportional</text><path d="M180 15V150H310" fill="none" stroke="${INK}" stroke-width="2"/><polyline points="195,50 200,75 210,100 225,116 240,125 270,133 300,137" fill="none" stroke="${RED}" stroke-width="3"/><text x="200" y="30" fill="${RED}" font-size="14">umgekehrt prop.</text>`
      + `<text x="160" y="182" fill="${INK}" font-size="14" text-anchor="middle">Dreisatz: 3 kg kosten 6 €, 5 kg?</text>`
      + `<g fill="none" stroke="${INK}" stroke-width="1.5"><rect x="105" y="192" width="55" height="26"/><rect x="160" y="192" width="55" height="26"/><rect x="105" y="244" width="55" height="26"/><rect x="160" y="244" width="55" height="26"/><rect x="105" y="270" width="55" height="26"/><rect x="160" y="270" width="55" height="26"/></g>`
      + `<g font-size="16" fill="${INK}" text-anchor="middle"><text x="132" y="211">3</text><text x="187" y="211">6</text><text x="132" y="263">1</text><text x="187" y="263">2</text><text x="132" y="289">5</text><text x="187" y="289">10</text></g>`
      + `<g fill="none" stroke="${BLU}" stroke-width="2.5"><path d="M100 205H78V257H98M92 251l6 6-6 6"/><path d="M100 257H78V283H98M92 277l6 6-6 6"/><path d="M220 205H242V257H222M228 251l-6 6 6 6"/><path d="M220 257H242V283H222M228 277l-6 6 6 6"/></g>`
      + `<g font-size="14" fill="${BLU}" text-anchor="middle"><text x="54" y="235">: 3</text><text x="54" y="274">· 5</text><text x="268" y="235">: 3</text><text x="268" y="274">· 5</text></g>`),
    tip: `Frage dich: Je mehr, desto mehr (proportional) oder je mehr, desto weniger (umgekehrt)?` },
  fehler: [
    { title: `Alles für proportional halten`, problem: `Je älter, desto größer: Die Zuordnung Alter → Größe ist proportional.`, merke: `Proportional heißt: zum Doppelten das Doppelte, der Graph ist eine Gerade durch den Ursprung. Das ist hier nicht so.` },
    { title: `Proportional und umgekehrt proportional verwechselt`, problem: `Mehr Arbeiter brauchen mehr Tage.`, merke: `Je mehr Arbeiter, desto weniger Tage: umgekehrt proportional, das Produkt bleibt gleich.`,
      zeige: ZG([`#zu-mode [data-v="anti"]`], { "#zu-x": 5, "#zu-y": 12 }) },
    { title: `Bei umgekehrt proportional multipliziert`, problem: `4 Pumpen brauchen 6 h. 8 Pumpen: 6 · 2 = 12 h.`, merke: `Das Doppelte der Pumpen bedeutet die Hälfte der Zeit: 6 h : 2 = 3 h.`,
      zeige: ZG([`#zu-mode [data-v="anti"]`], { "#zu-x": 4, "#zu-y": 6 }) },
    { title: `Dreisatz ohne den Wert für 1`, problem: `5 kg kosten 15 €. 2 kg kosten 15 € : 2 = 7,50 €.`, merke: `Erst durch 5 (Wert für 1 kg: 3 €), dann mal 2. Ergebnis: 6 €.`,
      zeige: ZG([`#zu-mode [data-v="prop"]`], { "#zu-x": 5, "#zu-y": 15, "#zu-x2": 2 }) },
    { title: `Grundgebühr übersehen`, problem: `Taxi: 3 € plus 2 € je km. 4 km kosten 11 €, also kosten 8 km 22 €.`, merke: `Mit einer Grundgebühr ist es nicht proportional. 8 km: 3 € + 16 € = 19 €.` },
  ],
};

/* ================= Körper Kl. 10: Unterrichtsinhalte (Knopf „📚 Unterricht“) =================
   Beispiele (Plenum, Schritt für Schritt, „In der Animation zeigen“), Üben in 3 Stufen, Knobelaufgabe, Heft, typische Fehler.
   Schreibweise wie im Buch (Schnittpunkt 10, Kapitel 2). Alle Zahlen nachgerechnet. */
{
  const KZ = (id, o) => () => KOERPER.zeige(id, o);
  const HS = "h<sub>s</sub>", D13 = fr(1, 3), D43 = fr(4, 3), D12 = fr(1, 2), D23 = fr(2, 3);
  const W = s => `√<span class="wz">${s}</span>`;
  const GRN = "#15803d", YEL = "#b45309", PUR = "#7c3aed";
  const dash = 'stroke-dasharray="7 6"';
  /* Heft-Skizzen */
  const svgPyr = svgW("0 0 300 220", `
    <path d="M40 195H200L260 145" fill="none" stroke="${INK}" stroke-width="3"/><path d="M40 195L100 145H260" fill="none" stroke="${INK}" stroke-width="2" ${dash}/>
    <path d="M40 195L150 30L200 195M150 30L260 145" fill="none" stroke="${INK}" stroke-width="3"/><path d="M100 145L150 30" stroke="${INK}" stroke-width="2" ${dash}/>
    <path d="M150 30V170" stroke="${RED}" stroke-width="2.5" ${dash}/><path d="M150 170L120 195" stroke="${YEL}" stroke-width="2" ${dash}/><path d="M120 195L150 30" stroke="${BLU}" stroke-width="2.5"/>
    <text x="114" y="215" fill="${INK}">a</text><text x="156" y="110" fill="${RED}">h</text><text x="112" y="120" fill="${BLU}">h</text><text x="124" y="125" fill="${BLU}" font-size="13">s</text>
    <text x="218" y="100" fill="${INK}">s</text><text x="128" y="190" fill="${YEL}" font-size="14">a/2</text>`);
  const svgKeg = svgW("0 0 300 220", `
    <path d="M52 174A100 30 0 1 0 248 174" fill="#dcfce7" stroke="${INK}" stroke-width="3"/><path d="M52 174A100 30 0 0 1 248 174" fill="none" stroke="${INK}" stroke-width="2" ${dash}/>
    <path d="M52 174L150 30L248 174" fill="none" stroke="${INK}" stroke-width="3"/><path d="M150 30V180" stroke="${RED}" stroke-width="2.5" ${dash}/><path d="M150 180H250" stroke="${PUR}" stroke-width="2.5"/>
    <text x="156" y="110" fill="${RED}">h</text><text x="196" y="200" fill="${PUR}">r</text><text x="212" y="100" fill="${BLU}">s</text><path d="M150 30L248 174" stroke="${BLU}" stroke-width="3"/>`);
  const svgKugel = svgW("0 0 300 220", `
    <circle cx="150" cy="110" r="90" fill="#fef9c3" stroke="${INK}" stroke-width="3"/><path d="M60 110A90 24 0 0 0 240 110" fill="none" stroke="${INK}" stroke-width="2"/><path d="M60 110A90 24 0 0 1 240 110" fill="none" stroke="${INK}" stroke-width="1.5" ${dash}/>
    <path d="M150 110H240" stroke="${PUR}" stroke-width="3"/><circle cx="150" cy="110" r="4" fill="${INK}"/><text x="190" y="102" fill="${PUR}">r</text>`);
  const svgZyl = svgW("0 0 300 220", `
    <ellipse cx="110" cy="40" rx="70" ry="18" fill="#dbeafe" stroke="${INK}" stroke-width="3"/><path d="M40 40V180A70 18 0 0 0 180 180V40" fill="none" stroke="${INK}" stroke-width="3"/><path d="M40 180A70 18 0 0 1 180 180" fill="none" stroke="${INK}" stroke-width="2" ${dash}/>
    <path d="M110 180H180" stroke="${PUR}" stroke-width="2.5"/><text x="140" y="174" fill="${PUR}">r</text><text x="188" y="115" fill="${RED}">h</text>
    <rect x="206" y="40" width="80" height="140" fill="#dcfce7" stroke="${INK}" stroke-width="2"/><text x="214" y="200" fill="${INK}" font-size="14">2πr</text><text x="222" y="115" fill="${INK}" font-size="14">M</text>`);
  const svgQuader = svgW("0 0 300 220", `
    <path d="M40 80H190V200H40ZM190 80L250 40V160L190 200M40 80L100 40H250" fill="#dbeafe" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M40 200L100 160H250M100 160V40" fill="none" stroke="${INK}" stroke-width="2" ${dash}/>
    <text x="110" y="216" fill="${INK}">a</text><text x="226" y="196" fill="${INK}">b</text><text x="18" y="146" fill="${INK}">c</text>`);
  const svgZus = svgW("0 0 300 220", `
    <path d="M50 80H170V200H50ZM170 80L230 40V160L170 200M50 80L110 40H230" fill="#dbeafe" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M50 200L110 160H230M110 160V40" fill="none" stroke="${INK}" stroke-width="2" ${dash}/>
    <path d="M50 80L140 130L170 80M140 130L230 40" fill="none" stroke="${RED}" stroke-width="2.5"/><path d="M140 130L110 40" stroke="${RED}" stroke-width="2" ${dash}/>
    <path d="M140 60V130" stroke="${INK}" stroke-width="2" ${dash}/><text x="146" y="104" fill="${INK}" font-size="15">h</text><text x="105" y="216" fill="${INK}">a</text><text x="238" y="110" fill="${INK}">a</text>`);
  const svgSchraeg = svgW("0 0 300 220", `
    <g stroke="#cfe0f3" stroke-width="1">${Array.from({ length: 13 }, (_, i) => `<path d="M${10 + i * 24} 5V215"/>`).join("")}${Array.from({ length: 9 }, (_, i) => `<path d="M5 ${10 + i * 24}H295"/>`).join("")}</g>
    <path d="M34 202H178L226 154" fill="none" stroke="${INK}" stroke-width="3"/><path d="M34 202L82 154H226" fill="none" stroke="${INK}" stroke-width="2" ${dash}/>
    <path d="M34 202L130 34L178 202M130 34L226 154" fill="none" stroke="${INK}" stroke-width="3"/><path d="M82 154L130 34" stroke="${INK}" stroke-width="2" ${dash}/>
    <path d="M34 202L226 154M178 202L82 154" stroke="${BLU}" stroke-width="1.5" ${dash}/><path d="M130 34V178" stroke="${RED}" stroke-width="2.5" ${dash}/>
    <text x="96" y="218" fill="${INK}" font-size="15">a</text><text x="196" y="190" fill="${GRN}" font-size="13">schräg, halb so lang</text><text x="136" y="110" fill="${RED}" font-size="15">h</text>`);

  Object.assign(LERN, {
  /* ---------------- Wiederholung ---------------- */
  "k-wdh": {
    plenum: [
      { typ: "Quader", q: "Ein Quader hat a = 5 cm, b = 3 cm und c = 4 cm. Berechne V und O.", starter: "Zuerst setze ich ___ in V ein.", zeige: KZ("k-wdh", { form: "quader", mode: "rech", calc: { a: 5, b: 3, c: 4 } }),
        steps: [], a: "" },
      { typ: "Würfel", q: "Ein Würfel hat die Kante a = 4 cm. Berechne V und O.", starter: "Ein Würfel hat 6 gleiche ___.", zeige: KZ("k-wdh", { form: "quader", mode: "rech", calc: { a: 4, b: 4, c: 4 } }),
        steps: [], a: "" },
      { typ: "Dreiecksprisma", q: "Grundfläche: rechtwinkliges Dreieck mit a = 3 cm, b = 4 cm (Katheten). Das Prisma ist h = 6 cm hoch. Berechne V und O.", starter: "Zuerst berechne ich die Seite ___.", zeige: KZ("k-wdh", { form: "prisma", mode: "rech", calc: { a: 3, b: 4, h: 6 } }),
        steps: [], a: "" },
      { typ: "Zylinder", q: "Ein Zylinder hat r = 3 cm und h = 5 cm. Berechne V und O.", starter: "Ich brauche r und ___.", zeige: KZ("k-wdh", { form: "zylinder", mode: "rech", calc: { r: 3, h: 5 } }),
        steps: [], a: "" },
      { typ: "Höhe gesucht", q: "Eine Dose (Zylinder) hat den Durchmesser d = 10 cm und fasst V = 500 cm³. Wie hoch ist sie?", starter: "Ich stelle die Formel nach ___ um.", zeige: KZ("k-wdh", { form: "zylinder", mode: "rech", calc: { d: 10, V: 500 } }),
        steps: [], a: "" },
      { typ: "Netz", q: "Woraus besteht das Netz eines Zylinders?", starter: "Das Netz besteht aus ___ und ___.", zeige: KZ("k-wdh", { form: "zylinder", mode: "ani", p: 2, go: 1 }),
        steps: [], a: "" },
    ],
    aufgaben: {
      leicht: [
        { q: "Ein Quader ist 8 cm lang, 5 cm breit und 2 cm hoch. Berechne V und O.", wortHilfe: "O = alle Außenflächen zusammen", tipp: "O = 2ab + 2ac + 2bc", a: "" },
        { q: "Ein Würfel hat die Kante a = 7 cm. Berechne V und O.", tipp: "O = 6 · a²", a: "" },
        { q: "Ein Zylinder hat r = 4 cm und h = 10 cm. Berechne V.", wortHilfe: "Zylinder = Säule mit Kreisflächen", tipp: "V = π · r² · h", a: "" },
      ],
      mittel: [
        { q: "Eine Dose hat d = 8 cm und h = 11 cm. Berechne V und O.", wortHilfe: "d = Durchmesser, r = halb", tipp: "Erst r = d : 2 = 4 cm.", a: "" },
        { q: "Ein Aquarium ist 60 cm lang, 30 cm breit und 40 cm hoch. Es wird bis 5 cm unter den Rand gefüllt. Wie viel Liter sind drin?", wortHilfe: "1 l = 1 000 cm³", tipp: "Die Wasserhöhe ist 35 cm. 1 l = 1 000 cm³.", a: "" },
        { q: "Eine Regentonne (Zylinder) hat d = 60 cm und h = 80 cm. Wie viel Liter fasst sie?", tipp: "Erst r = d : 2. Dann 1 l = 1 000 cm³.", a: "" },
      ],
      schwer: [
        { q: "Dreiecksprisma: Die Grundfläche ist ein rechtwinkliges Dreieck. Katheten: 6 cm und 8 cm. Es ist 10 cm hoch. Berechne O und V.", wortHilfe: "Kathete = Seite am rechten Winkel", tipp: "Mit Pythagoras die dritte Seite c berechnen.", a: "" },
        { q: "Ein Quader ist 6 cm lang und 4 cm breit. Seine Oberfläche ist O = 148 cm². Wie hoch ist er?", tipp: "O = 2ab + 2ac + 2bc. Setze a, b und O ein.", a: "" },
        { q: "Lisa rechnet für r = 3 cm und h = 5 cm: V = π · 3 · 5 ≈ 47,1 cm³. Finde den Fehler und korrigiere.", wortHilfe: "korrigiere = richtig rechnen", tipp: "Welche Größe muss im Quadrat stehen?", a: "" },
      ],
    },
    knobel: { q: "Ein Würfel hat die Oberfläche O = 150 cm². Wie groß ist sein Volumen?", tipp: "Ein Würfel hat 6 gleiche Quadrate.",
      steps: [], a: "" },
    heft: { title: "Wiederholung: Quader, Prisma, Zylinder",
      text: `<p><b>Quader:</b> V = a · b · c &nbsp;&nbsp; O = 2ab + 2ac + 2bc</p><p><b>Prisma:</b> <span class="mk">V = G · h</span> &nbsp;&nbsp; O = 2 · G + M, M = u · h</p>
        <p><b>Zylinder:</b> V = πr²h &nbsp;&nbsp; O = 2πr² + 2πrh</p><p>Grund- und Deckfläche sind <b>gleich</b> und liegen <b>parallel</b>.</p>`,
      auftrag: "👤 Allein · ✍️ Abschreiben · 📒 Heft · ⏱ 5 Min",
      svg: svgZyl, tip: "Der Mantel des Zylinders ist abgerollt ein Rechteck: 2πr lang, h hoch." },
    fehler: [
      { title: "d statt r eingesetzt", problem: "Gegeben ist oft der Durchmesser d. Die Formeln brauchen den Radius r.", merke: "Immer zuerst r = d : 2 rechnen." },
      { title: "2 · G vergessen", problem: "Beim Prisma gibt es Grund- <b>und</b> Deckfläche.", merke: "O = 2 · G + M" },
      { title: "Zwei verschiedene Höhen", problem: "Das Dreiecksprisma hat zwei Höhen: Dreieck und Prisma.", merke: "In V = G · h steht die Höhe des <b>Prismas</b>." },
      { title: "cm² oder cm³?", problem: "Flächen und Volumen werden verwechselt.", merke: "Oberfläche: Fläche → cm². Volumen: Raum → cm³." },
      { title: "Liter und cm³", problem: "Ein Volumen von 2 400 cm³ wird als 2 400 l angegeben.", merke: "1 l = 1 000 cm³. Also sind 2 400 cm³ = 2,4 l." },
    ],
  },
  /* ---------------- Körper vergleichen ---------------- */
  "k-vergleich": {
    plenum: [
      { typ: "Körper benennen", q: "Grund- und Deckfläche: zwei gleiche Kreise. Der Mantel ist gebogen. Wer bin ich?", starter: "Der Körper ist ein ___.", zeige: KZ("k-vergleich", { mode: "ani" }),
        steps: [], a: "" },
      { typ: "Spitze Körper", q: "Welche Körper haben nur eine Grundfläche und eine Spitze?", starter: "Eine Spitze haben ___ und ___.", zeige: KZ("k-vergleich", { mode: "ani" }),
        steps: [], a: "" },
      { typ: "Ecken, Kanten, Flächen", q: "Zähle Ecken, Kanten und Flächen einer quadratischen Pyramide.", starter: "Ich zähle zuerst ___, dann ___.", zeige: KZ("k-vergleich", { mode: "ani" }),
        steps: [], a: "" },
      { typ: "Volumen vergleichen", q: "Ein Prisma und eine Pyramide haben beide G = 12 cm² und h = 5 cm. Vergleiche die Volumen.", starter: "Die Pyramide hat ___ vom Prisma.", zeige: KZ("k-vergleich", { mode: "ani" }),
        steps: [], a: "" },
      { typ: "Zylinder und Kegel", q: "Ein Kegel hat V = 20 cm³. Welches Volumen hat ein Zylinder mit gleichem r und gleicher h?", starter: "Der Zylinder ist ___ so groß.", zeige: KZ("k-vergleich", { mode: "ani" }),
        steps: [], a: "" },
      { typ: "Körper in der Umwelt", q: "Welcher Körper? Verkehrshütchen – Dachspitze eines Turms – Murmel – Konservendose", starter: "Die Murmel ist eine ___.", zeige: KZ("k-vergleich", { mode: "ani" }),
        steps: [], a: "" },
    ],
    aufgaben: {
      leicht: [
        { q: "Ordne zu: Fußball, Dose, Eistüte, Zelt (mit quadratischem Boden).", wortHilfe: "Ordne zu = was passt zusammen", a: "" },
        { q: "Wie viele Ecken, Kanten und Flächen hat ein Würfel?", wortHilfe: "Kante = Linie, Ecke = Punkt", tipp: "Denke an einen Spielwürfel.", a: "" },
        { q: "Eine quadratische Pyramide hat G = 18 cm² und h = 5 cm. Berechne V.", wortHilfe: "G = Grundfläche", tipp: "V = ⅓ · G · h", a: "" },
      ],
      mittel: [
        { q: "Zähle Ecken, Kanten und Flächen: a) Dreiecksprisma b) Pyramide mit dreieckiger Grundfläche", wortHilfe: "Prisma = gleiche Grund- und Deckfläche", tipp: "Zeichne eine Skizze und zähle oben und unten getrennt.", a: "" },
        { q: "Ein Prisma hat V = 90 cm³. Eine Pyramide hat dieselbe Grundfläche und dieselbe Höhe. Welches Volumen hat sie?", tipp: "Spitzer Körper = ein Drittel.", a: "" },
        { q: "Ein Zylinder hat V = 150 cm³. Ein Kegel hat gleiches r und gleiche h. Wie viel cm³ hat der Zylinder mehr?", tipp: "Erst V<sub>Kegel</sub> = ⅓ · V<sub>Zylinder</sub>.", a: "" },
      ],
      schwer: [
        { q: "Ein Zylinder und ein Kegel haben beide r = 3 cm und h = 6 cm. Berechne beide Volumen. Was fällt auf?", wortHilfe: "V = Volumen (Rauminhalt)", tipp: "V<sub>Zylinder</sub> = πr²h, V<sub>Kegel</sub> = ⅓πr²h", a: "" },
        { q: "Ein Körper hat 6 Ecken und 9 Kanten. Wie viele Flächen hat er? Nenne einen solchen Körper.", tipp: "Ecken + Flächen − Kanten = 2", a: "" },
        { q: "Eine quadratische Pyramide hat a = 4 cm und h = 6 cm. Die Grundkante wird verdoppelt. Wie ändert sich V? Begründe.", wortHilfe: "begründe = sag, warum", tipp: "Rechne beide Volumen aus.", a: "" },
      ],
    },
    knobel: { q: "Rechne für Würfel, Dreiecksprisma und quadratische Pyramide: <b>Ecken + Flächen − Kanten</b>. Was fällt dir auf?", tipp: "Würfel: 8 Ecken, 6 Flächen, 12 Kanten.",
      steps: [], a: "" },
    heft: { title: "Körper vergleichen",
      text: `<p><b>Prismen</b> und <b>Zylinder</b>: Grund- und Deckfläche sind gleich und parallel.<br><span class="mk">V = G · h</span></p>
        <p><b>Spitze Körper</b> (Pyramide, Kegel): eine Grundfläche und eine Spitze.<br><span class="mk">V = ${D13} · G · h</span></p><p>Die <b>Kugel</b> hat keine Ecken und keine Kanten.</p>`,
      auftrag: "👤 Allein · ✍️ Abschreiben · 📒 Heft · ⏱ 5 Min",
      svg: svgPyr, tip: "Spitzer Körper = ein Drittel vom Prisma. Gleiche Grundfläche, gleiche Höhe." },
    fehler: [
      { title: "Zylinder ist kein Kegel", problem: "Beide haben einen Kreis als Grundfläche.", merke: "Der Kegel hat eine Spitze, der Zylinder eine Deckfläche." },
      { title: "Würfel ist auch ein Quader", problem: "Viele denken, das sind zwei ganz verschiedene Körper.", merke: "Ein Würfel ist ein Quader mit gleich langen Kanten." },
      { title: "Pyramide nicht nur mit Quadrat", problem: "Die Grundfläche kann auch ein Dreieck, Rechteck oder Sechseck sein.", merke: "Pyramide = Vieleck als Grundfläche + Spitze." },
      { title: "Kanten und Flächen verwechselt", problem: "Eine quadratische Pyramide hat 4 Kanten, weil sie 4 Seitenflächen hat.", merke: "Kanten sind Linien, Flächen sind eben. Die Pyramide hat 8 Kanten und 5 Flächen." },
      { title: "Kugel mit Grundfläche", problem: "Die Kugel hat eine Grundfläche mit dem Radius r.", merke: "Die Kugel hat eine gekrümmte Fläche. Keine Ecken, keine Kanten, keine Grundfläche." },
    ],
  },
  /* ---------------- Schrägbild ---------------- */
  "k-schraeg": {
    plenum: [
      { typ: "Pyramide", q: "Zeichne das Schrägbild einer quadratischen Pyramide mit a = 4 cm und h = 5 cm.", starter: "Zuerst zeichne ich die ___.", zeige: () => { KOERPER.zeige("k-schraeg", { mode: "ani" }); const T = KOERPER.TOPICS["k-schraeg"]; if (T.k !== "pyr") T.q('.kschr [data-v="pyr"]').click(); T.d.pyr.a = 4; T.d.pyr.h = 5; T.dims(); T.q('[data-s="play"]').click(); },
        steps: [], a: "" },
      { typ: "Kegel", q: "Zeichne das Schrägbild eines Kegels mit r = 3 cm und h = 6 cm.", starter: "Der Grundkreis wird zur ___.", zeige: () => { KOERPER.zeige("k-schraeg", { mode: "ani" }); const T = KOERPER.TOPICS["k-schraeg"]; if (T.k !== "keg") T.q('.kschr [data-v="keg"]').click(); T.d.keg.r = 3; T.d.keg.h = 6; T.dims(); T.q('[data-s="play"]').click(); },
        steps: [], a: "" },
      { typ: "Würfel", q: "Zeichne das Schrägbild eines Würfels mit a = 3 cm.", starter: "Vorne zeichne ich in ___ Länge.", zeige: () => { KOERPER.zeige("k-schraeg", { mode: "ani", k: "qua", d: { a: 3, b: 3, c: 3 } }); KOERPER.TOPICS["k-schraeg"].q('[data-s="play"]').click(); },
        steps: [], a: "" },
      { typ: "Quader", q: "<b>Zeichne</b> das Schrägbild eines Quaders. Maße: 4 cm lang, 3 cm hoch, 2 cm tief.", starter: "Die Tiefe zeichne ich ___.", zeige: () => { KOERPER.zeige("k-schraeg", { mode: "ani", k: "qua", d: { a: 4, b: 2, c: 3 } }); KOERPER.TOPICS["k-schraeg"].q('[data-s="play"]').click(); },
        steps: [], a: "" },
      { typ: "Wie lang zeichnen?", q: "Eine Kante ist 6 cm lang und läuft nach hinten. Wie zeichnest du sie?", starter: "Nach hinten zeichne ich die Kante ___.", zeige: () => { KOERPER.zeige("k-schraeg", { mode: "ani", k: "qua", d: { a: 4, b: 6, c: 3 } }); },
        steps: [], a: "" },
      { typ: "Zylinder", q: "Zeichne das Schrägbild eines Zylinders mit r = 2 cm und h = 3 cm.", starter: "Die Deckfläche ist eine gleiche ___.", zeige: KZ("k-zylinder", { mode: "ani" }),
        steps: [], a: "" },
    ],
    aufgaben: {
      leicht: [
        { q: "Zeichne das Schrägbild einer quadratischen Pyramide mit a = 3 cm und h = 4 cm.", wortHilfe: "Schrägbild = räumliche Zeichnung", platz: 7, tipp: "Nach hinten: diagonal durch 3 Kästchen.", a: "" },
        { q: "Eine Quaderkante ist 8 cm lang. Sie läuft nach hinten. Wie lang zeichnest du sie?", wortHilfe: "Kante = Linie am Körper", tipp: "Nach hinten: halb so lang.", a: "" },
        { q: "Zeichne das Schrägbild eines Würfels mit a = 2 cm.", wortHilfe: "verdeckt = man sieht es nicht", platz: 7, tipp: "Vorne in wahrer Größe, nach hinten schräg.", a: "" },
      ],
      mittel: [
        { q: "Zeichne das Schrägbild eines Kegels mit r = 2 cm und h = 5 cm.", wortHilfe: "Ellipse = gestauchter Kreis", platz: 7, tipp: "Ellipse 4 cm breit und 2 cm hoch.", a: "" },
        { q: "<b>Zeichne</b> das Schrägbild eines Quaders. Maße: 5 cm lang, 3 cm hoch, 4 cm tief.", platz: 7, tipp: "Erst die Vorderfläche, dann die Tiefe.", a: "" },
        { q: "Zeichne das Schrägbild eines Zylinders mit r = 2 cm und h = 3 cm.", platz: 7, tipp: "Ellipse: 4 cm breit und 2 cm hoch.", a: "" },
      ],
      schwer: [
        { q: "Zeichne einen Würfel (a = 4 cm) mit einer Pyramide (h = 3 cm) obendrauf.", wortHilfe: "Pyramide = Körper mit Spitze", platz: 7, tipp: "Erst den Würfel, dann die Diagonalen der oberen Fläche.", a: "" },
        { q: "Schrägbild eines Quaders: Die Kante nach hinten ist gezeichnet 4 cm. In Wirklichkeit ist sie auch 4 cm. Was ist falsch?", wortHilfe: "nach hinten = in die Tiefe", tipp: "Wie lang wird eine Kante nach hinten gezeichnet?", a: "" },
        { q: "Im Schrägbild eines Würfels ist die Vorderfläche 6 Kästchen breit. Die Kante nach hinten läuft diagonal durch 3 Kästchen. Wie lang ist die Würfelkante?", tipp: "6 Kästchen sind 3 cm.", a: "" },
      ],
    },
    knobel: { q: "<b>Schiefe</b> Pyramide: Die Spitze liegt genau über einer Ecke. Skizziere sie für a = 4 cm und h = 4 cm. Welche Seitenflächen stehen senkrecht?", tipp: "Die Höhe steht über der Ecke, nicht über M.",
      steps: [], a: "" },
    heft: { title: "Schrägbild zeichnen",
      text: `<p>Nach <b>vorne</b> und <b>oben</b>: <span class="mk">wahre Länge</span>.<br>Nach <b>hinten</b>: <span class="mk">schräg</span> und <span class="mk">halb so lang</span>.</p>
        <p><b>Verdeckte</b> Kanten: gestrichelt.<br>Spitze: senkrecht über dem <b>Mittelpunkt</b>.</p>`,
      auftrag: "👤 Allein · 📐 Zeichnen · 📒 Heft · ⏱ 8 Min",
      svg: svgSchraeg, tip: "Kegel: Grundkreis als Ellipse, halb so hoch wie breit." },
    fehler: [
      { title: "Tiefe nicht verkürzt", problem: "Die Kanten nach hinten werden in voller Länge gezeichnet. Der Körper sieht verzerrt aus.", merke: "Nach hinten: halb so lang." },
      { title: "Höhe verkürzt", problem: "Auch die Höhe wird halbiert.", merke: "Nur Kanten nach hinten verkürzen. Die Höhe hat wahre Länge." },
      { title: "Spitze falsch", problem: "Falsch: Spitze über der hinteren Kante oder Ecke.", merke: "Spitze über dem Schnittpunkt der Diagonalen (Mittelpunkt M)." },
      { title: "Alles durchgezogen", problem: "Verdeckte Kanten werden durchgezogen gezeichnet.", merke: "Verdeckte Kanten gestrichelt." },
      { title: "Grundkreis als Kreis", problem: "Der Grundkreis eines Kegels wird als runder Kreis gezeichnet.", merke: "Im Schrägbild wird der Kreis zur Ellipse. Halb so hoch wie breit." },
    ],
  },
  /* ---------------- Pyramide ---------------- */
  "k-pyramide": {
    plenum: [
      { typ: "Oberfläche (Buch)", q: "Quadratische Pyramide: a = 4,0 cm, h = 6,0 cm. Berechne die Oberfläche.", starter: "Zuerst berechne ich h<sub>s</sub> mit ___.", zeige: KZ("k-pyramide", { mode: "rech", calc: { a: 4, h: 6 } }),
        steps: [], a: "" },
      { typ: "Volumen (Buch)", q: "Berechne das Volumen derselben Pyramide (a = 4 cm, h = 6 cm).", starter: "Das Volumen ist ___ von G · h.", zeige: KZ("k-pyramide", { mode: "rech", calc: { a: 4, h: 6 } }),
        steps: [], a: "" },
      { typ: "Höhe aus dem Volumen", q: "Eine Pyramide hat V = 128 cm³ und a = 8 cm. Wie hoch ist sie?", starter: "Ich stelle V = ⅓Gh nach ___ um.", zeige: KZ("k-pyramide", { mode: "rech", calc: { V: 128, a: 8 } }),
        steps: [], a: "" },
      { typ: `${HS} aus der Oberfläche`, q: "O = 96 cm², a = 6 cm. Berechne h<sub>s</sub> und h.", starter: "Ich stelle die Formel nach ___ um.", zeige: KZ("k-pyramide", { mode: "rech", calc: { O: 96, a: 6 } }),
        steps: [], a: "" },
      { typ: "Seitenkante s", q: "Bei einer Pyramide sind a = 12 cm und die Seitenkante s = 10 cm. Berechne h<sub>s</sub> und h.", starter: "Im Dreieck ist ___ die Hypotenuse.", zeige: KZ("k-pyramide", { mode: "rech", calc: { s: 10, a: 12 } }),
        steps: [], a: "" },
      { typ: "Sachaufgabe", q: "Eine Glaspyramide hat a = 35 m und h = 21,6 m. Wie groß ist ihr Volumen? Wie viel Glas braucht man für die vier Seitenflächen?", starter: "Für das Glas brauche ich nur ___.", zeige: KZ("k-pyramide", { mode: "rech", calc: { a: 35, h: 21.6 }, unit: "m" }),
        steps: [], a: "" },
    ],
    aufgaben: {
      leicht: [
        { q: "Quadratische Pyramide: a = 6 cm, h = 4 cm. Berechne das Volumen.", wortHilfe: "V = Volumen (Rauminhalt)", tipp: "V = ⅓ · a² · h", a: "" },
        { q: "Quadratische Pyramide: a = 5 cm, h = 9 cm. Berechne V.", tipp: "V = ⅓ · a² · h", a: "" },
        { q: "Eine Pyramide hat die Grundfläche G = 36 cm² und h = 7 cm. Berechne V.", wortHilfe: "G = Grundfläche", tipp: "V = ⅓ · G · h", a: "" },
      ],
      mittel: [
        { q: "a = 10 cm, h = 12 cm. Berechne h<sub>s</sub> und die Oberfläche O.", wortHilfe: "h<sub>s</sub> = Höhe der Seitenfläche", tipp: "hs² = h² + (a/2)²", a: "" },
        { q: "Quadratische Pyramide: a = 8 cm, h = 3 cm. Berechne h<sub>s</sub> und O.", tipp: "h<sub>s</sub>² = h² + (a/2)²", a: "" },
        { q: "Ein Zeltdach ist eine quadratische Pyramide mit a = 6 m und h = 4 m. Wie viel m² Stoff braucht man für die vier Dreiecke?", wortHilfe: "Mantel = alle Seitenflächen", tipp: "Gesucht ist nur der Mantel M = 2 · a · h<sub>s</sub>.", a: "" },
      ],
      schwer: [
        { q: "Eine quadratische Pyramide hat V = 75 cm³ und h = 9 cm. Berechne a und O.", wortHilfe: "a = Grundkante", tipp: "Erst G = 3V : h, dann a = √G.", a: "" },
        { q: "Eine quadratische Pyramide hat a = 6 cm und V = 48 cm³. Berechne h und h<sub>s</sub>.", tipp: "Erst h = 3V : G.", a: "" },
        { q: "Ben rechnet bei a = 6 cm und h = 4 cm: h<sub>s</sub> = √(4² + 6²) ≈ 7,2 cm. Finde den Fehler und korrigiere.", wortHilfe: "korrigiere = richtig rechnen", tipp: "Welche Strecke liegt im Dreieck aus h und h<sub>s</sub>?", a: "" },
      ],
    },
    knobel: { q: "Bei einer quadratischen Pyramide sind <b>alle 8 Kanten</b> 6 cm lang. Berechne h<sub>s</sub>, h, O und V.", tipp: "Die Seitenflächen sind gleichseitige Dreiecke: s = a = 6 cm.",
      steps: [], a: "" },
    heft: { title: "Pyramide: Oberfläche und Volumen",
      text: `<p>Oberfläche: <span class="mk">O = G + M</span><br>Quadratische Pyramide: <b>O = a² + 2a${HS}</b></p>
        <p>Volumen: <span class="mk">V = ${D13}Gh</span></p><p>${HS} mit Pythagoras: ${HS}² = h² + (${fr("a", 2)})²</p>`,
      auftrag: "👤 Allein · ✍️ Abschreiben · 📒 Heft · ⏱ 8 Min",
      svg: svgPyr, tip: "h ist die Höhe der Pyramide, hs die Höhe einer Seitenfläche." },
    fehler: [
      { title: `h und ${HS} verwechselt`, problem: `Für den Mantel braucht man ${HS}, für das Volumen h.`, merke: `M mit ${HS}, V mit h.`, zeige: KZ("k-pyramide", { mode: "ani", p: 2, view: "net" }) },
      { title: `${D13} vergessen`, problem: "V = G · h ist das Volumen des Prismas, nicht der Pyramide.", merke: `Pyramide: V = ${D13}Gh – drei Pyramiden füllen das Prisma.`, zeige: KZ("k-pyramide", { mode: "ani", view: "vol" }) },
      { title: "a statt a/2", problem: `Im rechtwinkligen Dreieck aus h, ${HS} liegt nur die <b>halbe</b> Grundkante.`, merke: `${HS}² = h² + (${fr("a", 2)})²` },
      { title: `${HS} kürzer als h?`, problem: `Das kann nicht sein: ${HS} ist die Hypotenuse.`, merke: `Immer gilt ${HS} &gt; h und ${HS} &gt; ${fr("a", 2)}.` },
      { title: "Nur quadratisch: G = a²", problem: "Grundfläche Rechteck oder Dreieck? Dann gilt nicht G = a².", merke: `O = G + M und V = ${D13}Gh gelten immer. G passend berechnen.` },
    ],
  },
  /* ---------------- Kegel ---------------- */
  "k-kegel": {
    plenum: [
      { typ: "Oberfläche (Buch)", q: "Kegel: r = 2,0 cm, h = 5,0 cm. Berechne die Oberfläche.", starter: "Zuerst berechne ich s mit ___.", zeige: KZ("k-kegel", { mode: "rech", calc: { r: 2, h: 5 } }),
        steps: [], a: "" },
      { typ: "Volumen (Buch)", q: "Berechne das Volumen desselben Kegels (r = 2 cm, h = 5 cm).", starter: "Der Kegel ist ___ vom Zylinder.", zeige: KZ("k-kegel", { mode: "rech", calc: { r: 2, h: 5 } }),
        steps: [], a: "" },
      { typ: "Durchmesser gegeben", q: "Ein Kegel hat d = 12 cm und die Mantellinie s = 10 cm. Berechne h und V.", starter: "Aus d berechne ich zuerst ___.", zeige: KZ("k-kegel", { mode: "rech", calc: { d: 12, s: 10 } }),
        steps: [], a: "" },
      { typ: "Höhe aus dem Volumen", q: "Ein Kegel hat V = 100 cm³ und r = 4 cm. Wie hoch ist er?", starter: "Ich stelle die Formel nach ___ um.", zeige: KZ("k-kegel", { mode: "rech", calc: { V: 100, r: 4 } }),
        steps: [], a: "" },
      { typ: "Netz: Kreisausschnitt", q: "Kreisausschnitt: r = 2 cm, s ≈ 5,385 cm. Wie groß ist α?", starter: "Der Bogen ist so lang wie ___.", zeige: KZ("k-kegel", { mode: "ani", view: "net", p: 2, go: 1 }),
        steps: [], a: "" },
      { typ: "Sachaufgabe", q: "Eine Eiswaffel ist ein Kegel: r = 2,5 cm, h = 12 cm. Wie viel Waffel braucht man? Wie viel Eis passt hinein?", starter: "Die Waffel hat keine ___.", zeige: KZ("k-kegel", { mode: "rech", calc: { r: 2.5, h: 12 } }),
        steps: [], a: "" },
    ],
    aufgaben: {
      leicht: [
        { q: "Kegel: r = 3 cm, h = 4 cm. Berechne s und V.", wortHilfe: "s = Mantellinie (schräg)", tipp: "s² = h² + r²", a: "" },
        { q: "Kegel: r = 6 cm, h = 8 cm. Berechne s.", tipp: "s² = h² + r²", a: "" },
        { q: "Kegel: r = 3 cm, h = 5 cm. Berechne V.", wortHilfe: "V = Volumen (Rauminhalt)", tipp: "V = ⅓ · π · r² · h", a: "" },
      ],
      mittel: [
        { q: "Kegel: r = 5 cm, s = 13 cm. Berechne h und O.", wortHilfe: "O = Oberfläche (außen)", tipp: "h² = s² − r²", a: "" },
        { q: "Kegel: r = 4 cm und s = 5 cm. Berechne h und V.", tipp: "h² = s² − r²", a: "" },
        { q: "Ein Trichter ist ein offener Kegel. d = 10 cm, s = 13 cm. Wie viel Blech braucht man?", wortHilfe: "Mantel = gebogene Seitenfläche", tipp: "Offen: nur der Mantel M = π · r · s.", a: "" },
      ],
      schwer: [
        { q: "Ein kegelförmiger Sandhaufen hat d = 4 m und h = 1,5 m. Wie viele Fahrten braucht ein Lkw, der 2,5 m³ laden kann?", wortHilfe: "d = Durchmesser, r = halb", tipp: "Erst r = 2 m, dann V.", a: "" },
        { q: "Ein Kegel hat V = 37,7 cm³ und r = 3 cm. Berechne h und s.", tipp: "h = 3V : (π · r²)", a: "" },
        { q: "Mia rechnet für r = 3 cm und h = 4 cm: O = π · 3² + π · 3 · 4 ≈ 66,0 cm². Finde den Fehler und korrigiere.", wortHilfe: "korrigiere = richtig rechnen", tipp: "Im Mantel steht die Mantellinie s.", a: "" },
      ],
    },
    knobel: { q: "Aus einem Kreisausschnitt (Radius 10 cm, Winkel 216°) wird ein Kegel gerollt. Berechne r, h und V.", tipp: "Der Radius des Kreisausschnitts wird zur Mantellinie s.",
      steps: [], a: "" },
    heft: { title: "Kegel: Oberfläche und Volumen",
      text: `<p>Oberfläche: <span class="mk">O = πr² + πrs</span><br>Volumen: <span class="mk">V = ${D13}πr²h</span></p>
        <p>s mit Pythagoras: s² = h² + r²</p><p>Netz: Kreis + Kreisausschnitt (Bogen b = 2πr)</p>`,
      auftrag: "👤 Allein · ✍️ Abschreiben · 📒 Heft · ⏱ 8 Min",
      svg: svgKeg, tip: "s ist die Mantellinie: von der Spitze schräg zum Rand." },
    fehler: [
      { title: "d statt r", problem: "Der Durchmesser wird in die Formel eingesetzt.", merke: "r = d : 2" },
      { title: "s und h verwechselt", problem: "Für den Mantel braucht man s, für das Volumen h.", merke: "M = πrs, V = ⅓πr²h", zeige: KZ("k-kegel", { mode: "ani", p: 2 }) },
      { title: "Eistüte hat keinen Boden", problem: "Bei offenen Kegeln (Waffel, Trichter) gibt es keine Grundfläche.", merke: "Dann nur den Mantel M = πrs rechnen." },
      { title: `${D13} vergessen`, problem: "V = πr²h ist das Volumen des Zylinders.", merke: "Drei Kegel füllen den Zylinder.", zeige: KZ("k-kegel", { mode: "ani", view: "vol" }) },
      { title: "r² nicht beachtet", problem: "Doppelter Radius → nicht doppeltes Volumen.", merke: "r im Quadrat: doppelter Radius → 4-faches Volumen." },
    ],
  },
  /* ---------------- Kugel ---------------- */
  "k-kugel": {
    plenum: [
      { typ: "Oberfläche (Buch)", q: "Eine Kugel hat r = 4,0 cm. Berechne die Oberfläche.", starter: "Die Oberfläche hängt nur von ___ ab.", zeige: KZ("k-kugel", { mode: "rech", calc: { r: 4 } }),
        steps: [], a: "" },
      { typ: "Volumen (Buch)", q: "Berechne das Volumen derselben Kugel (r = 4 cm).", starter: "Beim Volumen steht r hoch ___.", zeige: KZ("k-kugel", { mode: "rech", calc: { r: 4 } }),
        steps: [], a: "" },
      { typ: "Durchmesser gegeben", q: "Ein Fußball hat d = 22 cm. Berechne O und V.", starter: "Zuerst berechne ich den ___.", zeige: KZ("k-kugel", { mode: "rech", calc: { d: 22 } }),
        steps: [], a: "" },
      { typ: "r aus der Oberfläche", q: "Eine Kugel hat O = 500 cm². Wie groß ist r?", starter: "Ich stelle die Formel nach ___ um.", zeige: KZ("k-kugel", { mode: "rech", calc: { O: 500 } }),
        steps: [], a: "" },
      { typ: "r aus dem Volumen", q: "Eine Kugel hat V = 1000 cm³. Wie groß ist r?", starter: "Am Ende ziehe ich die ___ Wurzel.", zeige: KZ("k-kugel", { mode: "rech", calc: { V: 1000 } }),
        steps: [], a: "" },
      { typ: "Halbkugel", q: "Eine Schüssel ist eine Halbkugel mit r = 10 cm. Wie viel Liter passen hinein?", starter: "Eine Halbkugel ist ___ einer Kugel.", zeige: KZ("k-kugel", { mode: "rech", calc: { r: 10 } }),
        steps: [], a: "" },
    ],
    aufgaben: {
      leicht: [
        { q: "Kugel mit r = 3 cm. Berechne O und V.", wortHilfe: "r = Radius: Mitte bis Rand", tipp: "O = 4πr², V = ⁴⁄₃πr³", a: "" },
        { q: "Kugel mit r = 5 cm. Berechne O.", tipp: "O = 4πr²", a: "" },
        { q: "Kugel mit r = 2 cm. Berechne V.", tipp: "V = ⁴⁄₃πr³", a: "" },
      ],
      mittel: [
        { q: "Ein Tennisball hat d = 6,7 cm. Berechne O und V.", wortHilfe: "d = Durchmesser, r = halb", tipp: "r = 3,35 cm", a: "" },
        { q: "Ein Globus hat d = 30 cm. Berechne die Oberfläche.", wortHilfe: "Globus = Kugel mit Erdkarte", tipp: "Erst r = d : 2.", a: "" },
        { q: "Ein Luftballon ist eine Kugel mit r = 12 cm. Wie viel Liter Luft passen hinein?", wortHilfe: "1 l = 1 000 cm³", tipp: "1 l = 1 000 cm³", a: "" },
      ],
      schwer: [
        { q: "Eine Kugel hat V = 523,6 cm³. Berechne r und O.", tipp: "r³ = 3V : (4π)", a: "" },
        { q: "Eine Kugel hat O = 452,4 cm². Berechne r und V.", tipp: "r² = O : (4π)", a: "" },
        { q: "Der Radius einer Kugel wird von 2 cm auf 4 cm verdoppelt. Wie ändern sich O und V? Begründe.", wortHilfe: "verdoppelt = mal 2", tipp: "Rechne beide Kugeln aus.", a: "" },
      ],
    },
    knobel: { q: "Eine Kugel passt genau in einen Würfel mit a = 10 cm. Wie viel Prozent des Würfels füllt die Kugel?", tipp: "Kugel-Durchmesser = Würfelkante. Also r = 5 cm.",
      steps: [], a: "" },
    heft: { title: "Kugel: Oberfläche und Volumen",
      text: `<p>Oberfläche: <span class="mk">O = 4πr²</span><br>Volumen: <span class="mk">V = ${D43}πr³</span></p>
        <p>Die Kugel hat <b>kein Netz</b>.<br>O ist so groß wie 4 Kreise.</p>`,
      auftrag: "👤 Allein · ✍️ Abschreiben · 📒 Heft · ⏱ 5 Min",
      svg: svgKugel, tip: "Doppelter Radius: O wird 4-mal, V wird 8-mal so groß." },
    fehler: [
      { title: "d statt r", problem: "Der Durchmesser wird eingesetzt. Das Ergebnis ist viel zu groß.", merke: "r = d : 2" },
      { title: "r² und r³ verwechselt", problem: "Oberfläche mit r³ oder Volumen mit r² gerechnet.", merke: "O (Fläche) → r², V (Raum) → r³." },
      { title: "Kein Netz", problem: "Eine Kugel kann man nicht glatt aufklappen.", merke: "Die Formel für O kommt aus Versuchen (4 Kreise).", zeige: KZ("k-kugel", { mode: "ani", view: "O", go: 4 }) },
      { title: "Halbkugel", problem: "Bei einer Halbkugel wird die ganze Kugel gerechnet.", merke: "Halbe Kugel: V = ⅔πr³. Oberfläche: 2πr² gewölbt (+ πr² Kreis, wenn geschlossen)." },
      { title: "⁴⁄₃ falsch gerechnet", problem: "4 : 3 wird gerundet (1,3) – das Ergebnis wird ungenau.", merke: "Im Taschenrechner 4 ÷ 3 × π × r³ in einem Zug tippen." },
    ],
  },
  /* ---------------- Zusammengesetzte Körper ---------------- */
  "k-zusammen": {
    plenum: [
      { typ: "Würfel mit Pyramide (Buch)", q: "Aus einem Würfel (a = 6 cm) wurde eine Pyramide (h = 4 cm) herausgearbeitet. Berechne V und O.", starter: "Die Pyramide wird ___.", zeige: KZ("k-zusammen", { mode: "rech", zk: "wp", zv: { a: 6, h: 4 } }),
        steps: [], a: "" },
      { typ: "Turm: Quader + Pyramide", q: "Ein Turm: Quader (a = 4 m, h₁ = 6 m) mit Pyramidendach (h₂ = 3 m). Berechne V und O (mit Boden).", starter: "Der Turm besteht aus ___ und ___.", zeige: KZ("k-zusammen", { mode: "rech", zk: "qp", zv: { a: 4, "h₁": 6, "h₂": 3 } }),
        steps: [], a: "" },
      { typ: "Silo: Zylinder + Kegel", q: "Ein Silo: Zylinder (r = 3 m, h₁ = 8 m) mit Kegeldach (h₂ = 4 m). Berechne V und O (mit Boden).", starter: "Die Klebefläche zählt ___.", zeige: KZ("k-zusammen", { mode: "rech", zk: "zk", zv: { r: 3, "h₁": 8, "h₂": 4 } }),
        steps: [], a: "" },
      { typ: "Eistüte: Kegel + Halbkugel", q: "Kegel (r = 3 cm, h = 10 cm) mit einer Halbkugel Eis obendrauf. Berechne V und O.", starter: "Die Halbkugel hat die Fläche ___.", zeige: KZ("k-zusammen", { mode: "rech", zk: "kh", zv: { r: 3, h: 10 } }),
        steps: [], a: "" },
      { typ: "Quader mit Bohrung", q: "Quader: 10 cm × 10 cm × 5 cm. Er hat ein durchgehendes Loch (Zylinder, r = 2 cm). Berechne V und O.", starter: "Das Loch wird beim Volumen ___.", zeige: KZ("k-zusammen", { mode: "ani" }),
        steps: [], a: "" },
      { typ: "Silo mit Halbkugel", q: "Ein Silo: Zylinder (r = 2 m, h = 5 m) mit einer Halbkugel als Dach. Berechne V und O (mit Boden).", starter: "Die Volumen der Teile werden ___.", zeige: KZ("k-zusammen", { mode: "rech", zk: "kh", zv: { r: 2, h: 5 } }),
        steps: [], a: "" },
    ],
    aufgaben: {
      leicht: [
        { q: "Quader: 10 cm × 10 cm × 4 cm. Darauf: Pyramide mit a = 10 cm, h = 6 cm. Berechne das Volumen.", wortHilfe: "V<sub>Q</sub> = Quader, V<sub>P</sub> = Pyramide", tipp: "V = V<sub>Q</sub> + V<sub>P</sub>", a: "" },
        { q: "Ein Würfel (a = 4 cm) trägt einen kleinen Würfel (a = 2 cm). Berechne V.", tipp: "V = V<sub>1</sub> + V<sub>2</sub>", a: "" },
        { q: "Quader: 6 cm × 4 cm × 3 cm. Herausgeschnitten: 2 cm × 2 cm × 3 cm. Berechne V.", wortHilfe: "herausgeschnitten = wird abgezogen", tipp: "V = V<sub>1</sub> − V<sub>2</sub>", a: "" },
      ],
      mittel: [
        { q: "Ein Zylinder (r = 2 cm, h = 10 cm) hat oben eine Halbkugel. Berechne das Volumen.", wortHilfe: "Halbkugel = halbe Kugel", tipp: "Halbkugel: ⅔πr³", a: "" },
        { q: "Ein Quader (a = 6 cm, b = 6 cm, h = 4 cm) trägt eine Pyramide mit h = 3 cm. Berechne O (mit Boden).", tipp: "Erst h<sub>s</sub> der Pyramide.", a: "" },
        { q: "Ein Zylinder (r = 5 cm, h = 8 cm) hat ein durchgehendes Loch mit r = 1 cm. Berechne V.", wortHilfe: "durchgehend = von oben bis unten", tipp: "V = V<sub>1</sub> − V<sub>2</sub>", a: "" },
      ],
      schwer: [
        { q: "Würfel mit a = 8 cm. Ein rundes Loch (r = 2 cm) geht ganz durch. Berechne V und O.", tipp: "O: 2 Kreise fallen weg, der Mantel des Lochs kommt dazu.", a: "" },
        { q: "Aus einem Würfel (a = 12 cm) wird oben eine Halbkugel (r = 6 cm) ausgehöhlt. Berechne V und O.", wortHilfe: "ausgehöhlt = innen etwas weggenommen", tipp: "Halbkugel: V = ⅔πr³, gewölbte Fläche = 2πr².", a: "" },
        { q: "Zwei Würfel mit a = 4 cm werden zu einem Quader zusammengeklebt. Tim rechnet O = 2 · 96 cm² = 192 cm². Prüfe.", wortHilfe: "prüfe = stimmt das?", tipp: "Welche Flächen liegen nach dem Kleben innen?", a: "" },
      ],
    },
    knobel: { q: "Zylinder: r = 5 cm, h = 12 cm. Oben wird ein Kegel herausgedreht (gleiches r und h). Berechne V und O des Restkörpers.", tipp: "Der Deckel fällt weg, der Kegelmantel kommt innen dazu. s = 13 cm.",
      steps: [], a: "" },
    heft: { title: "Zusammengesetzte Körper",
      text: `<p><b>Volumen</b>: Teile <span class="mk">addieren</span>.<br>Ausgehöhlt: Teile <span class="mk">abziehen</span>.</p>
        <p><b>Oberfläche</b>: <span class="mk">alle Außenflächen addieren</span>.</p>
        <p>Beispiel: V = V<sub>W</sub> − V<sub>P</sub> = a³ − ${D13}a²h<br>O = 5A<sub>Q</sub> + M<sub>P</sub> = 5a² + 2a${HS}</p>`,
      auftrag: "👤 Allein · ✍️ Abschreiben · 📒 Heft · ⏱ 8 Min",
      svg: svgZus, tip: "Flächen, die innen aneinanderkleben, zählen nicht zur Oberfläche." },
    fehler: [
      { title: "Klebefläche mitgezählt", problem: "Die Fläche zwischen zwei Teilkörpern liegt innen.", merke: "Nur Flächen zählen, die man von außen sieht.", zeige: KZ("k-zusammen", { mode: "ani", zk: "qp", go: 1 }) },
      { title: "Bei ausgehöhlten Körpern alles abgezogen", problem: "Beim Volumen wird abgezogen – bei der Oberfläche nicht einfach!", merke: "Oberfläche: Was wegfällt abziehen, die neuen Innenflächen dazuzählen.", zeige: KZ("k-zusammen", { mode: "ani", zk: "wp", go: 1 }) },
      { title: "Teilkörper übersehen", problem: "Nicht erkannt, aus welchen Körpern der Körper besteht.", merke: "Zuerst eine Skizze: Teilkörper einfärben und benennen." },
      { title: "Verschiedene Höhen", problem: "h₁ und h₂ werden verwechselt.", merke: "Jeder Teilkörper hat seine eigene Höhe. Beschriften!" },
      { title: "Halbkugel: ganze Kugel", problem: "Für die Halbkugel wird V = ⁴⁄₃πr³ eingesetzt.", merke: "Halbkugel: V = ⅔πr³. Die gewölbte Fläche ist 2πr²." },
      { title: "Einheiten gemischt", problem: "Falsch: Quader in m, Dach in cm, direkt gerechnet.", merke: "Vor dem Rechnen alle Maße in dieselbe Einheit umwandeln." },
    ],
  },
  });
}

