# Lessons whose real tool is not installed in the runner (backend 7-14)

Every lesson below was executed for real, but the example demonstrates the mechanism
in JS/SQL/bash instead of driving the named tool. The lesson explanation says so in
Arabic. If a runner with the real tool is added later, these are the ones to upgrade.

| Phase | Topic | Real tool not installed | What the lesson actually runs |
|---|---|---|---|
| 9 | OWASP Top 10 | none (concept) | JS string building: injection vs parameterised query |
| 9 | Dependency Vulnerabilities | npm audit | JS semver compare against advisory ranges |
| 9 | Burp Suite | Burp Intruder | JS payload loop against a real local HTTP server |
| 9 | OWASP ZAP | ZAP baseline scan | JS header check against a real local HTTP server |
| 9 | Composer Audit | composer audit | JS compare of a composer.lock-shaped file |
| 10 | Feature Testing | Laravel test client | node http server + fetch assertions |
| 10 | End-to-End Testing | Playwright browser | full journey over HTTP against a local server |
| 10 | Factories | Laravel factories | JS factory with sequence and overrides |
| 10 | Static Analysis | ESLint | JS rule set applied line by line |
| 10 | PHPUnit | PHPUnit | JS mini runner with assertEquals + provider |
| 10 | Pest | Pest | JS expect()/test() DSL |
| 10 | Laravel Testing | RefreshDatabase | JS in-memory refresh between tests |
| 10 | Mockery | Mockery | JS mock with call count verification |
| 10 | PHPStan أو Larastan | PHPStan/Larastan | JS signature mismatch checker |
| 10 | Playwright user journey | Playwright browser | HTTP + HTML assertions on a local server |
| 11 | Images & Containers | Docker | JS content-addressed layer cache |
| 11 | Dockerfile | Docker | JS instruction counter per stage |
| 11 | Docker Compose | Docker Compose | JS topological start order from depends_on |
| 11 | Networks | Docker bridge network | JS name table + published port model |
| 11 | Multi-stage Builds | Docker | JS image size per stage |
| 11 | Nginx | nginx | JS location matching precedence |
| 11 | PHP-FPM | PHP-FPM | JS worker sizing and queue risk |
| 11 | MySQL/PostgreSQL | server tuning | JS memory budget arithmetic |
| 11 | Redis | Redis server | JS LRU eviction |
| 11 | Zero-downtime Deployment basics | nginx upstream switch | JS blue/green drain counters |
| 11 | GitHub Actions | Actions runner | JS job DAG from needs |
| 11 | Deployment Pipelines | CD pipeline | JS gate loop |
| 11 | Rollbacks | kubectl rollout undo | bash releases dir + symlink switch (real fs) |
| 12 | Redis Internals Basics | Redis TTL | JS expiry clock |
| 12 | Database Connection Pooling | PgBouncer | JS pool with waiter queue |
| 12 | Queue Workers | RabbitMQ consumer | JS prefetch/ack/nack model |
| 12 | Distributed Locks | Redis lock | JS owner+ttl lock |
| 12 | Load Balancing | nginx upstream | JS round robin vs least connections |
| 12 | Database Replication | PostgreSQL streaming | JS primary/replica catch-up model |
| 12 | Read/Write Splitting | PgPool | JS query router |
| 12 | Message Brokers | RabbitMQ | JS at-least-once + dedupe |
| 12 | RabbitMQ أو Kafka fundamentals | Kafka log | JS append log + offsets |

Real-runnable in this group (not standins): Node cluster/net/dns, tsconfig, decorators,
Nest DI/cache/queue/schedule/health, TLS via openssl, git-based review and rollback,
tar/checksum backups, log aggregation, SQL EXPLAIN/index, node --test, coverage.
