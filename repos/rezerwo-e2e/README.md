# Rezerwo E2E

End-to-end tests (Playwright) for the employee app and office manager dashboard. They run on sample data, so they do not need the API or .NET.

## Running the tests

The application is the inline copy at `../rezerwo-app`. Install its frontend packages there (`./setup.sh web` or `./setup.ps1 web`). Do not clone it alongside this project.

```sh
npm ci
npx playwright install chromium
npm test
```

The tests start the employee app on port 3000 and the dashboard on port 3001. If something is already running on either port, the tests use it; free the ports before running the tests or specify different ones.

| Variable | Default | Purpose |
|---|---|---|
| `REZERWO_WEB_DIR` | `../rezerwo-app/web` | Frontend directory |
| `REZERWO_BOOKING_PORT` | `3000` | Employee app port |
| `REZERWO_ADMIN_PORT` | `3001` | Dashboard port |
| `REZERWO_API_URL` | unset | API base URL for the `api` project; unset skips the API contract test |

Run a single project: `npm test -- --project booking` or `npm test -- --project admin`.

## Scenarios

### Booking — employee

1. Open `/` and check the room list and office filter.
2. Select a room and date, check the occupied time slots and create a booking.
3. Check the success message and `Moje rezerwacje` after connecting the API.

### Admin — office manager

1. Open `/` in the admin app and check the room and booking tables for the office.
2. Verify the schedules for rooms in Warsaw and Lisbon and the complete room list.
3. After connecting the API, verify that data is limited to the manager's office.

The automated scenarios cover the office filter and booking in `tests/booking.spec.ts`, and the headers and room list for both offices in `tests/admin-rooms.spec.ts`. Steps that require connecting the API are checked manually.

### API contract

`tests/api-rooms.spec.ts` checks the exact field set of `GET /rooms` against a running API.

```sh
REZERWO_API_URL=http://localhost:5078 npm test -- --project api
```
