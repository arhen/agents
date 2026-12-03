# Analytics / infographic mode

Numbers moved and someone has to see it. This mode is data-driven: a single `DATA` array feeds the whole page, so the charts cannot drift from the text.

## Page order

1. **Hero** — kicker (`PROJECT · TYPE · DATE RANGE`), `h1` (two to four words, "Before and after", "Launch readout"), one `.lede` sentence with the headline conclusion, controls, then three `.hero-stats`.
2. **Hero stats** — exactly three. Each: uppercase label, big number, one-line detail. The number carries an arrow badge and green/red tint.
3. **TLDR** (`id="tldr" data-rail="TLDR"`) — three cards: what changed per unit, what changed in the real bill, what changed in behaviour. Then the legend line.
4. **Findings** — one section per metric family, in the order the reader cares about: cost → speed → volume → money → behaviour → accuracy. Six is a good number; more than eight means split the report.
5. **Footer** — "How this was measured" (one line per source), the unit gloss, and one line stating nothing is estimated.

## Data shape (this is the whole contract)

```js
const DATA = [
  { id:"cost", accent:"lime", num:"01",
    title:"Each chat turn costs less",
    take:"One sentence with the conclusion.",
    cap:"What the axis shows, in plain words.",
    delta:{ label:"−65%", arrow:"↓", better:true },   // only when rows are single-sided
    groups:[{ label:"Per turn, by model", kind:"credits", dir:"lower", rows:[
      { who:"DeepSeek", before:1.21, after:0.32, bu:0.0110, au:0.0029 }
    ]}]}
];
```

- `kind`: `credits` | `pct` | `k` | `s`. `credits` is the only kind that responds to the unit switch, and it needs `bu`/`au` (the dollar equivalent of the before/after value) to do so.
- `dir`: `lower` when a fall is good (cost, wait, volume, bill), `higher` when a rise is good (accuracy, reuse rate).
- `au`/`bu` are the *real* unit for dollar figures — invoice amounts, not a conversion of the display unit. If the product's internal credit is marked up (e.g. `credits = cost × 1.1 / 0.01`), say the conversion once in the footer and never derive dollars by multiplying credits by the nominal rate.
- Rows with only one side (`before` for the old state, `after` for the new) are legal — use them for "old pricing vs new pricing", and give the section an explicit `delta`.

## Chart rules

- Grouped horizontal bars, two rows per subject (Before, After), value printed at the right in a fixed column so the eye can scan it vertically.
- One shared scale per group — never let each row normalise itself, or a 35% drop draws as 100%.
- Direct labels only. No legend box; the `Before`/`After` micro-labels sit on the bars.
- Percentage metrics start at zero when the range is 0–100 and the differences are small; state the axis if you crop.
- Cap the number of rows per chart at three to five. A 43-row chart is not a chart, it is a table pretending — aggregate it (first message vs later messages, weekday vs weekend) or put it in `<details>`.

## Copy patterns

- Takeaway under the title names the conclusion: "The typical wait fell by more than half for each model."
- Caption names the axis: "Seconds until the answer starts, typical turn."
- The section badge gives the best delta; the rows give the rest.
- Never write "significantly" without a number behind it.

## Copy-summary button

`window.BRIEF.summary` holds a plain-text version of every metric (one line each, numbers included). The button writes it to the clipboard — this is what people paste into Slack, so make it complete and self-explanatory without the page.
