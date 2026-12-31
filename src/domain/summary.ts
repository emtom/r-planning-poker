/**
 * Round results, computed from a revealed round.
 */
import { DECKS, numericValue, type Card } from "@/domain/decks";
import type { Room } from "@/domain/room";

export interface CardTally {
  card: Card;
  count: number;
}

export interface RoundSummary {
  totalVotes: number;
  /** Cards that got at least one vote, in deck order. */
  distribution: CardTally[];
  /** Mean of the numeric votes, or `null` if there are none. */
  average: number | null;
  /** True when at least two people voted and all picked the same card. */
  consensus: boolean;
}

export function summarizeRound(room: Room): RoundSummary {
  const cards = Object.values(room.round.votes).filter(
    (card): card is Card => card !== undefined,
  );

  const distribution = DECKS[room.deckType].cards
    .map((card) => ({
      card,
      count: cards.filter((vote) => vote === card).length,
    }))
    .filter(({ count }) => count > 0);

  const numbers = cards
    .map(numericValue)
    .filter((value): value is number => value !== null);

  const average =
    numbers.length > 0
      ? numbers.reduce((sum, value) => sum + value, 0) / numbers.length
      : null;

  return {
    totalVotes: cards.length,
    distribution,
    average,
    consensus: cards.length >= 2 && distribution.length === 1,
  };
}
