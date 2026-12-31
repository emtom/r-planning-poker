# Planning Poker

A lightweight planning poker app for remote teams. Create a room, share the link, vote in secret, and reveal all cards at once. No account, no ads, no tracking.

## Features

- Create a room with a Fibonacci, T-shirt or powers-of-2 deck.
- Join from a link with a display name, as a voter or a spectator.
- Vote in secret. Change or take back the vote until the reveal.
- The host reveals the cards, starts a new vote and removes participants.
- Results after each reveal: average, vote count, consensus and distribution.
- Rooms persist across reloads.
- Light, dark and system themes. Keyboard and screen reader support (WCAG 2.2 AA target).

> **Current stage:** frontend only. Rooms live in the browser and sync between tabs of the same browser. Sync between devices needs the planned server adapter. See [ADR 0002](docs/architecture/decisions/0002-frontend-first-behind-a-room-service-port.md).

## Quick start

Requirements: Node.js 20.19 or later and pnpm 10.

```sh
pnpm install
pnpm run dev
```

Open <http://localhost:5173>. Open the room link in a second tab to join as a second participant.

## Scripts

| Script            | What it does                           |
| ----------------- | -------------------------------------- |
| `pnpm run dev`    | Starts the dev server.                 |
| `pnpm run build`  | Checks types and builds to `dist/`.    |
| `pnpm run check`  | Runs typecheck, lint and format check. |
| `pnpm run format` | Formats all files.                     |

See [contributing](docs/engineering/contributing.md) for the full list.

## Tech stack

| Area     | Choice                                |
| -------- | ------------------------------------- |
| UI       | React 19 with the React Compiler      |
| Language | TypeScript (strict)                   |
| Styling  | Tailwind CSS v4                       |
| Build    | Vite                                  |
| Routing  | React Router (SPA mode)               |
| Quality  | ESLint (type-aware, strict), Prettier |

## Documentation

| Document                                           | Content                                    |
| -------------------------------------------------- | ------------------------------------------ |
| [Vision](docs/product/vision.md)                   | Goal, users, scope and non-goals           |
| [Requirements](docs/product/requirements.md)       | Functional and non-functional requirements |
| [Glossary](docs/product/glossary.md)               | Domain terms                               |
| [Architecture](docs/architecture/overview.md)      | Layers, data flow, how to add a backend    |
| [Decisions](docs/architecture/decisions/README.md) | Architecture decision records              |
| [Design system](docs/design/design-system.md)      | Tokens, components, accessibility          |
| [Conventions](docs/engineering/conventions.md)     | Code rules                                 |
| [Contributing](docs/engineering/contributing.md)   | Workflow and definition of done            |

## Project structure

```text
docs/            Product, architecture, design and engineering documents
public/          Static files
src/app/         Wiring: router, paths, composition root
src/domain/      Pure model and rules
src/services/    Room service port and adapters
src/features/    Screens and flows
src/components/  Reusable UI
src/hooks/       Generic hooks
src/lib/         Generic helpers
```

## Deployment

The build in `dist/` is a static site. Serve it from any static host. The host must return `index.html` for unknown paths, because the app uses client-side routing. The production host is not chosen yet ([ADR 0007](docs/architecture/decisions/0007-hosting-is-undecided.md)).
