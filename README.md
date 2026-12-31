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

> **Current stage:** frontend only. Rooms live in the browser and sync between tabs of the same browser. Sync between devices needs the server adapter. It will run on Cloudflare Workers with Durable Objects. See [ADR 0009](docs/architecture/decisions/0009-host-on-cloudflare-workers-with-durable-objects.md) and the [server adapter plan](docs/architecture/server-adapter-plan.md).

## Quick start

Requirements: Node.js 22.19 or later (Wrangler needs it) and pnpm 10.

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

| Area     | Choice                                           |
| -------- | ------------------------------------------------ |
| UI       | React 19 with the React Compiler                 |
| Language | TypeScript (strict)                              |
| Styling  | Tailwind CSS v4                                  |
| Build    | Vite                                             |
| Routing  | React Router (SPA mode)                          |
| Quality  | ESLint (type-aware, strict), Prettier            |
| Hosting  | Cloudflare Workers and Durable Objects (planned) |

## Documentation

| Document                                                 | Content                                    |
| -------------------------------------------------------- | ------------------------------------------ |
| [Vision](docs/product/vision.md)                         | Goal, users, scope and non-goals           |
| [Requirements](docs/product/requirements.md)             | Functional and non-functional requirements |
| [Glossary](docs/product/glossary.md)                     | Domain terms                               |
| [Architecture](docs/architecture/overview.md)            | Layers, data flow, how to add a backend    |
| [Decisions](docs/architecture/decisions/README.md)       | Architecture decision records              |
| [Design system](docs/design/design-system.md)            | Tokens, components, accessibility          |
| [Conventions](docs/engineering/conventions.md)           | Code rules                                 |
| [Contributing](docs/engineering/contributing.md)         | Workflow and definition of done            |
| [Cloudflare setup](docs/engineering/cloudflare-setup.md) | Account, token, secrets, first deployment  |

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

The app will run on Cloudflare Workers, on the Free plan. One Worker serves the SPA and the API. GitHub Actions deploys each push to `main`. This is not built yet. See [ADR 0009](docs/architecture/decisions/0009-host-on-cloudflare-workers-with-durable-objects.md) and the [server adapter plan](docs/architecture/server-adapter-plan.md). The [Cloudflare setup tutorial](docs/engineering/cloudflare-setup.md) lists the steps outside the code.
