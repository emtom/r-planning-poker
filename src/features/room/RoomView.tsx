import { PageShell } from "@/components/layout/PageShell";
import { DECKS } from "@/domain/decks";
import { isHost, type Participant } from "@/domain/room";
// The component has the same name as the domain type.
import type { RoomView as VisibleRoom } from "@/domain/room-view";
import { ConnectionNotice } from "@/features/room/ConnectionNotice";
import { ParticipantsBoard } from "@/features/room/ParticipantsBoard";
import { RoomIdBadge } from "@/features/room/RoomIdBadge";
import { RoundControls } from "@/features/room/RoundControls";
import { RoundSummary } from "@/features/room/RoundSummary";
import { useRoomActions } from "@/features/room/useRoomActions";
import { VotingDeck } from "@/features/room/VotingDeck";
import { describeError } from "@/features/shared/error-messages";

interface RoomViewProps {
  room: VisibleRoom;
  me: Participant;
}

/** The room for someone who has a seat in it. */
export function RoomView({ room, me }: RoomViewProps) {
  const actions = useRoomActions(room.id, me.id);
  const amHost = isHost(room, me.id);
  const revealed = room.round.state === "revealed";

  return (
    <PageShell
      title={`Room ${room.id}`}
      width="wide"
      centerContent={false}
      headerActions={<RoomIdBadge roomId={room.id} />}
    >
      <h1 className="sr-only">Room {room.id}</h1>
      <div className="flex w-full flex-col items-center gap-10">
        <ConnectionNotice roomId={room.id} />
        <ParticipantsBoard
          room={room}
          myId={me.id}
          onRemove={amHost ? actions.removeParticipant : undefined}
          center={
            <RoundControls
              room={room}
              isHost={amHost}
              onReveal={actions.reveal}
              onStartNewRound={actions.startNewRound}
            />
          }
        />

        {actions.error ? (
          <p role="alert" className="text-sm font-medium text-danger">
            {describeError(actions.error)}
          </p>
        ) : null}

        {revealed ? (
          <RoundSummary room={room} />
        ) : me.role === "voter" ? (
          <VotingDeck
            cards={DECKS[room.deckType].cards}
            // The viewer always gets their own card, never `null`.
            selectedCard={room.round.votes[me.id] ?? undefined}
            onSelect={actions.vote}
          />
        ) : (
          <p className="text-sm text-muted-foreground">
            You are a spectator. You can watch the round, but not vote.
          </p>
        )}
      </div>
    </PageShell>
  );
}
