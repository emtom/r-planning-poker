# Changelog

All notable changes to this project are in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). The project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- ADR 0009: host the app on Cloudflare Workers with Durable Objects.
- Server adapter plan: protocol, room object, remote adapter, CI and deployment.
- Server adapter plan: handoff guide, decisions with defaults, owner steps, step status, references.
- Cloudflare setup tutorial: concepts, account, API token, GitHub secrets, first deployment, day-to-day use.

### Changed

- ADR 0007 is superseded by ADR 0009.
- Open question 1 (hosting) in the requirements is closed.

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
