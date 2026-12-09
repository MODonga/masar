// Build-time snapshot of which track slugs and phase orders exist, so middleware can answer a
// missing track or phase with a real 404 status before the page starts streaming. Pages that call
// notFound() inside a dynamic render send the handled page with status 200, which is wrong for
// crawlers and link checkers. If the snapshot is empty the middleware fails open (no 404 rewrite).
import Database from 'better-sqlite3'
import fs from 'node:fs'
const db = new Database('prisma/dev.db', { readonly: true })
const rows = db.prepare('select t.slug s, p."order" o from Track t join Phase p on p.trackId = t.id').all()
const tracks = {}
for (const r of rows) (tracks[r.s] ||= []).push(r.o)
for (const k of Object.keys(tracks)) tracks[k].sort((a, b) => a - b)
fs.writeFileSync('app/route-manifest.json', JSON.stringify({ tracks }, null, 1) + '\n')
console.log('route manifest:', Object.keys(tracks).length, 'tracks,', rows.length, 'phases')
