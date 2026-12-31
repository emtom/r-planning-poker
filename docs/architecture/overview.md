# Architecture overview

Planning Poker is a single-page app (SPA). It uses React 19, TypeScript, Tailwind CSS v4 and Vite. The app uses the ports-and-adapters pattern: the UI talks to an interface, and a separate adapter does the storage and sync work.

## Layers

```mermaid
flowchart TD
  UI["Features and components<br/>src/features, src/components"]
  Hooks["Feature hooks<br/>useRoomSession, useRoomActions"]
  Port["Room service port<br/>src/services/room-service.ts"]
  Local["Local adapter<br/>src/services/local"]
  Server["Server adapter<br/>(planned)"]
  Domain["Domain<br/>src/domain"]
  Root["Composition root<br/>src/app/composition-root.ts"]

  UI --> Hooks --> Port
  Local -. implements .-> Port
  Server -. implements .-> Port
  Local --> Domain
  Server --> Domain
  UI --> Domain
  Root --> Local
```

| Layer            | Folder                 | Knows about              | Must not know about         |
| ---------------- | ---------------------- | ------------------------ | --------------------------- |
| Domain           | `src/domain`           | Nothing else             | React, storage, network, UI |
| Services (port)  | `src/services/*.ts`    | Domain                   | React, adapters             |
| Adapters         | `src/services/local`   | Domain, port, `lib`      | React                       |
| App              | `src/app`              | Everything (wiring only) | Business rules              |
| Features         | `src/features`         | Domain, port, components | Adapters                    |
| Components       | `src/components`       | `lib`, domain types      | Features, services          |
| Shared utilities | `src/lib`, `src/hooks` | Nothing app-specific     | Features                    |

The rule is simple: **dependencies point inward**, toward the domain. Only the composition root picks an adapter.

## Folder structure

```text
src/
├── app/                  # Wiring: App, router, paths, composition root, services context
├── domain/               # Pure model and rules: room, decks, commands, summary, validation
├── services/             # Room service port, room IDs, membership and profile stores
│   └── local/            # Local adapter: Web Storage, storage events, Web Locks
├── features/             # One folder per screen or flow
│   ├── home/             # Start page: create and join forms
│   ├── room/             # Room page: session, board, deck, results
│   ├── shared/           # Parts used by more than one feature
│   └── errors/           # Not-found and error pages
├── components/           # Reusable, feature-free UI
│   ├── ui/               # Buttons, fields, cards, avatars, icons
│   ├── layout/           # Page shell
│   ├── theme/            # Theme provider and switcher
│   └── brand/            # Logo
├── hooks/                # Generic React hooks
├── lib/                  # Generic helpers: class names, safe storage, storage keys
├── index.css             # Tailwind entry and design tokens
└── main.tsx              # Entry point
```

## Domain model

```mermaid
classDiagram
  class Room {
    RoomId id
    DeckType deckType
    ParticipantId hostId
    Participant[] participants
    Round round
    Timestamp createdAt
    Timestamp updatedAt
  }
  class Participant {
    ParticipantId id
    string name
    ParticipantRole role
    Timestamp joinedAt
  }
  class Round {
    RoundState state
    votes: ParticipantId → Card
  }
  Room "1" *-- "1..*" Participant
  Room "1" *-- "1" Round
```

- `RoomId` and `ParticipantId` are branded types. The compiler does not let code mix them with plain strings.
- `applyCommand(room, command, now)` in [`commands.ts`](../../src/domain/commands.ts) is the only way to change a room. It is a pure function. It throws a `RoomRuleError` when a rule fails.
- `summarizeRound(room)` in [`summary.ts`](../../src/domain/summary.ts) calculates the result summary.
- The parsers in [`validation.ts`](../../src/domain/validation.ts) turn raw input into domain values.

## Data flow

A vote goes through these steps:

```mermaid
sequenceDiagram
  actor Voter
  participant Deck as VotingDeck
  participant Actions as useRoomActions
  participant Service as RoomService (local adapter)
  participant Domain as applyCommand
  participant Storage as localStorage
  participant Other as Other tabs

  Voter->>Deck: Click card "5"
  Deck->>Actions: vote("5")
  Actions->>Service: execute(roomId, {type: "vote", ...})
  Service->>Service: Get Web Lock for the room
  Service->>Storage: Read room
  Service->>Domain: applyCommand(room, command)
  Domain-->>Service: Next room (or RoomRuleError)
  Service->>Storage: Write room
  Service-->>Actions: Notify subscribers in this tab
  Storage-->>Other: "storage" event
  Other->>Other: Notify subscribers, render
```

The UI never changes its own copy of the room. It sends a command and renders the room the service gives back. This keeps all tabs, and later all devices, in one state.

## Room session states

`useRoomSession` turns the room and the membership into one of four states. `RoomPage` shows one screen per state.

| State     | Condition                             | Screen                          |
| --------- | ------------------------------------- | ------------------------------- |
| `loading` | The service has not answered yet.     | Spinner                         |
| `missing` | The room does not exist.              | "Room not found"                |
| `guest`   | This browser has no seat in the room. | Join form (with removal notice) |
| `member`  | This browser has a seat in the room.  | Board, deck or results          |

## Persistence

| Data              | Storage          | Key                          | Why                                         |
| ----------------- | ---------------- | ---------------------------- | ------------------------------------------- |
| Rooms             | `localStorage`   | `ppoker:room:<roomId>`       | Persist across reloads and tabs.            |
| Membership        | `sessionStorage` | `ppoker:membership:<roomId>` | One participant per tab, for local testing. |
| Last display name | `localStorage`   | `ppoker:display-name`        | Fill in forms.                              |
| Theme             | `localStorage`   | `ppoker-theme`               | Read before first paint by `index.html`.    |

All keys are in [`storage-keys.ts`](../../src/lib/storage-keys.ts). Stored rooms have a schema version. [`room-codec.ts`](../../src/services/local/room-codec.ts) checks each stored room before use.

## How to add a server adapter

The chosen host is Cloudflare Workers with Durable Objects ([ADR 0009](decisions/0009-host-on-cloudflare-workers-with-durable-objects.md)). The design and the steps are in the [server adapter plan](server-adapter-plan.md). The general steps are:

1. Create `src/services/remote/remote-room-service.ts`. Implement `RoomService`.
2. On the server, use `applyCommand` from `src/domain` to apply commands. Move `src/domain` to a shared package if the server is a separate project.
3. Deliver the updated room to subscribers before `joinRoom` and `execute` resolve.
4. In [`composition-root.ts`](../../src/app/composition-root.ts), use the new adapter. Use `localStorage` for memberships.
5. Write an ADR for the transport and hosting choice.

No feature or component needs to change.

## Routing

| Path            | Screen                                 |
| --------------- | -------------------------------------- |
| `/`             | Start page: create a room or join one. |
| `/room/:roomId` | Room page.                             |
| `*`             | Page not found.                        |

Build paths with the helpers in [`paths.ts`](../../src/app/paths.ts). A route error shows `RouteErrorPage`.
