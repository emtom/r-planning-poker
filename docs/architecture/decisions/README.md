# Architecture decision records

An architecture decision record (ADR) explains one significant decision: the context, the decision and its consequences.

## Rules

- Copy [`0000-template.md`](0000-template.md) and use the next free number.
- Keep the status current: `Proposed`, `Accepted`, `Superseded by ADR NNNN` or `Rejected`.
- Do not edit the decision of an accepted ADR. Write a new ADR that supersedes it.

## Index

| ADR                                                             | Title                                           | Status                 |
| --------------------------------------------------------------- | ----------------------------------------------- | ---------------------- |
| [0001](0001-record-architecture-decisions.md)                   | Record architecture decisions                   | Accepted               |
| [0002](0002-frontend-first-behind-a-room-service-port.md)       | Frontend first, behind a room service port      | Accepted               |
| [0003](0003-local-adapter-uses-web-storage.md)                  | The local adapter uses Web Storage              | Accepted               |
| [0004](0004-domain-rules-as-a-pure-reducer.md)                  | Domain rules as a pure reducer                  | Accepted               |
| [0005](0005-rooms-persist.md)                                   | Rooms persist                                   | Accepted               |
| [0006](0006-no-third-party-requests.md)                         | No third-party requests                         | Accepted               |
| [0007](0007-hosting-is-undecided.md)                            | Hosting is undecided                            | Superseded by ADR 0009 |
| [0008](0008-strict-tooling-and-pinned-dependencies.md)          | Strict tooling and pinned dependencies          | Accepted               |
| [0009](0009-host-on-cloudflare-workers-with-durable-objects.md) | Host on Cloudflare Workers with Durable Objects | Accepted               |
