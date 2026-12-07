import { PGlite } from '@electric-sql/pglite'
const db = await PGlite.create()
async function t(name, fn) { try { const r = await fn(); console.log('OK  ', name, '=>', JSON.stringify(r).slice(0,200)) } catch (e) { console.log('FAIL', name, '=>', e.message.slice(0,140)) } }
await db.exec(`create table t(id int primary key, v int); insert into t select g, g*10 from generate_series(1,500) g;`)
await t('savepoint', async () => { await db.exec('begin'); await db.exec('insert into t values (9999, 1)'); await db.exec('savepoint s'); await db.exec('insert into t values (9998, 2)'); await db.exec('rollback to savepoint s'); await db.exec('commit'); return (await db.query('select id from t where id > 9000 order by id')).rows })
await t('isolation', async () => { await db.exec('begin isolation level repeatable read'); const r = (await db.query('show transaction_isolation')).rows; await db.exec('commit'); return r })
await t('locks', async () => (await db.query("select locktype, mode from pg_locks where pid = pg_backend_pid() order by locktype limit 4")).rows)
await t('index_scan', async () => { await db.exec('create index t_v_idx on t(v)'); await db.exec('set enable_seqscan = off'); return (await db.query('explain select id from t where v = 500')).rows })
await t('version', async () => (await db.query("select current_setting('server_version') v")).rows)
await t('tx_rollback', async () => { await db.exec('begin'); await db.exec("insert into t values (7777, 7)"); await db.exec('rollback'); return (await db.query('select count(*) c from t where id = 7777')).rows })
await t('backup_copy', async () => { await db.exec('create table t_backup as select * from t'); return (await db.query('select (select count(*) from t) src, (select count(*) from t_backup) bak')).rows })
await db.close()
