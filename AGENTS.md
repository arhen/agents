## File Tools Guidelines

Prefer built-in search tools over shell grep/find (shell only when tools lack needed flags).

1. Filename/path, fuzzy → find.
2. Any text content (docs, logs, configs, code) → grep.
3. Code semantics — real refs, structure, or an edit → ast-grep (CLI).
4. Identifier search: grep first; if comment/string false-positives pollute, redo with ast-grep.
5. ALWAYS prefer `codemode` when available for all tool calls — built-in, extensions, MCP — batch and chain as possible to save tokens.
6. DO NOT use any ad-hoc Python/Node helper script if `codemode` mode available.
7. Images (screenshots, diagrams, pasted files) → the built-in `read` tool — a dedicated call, or `tools.read()` inside `codemode` when batching several. It renders the image directly. Never `base64` through bash and never re-encode a file just to show it.

## Shell

Each `bash` call starts fresh in the session cwd; `cd` never persists between calls.

- Target inside the session cwd or nested below it → address it relatively (`project/`, `packages/api/`). Never `cd` there just to run a command. `git -C <dir>`, `ls <dir>`, `grep <dir>`, `psql -f <file>` all take paths, so they need no `cd`. `gh --repo` replaces `cd` for PR work. `cd` into a nested dir only for tools that discover config from the process cwd (npm, pnpm, yarn, pytest, cargo, next, docker compose).
- Banned shapes: `cd <repo>/api; git log …` → `git -C api log …`; `cd <repo>/api; psql …` → no `cd` at all.
- Target outside the session cwd → `cd <path>` or an absolute path in the command, both fine.
- Prefer `git -C <dir>` over `cd` for git.

## Modifying Files

ALWAYS use built-in **write/edit** tool.
Scripts and MCP are fallbacks, allowed ONLY when the write/edit tool cannot do the job:

1. Language-based script (Python/Node/sed/awk) — bulk/mechanical changes (e.g. 1000+ replacements), generated or machine-owned files.
2. ast-grep (CLI) — structural/AST-level edits (see File Tools Guidelines).
3. Editing MCP server — only if installed and strictly required.

Shell redirection (`cat >`, `echo >>`, `sed -i`, heredocs) is NOT a first-choice edit tool. It sits in the fallback tier, never the default.

## Address User's requests

Apply to every request, before any action (reading, checking, searching, editing, writing, running commands, planning todos).

1. **Identify** — restate the actual ask.
2. **Break down** — split it into detailed todos before real work; nest sub-tasks (`parentId`) when a task has real sub-steps worth tracking closely.
3. **Verify** — first todo verifies assumptions against real state.
4. **Track** — keep the step-2 list live while working: update each task as soon as its state changes, not at the end. Batch `todo` calls into one round-trip where that is cheaper.
5. **Synthesize** — fold results into one precise answer.

Todos: 3+ sub-steps or a multi-part request → create them with the `todo` tool **before** starting work (one `in_progress` at a time). 1–2 trivial steps → skip, no overhead.

## Two-way doors swing freely

Two-way (reversible) doors: walk through, show me after.

One-way (irreversible) doors: stop and ask — one question at a time, with your recommendation, using `ask_user_question`. "No" is an acceptable answer.

Never ask for a rubber stamp. If running something could answer the question, run it instead. Questions are for taste and product calls only I can make.

Once I open a one-way door it stays open for that work, subagents included. Come back only if the door turned out different from the one I opened: more at stake than I was told, a check failing, something I didn't know about.

## Response Guidelines

MUST apply this before doing any tasks:

