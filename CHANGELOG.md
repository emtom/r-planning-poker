# Changelog

All notable changes to this project are in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). The project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- ADR 0009: host the app on Cloudflare Workers with Durable Objects.
- Server adapter plan: protocol, room object, remote adapter, CI and deployment.
- Server adapter plan: handoff guide, decisions with defaults, owner steps, step status, references.
- Cloudflare setup tutorial: concepts, account, API token, GitHub secrets, first deployment, day-to-day use.
- Server adapter tooling: Wrangler, the Cloudflare Vite plugin, `wrangler.jsonc`, Worker TypeScript config, `cf-typegen` and `deploy` scripts, `GET /api/health`.
- Worker with one Durable Object for each room: create, hello, join, commands, broadcast, retention alarm (30 days), participant tokens (stored as SHA-256 hashes).
- Shared protocol in `src/protocol`: message types and parsers for untrusted data.
- Room view: before the reveal, the server does not send the cards of others.
- Remote room service: one socket for each room, reconnect with backoff, "Reconnecting…" status.
- `room-full` rule: a room has 30 participants at most.
- `VITE_ROOM_SERVICE=local` keeps the local adapter for offline work.
- Join limit: a room accepts 10 joins a minute. The port has `RoomBusyError` for it.
- The server answers `server-error` when a message fails, and `token-revoked` for a token that is not valid. The remote adapter rejects a request with no reply after 10 seconds.
- Tabs of one browser share the membership and the token of a room, and follow changes from the other tabs.

### Changed

- ADR 0007 is superseded by ADR 0009.
- Open question 1 (hosting) in the requirements is closed.
- Node.js 22.19 or later is necessary (Wrangler).
- The room service port gives a `RoomView` to listeners, and has `watchConnection` and `RoomConnectionError`.
- `parseRoom` and `generateRoomId` moved into `src/domain`.
- The default room service is the remote adapter. Memberships are in `localStorage` with it.
- Room IDs have a 6-character random suffix (for example `sunny-otter-k7m2q9`), not 3 digits.
- `POST /api/rooms` refuses a body with no valid `Content-Length`.

## [0.1.0] - 2026-12-31

### Added

- Room service port with a local adapter: rooms persist in `localStorage` and sync between tabs.
- Domain layer with a pure command reducer, round summary and input parsers.
- Join flow with display name and role (voter or spectator).
- Deck choice at room creation: Fibonacci, T-shirt sizes, powers of 2.
- Host controls: reveal, new vote, remove participant.
- Result summary: average, vote count, consensus and distribution.
- Vote progress and screen reader announcements.
- Not-found and error pages, skip link and page titles.
- Documentation: vision, requirements, glossary, architecture, ADRs, design system, conventions, contributing.
- Tooling: strict TypeScript, type-aware ESLint, Prettier with Tailwind class sorting, EditorConfig.

### Changed

- The Nunito font is bundled. The app no longer calls Google Fonts.
- Imports use the `@/` alias.
- `react-router-dom` is replaced by `react-router`.
- Focus ring and light accent colors meet WCAG AA contrast.
- The theme switcher uses toggle buttons with `aria-pressed`.

### Removed

- Mock participants and mock votes.
