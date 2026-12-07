# Data inventory (MAP-02)

| Data | Where | Who may read it |
| --- | --- | --- |
| email, name | `User.email`, `User.name` | the owner only; never rendered to another user |
| password hash (bcrypt, cost 10) | `User.passwordHash` | server only |
| session pointer | `Session.id` inside a signed cookie | the browser that owns it |
| topic ticks | `TopicTick` | the owner, through `requireUser()` + enrollment |
| repo link | `PhaseProgress.repoUrl` | the owner |
| quiz answers and scores | `QuizAttempt` | the owner; other learners' rows are unreachable (no id in any URL) |
| sign-in failures | `LoginAttempt` | server only, pruned after 24 h |
| security events | `SecurityEvent` (hash + ip, no values) | server only |
| course content, sources, questions | `Track`, `Phase`, `Lesson`, `Question`, `Source`, `Resource` | every signed-in learner |

Trust boundaries (MAP-03): browser -> server actions (session cookie + Zod schema + action budget);
server -> SQLite (Prisma, no raw SQL); nothing else crosses the boundary. There is no API, no
webhook, no third-party call at runtime.
