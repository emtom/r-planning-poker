# 0007. Hosting is undecided

- Status: Superseded by ADR 0009
- Date: 2026-12-31

## Context

The app is frontend only today (see [ADR 0002](0002-frontend-first-behind-a-room-service-port.md)). The static build in `dist/` can run on any static host. The server adapter needs a decision on where the backend runs.

## Options

| Option                                     | For                                                 | Against                                    |
| ------------------------------------------ | --------------------------------------------------- | ------------------------------------------ |
| Node WebSocket server in Docker            | No lock-in. One image for SPA and API. Simple code. | We run and patch the server.               |
| Cloudflare Workers with Durable Objects    | One object per room fits the model. Scales. Cheap.  | Vendor lock-in. Different runtime.         |
| Managed real-time service (Supabase, etc.) | Least code.                                         | External account. Data leaves our control. |

## Decision

No decision yet. The static build must stay host-neutral until this ADR is accepted:

- No host-specific configuration in the repository.
- The host must serve `index.html` for all unknown paths (SPA fallback).

## Next step

Decide the option, then write the server adapter and a new ADR for the transport.
