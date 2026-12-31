import { CardFace } from "@/components/ui/CardFace";
import type { Card } from "@/domain/decks";
import { cardLabel } from "@/features/room/card-label";

interface VotingDeckProps {
  cards: readonly Card[];
  selectedCard: Card | undefined;
  /** Called with `null` when the selected card is picked again. */
  onSelect: (card: Card | null) => void;
}

/** The hand of cards a voter picks an estimate from. */
export function VotingDeck({ cards, selectedCard, onSelect }: VotingDeckProps) {
  return (
    <section
      aria-labelledby="deck-heading"
      className="flex flex-col items-center gap-4"
    >
      <h2
        id="deck-heading"
        className="text-sm font-medium text-muted-foreground"
      >
        {selectedCard === undefined
          ? "Pick your card"
          : "Your vote. Pick it again to take it back."}
      </h2>
      <ul className="flex flex-wrap justify-center gap-3">
        {cards.map((card) => {
          const selected = card === selectedCard;
          return (
            <li key={card}>
              <button
                type="button"
                aria-pressed={selected}
                aria-label={`Vote ${cardLabel(card)}`}
                onClick={() => {
                  onSelect(selected ? null : card);
                }}
                className="rounded-2xl focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
              >
                <CardFace value={card} selected={selected} />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
