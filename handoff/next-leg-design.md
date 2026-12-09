# Next.js lesson leg: design before code

37 of the open web keys cannot produce a real `expected` without a running Next.js app: server
components, `use client`, `cache`, the fifteen `web/6/0/*` framework keys, data fetching and
mutation, server actions, `next/dynamic`/`next/script`/`next/image`, the four testing keys, and the
deployment keys (build output, static export, draft mode). Today those lessons are either held or
would have to record a value that never ran, which the platform's own rule forbids.

## What failed twice, and why

1. Turbopack panics when the app is built inside the repo. The repo's own build uses webpack for
   that reason; the lesson leg inherited the default.
2. A webpack build from a temp directory with `node_modules` symlinked to the repo's does work, but
   spawning that build from inside the repo timed out on the compile step (`./app/layo` in
   `/tmp/nxspawn.log`). The failure was in process management, not in the idea.

So the design below assumes: webpack explicitly, a temp directory outside the repo, and a process
tree that is killed on timeout.

## Fixture strategy

One isolated app per lesson, built with production webpack, started on an ephemeral port, then read
back over http.

- Skeleton: `handoff/next-fixture/` holds the minimum app (`package.json` pinning next 16.5.1 and
  the repo's react version, `app/layout.tsx`, `next.config.mjs`). It is copied, not symlinked, into a
  temp dir so a lesson cannot modify the skeleton.
- Lesson payload: a lesson with `lang: "next"` carries `nextFiles`, a map of path to file content,
  the same shape as the browser leg's `browserFiles`. It must include at least one route file.
- Dependencies: `node_modules` is symlinked from the repo (one install, no network at gate time).
  `NEXT_TELEMETRY_DISABLED=1`, `NODE_ENV=production`, and no `next/font` fetch in the skeleton, so a
  build needs no network.
- Build: `next build` with webpack, `cwd` the temp dir, hard timeout 180 s, output captured.
- Serve: `next start -p <ephemeral>`, wait for the port to answer, hard timeout 30 s.
- Read: fetch the lesson's `nextRoute` (default `/`), capture status, the named response header, or
  the text of a selector in the returned HTML, whichever `nextRead` names.
- Teardown: kill the process group, remove the temp dir. A lesson that times out fails alone.

## What a lesson records

`expected` is the derived observable, never a timing and never an absolute path:

- `nextRead: "text"` with `nextSelect` for rendered text,
- `nextRead: "status"` for a status code,
- `nextRead: "header"` with `nextHeader` for a response header,
- `nextRead: "build"` for the build's own verdict (for example a build that must fail, with the
  error code recorded).

Recorded values must be identical on a second machine, so anything the framework prints with a hash,
a port, a temp path or a duration is stripped before comparison. That is the same rule that already
keeps the python, sql and php legs stable.

## Measured, after the leg was built

Three probe lessons (a server component, a dynamic route segment, a route handler) build, serve and
read in 28.5 s total, about 9.5 s each, and reproduce on a plain pass. So 37 lessons is roughly six
minutes for a full run, not the twenty to thirty-five estimated below.

Two findings that cost the first attempts:

- Turbopack cannot resolve `next` through a symlinked `node_modules` outside the workspace root:
  "Could not find the Next.js package (next/package.json)". `next build --webpack` works, and it is
  what the platform's own build already uses.
- A temp app created inside the repo is resolved against the repo's lockfile and workspace root and
  the build fails on the fixture's own page. The temp app must live outside the repo, in the system
  temp directory.

## Cost

- One build per lesson: about 30 to 60 s each, so 37 lessons is roughly 20 to 35 minutes for a full
  run. Acceptable as a nightly local gate; not acceptable per-commit while CI is down. The fast path
  later is one shared app with a route per lesson and a single build, at the cost of one bad lesson
  failing the whole build.
- Authoring: each Next lesson needs a route, a page and a read rule, so it costs more than a js
  lesson. The 37 keys are C's to write once the leg exists.

## Kill criteria

One day of engineering. If the isolated build still cannot start or the spawn still times out inside
the repo, stop, report it, and ship 18 verified web keys plus an honest held list rather than a
half-working leg.

## Order of work

1. Skeleton directory plus a two-lesson probe (one route rendering text, one build that must fail).
2. `--lang next` in `verify_part.mjs`: structural checks, build, serve, read, teardown, timeouts.
3. Prove with `--write` then a plain pass, on two lessons that a js leg could not have produced.
4. Hand the leg to C with the same usage contract as the browser leg.
