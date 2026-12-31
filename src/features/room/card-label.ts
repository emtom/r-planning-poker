import { BREAK_CARD, UNSURE_CARD, type Card } from "@/domain/decks";

/** Spoken name of a card for screen readers. */
export function cardLabel(card: Card): string {
  if (card === UNSURE_CARD) return "unsure";
  if (card === BREAK_CARD) return "need a break";
  return card;
}
