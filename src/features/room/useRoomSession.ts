import { useEffect, useState } from "react";

import { useServices } from "@/app/services-context";
import {
  findParticipant,
  type Participant,
  type Room,
  type RoomId,
} from "@/domain/room";
import type { ParticipantDetails } from "@/features/shared/useParticipantForm";

export type RoomSession =
  | { status: "loading" }
  | { status: "missing" }
  | {
      status: "guest";
      room: Room;
      /** This browser had a seat in the room, but the host removed it. */
      wasRemoved: boolean;
      join: (details: ParticipantDetails) => Promise<void>;
    }
  | { status: "member"; room: Room; me: Participant };

/**
 * Follows a room live and tells who "I" am in it.
 * The page renders one screen per status.
 */
export function useRoomSession(roomId: RoomId): RoomSession {
  const { rooms, memberships } = useServices();
  const [room, setRoom] = useState<Room | null | undefined>(undefined);
  const [participantId, setParticipantId] = useState(() =>
    memberships.get(roomId),
  );

  useEffect(() => rooms.subscribe(roomId, setRoom), [rooms, roomId]);

  const join = async ({ name, role }: ParticipantDetails) => {
    const membership = await rooms.joinRoom({ roomId, name, role });
    memberships.set(roomId, membership.participantId);
    setParticipantId(membership.participantId);
  };

  if (room === undefined) return { status: "loading" };
  if (room === null) return { status: "missing" };

  const me = participantId ? findParticipant(room, participantId) : undefined;
  if (me) return { status: "member", room, me };

  return { status: "guest", room, wasRemoved: participantId !== null, join };
}
