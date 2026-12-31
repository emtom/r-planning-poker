# Requirements

This document lists what the app must do (functional) and how well it must do it (non-functional). Each requirement has a stable ID. "Must" means mandatory. "Should" means recommended.

Status values: **Done** (built and checked), **Partial** (built with a known limit), **Planned** (not built).

## Functional requirements

### Rooms

| ID    | Requirement                                                                                   | Status  |
| ----- | --------------------------------------------------------------------------------------------- | ------- |
| FR-01 | A user must be able to create a room. The user enters a display name, a role and a deck type. | Done    |
| FR-02 | The creator of a room must become its host.                                                   | Done    |
| FR-03 | The app must give each room a unique, human-readable room ID.                                 | Done    |
| FR-04 | A participant must be able to copy the invite link with one action.                           | Done    |
| FR-05 | Rooms must persist. A reload must not lose the room, the votes or the membership.             | Partial |
| FR-06 | The app must show "Room not found" for an unknown or malformed room ID.                       | Done    |

FR-05 limit: the local adapter persists rooms in one browser only. See [ADR 0003](../architecture/decisions/0003-local-adapter-uses-web-storage.md).

### Joining

| ID    | Requirement                                                                                  | Status |
| ----- | -------------------------------------------------------------------------------------------- | ------ |
| FR-10 | A user who opens an invite link must enter a display name and a role before the room shows.  | Done   |
| FR-11 | A user must be able to open a room from the start page with a room ID or a full invite link. | Done   |
| FR-12 | The display name must have 1 to 30 characters after the app trims spaces.                    | Done   |
| FR-13 | The app should fill in the last display name used in this browser.                           | Done   |

### Voting

| ID    | Requirement                                                                               | Status |
| ----- | ----------------------------------------------------------------------------------------- | ------ |
| FR-20 | A voter must be able to pick one card from the room's deck.                               | Done   |
| FR-21 | A voter must be able to change the vote, or take it back, until the reveal.               | Done   |
| FR-22 | Before the reveal, other participants must see only whether a person voted, not the card. | Done   |
| FR-23 | A voter must always see the own card.                                                     | Done   |
| FR-24 | The room must show how many voters have voted, for example "3 of 5 voted".                | Done   |
| FR-25 | A spectator must not be able to vote.                                                     | Done   |

### Round control (host)

| ID    | Requirement                                                                                                    | Status |
| ----- | -------------------------------------------------------------------------------------------------------------- | ------ |
| FR-30 | Only the host must be able to reveal the cards.                                                                | Done   |
| FR-31 | The host must not be able to reveal when there are no votes.                                                   | Done   |
| FR-32 | Only the host must be able to start a new vote. A new vote clears all votes.                                   | Done   |
| FR-33 | Only the host must be able to remove a participant. The host cannot remove the host.                           | Done   |
| FR-34 | A removed participant must see a message and must be able to join again.                                       | Done   |
| FR-35 | Participants who are not the host must see what the round waits for, for example "Waiting for Alex to reveal". | Done   |

### Results

| ID    | Requirement                                                                                                      | Status |
| ----- | ---------------------------------------------------------------------------------------------------------------- | ------ |
| FR-40 | After the reveal, the app must show the average of the numeric votes. Special cards are not part of the average. | Done   |
| FR-41 | After the reveal, the app must show the number of votes per card, in deck order.                                 | Done   |
| FR-42 | After the reveal, the app must show consensus when at least two votes exist and all have the same card.          | Done   |
| FR-43 | When no vote is numeric (for example T-shirt sizes), the average must show "–".                                  | Done   |

### Decks

| ID    | Requirement                                                                     | Status |
| ----- | ------------------------------------------------------------------------------- | ------ |
| FR-50 | The app must offer these deck types: Fibonacci, T-shirt sizes and powers of 2.  | Done   |
| FR-51 | Each deck must end with the special cards `?` (unsure) and `☕` (need a break). | Done   |
| FR-52 | The deck type must not change after the room is created.                        | Done   |

| Deck type     | Cards                           |
| ------------- | ------------------------------- |
| Fibonacci     | 0, 1, 2, 3, 5, 8, 13, 21, ?, ☕ |
| T-shirt sizes | XS, S, M, L, XL, ?, ☕          |
| Powers of 2   | 0, 1, 2, 4, 8, 16, 32, ?, ☕    |

