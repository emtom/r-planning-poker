import { Button } from "@/components/ui/Button";
import { EyeIcon, RefreshIcon } from "@/components/ui/icons";
import { findParticipant, votersOf } from "@/domain/room";
import type { RoomView } from "@/domain/room-view";

interface RoundControlsProps {
  room: RoomView;
  isHost: boolean;
  onReveal: () => void;
  onStartNewRound: () => void;
}

/**
 * The center of the table. The host gets the round button. Everyone else
 * sees what the round waits for. All see the vote progress.
 */
export function RoundControls({
  room,
  isHost,
  onReveal,
  onStartNewRound,
}: RoundControlsProps) {
  const revealed = room.round.state === "revealed";
  const voterCount = votersOf(room).length;
  const voteCount = Object.keys(room.round.votes).length;
  const hostName = findParticipant(room, room.hostId)?.name ?? "the host";

  return (
    <div className="flex flex-col items-center gap-3">
      {isHost ? (
        revealed ? (
          <Button
            variant="outline"
            size="xl"
            onClick={onStartNewRound}
            className="w-full tracking-wide uppercase"
          >
            <RefreshIcon />
            New vote
          </Button>
        ) : (
          <Button
            variant="outline"
            size="xl"
            onClick={onReveal}
            disabled={voteCount === 0}
            className="w-full tracking-wide uppercase"
          >
            <EyeIcon />
            Reveal cards
          </Button>
        )
      ) : (
        <p className="grid h-20 w-full place-items-center rounded-control border-2 border-dashed border-border px-6 text-center text-sm text-muted-foreground">
          {revealed
            ? `Waiting for ${hostName} to start a new vote`
            : `Waiting for ${hostName} to reveal the cards`}
        </p>
      )}

      <p aria-live="polite" className="text-sm text-muted-foreground">
        {revealed
          ? "Cards revealed"
          : voterCount === 0
            ? "No voters yet. Share the link to invite your team."
            : `${voteCount} of ${voterCount} voted`}
      </p>
    </div>
  );
}
