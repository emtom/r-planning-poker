# 0003. The local adapter uses Web Storage

- Status: Accepted
- Date: 2026-12-31

## Context

The first adapter must persist rooms and sync them between tabs, with no server. It must also handle two tabs that change the same room at the same time.

## Decision

- We store each room as JSON in `localStorage`, under `ppoker:room:<roomId>`, with a schema version.
- Other tabs learn about changes through the `storage` event. Tabs get no event for their own writes, so the adapter also notifies its own subscribers directly.
- Each change runs inside a Web Lock (`navigator.locks`) per room. The read, the change and the write are atomic across tabs.
- We store memberships in `sessionStorage`. Each tab is then a separate participant, so one person can test a full team in one browser.
- A codec checks each stored room. Invalid data counts as "room not found".

## Consequences

- Rooms survive reloads. No server or account is necessary.
- Rooms exist in one browser only. A link sent to another device opens "Room not found".
- A participant who closes a tab and opens the link again joins as a new participant. The host can remove the old seat.
- A server adapter should store memberships in `localStorage` instead.

## Alternatives considered

- **`BroadcastChannel`.** Rejected: the `storage` event gives the same result with one mechanism less.
- **IndexedDB.** Rejected: the data is small. IndexedDB adds an async API and more code for no gain.
