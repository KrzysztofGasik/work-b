# Repository rules

- Document changes in English and do not add secrets or databases.
- Run tests with `npm test` after installing Chromium.
- Keep the `booking` and `admin` projects separate, as well as ports 3000 and 3001.
- Do not implement domain changes in this repository.

## Neighboring repositories

The three projects are inline copies in this checkout. Do not fetch or push an upstream Rezerwo repository.

- `rezerwo-app` - the application: .NET API (`api/`) and frontend (`web/`).
- `rezerwo-e2e` - end-to-end tests (Playwright) for the employee app and office manager dashboard.
- `rezerwo-reports` - office manager reports and metric definitions.

User-visible changes usually require checking the tests in this project. Do not refresh a local wiki snapshot.
