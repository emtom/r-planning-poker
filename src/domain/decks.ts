/**
 * Estimation decks.
 *
 * A deck is fixed when its room is created. Every deck ends with the two
 * special cards: "?" (unsure) and "☕" (need a break).
 */

/** A single selectable estimation value, for example "5", "M" or "?". */
export type Card = string;

/** The supported deck kinds. */
export type DeckType = "fibonacci" | "t-shirt" | "powers-of-two";

export interface DeckDefinition {
  type: DeckType;
  /** Short name shown in the deck picker. */
  label: string;
  cards: readonly Card[];
}

export const UNSURE_CARD: Card = "?";
export const BREAK_CARD: Card = "☕";

const SPECIAL_CARDS: readonly Card[] = [UNSURE_CARD, BREAK_CARD];

export const DECKS: Readonly<Record<DeckType, DeckDefinition>> = {
  fibonacci: {
    type: "fibonacci",
    label: "Fibonacci",
    cards: ["0", "1", "2", "3", "5", "8", "13", "21", ...SPECIAL_CARDS],
  },
  "t-shirt": {
    type: "t-shirt",
    label: "T-shirt sizes",
    cards: ["XS", "S", "M", "L", "XL", ...SPECIAL_CARDS],
  },
  "powers-of-two": {
    type: "powers-of-two",
    label: "Powers of 2",
    cards: ["0", "1", "2", "4", "8", "16", "32", ...SPECIAL_CARDS],
  },
};

/** Deck types in the order the picker shows them. */
export const DECK_TYPES: readonly DeckType[] = [
  "fibonacci",
  "t-shirt",
  "powers-of-two",
];

export const DEFAULT_DECK_TYPE: DeckType = "fibonacci";

export function isDeckType(value: unknown): value is DeckType {
  return typeof value === "string" && value in DECKS;
}

/** True for "?" and "☕": cards that carry no estimate. */
export function isSpecialCard(card: Card): boolean {
  return SPECIAL_CARDS.includes(card);
}

/** The numeric value of a card, or `null` for non-numeric cards. */
export function numericValue(card: Card): number | null {
  if (isSpecialCard(card)) return null;
  const value = Number(card);
  return Number.isFinite(value) ? value : null;
}
