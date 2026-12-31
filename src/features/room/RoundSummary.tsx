import { Surface } from "@/components/ui/Surface";
import type { RoomView } from "@/domain/room-view";
import { summarizeRound } from "@/domain/summary";
import { cardLabel } from "@/features/room/card-label";

const averageFormat = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 1,
});

interface RoundSummaryProps {
  room: RoomView;
}

/** Results of a revealed round: key figures and the vote distribution. */
export function RoundSummary({ room }: RoundSummaryProps) {
  const summary = summarizeRound(room);
  const maxCount = Math.max(1, ...summary.distribution.map((t) => t.count));

  return (
    <Surface className="w-full max-w-2xl">
      <section
        aria-labelledby="summary-heading"
        className="flex flex-col gap-6"
      >
        <h2 id="summary-heading" className="text-lg font-bold text-foreground">
          Results
        </h2>

        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Stat
            label="Average"
            value={
              summary.average === null
                ? "–"
                : averageFormat.format(summary.average)
            }
          />
          <Stat label="Votes" value={String(summary.totalVotes)} />
          <Stat
            label="Agreement"
            value={summary.consensus ? "Consensus" : "Mixed"}
            highlight={summary.consensus}
          />
        </dl>

        <ul className="flex flex-col gap-2" aria-label="Votes per card">
          {summary.distribution.map(({ card, count }) => (
            <li key={card} className="flex items-center gap-3">
              <span
                aria-hidden
                className="w-8 shrink-0 text-center text-base font-bold text-foreground"
              >
                {card}
              </span>
              <span className="sr-only">
                {cardLabel(card)}: {count} {count === 1 ? "vote" : "votes"}
              </span>
              <span
                aria-hidden
                className="h-3 flex-1 rounded-full bg-surface-muted"
              >
                <span
                  className="block h-full rounded-full bg-primary transition-[width] duration-500"
                  style={{ width: `${(count / maxCount) * 100}%` }}
                />
              </span>
              <span
                aria-hidden
                className="w-6 text-right text-sm text-muted-foreground"
              >
                {count}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </Surface>
  );
}

interface StatProps {
  label: string;
  value: string;
  highlight?: boolean;
}

function Stat({ label, value, highlight = false }: StatProps) {
  return (
    <div className="flex flex-col gap-1 rounded-control border border-border bg-surface px-4 py-3">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd
        className={
          highlight
            ? "text-2xl font-bold text-primary"
            : "text-2xl font-bold text-foreground"
        }
      >
        {value}
      </dd>
    </div>
  );
}
