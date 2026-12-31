import { useEffect, useState } from "react";

import { useServices } from "@/app/services-context";
import type { RoomId } from "@/domain/room";
import type { ConnectionStatus } from "@/services/room-service";

/** Follows the connection status of a room. */
export function useConnectionStatus(roomId: RoomId): ConnectionStatus {
  const { rooms } = useServices();
  const [status, setStatus] = useState<ConnectionStatus>("connecting");

  useEffect(() => rooms.watchConnection(roomId, setStatus), [rooms, roomId]);

  return status;
}
