import { useState } from "react";

import { useServices } from "@/app/services-context";
import type { ParticipantRole } from "@/domain/room";
import { DISPLAY_NAME_MAX_LENGTH, parseDisplayName } from "@/domain/validation";

export interface ParticipantDetails {
  name: string;
  role: ParticipantRole;
}

export interface ParticipantForm {
  name: string;
  setName: (name: string) => void;
  role: ParticipantRole;
  setRole: (role: ParticipantRole) => void;
  nameError: string | null;
  /**
   * Checks the input. Returns clean details, or `null` and shows the
   * error. A valid name is remembered for the next form.
   */
  submit: () => ParticipantDetails | null;
}

export const NAME_ERROR = `Enter a name of up to ${DISPLAY_NAME_MAX_LENGTH} characters.`;

/** Form state shared by "create room" and "join room". */
export function useParticipantForm(): ParticipantForm {
  const { profile } = useServices();
  const [name, setNameState] = useState(() => profile.getDisplayName());
  const [role, setRole] = useState<ParticipantRole>("voter");
  const [nameError, setNameError] = useState<string | null>(null);

  const setName = (next: string) => {
    setNameState(next);
    if (nameError) setNameError(null);
  };

  const submit = (): ParticipantDetails | null => {
    const parsed = parseDisplayName(name);
    if (!parsed) {
      setNameError(NAME_ERROR);
      return null;
    }
    profile.setDisplayName(parsed);
    return { name: parsed, role };
  };

  return { name, setName, role, setRole, nameError, submit };
}
