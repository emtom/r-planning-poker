# 0009. Host on Cloudflare Workers with Durable Objects

- Status: Accepted
- Date: 2026-12-31
- Supersedes: [ADR 0007](0007-hosting-is-undecided.md)

## Context

FR-70 needs live sync between devices. FR-05 needs rooms that persist outside one browser. Both need a server adapter and a place to run it (see [ADR 0007](0007-hosting-is-undecided.md)).

These forces act on the decision:

- **Cost.** The app is a showcase. People use it rarely and lightly. Hosting must be free, with no payment card.
- **Idle behaviour.** The host must not pause, delete or reclaim the app when nobody uses it for weeks.
- **Server authority.** The server must apply each command with `applyCommand` ([ADR 0004](0004-domain-rules-as-a-pure-reducer.md)). Clients must not write to the database directly.
- **Hidden votes.** Before the reveal, a client must not receive the cards of other participants (FR-22). Only server code can remove them.
- **Shared code.** A TypeScript server can use `src/domain` without changes.
- **No third parties.** The app sends no requests to third-party hosts ([ADR 0006](0006-no-third-party-requests.md)).
- **Learning value.** The project is also a way to learn a new technology.

## Decision

We host the SPA and the API on **Cloudflare Workers**, on the Free plan.

- **SPA.** The Worker serves the Vite build as static assets. Unknown paths return `index.html` (SPA fallback).
- **API.** One Worker handles the paths under `/api/`. The SPA and the API share one origin.
- **One Durable Object per room.** `idFromName(roomId)` always finds the same object for a room ID. The object handles one event at a time, so commands on one room cannot run in parallel.
- **Storage.** Each object keeps its room in its own SQLite storage, as JSON with a schema version. It also keeps a hash of each participant token.
- **Transport.** Clients use a WebSocket for live updates and commands. The object uses the WebSocket Hibernation API, so idle sockets cost nothing. After each change, the object sends each socket a full room snapshot, with hidden votes removed for that viewer. Room creation uses one HTTP request.
- **Identity.** The server gives each participant a random secret token. A socket sends the token to prove which participant it is. The server takes the actor of a command from the socket, not from the command data.
- **Retention.** A Durable Object alarm deletes a room after a period with no change. The period is the answer to [open question 2](../../product/requirements.md#open-questions).
- **Repository and deployment.** All code stays in one GitHub repository. GitHub Actions deploys with `cloudflare/wrangler-action`.
- **Local development.** `@cloudflare/vite-plugin` runs the Worker and the Durable Objects inside the Vite dev server.

The design details are in the [server adapter plan](../server-adapter-plan.md).

### Free plan facts

We checked these facts on 2026-12-31. Check them again before you depend on a limit.

| Fact                     | Value                                                             |
| ------------------------ | ----------------------------------------------------------------- |
| Payment card             | Not necessary                                                     |
| Charges                  | None on the Free plan. A call over a limit fails with an error.   |
| Requests                 | 100,000 a day, reset at 00:00 UTC                                 |
| Incoming socket messages | 20 messages count as 1 request. Outgoing messages are free.       |
| Idle sockets             | No cost when the object hibernates                                |
| Storage                  | 5 GB for each account, 1 GB for each object, SQLite-backed only   |
| Idle app                 | Not paused and not deleted                                        |
| URL                      | `<worker>.<subdomain>.workers.dev`, free. A custom domain is not. |

## Consequences

Easier:

- One vendor, one deployment and one origin. The app needs no CORS, and ADR 0006 stays true.
- The object handles one event at a time, so the server needs no locks. This keeps NFR-42 true across devices.
- An idle app costs nothing and starts in milliseconds.
- The server uses `applyCommand` and the parsers from `src/domain` unchanged.

Harder:

- **Lock-in.** Only Cloudflare has the Durable Object API. To limit this, the Worker code stays thin around `src/domain` and the shared protocol. The `RoomService` port keeps the UI free of Cloudflare code.
- **Runtime.** Workers run on `workerd`, not Node. Some npm packages do not work there.
- **Daily limits.** Over a Free plan limit, the API fails until 00:00 UTC. This is a hard stop with no bill.
- **One participant for each browser.** The remote adapter keeps memberships in `localStorage`. To test a team, use several browsers or private windows.
- **Host-specific configuration.** The repository gets `wrangler.jsonc`. This ends the "host-neutral build" rule of ADR 0007.
- **Previews.** Version URLs and preview URLs do not work for Workers that have Durable Objects. Worker Previews (open beta since 2026-09) can give each branch its own Durable Object namespace. The first version uses checks on pull requests and no previews.

## Alternatives considered

- **Supabase (Postgres, Realtime, Edge Functions).** Rejected. A Free project pauses after 7 days of low activity. Supabase Realtime holds the sockets, so we would not write the realtime layer. Edge Functions stop after 150 seconds, so they cannot hold room sockets. The SPA needs a second host.
- **Convex.** Rejected. It is proprietary, and its realtime layer is not our code.
- **Firebase (Spark plan).** Rejected. Server functions need the paid Blaze plan. Without them, clients write directly and cannot have hidden votes.
- **Node container on Render or Koyeb, with Neon Postgres.** Rejected. Free instances sleep when idle. The first visitor waits 30 to 60 seconds, and open sockets close when the instance sleeps.
- **Oracle Cloud Always Free VM.** Rejected. Sign-up needs a payment card. Oracle can reclaim idle VMs, and we would patch the OS.
- **Vercel or Netlify functions.** Rejected. They cannot hold WebSocket connections.
- **Server-sent events with HTTP POST.** Rejected. Each open stream keeps the object awake, and the client needs two channels. Hibernating WebSockets cost nothing when idle.
