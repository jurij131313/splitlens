const $ = (id) => document.getElementById(id);
const example = $("input").value;
let laps, ideal, best, comparison;
function load(text, title) {
  try {
    laps = parseLaps(text);
    ({ best, ideal } = analyze(laps));
    const stats = consistency(laps);
    $("median").textContent = stamp(stats.median);
    $("spread").textContent = (stats.range / 1000).toFixed(3) + " s";
    const widest = Math.max(...stats.spreads);
    $("variable").textContent =
      widest === 0
        ? "–"
        : stats.spreads
            .flatMap((v, i) => (v === widest ? ["S" + (i + 1)] : []))
            .join(", ");
    $("variation").textContent = (widest / 1000).toFixed(3) + " s Differenz";
    $("consistency").hidden = laps.length < 2;
    $("status").textContent = title + " · " + laps.length + " Runden";
    $("message").textContent = "";
    $("input").value = text;
    $("editor").hidden = true;
    $("best").textContent = stamp(best.total);
    $("bestN").textContent = "Runde " + best.id;
    $("ideal").textContent = stamp(ideal.total);
    $("gain").textContent =
      delta(best.total - ideal.total).replace("+", "") + " s";
    const options = () => laps.map((l) => new Option("Runde " + l.id, l.id));
    $("lap").replaceChildren(...options());
    $("lap").value = best.id;
    $("ref").replaceChildren(new Option("Idealrunde", "ideal"), ...options());
    const row = $("head").insertRow();
    $("head").replaceChildren(row);
    for (const name of [
      "Runde",
      ...ideal.times.map((_, i) => "S" + (i + 1)),
      "Zeit",
      "Δ Best",
    ]) {
      const th = document.createElement("th");
      th.textContent = name;
      row.append(th);
    }
    $("body").replaceChildren();
    for (const lap of laps) {
      const row = $("body").insertRow();
      if (lap.total === best.total) row.className = "fast";
      row.insertCell().textContent = lap.id;
      lap.times.forEach((v, i) => {
        const cell = row.insertCell();
        cell.textContent = (v / 1000).toFixed(3);
        if (v === ideal.times[i]) cell.className = "good";
      });
      row.insertCell().textContent = stamp(lap.total);
      row.insertCell().textContent = delta(lap.total - best.total);
    }
    compare();
  } catch (e) {
    $("message").textContent =
      e.message + " Die letzte gültige Auswertung bleibt sichtbar.";
  }
}
function compare() {
  const a = laps.find((l) => l.id === $("lap").value);
  const b = laps.find((l) => l.id === $("ref").value) ?? ideal;
  if (!a) return;
  const diff = a.times.map((v, i) => v - b.times[i]),
    max = Math.max(...diff.map(Math.abs), 1),
    loss = Math.max(...diff);
  const label = (x) => (x > 0 ? "bad" : x < 0 ? "good" : "");
  $("total").textContent = "Gesamt " + delta(a.total - b.total) + " s";
  $("total").className = label(a.total - b.total);
  $("hint").textContent =
    loss > 0
      ? "Größter Rückstand in S" +
        (diff.indexOf(loss) + 1) +
        " · " +
        delta(loss) +
        " s"
      : loss === 0 && diff.every((x) => !x)
        ? "Gleiche Zeiten in allen Sektoren."
        : "In keinem Sektor langsamer als die Referenz.";
  const chart = $("chart"),
    h = diff.length * 48 + 24;
  chart.setAttribute("viewBox", "0 0 820 " + h);
  chart.innerHTML =
    '<path d="M390 12 V' +
    (h - 12) +
    '" stroke="#859199"/>' +
    diff
      .map((d, i) => {
        const w = (Math.abs(d) * 290) / max,
          y = 12 + i * 48;
        return (
          '<g fill="#f3f6f7" font-size="19" font-family="monospace"><text x="0" y="' +
          (y + 29) +
          '">S' +
          (i + 1) +
          '</text><rect x="' +
          (390 - (d < 0 ? w : 0)) +
          '" y="' +
          (y + 10) +
          '" rx="4" width="' +
          w +
          '" height="26" fill="var(--' +
          (label(d) || "dim") +
          ')"/><text text-anchor="end" x="818" y="' +
          (y + 29) +
          '">' +
          delta(d) +
          " s</text></g>"
        );
      })
      .join("");
  comparison = [
    "lap,reference,sector,lap_ms,reference_ms,delta_ms",
    ...diff.map((d, i) =>
      [a.id, b.id, "S" + (i + 1), a.times[i], b.times[i], d].join(","),
    ),
    [a.id, b.id, "total", a.total, b.total, a.total - b.total].join(","),
  ].join("\r\n");
}
$("lap").onchange = $("ref").onchange = compare;
$("edit").onclick = () => {
  $("editor").hidden = !$("editor").hidden;
  if (!$("editor").hidden) $("input").focus();
};
$("load").onclick = () => load($("input").value, "Eingabe");
$("example").onclick = () => load(example, "Demo");
$("open").onclick = () => $("file").click();
$("file").onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = "";
  if (file.size > 1000000) {
    $("message").textContent = "Maximal 1 MB pro Datei.";
    return;
  }
  try {
    load(await file.text(), "CSV");
  } catch {
    $("message").textContent = "Datei konnte nicht gelesen werden.";
  }
};
$("save").onclick = () => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([comparison], { type: "text/csv" }));
  link.download = "splitlens.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
load(example, "Demo");
