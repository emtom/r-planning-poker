# Contributing

## Set up

Requirements: Node.js 22.19 or later, because Wrangler needs it (see [`.nvmrc`](../../.nvmrc)) and pnpm 10 (see `packageManager` in [`package.json`](../../package.json)).

```sh
pnpm install
pnpm run dev
```

Open <http://localhost:5173>. To test as more than one participant, open the room link in a second tab. Each tab is a separate participant.

## Scripts

| Script                  | What it does                                                |
| ----------------------- | ----------------------------------------------------------- |
| `pnpm run dev`          | Starts the Vite dev server.                                 |
| `pnpm run build`        | Checks types and builds to `dist/`.                         |
| `pnpm run preview`      | Serves the build from `dist/`.                              |
| `pnpm run typecheck`    | Runs the TypeScript compiler.                               |
| `pnpm run lint`         | Runs ESLint. Fails on any warning.                          |
| `pnpm run lint:fix`     | Fixes the lint problems that ESLint can fix.                |
| `pnpm run format`       | Formats all files with Prettier.                            |
| `pnpm run format:check` | Checks the format.                                          |
| `pnpm run check`        | Runs typecheck, lint and format check. Use before a commit. |

## Workflow

1. Create a branch from `main`: `feat/<short-name>`, `fix/<short-name>` or `docs/<short-name>`.
2. Make the change. Update the documents in the same change.
3. Run `pnpm run check` and `pnpm run build`.
4. Commit with a [Conventional Commits](https://www.conventionalcommits.org/) message, for example `feat(room): show vote progress`.
5. Open a pull request. Describe what changed and why.

## Definition of done

A change is done when all items are true:

- [ ] The change meets its requirement in [requirements.md](../product/requirements.md). The status there is current.
- [ ] `pnpm run check` and `pnpm run build` pass.
- [ ] The change works in the browser, in light and dark themes, at 320 px and on desktop.
- [ ] The screen passes the [accessibility checklist](../design/design-system.md#accessibility-checklist).
- [ ] A significant technical decision has an ADR.
- [ ] New dependencies have exact versions and a reason in the pull request.
- [ ] [CHANGELOG.md](../../CHANGELOG.md) has an entry under "Unreleased".

## Dependencies

- Add with an exact version: `pnpm add -E <package>@<version>`.
- pnpm refuses versions younger than 7 days (`minimumReleaseAge`). Pick an older version. Do not turn the guard off.
- Do not add TanStack libraries for now.
- Prefer the platform (Web APIs, CSS) over a new dependency.

## Tests

The project has no automated tests yet. This is a deliberate choice for the current stage. The domain functions in `src/domain` are pure, so tests are easy to add later. The first candidates are `applyCommand`, `summarizeRound` and the parsers in `validation.ts`.
