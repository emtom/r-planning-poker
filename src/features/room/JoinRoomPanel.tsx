import type { SubmitEvent } from "react";

import { Button } from "@/components/ui/Button";
import { ArrowRightIcon, SpinnerIcon } from "@/components/ui/icons";
import { Surface } from "@/components/ui/Surface";
import { DECKS } from "@/domain/decks";
import type { RoomView } from "@/domain/room-view";
import { describeError } from "@/features/shared/error-messages";
import { ParticipantFields } from "@/features/shared/ParticipantFields";
import {
  useParticipantForm,
  type ParticipantDetails,
} from "@/features/shared/useParticipantForm";
import { useAsyncAction } from "@/hooks/useAsyncAction";

interface JoinRoomPanelProps {
  room: RoomView;
  wasRemoved: boolean;
  onJoin: (details: ParticipantDetails) => Promise<void>;
}

/** Asks a guest for a name and role before they take a seat. */
export function JoinRoomPanel({
  room,
  wasRemoved,
  onJoin,
}: JoinRoomPanelProps) {
  const form = useParticipantForm();
  const join = useAsyncAction(onJoin);

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const details = form.submit();
    if (details) join.run(details);
  };

  return (
    <Surface className="w-full max-w-md">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Join room
          </h1>
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{room.id}</span>
            {" · "}
            {DECKS[room.deckType].label} deck · {room.participants.length}{" "}
            {room.participants.length === 1 ? "person" : "people"}
          </p>
        </div>

        {wasRemoved ? (
          <p
            role="status"
            className="rounded-control border border-border bg-surface-muted px-4 py-3 text-sm text-foreground"
          >
            The host removed you from this room. You can join again.
          </p>
        ) : null}

        <ParticipantFields form={form} />

        <Button
          type="submit"
          size="lg"
          disabled={join.pending}
          aria-busy={join.pending}
        >
          {join.pending ? (
            <SpinnerIcon className="motion-safe:animate-spin" />
          ) : null}
          Join room
          {join.pending ? null : <ArrowRightIcon />}
        </Button>
        {join.error ? (
          <p role="alert" className="text-sm font-medium text-danger">
            {describeError(join.error)}
          </p>
        ) : null}
      </form>
    </Surface>
  );
}
