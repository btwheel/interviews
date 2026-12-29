# Platform

Keeps the content current and lets people add their own through MCP.

## Run

```
npm ci
npm start                          # http://127.0.0.1:4330, MCP at /mcp, daily scan
npm run user -- add <handle>       # prints an access token once
npm run scan                       # scan now
```

Connect Claude Code as a contributor:

```
claude mcp add --transport http break-the-wheel http://127.0.0.1:4330/mcp --header "Authorization: Bearer <token>"
```

On your own machine no token is needed, and you are an editor:

```
claude mcp add break-the-wheel -- node <repository>/platform/server.mjs --stdio
```

With the connection, Claude can also interview the person: `start_interview` opens a job with its real questions, `list_lessons`, `search_lessons` and `read_lesson` read the courses, and the prompt `practise_interview` starts a session.

Then ask, for example: "Crawl example.com/docs and build an interview course for senior backend engineers in fintech."

## Entering a new field

The site exists so that people can change jobs without fear, also into a field they do not know. `enter_field` starts that, or the prompt `enter_a_field`. Claude researches the field and saves a guide with:

- the mindset, and the old habit that causes harm in the new field
- the methods, and when each is the wrong choice
- how its systems are built, the smallest honest version, and when to add more
- how much is enough: what to know cold, what to look up, what to leave
- keywords, each with a request to an AI that uses it
- complete prompts, each with a check that exposes a wrong answer
- a roadmap where every step ends with something to show

A guide is private until its owner publishes the course. Private guides work even when a claim could not be proven yet; publishing needs every claim proven.

## How it works

- `sources.json` lists the tracked feeds; `watch.json` says which words belong to which module. Once a day the server reads the feeds, tests every link in the core modules and looks for the evidence of every published claim again.
- `whats_needed` turns that into a work list: missing modules, dead links, sources newer than the text, outdated community modules, and sites that the field cites but nobody tracks.
- The server calls no model. The contributor's own Claude researches and writes; the server crawls, stores and checks.
- A module is published when its checks pass: every claim is proven by a short quote that is on the source page, at least two pages are cited, links work, no copied passages, no raw HTML, no keys. The checks prove that a quote exists, not that the claim follows from it. Readers can report a course and an editor can hide it.
- Proposals for core modules are stored for an editor. They never change the repository by themselves.
- The crawler respects robots.txt, stays on one host, reads at most 200 pages and never connects to private addresses. Crawled text stays private to the person who crawled it. Pages that need JavaScript are reported as thin.
- Data is in `data/platform.db` (`PLATFORM_DATA` moves it).

## Public JSON

`GET /api/courses`, `GET /api/courses/<author>/<course>`, `GET /api/status`. Lessons are Markdown from strangers: render them without raw HTML.

## Before it goes public

- Serve it over HTTPS behind a proxy, and set `PLATFORM_HOSTS` to the public host name.
- Tokens are made by hand. Clients that only support sign-in through the browser, and open registration, need OAuth.
- Set `MCP_URL` for `site/server.mjs`, so that the setup message shows the public address.
- `/api/connection` answers for the owner of this machine. A public site needs a state per person.
- Both servers are Node processes; this one uses SQLite on disk, and the "Ask Claude" panel starts the `claude` CLI. Neither runs on Cloudflare Workers as it is. Cloudflare Tunnel in front of a machine or a container works. Do not route `/api/tutor` and `/api/english`.
- Set a moderation contact and terms for contributors.
