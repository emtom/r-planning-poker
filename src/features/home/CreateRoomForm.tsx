import { useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";

import { paths } from "@/app/paths";
import { useServices } from "@/app/services-context";
import { Button } from "@/components/ui/Button";
import { ChoiceGroup, type ChoiceOption } from "@/components/ui/ChoiceGroup";
import { PlusIcon, SpinnerIcon } from "@/components/ui/icons";
import {
  DECK_TYPES,
  DECKS,
  DEFAULT_DECK_TYPE,
  type DeckType,
} from "@/domain/decks";
import { describeError } from "@/features/shared/error-messages";
import { ParticipantFields } from "@/features/shared/ParticipantFields";
import {
  useParticipantForm,
  type ParticipantDetails,
} from "@/features/shared/useParticipantForm";
import { useAsyncAction } from "@/hooks/useAsyncAction";

const DECK_OPTIONS: readonly ChoiceOption<DeckType>[] = DECK_TYPES.map(
  (type) => ({
    value: type,
    label: DECKS[type].label,
    description: DECKS[type].cards.join(" "),
  }),
);

/** Creates a room with the chosen deck and opens it as host. */
export function CreateRoomForm() {
  const { rooms, memberships } = useServices();
  const navigate = useNavigate();
  const form = useParticipantForm();
  const [deckType, setDeckType] = useState<DeckType>(DEFAULT_DECK_TYPE);

  const create = useAsyncAction(async (details: ParticipantDetails) => {
    const { roomId, participantId } = await rooms.createRoom({
      hostName: details.name,
      hostRole: details.role,
      deckType,
    });
    memberships.set(roomId, participantId);
    await navigate(paths.room(roomId));
  });

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const details = form.submit();
    if (details) create.run(details);
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby="create-room-heading"
      className="flex flex-col gap-5"
    >
      <h2
        id="create-room-heading"
        className="text-lg font-bold text-foreground"
      >
        Start a new room
      </h2>
      <ParticipantFields form={form} />
      <ChoiceGroup
        legend="Deck"
        value={deckType}
        options={DECK_OPTIONS}
        onChange={setDeckType}
        columns={3}
      />
      <Button
        type="submit"
        size="lg"
        disabled={create.pending}
        aria-busy={create.pending}
      >
        {create.pending ? (
          <SpinnerIcon className="motion-safe:animate-spin" />
        ) : (
          <PlusIcon />
        )}
        {create.pending ? "Creating room…" : "Create room"}
      </Button>
      {create.error ? (
        <p role="alert" className="text-sm font-medium text-danger">
          {describeError(create.error)}
        </p>
      ) : null}
    </form>
  );
}
