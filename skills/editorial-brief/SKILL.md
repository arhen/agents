---
name: editorial-brief
description: Build a self-contained, colourful, interactive HTML brief in the "field report" style — paper background, five accent colours, heavy Jakarta type, signed delta chips, animated bars, a unit switcher, a scroll rail and a progress bar. Two modes: analytics/infographic reports (hero stats → TLDR cards → one finding per section with charts) and planning/brainstorm docs (decision block → options with scores → trade-off matrix → flow diagram → risks). Use when asked for a report, artifact, brief, summary, infographic, dashboard, planning doc, architecture doc, or brainstorm write-up as HTML.
---

# Editorial brief

One self-contained HTML file. No frameworks, no CDN, no web fonts over the network, no build step. The design is opinionated — build it once, correctly, rather than restyling per request.

## Pick the mode

| The content is | Mode | Reference |
|---|---|---|
| numbers moving: before/after, cost, speed, accuracy, adoption | **analytics** | `references/analytics.md` |
| a decision, a plan, an architecture, options, a brainstorm outcome | **planning** | `references/planning.md` |

Both modes share the same shell: hero → accent-coloured sections → footer, plus the chrome (progress bar, dot rail, tooltips). Only the middle changes.

## The shell (copy from `assets/`)

1. Read `assets/editorial.css` and `assets/brief.js`, then inline both into the new file: everything between `<style>` and `</style>`, and `<script>` and `</script>`. The result must be one file that opens offline.
2. Required DOM skeleton:

```html
<div id="progress" aria-hidden="true"><i></i></div>
<nav id="rail" aria-label="Sections"></nav>
<div id="tip" role="status" aria-live="polite"></div>

<header class="hero wrap"> … kicker, h1, .lede, .controls, .hero-stats … </header>
<main class="wrap">
  <section class="tldr" id="tldr" data-rail="TLDR"> … .cards … </section>
  <div class="findings" id="findings"></div>          <!-- analytics mode only -->
  <footer> … methods, caveats … </footer>
</main>
```

3. Every top-level section that should appear in the rail gets `data-rail="Short label"` and an `id`.

## The visual system — do not improvise

- **Paper and ink:** `--paper:#f5efe3`, `--ink:#11151b`. No dark mode; colour is the point and it dies on dark.
- **Five accents, one per section, in order:** lime `#c9ef5f` → teal `#00a377` → cobalt `#2743ff` → orange `#ff5a1f` → plum `#7d3ff2`. Each section carries its accent as a 5 px left rule, a section-number badge and the "after" bars.
- **Type:** Plus Jakarta Sans at 400/600/800, embedded as base64 woff2 (subset). Never link Google Fonts. If the font files are unavailable, fall back to `ui-sans-serif` — do not fall back to a serif.
- **Numbers are loud:** hero stats and value columns use `font-variant-numeric: tabular-nums`, weight 800, tight tracking.
- **Cards:** 1.5 px ink border, 14 px radius, hard offset shadow (`box-shadow:4px 4px 0 var(--ink)`), one accent tint per card.
- **Bars:** rounded 3 px, before = 30% ink, after = the section accent, grown with a staggered `@keyframes`, shared scale inside a group.
- **Chrome:** 4 px gradient progress bar (orange→lime→teal), 11 px dot rail fixed left at ≥1180 px, tooltip on bars and value cells.

## Result language — the part that makes it readable

Every metric that has a before and an after gets a chip. Never a bare percentage.

- Signed value plus arrow: `↓ −74%`, `↑ +2.1 pp`, `+0.0%` when flat.
- Percentage **points** (`pp`) for metrics that are already percentages; percentages for everything else.
- Colour follows *desirability*, not direction: a fall in cost is green, a fall in accuracy is red. Compute it from `dir: "lower" | "higher"` per group — never hard-code green.
- A section shows its best delta next to its number, so the eye gets the result before the chart.
- Include a legend line once, directly under the first heading: `↓ lower is better · ↑ higher is better · [good] improved · [worse] got worse · [flat] no real change`.

## Language rules

Plain words, because the reader is often not technical.

- Banned: cache/cached, token, prompt, gateway, compaction, latency, throughput, schema, API, parameter, context window, benchmark, KPI, p50/p95, LLM.
- Say: "text pieces", "repeated text", "waiting time", "the assistant", "the AI provider", "costs", "credits".
- Every heading is a sentence with a subject and a verb ("Each chat turn costs less"), not a label ("Cost").
- Under each chart: one sentence that states the conclusion, not the axes.
- Units get a gloss on first use: credits vs provider dollars, "thousands of small pieces", etc.
- If a dollar or unit could be misread, print the conversion once ("110 credits is $1.00 of what the providers charge us").

## Honesty rules

- No invented numbers, no rounded-up wins, no "up to" framing that hides the weakest case — give the range (`−63% to −74%`).
- A chart axis that does not start at zero must say so.
- If a metric got worse, it gets a red chip and it stays in the report.
- Ship the caveat where the reader will see it, not only in the footer.

## Interactivity — what to build, what to skip

Build: unit switch (credits ⇄ dollars) that repaints every value, copy-summary button, animated bars, tooltips, scroll rail + progress, `<details>` for step lists.

Skip: carousels, parallax, cursor trails, hover 3D, anything that hides data behind interaction. Everything must still read with JavaScript disabled — put real numbers in the HTML or accept a `<noscript>` fallback table.

## Verification — always, before delivering

Run headless Chrome (`~/.agents/bin/res-ok` first; one instance per task; close it after):

1. 1440 px and 390 px: `document.body.scrollWidth === innerWidth` at both.
2. Zero external requests: `performance.getEntriesByType('resource').filter(r => /^https?:/.test(r.name)).length === 0`.
3. Every chip has an arrow and a sign; no chip is green when `dir` says the move is bad.
4. Toggle the unit switch and confirm the numbers convert (and that the provider-dollar line stays in dollars).
5. Banned-word grep over `document.body.innerText`.
6. Print emulation: controls hidden, bars expanded, sections not split mid-chart.
7. Read the screenshots yourself. If you cannot explain a chart in one sentence, delete the chart.

## Publishing

`artifact upload FILE --public` for the gallery, or a live room for a draft. Publishing is the owner's call — ask which visibility.
