import { ChoiceGroup, type ChoiceOption } from "@/components/ui/ChoiceGroup";
import { EyeIcon, UserIcon } from "@/components/ui/icons";
import { TextField } from "@/components/ui/TextField";
import type { ParticipantRole } from "@/domain/room";
import { DISPLAY_NAME_MAX_LENGTH } from "@/domain/validation";
import type { ParticipantForm } from "@/features/shared/useParticipantForm";

const ROLE_OPTIONS: readonly ChoiceOption<ParticipantRole>[] = [
  {
    value: "voter",
    label: "Voter",
    description: "Pick cards",
    icon: <UserIcon />,
  },
  {
    value: "spectator",
    label: "Spectator",
    description: "Watch only",
    icon: <EyeIcon />,
  },
];

interface ParticipantFieldsProps {
  form: ParticipantForm;
}

/** Name and role inputs, shared by the create and join forms. */
export function ParticipantFields({ form }: ParticipantFieldsProps) {
  return (
    <>
      <TextField
        label="Your name"
        placeholder="e.g. Alex"
        value={form.name}
        onChange={(event) => {
          form.setName(event.target.value);
        }}
        error={form.nameError}
        maxLength={DISPLAY_NAME_MAX_LENGTH}
        autoComplete="nickname"
        required
      />
      <ChoiceGroup
        legend="Join as"
        value={form.role}
        options={ROLE_OPTIONS}
        onChange={form.setRole}
      />
    </>
  );
}
