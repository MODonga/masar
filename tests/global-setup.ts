// Worker databases from a previous run are cleared at the start, because a killed worker never runs
// its exit handler, and again at the end so a normal run leaves nothing behind.
import { readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const pattern = /^test-\d+-\d+\.db(-journal|-wal|-shm)?$/
const clear = () => {
  for (const f of readdirSync(process.cwd())) if (pattern.test(f)) rmSync(join(process.cwd(), f), { force: true })
}

export default function setup() {
  clear()
  return clear
}
