---
name: herdr
description: "Control Herdr, the desktop app: its spaces, tabs and panes, and the terminals and agents it shows. Use only when the user explicitly mentions Herdr or asks to use Herdr to inspect or control panes, tabs, spaces, commands, or another agent. Do not use merely because a task could benefit from a background terminal, delegation, or parallel work. Requires a Herdr context: HC_TERMINAL_ID."
---

# Herdr

Herdr is two programs:

- **`herdr-app`** — the window: spaces, tabs, panes, screenshots, mods.
- **`hc`** — herdr-core: the terminals, agents, waits and messages. They keep
  running when the window closes.

Your address is `$HC_TERMINAL_ID`. If it is empty you are outside Herdr: say so
and stop. Do not inspect or control Herdr from outside it.

Never stop, signal or restart the app or the core.

## The installed help is the authority

```bash
hc --skill            # the full manual: terminals, agents, waits, machines
herdr-app --skill     # the window, spaces, tabs, panes, mods
hc <command> --help
herdr-app commands    # every command with its arguments
```

Do not run bare `hc` for discovery (it opens a picker and attaches) or bare
`herdr-app` (it opens the window).

## Look first, change nothing

```bash
hc ls                      # live terminals: address, agent, status, turn, where
herdr-app ls               # spaces > tabs > terminals, with hc address and pane ID
herdr-app status           # focused space/tab/pane, layout, overlays, errors
hc get <t>                 # one terminal: argv, cwd, foreground, state, status
hc read <t> --lines 120    # its screen and history
```

An address is `t7`, a name such as `review`, or `machine/t7` for another
machine. Statuses are `idle`, `working`, `blocked`, `done`, `error`. Pane IDs
from `herdr-app ls` are for window commands only; give its `terminal` field to
`hc`.

## Do what was asked, then read the result

```bash
hc send <t> "text"         # paste and Enter; waits out an unfinished draft
hc keys <t> esc
hc interrupt <t>           # stop its current turn, not the process
hc wait <t>                # until it stops working or exits
hc read <t> --lines 100
```

Prefer `hc wait` over sleeping or polling. Name new work, scope it exactly, and
keep it in the background so its screen does not stream into your output:

```bash
hc run --bg --name review --cwd "$PWD" claude "Review only src/x.rs. Report with hc send $HC_TERMINAL_ID when done or stuck."
hc run --bg --rm --name tests cargo test
hc wait tests; hc read tests --lines 40; hc rm tests
```

Other machines: `hc machine ls`, then `hc run --on <machine> …`.

`hc send` types into a live agent or a person's terminal and can land in the
middle of their typing. Send only the message or command the user asked for,
never to an unrelated session, and use `--force` only when the user wants its
dialog answered. `herdr-app do …` changes what the person sees: use it only
when they ask for new spaces, tabs, splits or focus, with explicit names and IDs
read from `ls`. Kill and remove only terminals you started.
