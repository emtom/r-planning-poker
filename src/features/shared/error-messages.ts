import { RoomRuleError, type RoomRuleViolation } from "@/domain/commands";
import {
  RoomBusyError,
  RoomConnectionError,
  RoomNotFoundError,
} from "@/services/room-service";

const RULE_MESSAGES: Record<RoomRuleViolation, string> = {
  "already-joined": "You are already in this room.",
  "room-full": "This room is full.",
  "not-a-participant": "You are no longer in this room.",
  "not-a-voter": "Spectators cannot vote.",
  "not-host": "Only the host can do this.",
  "round-revealed": "The cards are already revealed.",
  "round-not-revealed": "Reveal the cards first.",
  "no-votes": "Wait for at least one vote.",
  "unknown-card": "This card is not in the deck.",
  "cannot-remove-host": "The host cannot be removed.",
};

/** A short, user-facing message for any error. */
export function describeError(error: unknown): string {
  if (error instanceof RoomRuleError) return RULE_MESSAGES[error.violation];
  if (error instanceof RoomNotFoundError) return "This room does not exist.";
  if (error instanceof RoomBusyError) {
    return "Many people joined this room just now. Try again in a minute.";
  }
  if (error instanceof RoomConnectionError) {
    return "No connection to the server. Try again.";
  }
  return "Something went wrong. Try again.";
}
