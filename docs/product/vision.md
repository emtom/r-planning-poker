# Product vision

## Goal

Planning Poker is a lightweight estimation tool for remote teams. A team opens a room, each person picks a card in secret, and the host reveals all cards at the same time. The tool must be fast to start, clear to use and pleasant to look at.

## Problem

Many planning poker tools need accounts, show ads or ask for payment. They also collect more data than the task needs. A team that only wants to estimate a few stories must not need any of this.

## Users

| User      | Need                                                           |
| --------- | -------------------------------------------------------------- |
| Host      | Creates the room, shares the link and controls the round.      |
| Voter     | Joins from a link, picks a card and sees the result.           |
| Spectator | Watches the round without voting, for example a product owner. |

## Principles

1. **Zero friction.** No account, no install. A name is the only input.
2. **Focused.** The app does one flow well: create, join, vote, reveal, repeat.
3. **Private by default.** The app keeps only the display name. It sends no data to third parties.
4. **Accessible.** Every person can use the app with keyboard, screen reader or touch. The target is WCAG 2.2 level AA.
5. **Carefully built.** Each part of the code has one clear purpose and follows documented rules.

## Scope of version 1

- Create a room with a deck type (Fibonacci, T-shirt sizes or powers of 2).
- Share the room link.
- Join with a display name as a voter or a spectator.
- Vote in secret. Change or take back the vote before the reveal.
- The host reveals the cards and starts a new vote.
- The host removes participants.
- A result summary after each reveal: average, vote count, consensus and distribution.
- Rooms persist.
- Light, dark and system themes.

See [requirements](requirements.md) for the full list.

## Non-goals

These items are out of scope. Do not add them without a new decision.

- User accounts, sign-in or teams.
- Story lists, backlog import or issue tracker integration.
- Timers, chat, emoji reactions or video.
- Round history and analytics.
- Custom decks.
- Payment or ads.

## Current stage

The app is **frontend only**. A local adapter stores rooms in the browser and syncs tabs of the same browser. Real collaboration between devices needs a server adapter. The architecture is ready for it. See [ADR 0002](../architecture/decisions/0002-frontend-first-behind-a-room-service-port.md).
