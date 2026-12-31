import { useServices } from "@/app/services-context";
import type { Card } from "@/domain/decks";
import type { ParticipantId, RoomId } from "@/domain/room";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import type { RoomAction } from "@/services/room-service";

export interface RoomActions {
  /** Casts a vote. `null` takes the vote back. */
  vote: (card: Card | null) => void;
  reveal: () => void;
  startNewRound: () => void;
  removeParticipant: (participantId: ParticipantId) => void;
  error: unknown;
}

/** The actions "I" can take in a room, bound to my participant id. */
export function useRoomActions(
  roomId: RoomId,
  myId: ParticipantId,
): RoomActions {
  const { rooms } = useServices();
  const { run, error } = useAsyncAction((action: RoomAction) =>
    rooms.execute(roomId, action),
  );

  return {
    vote: (card) => {
      run({ type: "vote", participantId: myId, card });
    },
    reveal: () => {
      run({ type: "reveal", actorId: myId });
    },
    startNewRound: () => {
      run({ type: "start-new-round", actorId: myId });
    },
    removeParticipant: (participantId) => {
      run({ type: "remove-participant", actorId: myId, participantId });
    },
    error,
  };
}
