import type { RoomId } from "@/domain/room";

/** Route paths. Build links with these helpers, never by hand. */
export const paths = {
  home: "/",
  roomPattern: "/room/:roomId",
  room: (roomId: RoomId) => `/room/${encodeURIComponent(roomId)}`,
} as const;
