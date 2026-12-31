import { paths } from "@/app/paths";
import { PageShell } from "@/components/layout/PageShell";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { StatusPanel } from "@/components/ui/StatusPanel";

export function NotFoundPage() {
  return (
    <PageShell title="Page not found">
      <StatusPanel
        title="Page not found"
        description="This page does not exist."
        actions={<ButtonLink to={paths.home}>Go to start page</ButtonLink>}
      />
    </PageShell>
  );
}
