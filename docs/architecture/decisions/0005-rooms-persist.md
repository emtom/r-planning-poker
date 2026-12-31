# 0005. Rooms persist

- Status: Accepted
- Date: 2026-12-31

## Context

The product owner chose persistent rooms. A team must be able to reload the page, or come back later, and find the room as it was.

## Decision

Rooms persist with all participants and the current round. The app has no user accounts. Identity is a random participant ID per room, kept in the browser.

## Consequences

- The local adapter keeps rooms in `localStorage` with no expiry.
- A server adapter needs a database and a retention rule. The retention period is an open question in the [requirements](../../product/requirements.md#open-questions).
- The app does not keep round history. Each new vote clears the previous votes.
