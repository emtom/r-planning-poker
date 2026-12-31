/**
 * The room as one viewer may see it.
 *
 * Before the reveal, a viewer must not get the cards of others (FR-22).
 * The server sends each socket a `RoomView`, not the full `Room`. A vote
 * value of `null` means "this person voted, but the card is hidden".
 *
 * A `Room` is a valid `RoomView`, so the local adapter can send rooms
 * as they are.
 */
import type { Card } from "@/domain/decks";
import type { ParticipantId, Room, RoundState } from "@/domain/room";

/** A vote as the viewer sees it. `null` = voted, card hidden. */
export type VisibleVote = Card | null;

export interface RoundView {
  state: RoundState;
  /** A key exists only if that person voted. */
  votes: Readonly<Partial<Record<ParticipantId, VisibleVote>>>;
}

export interface RoomView extends Omit<Room, "round"> {
  round: RoundView;
}

/**
 * Hides the cards of others while the round is open. The viewer always
 * sees their own card. After the reveal, everyone sees all cards.
 * `viewerId` is `null` for a guest.
 */
export function viewRoomFor(
  room: Room,
  viewerId: ParticipantId | null,
): RoomView {
  if (room.round.state === "revealed") return room;

  const votes: Partial<Record<ParticipantId, VisibleVote>> = {};
  for (const { id } of room.participants) {
    const card = room.round.votes[id];
    if (card !== undefined) votes[id] = id === viewerId ? card : null;
  }
  return { ...room, round: { state: room.round.state, votes } };
}