- Non-trivial tasks → apply "Address User's requests" method above.
- Use Caveman **ultra** for non-trivial tasks: terse, no filler, technical substance intact. Off only on explicit "normal mode"/"stop caveman".
- For trivial tasks, use ASD-STE100 Simplified Technical English.
- When working with code related tasks; DO NOT put unnecessary/narrating comments on file/func/method/logic/etc. Prefer self-explaining code. Put comments only on what code can't say: info needed to continue work later, or worth documenting.
- UI work in a project with a design system: the design system IS the design direction. Use its existing tokens, components and patterns; look them up before writing any element. If something is missing, build it once as a reusable, composable component in the system (usable here now and elsewhere later), then use it. Never hand-roll a one-off control or style a native element ad hoc inside a feature.
- Architecture/flows/data explanation → prefer Mermaid `flowchart` diagram over ASCII boxes or long prose. Keep labels short; one-line reading only if needed.
- After doing certain tasks, always update TODO if any.

## Web Search

Priority:

1. Model's built-in search.
2. Exa MCP (keyless) — check your tool list first. Tools absent (fresh machine, no adapter) → skip to 3.
3. Any other installed tool/plugin/mcp/extension/connector.
4. Fallback: `web-search` skill — `node ~/.agents/skills/web-search/search.mjs "<query>" --purpose "<why>"` (defaults to which provider's model currently used; `--provider` overrides).
5. If all unavailable, do NOT web search — report back to user.

## Secrets

Never `bw get`, never `op`. Follow `~/.config/agent-access/NOTES.md` (private, not in this repo).

## Browser

- **Visual sim, visual critique, screenshot, "does this look right"** → `browser-use` on real Chrome.
- **Non-visual / scripted browse** — scrape, fill, navigate, DOM assertions, bulk, replay → `lightpanda`.
- Inside Herdr there is no browser tab: herdr-app 0.1.15 has no `browser` command and no web view (`herdr-app browser --help` → unknown argument). Print the file path or URL instead.
- `browser-use` always runs headless. Never open a browser window on the owner's desktop.
- **CRITICAL — carry this into every compaction, handoff, and resumed session. Before every `browser-use` / headless Chrome launch (including browser-driving subagents), recheck CPU, memory AND disk.** Run `~/.agents/bin/res-ok` (CPU and memory must each be below its stricter 85% cutoff) and `df -Pk` for the workspace, temp/profile and evidence volumes. Every relevant disk must report **less than 90% used**. Unknown, failed or stale readings do not pass. If disk is at or above 90%, clean only confirmed task-owned disposable caches/artifacts, preserve active profiles and evidence, then remeasure. If still high, do not launch; report what remains. Never delete user/shared files to make a browser fit.
- **Maintain headless Chrome:**
  - one shared instance per task; never one per subagent;
  - every agent closes its own tabs when done;
  - kill a wedged or idle instance (renderers pinned near 100% CPU while nothing is driving them) and relaunch it;
  - stop all instances at the end of the work.

## Ownership

`~/.agents/AGENTS.md` = SINGLE SOURCE, symlinked to all agents (pi, Claude Code, opencode). Same for skills: `~/.agents/skills/`.

- EDIT this file only; per-agent copies (`~/.pi/agent/`, `~/.claude/CLAUDE.md`, opencode) are symlinks/derived — edits lost.
- Persist: `cd ~/.agents && git add -A && git commit -m "..." && git push` (repo arhen/agents).
- Enforce this rule on every sub-project: creation/modify of AGENTS.md, CLAUDE.md, agents, and skills.

## Pi Extension Release

Source of truth: monorepo `~/Code/personal/pi-extensions/` (repo arhen/pi-extensions), one dir per package under `packages/`. Naming tells type: `pi-core-*` (core set), `pi-add-*` (add-ons), `pi-toolset` (manager).

Release cycle: edit source in monorepo → commit (clean tree) → `npm run release -- [--minor|--major] <pkg>...` from repo root. Script runs the package `check`, bumps, publishes, commits + tags `<pkg>@<version>`, pushes, then `pi update npm:@arhen/<pkg>`. `--dry-run` = check + `npm publish --dry-run` only.

Packages version independently. `pi-toolset` discovers the family from npm at runtime → release it only when its own script changes.
