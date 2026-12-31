# AGENTS.md

Instructions for AI agents and human contributors. The full documents are in [`docs/`](docs/README.md). Read them before a non-trivial change.

## Project

Planning Poker: a lightweight estimation app for remote teams.

- Create a room (display name, role, deck type) and share its link.
- Participants join from the link with a display name, as voter or spectator.
- The room shows participant avatars, each with a card slot.
- Each voter picks a card. The vote stays hidden until the reveal.
- The **host** reveals the cards. Then the results show (average, consensus, distribution).
- The **host** starts a **new vote** to reset the round, and can remove participants.

Requirements with IDs: [`docs/product/requirements.md`](docs/product/requirements.md). Out-of-scope items: [`docs/product/vision.md`](docs/product/vision.md#non-goals). No feature creep.

## Current stage

Frontend only. The UI talks to the `RoomService` port. The local adapter stores rooms in `localStorage` and syncs tabs. A server adapter on Cloudflare Workers with Durable Objects is planned. See [ADR 0009](docs/architecture/decisions/0009-host-on-cloudflare-workers-with-durable-objects.md) and the [server adapter plan](docs/architecture/server-adapter-plan.md).

Next work: the server adapter. Follow the plan step by step. It has the protocol, the decisions, the owner steps and a status column. Update that column after each step.

## Tech stack

- **React 19** with the React Compiler. Do not hand-write memoization unless profiling proves it necessary.
- **Tailwind CSS v4** (via `@tailwindcss/vite`), latest conventions.
- **TypeScript** (strict, plus `noUncheckedIndexedAccess`).
- **Vite** for dev and build.
- **React Router** (`react-router`), client-side SPA only.
- **pnpm** package manager.
- **Cloudflare Workers with Durable Objects** for hosting, API and realtime (planned, [ADR 0009](docs/architecture/decisions/0009-host-on-cloudflare-workers-with-durable-objects.md)).

## Guidelines

### Architecture

- Dependencies point inward: features → port → domain. Features never import an adapter.
- Business rules live in `src/domain` as pure functions. Change a room only through `applyCommand`.
- Only `src/app/composition-root.ts` creates concrete services.
- Record significant decisions as ADRs in `docs/architecture/decisions`.

### Code

- Follow React best practices and SOLID principles. See [`docs/engineering/conventions.md`](docs/engineering/conventions.md).
- Small, single-responsibility components and hooks. Separate UI from state and logic.
- Type everything. No `any`. Model domain concepts explicitly (`Room`, `Participant`, `Card`, `Round`, `RoundState`).
- Keep side effects in hooks and services, not in render.
- Composition over inheritance. Depend on abstractions, not concretions.
- Use the `@/` import alias. No `../` imports.
- Responsive from 320 px. Accessible to WCAG 2.2 AA. Use the [accessibility checklist](docs/design/design-system.md#accessibility-checklist).

### Styling and theming

- Tailwind utility classes with the design tokens. No CSS modules unless unavoidable.
- Dark / light / system themes via the theme switcher. Default to system.

### Dependencies

- **Pin exact versions** in `package.json` (no `^` or `~`).
- Respect pnpm `minimumReleaseAge`. Pick an older version, do not bypass it.
- Avoid TanStack libraries for now.
- No third-party network requests (fonts, analytics, CDNs).

### Documentation

- Write prose in ASD-STE100 Simplified Technical English.
- Update requirements status, ADRs and `CHANGELOG.md` in the same change as the code.

### Constraints

- **Do not** add unit tests yet.
- Keep user-facing text minimal and clear. Use the [glossary](docs/product/glossary.md) terms.
- Run `pnpm run check` and `pnpm run build` before considering work done.
