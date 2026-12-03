/* page-specific DATA lives in the HTML; this is the behaviour layer */
const DATA = [
  { id:"cost", accent:"lime", num:"01",
    title:"Each chat turn costs less",
    take:"Same answers, lower price: every model we run drops, and the provider bill drops with it.",
    cap:"What one chat turn costs, before and after. The switch above changes the unit.",
    groups:[{ label:"Per turn, by model", kind:"credits", dir:"lower", rows:[
      { who:"DeepSeek", before:1.21, after:0.32, bu:0.0110, au:0.0029 },
      { who:"Sonnet", before:5.10, after:1.59, bu:0.0463, au:0.0145 },
      { who:"GPT-6 Luna", before:0.16, after:0.06, bu:0.0015, au:0.0005 }
    ]}]},
  { id:"wait", accent:"teal", num:"02",
    title:"Typical waits are shorter",
    take:"The typical wait fell by more than half for each model, so chat feels like a conversation again.",
    cap:"Seconds until the answer starts, typical turn.",
    groups:[{ label:"Typical wait, by model", kind:"s", dir:"lower", rows:[
      { who:"DeepSeek", before:20.2, after:9.2 },
      { who:"Sonnet", before:11.3, after:5.3 },
      { who:"GPT-6 Luna", before:7.8, after:3.2 }
    ]}]},
  { id:"text", accent:"cobalt", num:"03",
    title:"Far less text is sent each turn",
    take:"Each turn carries far less background text. That is what makes both the price and the wait fall.",
    cap:"Amount of text sent with each turn, in thousands of small pieces.",
    groups:[{ label:"Thousands of text pieces", kind:"k", dir:"lower", rows:[
      { who:"DeepSeek", before:61.8, after:24.4 },
      { who:"Sonnet", before:48.9, after:22.2 },
      { who:"GPT-6 Luna", before:32.0, after:20.2 }
    ]}]},
  { id:"bill", accent:"orange", num:"04",
    title:"The same 43 chats cost 65% less",
    take:"Identical conversations on staging, priced with the old list and with the new one.",
    cap:"The same 43 chats, costed both ways. Use the switch above to read credits or provider dollars.",
    delta:{ label:"−65%", arrow:"↓", better:true, flat:false },
    groups:[{ label:"Whole bill", kind:"credits", dir:"lower", rows:[
      { who:"Old pricing", before:273.94, bu:2.49 },
      { who:"New pricing", after:95.66, au:0.87 }
    ]}]},
  { id:"reuse", accent:"plum", num:"05",
    title:"Later messages reuse most of their text",
    take:"The first message in a chat costs about twice as much and reuses nothing. Messages after it reuse 84% of their text.",
    cap:"Typical cost per message, and the share of text reused.",
    delta:{ label:"+84 pp", arrow:"↑", better:true, flat:false },
    groups:[
      { label:"Typical cost per message", kind:"credits", dir:"lower", rows:[
        { who:"First message", before:2.28, bu:0.0207 },
        { who:"Later message", after:1.08, au:0.0098 }
      ]},
      { label:"Text reused", kind:"pct", dir:"higher", rows:[
        { who:"First message", before:0 },
        { who:"Later message", after:84 }
      ]}
    ]},
  { id:"tools", accent:"lime", num:"06",
    title:"It picks the right tool more often",
    take:"Better answers, not just cheaper ones. Nothing was sent, posted or deleted by mistake in any test.",
    cap:"Out of 73 requests, how often the assistant used the right tool. Each request was sent twice.",
    groups:[{ label:"Right tool chosen", kind:"pct", dir:"higher", rows:[
      { who:"DeepSeek", before:92.5, after:94.5 },
      { who:"Sonnet", before:91.8, after:93.2 },
      { who:"GPT-6 Luna", before:89.7, after:91.8 }
    ]}]}
];

const $ = (s, r = document) => r.querySelector(s);
const el = (t, c, txt) => { const n = document.createElement(t); if (c) n.className = c; if (txt != null) n.textContent = txt; return n; };
const isUsd = () => document.documentElement.dataset.unit === "usd";

function fmtCr(v){ return v.toFixed(2); }
function fmtUsd(v){ const n = Number(v); return "$" + n.toFixed(n < 0.1 ? 4 : 2); }
function fmtKind(v, kind){
  if (kind === "pct") return v.toFixed(1) + "%";
  if (kind === "k") return v.toFixed(1) + "k";
  if (kind === "s") return v.toFixed(1) + "s";
  return fmtCr(v);
}

