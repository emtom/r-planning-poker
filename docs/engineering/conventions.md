# Code conventions

These rules keep the code predictable. The linter and the formatter enforce most of them. Follow the others in review.

## Principles

- **Single responsibility.** One component, hook or module does one thing. Split a file when its description needs "and".
- **Dependency inversion.** Features depend on interfaces (`RoomService`, `MembershipStore`, `ProfileStore`). Only [`composition-root.ts`](../../src/app/composition-root.ts) creates concrete classes.
- **Pure domain.** Business rules live in `src/domain` as pure functions. No React, no storage, no network, no `Date.now()`.
- **UI apart from logic.** Components render. Hooks hold state and side effects. Domain functions decide.
- **Composition over configuration.** Pass children and render slots (for example `center` in `ParticipantsBoard`) instead of many flags.

## TypeScript

- No `any`. Use `unknown` for untrusted data and narrow it with a type guard.
- Model domain concepts with explicit types: `Room`, `Participant`, `Card`, `RoundState`.
- Use branded types for IDs (`RoomId`, `ParticipantId`). Create them only in parsers and factories.
- Use discriminated unions for states and commands (`RoomSession`, `RoomCommand`). End a `switch` without `default`, so the compiler finds missing cases.
- Use `interface` for object shapes and `type` for unions.
- Use `import type` for type-only imports.

## React

- Function components only. Name the props interface `<Component>Props`.
- One exported component per file. The file name is the component name (`RoomView.tsx`).
- Hooks start with `use` and live in a file of the same name (`useRoomSession.ts`).
- The React Compiler does memoization. Do not write `useMemo`, `useCallback` or `memo`.
- Do not pass a promise to an event prop. Use `useAsyncAction`, or call `void promise` with error handling.
- Keep side effects in `useEffect` or in event handlers, never in render.
- Use a `key` to reset state when an identity changes (see `RoomRoute`).

## Files and names

| Kind                   | Case       | Example               |
| ---------------------- | ---------- | --------------------- |
| Component              | PascalCase | `ParticipantSeat.tsx` |
| Hook                   | camelCase  | `useRoomActions.ts`   |
| Module (non-component) | kebab-case | `room-service.ts`     |
| Folder                 | kebab-case | `features/room`       |

- Imports across folders use the `@/` alias: `import { cn } from "@/lib/cn";`.
- Do not create barrel files (`index.ts` that only re-export). They hide the real dependency graph.
- Put a short doc comment on each exported function, type and component. Say **why**, not what the code repeats.

## Styling

- Use Tailwind utilities with the design tokens (`bg-surface`, `text-muted-foreground`). Do not write raw colors in components.
- Merge conditional classes with `cn()`. Prettier sorts the classes.
- Keep component styles in the component. Add CSS to `index.css` only for tokens and base rules.

## Errors

- The domain throws `RoomRuleError` with a typed `violation`. Services throw `RoomNotFoundError`.
- The UI shows a message from `describeError()`. Never show a raw error message to the user.
- Code that reads storage or URLs must handle bad data without a crash.

## User-facing text

- Keep text short and clear. Use the terms from the [glossary](../product/glossary.md).
- Use sentence case for headings and buttons ("Create room", not "Create Room").
- Write the text in the component. Add an i18n library only when a second language is a requirement.
