# Credentials (SEC-08)

| Credential | Scope | Owner | Rotation |
| --- | --- | --- | --- |
| `SESSION_SECRET` | signs session cookies for this app only | Mohamed | regenerate with `openssl rand -hex 32` and redeploy; every session ends |
| GitHub push token | `MODonga/masar` only, contents:write | Mohamed | kept in the vault, not in the repo; the file is deleted after each push |
| SQLite file | local file, no server credentials | Mohamed | not applicable |

No database user, no cloud key, no third-party API key exists in this project.