function deltaOf(row, kind, dir){
  if (row.before == null || row.after == null) return null;
  if (kind === "pct") {
    const d = row.after - row.before;
    return { label: (d >= 0 ? "+" : "−") + Math.abs(d).toFixed(1) + " pp", arrow: d >= 0 ? "↑" : "↓", better: dir === "higher" ? d > 0 : d < 0, flat: Math.abs(d) < 0.05 };
  }
  const d = ((row.after - row.before) / row.before) * 100;
  return { label: (d >= 0 ? "+" : "−") + Math.abs(d).toFixed(0) + "%", arrow: d >= 0 ? "↑" : "↓", better: dir === "higher" ? d > 0 : d < 0, flat: Math.abs(d) < 1 };
}

function deltaChip(d, cls){
  const n = el("span", "delta " + (d.flat ? "flat" : d.better ? "good" : "bad"), d.arrow + " " + d.label);
  n.title = d.flat ? "no real change" : d.better ? "improved" : "got worse";
  if (cls) n.classList.add(cls);
  return n;
}

function buildRow(row, kind, groupMax, dir){
  const wrap = el("div", "row");
  wrap.dataset.kind = kind;
  const who = el("div", "who", row.who);
  const d = deltaOf(row, kind, dir || "lower");
  if (d) who.appendChild(deltaChip(d));
  wrap.appendChild(who);

  const pair = el("div", "pair");
  const max = kind === "pct" ? 100 : Math.max(groupMax ?? 0, 1);
  [["before", "Before", row.before], ["after", "After", row.after]].forEach(([phase, tag, raw]) => {
    if (raw == null) return;
    const line = el("div", "barline");
    line.appendChild(el("span", "tag", tag));
    const track = el("div", "track");
    const fill = el("div", "bar " + phase);
    fill.style.setProperty("--w", Math.max(1.2, (raw / max) * 100).toFixed(2) + "%");
    fill.dataset.raw = raw;
    fill.dataset.phase = phase;
    fill.dataset.who = row.who;
    fill.dataset.kind = kind;
    fill.style.setProperty("--d", String(document.querySelectorAll(".bar").length));
    track.appendChild(fill);
    line.appendChild(track);
    pair.appendChild(line);
  });
  wrap.appendChild(pair);

  const vals = el("div", "vals");
  [["v1", "before", row.before, row.bu], ["v2", "after", row.after, row.au]].forEach(([cls, phase, raw, usd]) => {
    const n = el("div", cls);
    if (raw != null) { n.dataset.raw = raw; n.dataset.usd = usd ?? ""; n.dataset.kind = kind; }
    n.dataset.phase = phase;
    vals.appendChild(n);
  });
  wrap.appendChild(vals);
  return wrap;
}

function buildSection(d){
  const sec = el("section", "finding");
  sec.id = d.id;
  sec.dataset.accent = d.accent;
  sec.setAttribute("aria-labelledby", d.id + "-h");

  const head = el("div", "f-head");
  const num = el("div", "num", d.num);
  const allDeltas = (d.groups || []).flatMap(g => g.rows.map(r => deltaOf(r, g.kind || "credits", g.dir || "lower"))).filter(Boolean);
  if (allDeltas.length) {
    const mag = x => Math.abs(Number(String(x.label).replace(/[^0-9.]/g, "")) || 0);
    num.appendChild(deltaChip(allDeltas.reduce((a, b) => (mag(b) > mag(a) ? b : a)), "big"));
  } else if (d.delta) {
    num.appendChild(deltaChip(d.delta, "big"));
  }
  head.appendChild(num);
  const h = el("h2", null, d.title); h.id = d.id + "-h";
  head.appendChild(h);
  head.appendChild(el("p", null, d.take));

  const chart = el("div", "chart");
  chart.appendChild(el("p", "cap", d.cap));
  d.groups.forEach(g => {
    const grp = el("div", "group");
    grp.appendChild(el("p", "glabel", g.label));
    const gm = g.kind === "pct" ? 100 : Math.max(...g.rows.map(r => Math.max(r.before ?? 0, r.after ?? 0)), 1);
    g.rows.forEach(r => grp.appendChild(buildRow(r, g.kind, gm, g.dir)));
    chart.appendChild(grp);
  });

  sec.append(head, chart);
  return sec;
}

const findings = $("#findings");
DATA.forEach(d => findings.appendChild(buildSection(d)));

