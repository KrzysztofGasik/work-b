# Reports repository rules

Reports use only the Rezerwo application's SQLite schema.
Do not add dependencies on the application or read production databases.
Cover changes to reports with in-memory tests.

## Neighboring repositories

The three projects are inline copies in this checkout. Do not fetch or push an upstream Rezerwo repository.

- `rezerwo-app` - the application: .NET API (`api/`) and frontend (`web/`).
- `rezerwo-e2e` - end-to-end tests (Playwright) for the employee app and office manager dashboard.
- `rezerwo-reports` - office manager reports and metric definitions.

User-visible changes usually require checking the tests in `../rezerwo-e2e`. Do not refresh a local wiki snapshot.
