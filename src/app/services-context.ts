import { createContext, useContext } from "react";

import type { MembershipStore } from "@/services/membership-store";
import type { ProfileStore } from "@/services/profile-store";
import type { RoomService } from "@/services/room-service";

/** Everything the UI needs from the outside world, as abstractions. */
export interface AppServices {
  rooms: RoomService;
  memberships: MembershipStore;
  profile: ProfileStore;
}

export const ServicesContext = createContext<AppServices | null>(null);

/** Access the app services. Must be used within `ServicesProvider`. */
export function useServices(): AppServices {
  const services = useContext(ServicesContext);
  if (!services) {
    throw new Error("useServices must be used within a ServicesProvider");
  }
  return services;
}