/* rail */
const rail = $("#rail");
const targets = [{ id:"tldr", label:"TLDR" }, ...DATA.map(d => ({ id:d.id, label:d.title })), { id:"method", label:"How this was measured" }];
targets.forEach(t => {
  const a = document.createElement("a");
  a.href = "#" + t.id; a.title = t.label; a.setAttribute("aria-label", t.label);
  rail.appendChild(a);
});

/* render every value from its stored number, in the active unit */
function paint(){
  const usd = isUsd();
  document.querySelectorAll(".vals > div").forEach(n => {
    if (!n.dataset.raw) { n.textContent = ""; return; }
    const raw = Number(n.dataset.raw);
    const kind = n.dataset.kind;
    if (kind === "credits") {
      n.textContent = usd && n.dataset.usd ? fmtUsd(n.dataset.usd) : fmtCr(raw);
    } else {
      n.textContent = fmtKind(raw, kind);
    }
  });
  document.querySelectorAll(".bar").forEach(b => {
    const kind = b.dataset.kind;
    b.setAttribute("aria-label", `${b.dataset.who}, ${b.dataset.phase}: ${fmtKind(Number(b.dataset.raw), kind)}`);
  });
}

function setUnit(u){
  document.documentElement.dataset.unit = u;
  $("#unitCr").setAttribute("aria-pressed", String(u === "cr"));
  $("#unitUsd").setAttribute("aria-pressed", String(u === "usd"));
  paint();
  try { localStorage.setItem("askfrnd.unit", u); } catch (e) {}
}
$("#unitCr").addEventListener("click", () => setUnit("cr"));
$("#unitUsd").addEventListener("click", () => setUnit("usd"));

/* reveal, progress, active section */

const bar = $("#progress i");
const links = [...rail.children];
const secs = targets.map(t => document.getElementById(t.id)).filter(Boolean);
function onScroll(){
  const h = document.documentElement;
  bar.style.width = ((h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) * 100).toFixed(1) + "%";
  let active = 0;
  secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= 140) active = i; });
  links.forEach((l, i) => l.setAttribute("aria-current", String(i === active)));
}
document.addEventListener("scroll", onScroll, { passive:true });
onScroll();

/* tooltip */
const tip = $("#tip");
document.addEventListener("pointermove", e => {
  const t = e.target.closest(".bar, .vals > div");
  if (!t || !t.dataset.raw) { tip.classList.remove("on"); return; }
  const kind = t.dataset.kind;
  const raw = Number(t.dataset.raw);
  const usd = isUsd() && kind === "credits" && t.dataset.usd;
  const shown = usd ? fmtUsd(t.dataset.usd) : fmtKind(raw, kind);
  const who = t.dataset.who || t.closest(".row")?.querySelector(".who")?.textContent || "";
  const phase = t.dataset.phase ? ", " + t.dataset.phase : "";
  tip.textContent = `${who}${phase}: ${shown}`;
  tip.style.left = e.clientX + "px";
  tip.style.top = e.clientY + "px";
  tip.classList.add("on");
}, { passive:true });
document.addEventListener("pointerleave", () => tip.classList.remove("on"));

/* copy summary */
$("#copy").addEventListener("click", async ev => {
  const txt = [
    "AskFRnD before / after (30 Nov – 3 Dec 2026)",
    "Cost per chat turn: DeepSeek 1.21 → 0.32 credits, Sonnet 5.10 → 1.59, Luna 0.16 → 0.06 (−63% to −74%)",
    "Provider cost per turn: $0.0110 → $0.0029 · $0.0463 → $0.0145 · $0.0015 → $0.0005",
    "Typical wait: 20.2s → 9.2s · 11.3s → 5.3s · 7.8s → 3.2s (−53% to −59%)",
    "Text per turn: 61.8k → 24.4k · 48.9k → 22.2k · 32.0k → 20.2k",
    "Staging, same 43 chats: 273.94 → 95.66 credits, $2.49 → $0.87 paid to providers (−65%)",
    "Right tool picked: 92.5% → 94.5% · 91.8% → 93.2% · 89.7% → 91.8%",
    "Memory: last 3 exchanges → whole conversation. Tools offered per turn: 140 → 9. Unwanted actions: 0."
  ].join("\n");
  try {
    await navigator.clipboard.writeText(txt);
    const b = ev.currentTarget, old = b.textContent;
    b.textContent = "Copied"; setTimeout(() => { b.textContent = old; }, 1600);
  } catch (e) { ev.currentTarget.textContent = "Copy blocked"; }
});

paint();
try { if (localStorage.getItem("askfrnd.unit") === "usd") setUnit("usd"); } catch (e) {}
