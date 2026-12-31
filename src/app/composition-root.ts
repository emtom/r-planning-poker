/**
 * Composition root: the one place that picks concrete implementations.
 *
 * `VITE_ROOM_SERVICE` picks the room service at build time:
 * - `remote` (default): the server on the same origin. Memberships are in
 *   `localStorage`, so people keep their seat after they close the tab.
 * - `local`: rooms in this browser only, for offline work. Memberships are
 *   in `sessionStorage`, so each tab is a separate participant.
 */
import type { AppServices } from "@/app/services-context";
import { LocalRoomService } from "@/services/local/local-room-service";
import { createMembershipStore } from "@/services/membership-store";
import { createProfileStore } from "@/services/profile-store";
import { RemoteRoomService } from "@/services/remote/remote-room-service";
import { createTokenStore } from "@/services/remote/token-store";

export function createAppServices(): AppServices {
  const profile = createProfileStore(window.localStorage);

  if (import.meta.env.VITE_ROOM_SERVICE === "local") {
    return {
      rooms: new LocalRoomService({ storage: window.localStorage }),
      memberships: createMembershipStore(window.sessionStorage),
      profile,
    };
  }

  return {
    rooms: new RemoteRoomService({
      origin: window.location.origin,
      tokens: createTokenStore(window.localStorage),
    }),
    memberships: createMembershipStore(window.localStorage),
    profile,
  };
}
