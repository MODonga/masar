# Masar part verifier (standalone)

Runs a content part file the way the platform runs it: every lesson's recorded `expected` is
re-executed in the real runtime for its language, and the file is rewritten in place with `--write`.

## Unpack and install, once

    tar -xzf masar-verify.tar.gz
    cd masar-verify
    npm run setup          # npm install + npx playwright install chromium

`npm install` must be run inside this folder. The next leg symlinks `node_modules` from the folder
above `handoff/`, which is exactly `masar-verify/node_modules`.

**Versions are pinned on purpose.** next 16.5.1, react 19.3.1, react-dom 19.3.1 are the versions the
platform itself runs, and metadata, proxy and cache output differ between versions. Do not upgrade
them, and do not build your own node_modules next to the verifier: delete any node_modules you
created by hand and use this folder's, or a recorded expected can look right and still differ from
the environment that gates the content. `@types/node`, `@types/react` and `@types/react-dom` are
required: without them Next tries to install them mid-build and replaces the symlinked node_modules,
which fails the build.

## Run

    node handoff/verify_part.mjs path/to/part.json --run-only --lang js
    node handoff/verify_part.mjs path/to/part.json --run-only --lang react
    node handoff/verify_part.mjs path/to/part.json --run-only --lang next
    node handoff/verify_part.mjs path/to/part.json --lang reading   # reading lessons: quotes vs the live page
    node handoff/verify_part.mjs path/to/part.json --run-only            # every leg in the file

Add `--write` once to record `expected` from the real run; then run again without it to confirm the
recorded value reproduces. A leg that fails prints the lesson key and the reason; the run exits
non-zero.

## Lesson shapes

- js, ts, react, python, php, bash, csharp, sql: the code in `code`, the recorded `expected` is stdout.
- browser: `code` is a full HTML document, served over http from 127.0.0.1 (so a service worker can
  register). Optional `browserFiles` (path to content, e.g. `{"/sw.js": "..."}`), `browserWaitMs`
  (0 to 5000), `browserInput` (`"selector:#btn"` clicks, anything else is evaluated in the page).
- next: `nextFiles` (app-relative path to file content, at least one route), then one read mode:
  `nextRead: "text"` with `nextSelect` (an id or a tag name), `nextRead: "status"`,
  `nextRead: "header"` with `nextHeader`, or `nextRead: "build"` for a build that must fail.
  Optional `nextRoute` (default `/`). Each lesson builds in its own temp app outside the repo with
  webpack, serves, reads, and is killed on timeout: about 9.5 seconds per lesson.

Anything a lesson records must be identical on another machine: no ports, no temp paths, no
durations, no raw timing metrics.
