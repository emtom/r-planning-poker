# 0002. Frontend first, behind a room service port

- Status: Accepted
- Date: 2026-12-31

## Context

Real collaboration between devices needs a server. The hosting choice is still open (see [ADR 0007](0007-hosting-is-undecided.md)). We want a complete, usable product flow now, and we do not want to rewrite the UI when the server arrives.

## Decision

We build the frontend first. The UI depends only on the `RoomService` interface in [`room-service.ts`](../../../src/services/room-service.ts). The interface has four methods: `createRoom`, `joinRoom`, `execute` and `subscribe`. The interface is asynchronous and push-based, as a network service is.

The composition root ([`composition-root.ts`](../../../src/app/composition-root.ts)) is the only place that picks an adapter. The UI gets the services through React context.

## Consequences

- The full flow works today in one browser, with several tabs as participants.
- A server adapter replaces the local adapter in one file. Features and components do not change.
- The local adapter cannot sync between devices. FR-70 stays "Planned".

## Alternatives considered

- **Build the server now.** Rejected for now: the hosting is open, and a server adds operations work.
- **Mock data in the UI hooks.** Rejected: the old code did this. It hid the real data flow and had to be rewritten.