### General

| ID    | Requirement                                                                                   | Status  |
| ----- | --------------------------------------------------------------------------------------------- | ------- |
| FR-60 | The app must offer light, dark and system themes. The default is system. The choice persists. | Done    |
| FR-61 | The app must show "Page not found" for unknown paths.                                         | Done    |
| FR-62 | The app must show a recovery page when a page fails to render.                                | Done    |
| FR-70 | Participants on different devices must see the same room live.                                | Planned |

FR-70 needs a server adapter. See [ADR 0002](../architecture/decisions/0002-frontend-first-behind-a-room-service-port.md).

## Non-functional requirements

### Accessibility

| ID     | Requirement                                                                                                   |
| ------ | ------------------------------------------------------------------------------------------------------------- |
| NFR-01 | The app must meet WCAG 2.2 level AA.                                                                          |
| NFR-02 | All actions must work with the keyboard only. Focus must always be visible (contrast of 3:1 or more).         |
| NFR-03 | Text must have a contrast of 4.5:1 or more. Large text and UI parts must have 3:1 or more. Both themes apply. |
| NFR-04 | Screen readers must announce each participant's vote state and the vote progress.                             |
| NFR-05 | Animations must respect `prefers-reduced-motion`.                                                             |
| NFR-06 | Each page must have a unique title and one `h1` heading.                                                      |

### Responsiveness and browsers

| ID     | Requirement                                                                                   |
| ------ | --------------------------------------------------------------------------------------------- |
| NFR-10 | The layout must work from 320 px wide to large desktop screens, without horizontal scrolling. |
| NFR-11 | Touch targets should be 24 × 24 CSS px or larger.                                             |
| NFR-12 | The app must support the last two versions of Chrome, Edge, Firefox and Safari.               |

### Performance

| ID     | Requirement                                                           |
| ------ | --------------------------------------------------------------------- |
| NFR-20 | The JavaScript bundle must stay below 120 kB gzip.                    |
| NFR-21 | A local action (vote, reveal) must update the UI in less than 100 ms. |

### Privacy and security

| ID     | Requirement                                                                                 |
| ------ | ------------------------------------------------------------------------------------------- |
| NFR-30 | The app must not send requests to third parties. This includes fonts, analytics and CDNs.   |
| NFR-31 | The app must store only the display name, the theme, the memberships, the participant tokens and the rooms. |
| NFR-32 | The app must treat all stored and URL data as untrusted. It must check the data before use. |
| NFR-33 | The app must not render user input as HTML.                                                 |
| NFR-34 | Room IDs are not secrets. The documents and the UI must not claim that a room is private.   |

### Reliability

| ID     | Requirement                                                                                       |
| ------ | ------------------------------------------------------------------------------------------------- |
| NFR-40 | Corrupt or old stored data must not crash the app. The app must treat such a room as not found.   |
| NFR-41 | The app must keep working when the browser blocks Web Storage. It works then without persistence. |
| NFR-42 | Two tabs that change the same room at the same time must not lose a change.                       |

### Maintainability

| ID     | Requirement                                                                                       |
| ------ | ------------------------------------------------------------------------------------------------- |
| NFR-50 | TypeScript must run in strict mode. The code must not use `any`.                                  |
| NFR-51 | `pnpm run check` (types, lint, format) must pass with zero warnings before each merge.            |
| NFR-52 | The UI must depend on the `RoomService` port only, never on an adapter.                           |
| NFR-53 | Domain rules must live in pure functions in `src/domain`, without React, storage or network code. |
| NFR-54 | Dependencies must have exact versions.                                                            |

## Open questions

These questions need a decision before the server adapter is built.

1. **Hosting.** Decided: Cloudflare Workers with Durable Objects. See [ADR 0009](../architecture/decisions/0009-host-on-cloudflare-workers-with-durable-objects.md).
2. **Room retention.** How long does a server keep an inactive room? Proposal: 30 days after the last change.
3. **Host handover.** What happens when the host leaves for good? Proposal: the host can pass the role to another participant.
4. **Presence.** Must the room show who is online now? Proposal: yes, with the server adapter.
5. **Room size limit.** What is the maximum number of participants? Proposal: 30.
