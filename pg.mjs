import { PGlite } from '@electric-sql/pglite'
const db = await PGlite.create()
const r = await db.query('select version() as v')
console.log(r.rows[0].v)
await db.exec('create table t(id int primary key, name text); insert into t values (1,\'a\'),(2,\'b\');')
const q = await db.query('explain (analyze off) select * from t where id = 1')
console.log(JSON.stringify(q.rows))
const w = await db.query('select id, count(*) over () as c from t order by id')
console.log(JSON.stringify(w.rows))
