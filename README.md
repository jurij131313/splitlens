# SplitLens

**[Open the live analyzer](https://jurij131313.github.io/splitlens/)** · [Sample CSV](example.csv) · [Report a problem](https://github.com/jurij131313/splitlens/issues/new)

**Deutsch** · Öffne die Demo und wähle zwei Runden. Rechts vom Nullpunkt siehst du, wie viel Zeit du im jeweiligen Sektor verlierst. Unter „Zeiten eingeben“ kannst du deine eigenen Runden einfügen. Ab zwei Runden zeigt die App auch deine Konstanz.

Compare racing laps sector by sector in your browser. The gap between your fastest lap and the sum of your best sectors shows where to look for consistency. German interface, no build, no uploads.

## Try it

Open `index.html`. The demo starts automatically. Pick a lap and a reference. A bar on the right means time lost relative to the reference. **Vergleich** exports each difference and the total in milliseconds.

Open [example.csv](example.csv) with **CSV öffnen** or paste custom data under **Zeiten eingeben**.

```csv
lap,S1,S2,S3
1,28.521,34.652,26.830
2,28.190,34.995,26.610
```

## Input contract

**Consistency (v1.1).** With two or more laps, check your median lap time, slowest-to-fastest gap and the sectors with the largest time range. The median of an even number of laps is the mean of the middle two, rounded to the nearest millisecond (ties up). Ranges include every imported lap, so exclude pit stops before interpreting the result.

- One row per completed lap. Use a unique positive lap number (up to seven digits) followed by 2–12 individual sector durations in order. Exclude pit laps or invalid laps before importing.
- Use `lap` or `Runde`, then `S1,S2,...`. Comma, semicolon and tab delimiters are accepted. Use a semicolon or tab for decimal commas.
- Times are positive seconds or minutes with two-digit seconds, with up to three fractional digits. Calculations use integer milliseconds. Example: `1:01.250` equals `61.25`.
- Maximum 2,000 laps, 1 MB per file. This is a simple numeric format. Convert proprietary telemetry exports first.

The ideal lap combines independent sector minima. It may be physically impossible to match all of them on a single lap. On ties, the first fastest lap is selected.

## Development

No package installation or build step. Run `node --test model.test.js` with Node.js 20+ to check the data model. Open `index.html` to test the interface.

Bug reports and small pull requests are welcome. Include reproduction steps, expected behavior, actual behavior and a minimal synthetic example. Remove personal data before sharing files. For model changes, add a regression test.

Built with AI assistance. MIT license, see [LICENSE](LICENSE).
