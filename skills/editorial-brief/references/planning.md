# Planning / architecture / brainstorm mode

Someone has to decide something. The page's job is to make the decision obvious, then hold the reasoning underneath it. Same shell as the analytics mode, different middle.

## Page order

1. **Hero** — kicker, `h1` that states the subject, one `.lede` sentence with the recommendation, no stat row unless the numbers actually matter.
2. **Decision block** (`.decision`) directly under the hero, above any explanation:

```html
<div class="decision">
  <div class="k">Decision · owner · date</div>
  <h2>Ship the tool gateway behind a flag, default off</h2>
  <p>One sentence of why. One sentence of what would reverse it.</p>
</div>
```

3. **TLDR cards** — three cards: what we are doing, what it costs, what it rules out. Not a summary of the whole document.
4. **Options** (`data-rail="Options"`) — `.opts` grid, one `.opt` per option, `aria-checked="true"` on the chosen one. Each has: name, one-line description, verdict line, and two or three `.score` meters.
5. **Trade-offs** — `table.matrix`: criteria down the left, options across the top, cells carry `data-ok="1"` / `data-ok="0"` so they colour themselves (teal / orange) and read as ✓ / ✗.
6. **How it works** — a `.flow` of `.lane`s, two to four lanes, each lane a stack of `.node`s. This is the architecture picture; CSS draws the connectors, no library.
7. **Plan** — `<details class="step">` per step, first one open. Summary is the step, body is the detail and the done-when condition.
8. **Risks** — `.risk` grid, each item names the risk and the mitigation in one line.
9. **Open questions** — only genuine ones, each with who decides.

## Option scoring

- Two to four options. The recommended one is first and marked in its `.verdict` ("Recommended").
- Scores use `.score data-value="4" data-max="5"` and render as a bar; the criteria must be the same across options, or the comparison is theatre.
- Put one line under the grid saying what would change the ranking. That sentence is the difference between a decision aid and a sales deck.

## Diagrams without a library

Use `.flow` + `.lane` + `.node` for boxes and arrows, or an inline SVG for anything with branching. Rules:

- Left-to-right for a request path, top-to-bottom for a sequence the reader performs.
- Max 3 lanes, max 4 nodes per lane; anything bigger becomes two diagrams.
- Every node is `<b>Name</b><span>one-line role</span>`. No unlabelled boxes.
- The node that is new in this plan gets `.node accent`.
- Mermaid is banned: it needs a network request, and the file must open offline.

## Language

- Same bans as the analytics mode (no cache/token/prompt/gateway-as-jargon/schema/API).
- Say "the assistant", "the tool list", "the request path", "the database row".
- Titles are decisions or outcomes ("Ship it behind a flag"), not topics ("Gateway considerations").
- Every option description answers "what breaks if we pick this?" in the same breath as what it buys.
- Mark what is decided, what is assumed, and who owns it. Use the words "decided", "assumed", "open".

## What makes these documents fail

- The recommendation buried on page three. Put it in the hero and the decision block.
- Options that differ only in wording.
- A diagram with no actor.
- Risks with no owner and no mitigation.
- A plan whose steps have no "done when". Each `<details>` body ends with one.

## Verification

Beyond the shared checklist in SKILL.md: the chosen option is visibly marked and reachable by keyboard, every matrix cell has a ✓/✗ rather than colour alone, the flow collapses to a single column under 720 px, and the document still reads in order with `<details>` all closed.
