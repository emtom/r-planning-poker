import { useRouteError } from "react-router";

import { paths } from "@/app/paths";
import { PageShell } from "@/components/layout/PageShell";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { StatusPanel } from "@/components/ui/StatusPanel";

/** Shown when a page throws while it renders. */
export function RouteErrorPage() {
  const error = useRouteError();
  console.error(error);

  return (
    <PageShell title="Something went wrong">
      <StatusPanel
        title="Something went wrong"
        description="An unexpected error occurred. Reload the page or start again."
        actions={<ButtonLink to={paths.home}>Go to start page</ButtonLink>}
      />
    </PageShell>
  );
}
