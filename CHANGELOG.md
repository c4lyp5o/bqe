# Changelog

All notable changes to this project are documented here.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) · Versioning: [SemVer](https://semver.org/).

## [Unreleased]

### Changed
- Removed the unused `@elysiajs/static` package.

## [3.0.0] - 2027-01-01

### Upgrading
- **One port.** Live updates moved from `WS_PORT` (5001) to the app's own port. Remove `WS_PORT` and the second published port or proxy route.
- **Build arguments are gone.** `VITE_WS_URL` and `VITE_APP_URL` are no longer read: the app uses the address it is opened at.
- **Database name.** New installs use `/data/bqe.sqlite`. An existing `/data/bqe.db` keeps being used, with a line in the log. To move it, stop bqe and rename `bqe.db` to `bqe.sqlite`, along with `bqe.db-wal` and `bqe.db-shm` if they exist.
- **From source**, the API now listens on 5000 instead of 3000.

### Added
- Logs in `/data/logs/bqe.log`, and `DATA_DIR` for all state.
- Light and dark themes, in the look shared by the ez apps.
- The ticket page says when it is your turn.
- `compose.example.yml`, `DEVELOPER.md` and `AGENTS.md`.

### Changed
- Dependencies updated, including concurrently 10.
- Development images are published as `:development`.
- Fonts are part of the app instead of loaded from Google.

### Fixed
- Live updates did not work in the published image: the browser connected to port 3001, the server listened on 5001.
- A new ticket no longer resets a facility name you are typing.
- An image built from a checkout no longer contains its local database.

## [2.0.0] - 2026-11-02

### Added
- Backend split into routes / services / models with a realtime socket.io holder.
- Dark emerald frontend design system; improved API error handling.
- Backend service unit tests and an end-to-end test.
- Backend now serves the built frontend (with SPA fallback) from `CLIENT_DIR`.
- GitHub Actions: CI (tests, lint, build) and Docker image publish to GHCR.
- `CHANGELOG.md`, rewritten `README.md`, MIT license.

### Changed
- Dockerfile: lockfile-based installs, `VITE_WS_URL` / `VITE_APP_URL` build args,
  `/data` volume for SQLite, non-root user, healthcheck, exposes HTTP (5000) and WS (5001).
- Frontend WebSocket URL and TV join-QR URL default to the current host instead of `localhost`.
- Branch model: `master` (releases) and `development`.

## [1.0.0]
- Initial release.
