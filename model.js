function parseLaps(text) {
  if (text.length > 1000000) throw Error("Maximal 1 MB pro Datei.");
  const lines = text.trim().split(/\r?\n/),
    head = lines.shift();
  const sep = head.includes(";") ? ";" : head.includes("\t") ? "\t" : ",";
  const fields = (line) =>
    line.split(sep).map((x) =>
      x
        .trim()
        .replace(/^"([^"]*)"$/, "$1")
        .trim(),
    );
  const [first, ...sectors] = fields(head);
  if (
    !/^(lap|runde)$/i.test(first) ||
    sectors.length < 2 ||
    sectors.length > 12 ||
    !sectors.every((s, i) => s.toUpperCase() === "S" + (i + 1))
  )
    throw Error("Erste Zeile prüfen. Beispiel mit drei Sektoren: lap,S1,S2,S3");
  if (!lines.length || lines.length > 2000)
    throw Error("Bitte 1 bis 2.000 Runden eingeben.");
  const seen = new Set();
  return lines.map((row, i) => {
    const [id, ...raw] = fields(row),
      err = "Zeile " + (i + 2) + " · ";
    if (!/^[1-9]\d{0,6}$/.test(id) || seen.has(id))
      throw Error(err + "Eindeutige positive Rundennummer erforderlich.");
    seen.add(id);
    if (raw.length !== sectors.length)
      throw Error(err + "Falsche Anzahl an Sektoren.");
    const times = raw.map((v, k) => {
      const m = /^(?:(\d{1,2}):([0-5]\d)|(\d{1,4}))(?:[.,](\d{1,3}))?$/.exec(v);
      if (!m) throw Error(err + "Ungültige Zeit in S" + (k + 1) + ".");
      const ms =
        (Number(m[1] || 0) * 60 + Number(m[2] || m[3])) * 1000 +
        Number((m[4] || "").padEnd(3, "0"));
      if (ms <= 0) throw Error(err + "Sektorzeiten müssen positiv sein.");
      return ms;
    });
    return { id, times, total: sum(times) };
  });
}
function sum(items) {
  return items.reduce((x, y) => x + y, 0);
}
function consistency(laps) {
  const sorted = laps.map((l) => l.total).sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2
      ? sorted[middle]
      : Math.round((sorted[middle - 1] + sorted[middle]) / 2);
  const spreads = laps[0].times.map((_, i) => {
    const times = laps.map((l) => l.times[i]);
    return Math.max(...times) - Math.min(...times);
  });
  return { median, range: sorted.at(-1) - sorted[0], spreads };
}
function analyze(laps) {
  const best = laps.reduce((a, b) => (a.total <= b.total ? a : b));
  const times = best.times.map((_, i) =>
    Math.min(...laps.map((r) => r.times[i])),
  );
  return { best, ideal: { id: "ideal", times, total: sum(times) } };
}
function stamp(t) {
  return (
    Math.floor(t / 60000) +
    ":" +
    String(Math.floor(t / 1000) % 60).padStart(2, "0") +
    "." +
    String(t % 1000).padStart(3, "0")
  );
}
function delta(t) {
  return (t > 0 ? "+" : "") + (t / 1000).toFixed(3);
}
if (typeof module !== "undefined")
  module.exports = { parseLaps, analyze, stamp, delta, consistency };
