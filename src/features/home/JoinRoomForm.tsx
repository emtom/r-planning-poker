import { useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";

import { paths } from "@/app/paths";
import { Button } from "@/components/ui/Button";
import { ArrowRightIcon } from "@/components/ui/icons";
import { TextField } from "@/components/ui/TextField";
import { parseRoomReference } from "@/domain/validation";

/** Opens an existing room from its id or invite link. */
export function JoinRoomForm() {
  const navigate = useNavigate();
  const [reference, setReference] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const roomId = parseRoomReference(reference);
    if (!roomId) {
      setError("Enter a room ID or invite link.");
      return;
    }
    void navigate(paths.room(roomId));
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby="join-room-heading"
      className="flex flex-col gap-4"
    >
      <h2 id="join-room-heading" className="text-lg font-bold text-foreground">
        Join a room
      </h2>
      <TextField
        label="Room ID or link"
        placeholder="e.g. sunny-otter-k7m2q9"
        hint="Paste the ID or link a teammate shared with you."
        value={reference}
        onChange={(event) => {
          setReference(event.target.value);
          setError(null);
        }}
        error={error}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
      />
      <Button type="submit" variant="secondary" size="lg">
        Join room
        <ArrowRightIcon />
      </Button>
    </form>
  );
}
