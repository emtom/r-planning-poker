import { paths } from "@/app/paths";
import { PageShell } from "@/components/layout/PageShell";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { StatusPanel } from "@/components/ui/StatusPanel";

export function RoomNotFound() {
  return (
    <PageShell title="Room not found">
      <StatusPanel
        title="Room not found"
        description="Check the link, or create a new room."
        actions={<ButtonLink to={paths.home}>Go to start page</ButtonLink>}
      />
    </PageShell>
  );
}
