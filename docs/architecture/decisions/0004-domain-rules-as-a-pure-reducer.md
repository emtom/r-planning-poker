# 0004. Domain rules as a pure reducer

- Status: Accepted
- Date: 2026-12-31

## Context

The rules of a round are simple but strict: only voters vote, only the host reveals, no reveal without votes. If each adapter and each component checked these rules, the rules would drift apart.

## Decision

We put all rules in one pure function: `applyCommand(room, command, now)` in [`commands.ts`](../../../src/domain/commands.ts). A command is a discriminated union (`RoomCommand`). A failed rule throws a `RoomRuleError` with a typed `violation`. The UI maps each violation to a message in [`error-messages.ts`](../../../src/features/shared/error-messages.ts).

Every adapter must use `applyCommand`. A server must use it too, as the authority.

## Consequences

- The rules are in one file and are easy to test when tests are added.
- The command shape maps directly to network messages.
- The UI can hide controls (for example, the reveal button for non-hosts), but the rules stay the real guard.

## Alternatives considered

- **Methods on a `Room` class.** Rejected: plain data is easier to serialize, compare and send over a network.
