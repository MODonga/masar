import json
PG='https://www.postgresql.org/docs/19/'
NEW = [
 ('pg-tutorial','PostgreSQL 19: Tutorial (Part I)','tutorial.html','PostgreSQL: Documentation: 19: Part I. Tutorial'),
 ('pg-intro','PostgreSQL 19: What Is PostgreSQL?','intro-whatis.html','PostgreSQL: Documentation: 19: 1.  What Is PostgreSQL?'),
 ('pg-queries-overview','PostgreSQL 19: Query Overview','queries-overview.html','PostgreSQL: Documentation: 19: 7.1. Overview'),
 ('pg-ddl-basics','PostgreSQL 19: Table Basics','ddl-basics.html','PostgreSQL: Documentation: 19: 5.1. Table Basics'),
 ('pg-constraints','PostgreSQL 19: Constraints','ddl-constraints.html','PostgreSQL: Documentation: 19: 5.5. Constraints'),
 ('pg-fk','PostgreSQL 19: Foreign Keys','tutorial-fk.html','PostgreSQL: Documentation: 19: 3.3. Foreign Keys'),
 ('pg-schemas','PostgreSQL 19: Schemas','ddl-schemas.html','PostgreSQL: Documentation: 19: 5.11. Schemas'),
 ('pg-select','PostgreSQL 19: SELECT','sql-select.html','PostgreSQL: Documentation: 19: SELECT'),
 ('pg-table-expr','PostgreSQL 19: Table Expressions','queries-table-expressions.html','PostgreSQL: Documentation: 19: 7.2. Table Expressions'),
 ('pg-cte','PostgreSQL 19: WITH Queries (CTEs)','queries-with.html','PostgreSQL: Documentation: 19: 7.8. WITH Queries (Common Table Expressions)'),
 ('pg-aggregate','PostgreSQL 19: Aggregate Functions','functions-aggregate.html','PostgreSQL: Documentation: 19: 9.22. Aggregate Functions'),
 ('pg-window','PostgreSQL 19: Window Functions','functions-window.html','PostgreSQL: Documentation: 19: 9.23. Window Functions'),
 ('pg-view','PostgreSQL 19: CREATE VIEW','sql-createview.html','PostgreSQL: Documentation: 19: CREATE VIEW'),
 ('pg-procedure','PostgreSQL 19: CREATE PROCEDURE','sql-createprocedure.html','PostgreSQL: Documentation: 19: CREATE PROCEDURE'),
 ('pg-indexes','PostgreSQL 19: Indexes (chapter)','indexes.html','PostgreSQL: Documentation: 19: Chapter 11. Indexes'),
 ('pg-indexes-multicolumn','PostgreSQL 19: Multicolumn Indexes','indexes-multicolumn.html','PostgreSQL: Documentation: 19: 11.3. Multicolumn Indexes'),
 ('pg-explain','PostgreSQL 19: Using EXPLAIN','using-explain.html','PostgreSQL: Documentation: 19: 14.1. Using EXPLAIN'),
 ('pg-performance','PostgreSQL 19: Performance Tips','performance-tips.html','PostgreSQL: Documentation: 19: Chapter 14. Performance Tips'),
 ('pg-transactions','PostgreSQL 19: Transactions','tutorial-transactions.html','PostgreSQL: Documentation: 19: 3.4. Transactions'),
 ('pg-glossary','PostgreSQL 19: Glossary (ACID)','glossary.html','PostgreSQL: Documentation: 19: Appendix M. Glossary'),
 ('pg-isolation','PostgreSQL 19: Transaction Isolation','transaction-iso.html','PostgreSQL: Documentation: 19: 13.2. Transaction Isolation'),
 ('pg-locking','PostgreSQL 19: Explicit Locking','explicit-locking.html','PostgreSQL: Documentation: 19: 13.3. Explicit Locking'),
 ('pg-mvcc','PostgreSQL 19: Concurrency Control (MVCC)','mvcc.html','PostgreSQL: Documentation: 19: Chapter 13. Concurrency Control'),
 ('pg-ha','PostgreSQL 19: High Availability and Replication','high-availability.html','PostgreSQL: Documentation: 19: Chapter 26. High Availability, Load Balancing, and Replication'),
 ('pg-backup','PostgreSQL 19: Backup and Restore','backup.html','PostgreSQL: Documentation: 19: Chapter 25. Backup and Restore'),
 ('pg-alter','PostgreSQL 19: Modifying Tables','ddl-alter.html','PostgreSQL: Documentation: 19: 5.8. Modifying Tables'),
 ('redis-develop','Redis: Develop with Redis','https://redis.io/docs/latest/develop/','Develop with Redis'),
 ('mongo-intro','MongoDB: Introduction','https://www.mongodb.com/docs/manual/introduction/','Introduction to MongoDB and Its Core Concepts'),
]
S=json.load(open('content/sources.json',encoding='utf8'))
have={s['slug'] for s in S}
for slug,name,path,title in NEW:
    if slug in have: continue
    url = path if path.startswith('http') else PG+path
    S.append(dict(slug=slug,name=name,url=url,
                  version=('PostgreSQL 19' if url.startswith(PG) else ('Redis 8' if 'redis.io' in url else 'MongoDB 8.0')),
                  kind='official-docs',pageTitle=title,httpStatus=200,checkedAt='2026-12-06'))
S.sort(key=lambda s:s['slug'])
json.dump(S,open('content/sources.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
print('sources:',len(S))

MAP=[ 'pg-tutorial','pg-queries-overview','pg-ddl-basics','pg-constraints','pg-fk',
      None, None,
      'pg-select','pg-table-expr','pg-table-expr','pg-cte','pg-aggregate','pg-window',
      'pg-view','pg-procedure','pg-constraints','pg-indexes','pg-indexes-multicolumn',
      'pg-explain','pg-performance','pg-transactions','pg-glossary','pg-isolation',
      'pg-locking','pg-locking','pg-mvcc','pg-ha','pg-backup','pg-alter','pg-intro',
      'redis-develop','mongo-intro' ]
B=json.load(open('content/backend.json',encoding='utf8'))
p=[x for x in B if x['order']==3][0]
items=[it for g in p['topics'] for it in g['items']]
assert len(items)==len(MAP)==32, (len(items),len(MAP))
for it,slug in zip(items,MAP):
    it['source']=slug
json.dump(B,open('content/backend.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
print('phase 3 sourced:', sum(1 for it in items if it.get('source')), 'of', len(items))
