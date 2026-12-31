import type { ReactNode } from "react";

import { Surface } from "@/components/ui/Surface";
import {
  spectatorsOf,
  votersOf,
  type Participant,
  type ParticipantId,
} from "@/domain/room";
import type { RoomView } from "@/domain/room-view";
import { ParticipantSeat } from "@/features/room/ParticipantSeat";
import { SpectatorList } from "@/features/room/SpectatorList";

interface ParticipantsBoardProps {
  room: RoomView;
  myId: ParticipantId;
  /** The round controls, placed in the middle of the table. */
  center: ReactNode;
  /** Set for the host only. */
  onRemove?: ((participantId: ParticipantId) => void) | undefined;
}

/** The table: voters seated above and below the center, spectators aside. */
export function ParticipantsBoard({
  room,
  myId,
  center,
  onRemove,
}: ParticipantsBoardProps) {
  const voters = votersOf(room);
  const half = Math.ceil(voters.length / 2);
  const rows = [
    { side: "top", people: voters.slice(0, half) },
    { side: "bottom", people: voters.slice(half) },
  ] as const;

  const renderSeat = (participant: Participant, side: "top" | "bottom") => (
    <ParticipantSeat
      key={participant.id}
      participant={participant}
      vote={room.round.votes[participant.id]}
      revealed={room.round.state === "revealed"}
      isMe={participant.id === myId}
      isHost={participant.id === room.hostId}
      side={side}
      onRemove={
        onRemove && participant.id !== room.hostId
          ? () => {
              onRemove(participant.id);
            }
          : undefined
      }
    />
  );

  return (
    <Surface className="w-full">
      <h2 className="sr-only">Participants</h2>
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <SeatRow>
          {rows[0].people.map((p) => renderSeat(p, rows[0].side))}
        </SeatRow>
        <div className="mx-auto w-full max-w-md">{center}</div>
        <SeatRow>
          {rows[1].people.map((p) => renderSeat(p, rows[1].side))}
        </SeatRow>
        <SpectatorList
          spectators={spectatorsOf(room)}
          myId={myId}
          hostId={room.hostId}
          onRemove={onRemove}
        />
      </div>
    </Surface>
  );
}

function SeatRow({ children }: { children: ReactNode[] }) {
  if (children.length === 0) return null;
  return (
    <ul className="flex flex-wrap justify-center gap-x-6 gap-y-5 sm:gap-x-10">
      {children}
    </ul>
  );
}
