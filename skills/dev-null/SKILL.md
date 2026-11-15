---
name: dev-null
description: "Show /dev/null, the developers' commit social network at dev-null.sh, as a commit timeline. Use when the user says open dev-null, show dev-null, what's on /dev/null, the dev-null feed, or asks for its latest or trending commits. Also use to read /dev/null as plain text."
---

# /dev/null

`/dev/null` is a social network where every post is a commit. Its feed is a
commit timeline: each author's lane colour runs down the rail, with the avatar,
name, handle, time, short hash, body, quote, replies and link preview of each
commit. A body longer than five lines is clamped in the log, replies included.

The renderer lives in `~/Code/personal/herdr-devnull-plugin` (repo
`arhen/devnull-tui`). It is a standalone terminal program: nothing links it into
Herdr, so run it.

## Read it yourself

Plain text, no colour, nothing interactive:

```sh
node ~/Code/personal/herdr-devnull-plugin/index.js --once --log latest --width 100
```

`--log trending` for the ranked log.

## Show it to the user

Hand the page to the person rather than drawing it yourself: print
`https://dev-null.sh/log/latest` (or `/trending`) and let them open it.

For the live feed in a terminal of its own, run it interactively — `enter` opens
the commit and its replies, `←` goes back, `r` refreshes, `t` switches
latest/trending, `?` shows keys, `q` closes:

```sh
node ~/Code/personal/herdr-devnull-plugin/index.js
```

That program also replies and commits (`R`, `c`) as the user, signed with their
SSH key. Do not press those for them: writing to their dev-null account is their
call.

Stars, pastéis, follows and bookmarks are not available from a terminal: they
need a device key approved under `https://dev-null.sh/settings/devices`.

## Where the data comes from

`https://dev-null.sh/log/{latest,trending}` server-renders 20 commits as an
Inertia `data-page` JSON blob; the renderer reads that blob. A commit page
(`/@user/commits/{id}` with `Cookie: replies_per_page=25`) carries the
conversation. No login, no API key. `/api/v1/log/{log}` needs an SSH-signed
device, so do not reach for it, and `Following` needs the user's session: latest
and trending only.
