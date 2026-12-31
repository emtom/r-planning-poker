import { Avatar } from "@/components/ui/Avatar";
import { CardFace } from "@/components/ui/CardFace";
import { CrownIcon, XIcon } from "@/components/ui/icons";
import type { Participant } from "@/domain/room";
import type { VisibleVote } from "@/domain/room-view";
import { cardLabel } from "@/features/room/card-label";
import { cn } from "@/lib/cn";

interface ParticipantSeatProps {
  participant: Participant;
  /**
   * The participant's vote: `undefined` = not voted, `null` = voted with
   * a hidden card.
   */
  vote: VisibleVote | undefined;
  revealed: boolean;
  isMe: boolean;
  isHost: boolean;
  /** Which side of the table the seat is on. The card faces the table. */
  side: "top" | "bottom";
  /** Shown to the host only. */
  onRemove?: (() => void) | undefined;
}

function voteStatus(
  vote: VisibleVote | undefined,
  revealed: boolean,
): string {
  if (vote === undefined) return "not voted";
  return revealed && vote !== null ? `voted ${cardLabel(vote)}` : "voted";
}

/** One seat at the table: an avatar with the played card facing the table. */
export function ParticipantSeat({
  participant,
  vote,
  revealed,
  isMe,
  isHost,
  side,
  onRemove,
}: ParticipantSeatProps) {
  const hasVoted = vote !== undefined;
  // You always see your own card. Others stay hidden until the reveal.
  // The server does not send hidden cards (`null`) at all.
  const shownCard =
    vote !== undefined && vote !== null && (revealed || isMe)
      ? vote
      : undefined;

  const card = (
    <CardFace
      size="sm"
      empty={!hasVoted}
      faceDown={hasVoted && shownCard === undefined}
      value={shownCard}
      selected={hasVoted && isMe && !revealed}
    />
  );

  const label = (
    <div className="relative flex flex-col items-center gap-1">
      <Avatar
        name={participant.name}
        seed={participant.id}
        highlighted={isMe}
      />
      <span
        className={cn(
          "flex max-w-20 items-center gap-1 text-xs",
          isMe ? "font-semibold text-foreground" : "text-muted-foreground",
        )}
      >
        {isHost ? (
          <CrownIcon
            width={12}
            height={12}
            className="shrink-0 text-amber-500"
          />
        ) : null}
        <span className="truncate">{participant.name}</span>
      </span>
    </div>
  );

  return (
    <li className="group relative flex w-20 flex-col items-center gap-3">
      <span className="sr-only">
        {participant.name}
        {isMe ? " (you)" : ""}
        {isHost ? ", host" : ""}: {voteStatus(vote, revealed)}
      </span>
      <div aria-hidden className="contents">
        {side === "top" ? label : card}
        {side === "top" ? card : label}
      </div>
      {onRemove ? (
        <RemoveButton name={participant.name} onRemove={onRemove} />
      ) : null}
    </li>
  );
}

interface RemoveButtonProps {
  name: string;
  onRemove: () => void;
}

/**
 * Small "remove" control. It shows on hover or keyboard focus, and always
 * on touch screens, which have no hover.
 */
export function RemoveButton({ name, onRemove }: RemoveButtonProps) {
  return (
    <button
      type="button"
      onClick={onRemove}
      aria-label={`Remove ${name}`}
      title={`Remove ${name}`}
      className={cn(
        "absolute -top-1 -right-1 grid size-6 place-items-center rounded-full",
        "border border-border bg-surface text-muted-foreground shadow-sm",
        "transition-opacity hover:text-danger",
        "opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100",
        "focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none",
      )}
    >
      <XIcon width={14} height={14} />
    </button>
  );
}
