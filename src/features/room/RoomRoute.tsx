import { useParams } from "react-router";

import { parseRoomId } from "@/domain/validation";
import { RoomNotFound } from "@/features/room/RoomNotFound";
import { RoomPage } from "@/features/room/RoomPage";

/** Reads the room id from the URL. A new id mounts a fresh page. */
export function RoomRoute() {
  const { roomId = "" } = useParams();
  const parsed = parseRoomId(roomId);

  if (!parsed) return <RoomNotFound />;
  return <RoomPage key={parsed} roomId={parsed} />;
}
