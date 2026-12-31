import { PageShell } from "@/components/layout/PageShell";
import { Surface } from "@/components/ui/Surface";
import { CreateRoomForm } from "@/features/home/CreateRoomForm";
import { JoinRoomForm } from "@/features/home/JoinRoomForm";

export function HomePage() {
  return (
    <PageShell>
      <div className="w-full max-w-xl">
        <div className="mb-8 text-center">
          <span className="inline-flex items-center rounded-full border border-border bg-surface/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur-sm">
            Team estimation
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-balance text-foreground sm:text-4xl">
            Plan together, point with confidence
          </h1>
          <p className="mt-3 text-base text-pretty text-muted-foreground">
            Create a room, share the link, and reveal all cards at once.
          </p>
        </div>

        <Surface className="flex flex-col gap-8">
          <CreateRoomForm />

          <div className="flex items-center gap-3" aria-hidden>
            <span className="h-px flex-1 bg-border" />
            <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              or
            </span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <JoinRoomForm />
        </Surface>
      </div>
    </PageShell>
  );
}
