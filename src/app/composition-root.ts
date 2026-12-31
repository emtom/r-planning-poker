/**
 * Composition root: the one place that picks concrete implementations.
 *
 * To switch to a network backend, build its `RoomService` adapter and
 * change `rooms` (and the membership storage) here. Nothing else in the
 * UI needs to change.
 */
import type { AppServices } from "@/app/services-context";
import { LocalRoomService } from "@/services/local/local-room-service";
import { createMembershipStore } from "@/services/membership-store";
import { createProfileStore } from "@/services/profile-store";

export function createAppServices(): AppServices {
  return {
    rooms: new LocalRoomService({ storage: window.localStorage }),
    memberships: createMembershipStore(window.sessionStorage),
    profile: createProfileStore(window.localStorage),
  };
}
