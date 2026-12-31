import { Avatar } from "@/components/ui/Avatar";
import { CrownIcon } from "@/components/ui/icons";
import type { Participant, ParticipantId } from "@/domain/room";
import { RemoveButton } from "@/features/room/ParticipantSeat";

interface SpectatorListProps {
  spectators: readonly Participant[];
  myId: ParticipantId;
  hostId: ParticipantId;
  /** Set for the host only. */
  onRemove?: ((participantId: ParticipantId) => void) | undefined;
}

/** People who watch the round without voting. */
export function SpectatorList({
  spectators,
  myId,
  hostId,
  onRemove,
}: SpectatorListProps) {
  if (spectators.length === 0) return null;

  return (
    <section
      aria-labelledby="spectators-heading"
      className="flex flex-col gap-3"
    >
      <h2
        id="spectators-heading"
        className="text-center text-xs font-medium tracking-wide text-muted-foreground uppercase"
      >
        Spectators
      </h2>
      <ul className="flex flex-wrap justify-center gap-2">
        {spectators.map((spectator) => {
          const isMe = spectator.id === myId;
          const isHost = spectator.id === hostId;
          return (
            <li
              key={spectator.id}
              className="group relative flex items-center gap-2 rounded-full border border-border bg-surface py-1 pr-3 pl-1 text-xs"
            >
              <Avatar
                name={spectator.name}
                seed={spectator.id}
                size="sm"
                highlighted={isMe}
              />
              {isHost ? (
                <CrownIcon
                  width={12}
                  height={12}
                  className="shrink-0 text-amber-500"
                />
              ) : null}
              <span
                className={
                  isMe
                    ? "font-semibold text-foreground"
                    : "text-muted-foreground"
                }
              >
                {spectator.name}
                {isMe ? <span className="sr-only"> (you)</span> : null}
                {isHost ? <span className="sr-only">, host</span> : null}
              </span>
              {onRemove && !isHost ? (
                <RemoveButton
                  name={spectator.name}
                  onRemove={() => {
                    onRemove(spectator.id);
                  }}
                />
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
