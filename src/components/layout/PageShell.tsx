import type { ReactNode } from "react";
import { Link } from "react-router";

import { paths } from "@/app/paths";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { cn } from "@/lib/cn";

const APP_NAME = "Planning Poker";

type ShellWidth = "default" | "wide";

interface PageShellProps {
  children: ReactNode;
  /** Page name for the browser tab. The app name is added after it. */
  title?: string;
  /** Extra controls in the header, shown left of the theme toggle. */
  headerActions?: ReactNode;
  /** Content max width. `wide` suits dense, board-style pages. */
  width?: ShellWidth;
  /** Vertically center the content (good for short pages). Defaults to true. */
  centerContent?: boolean;
}

const widths: Record<ShellWidth, string> = {
  default: "max-w-5xl",
  wide: "max-w-6xl",
};

/** App-level layout: header with branding and theme control, then content. */
export function PageShell({
  children,
  title,
  headerActions,
  width = "default",
  centerContent = true,
}: PageShellProps) {
  const maxWidth = widths[width];

  return (
    <div className="flex min-h-dvh flex-col">
      <title>{title ? `${title} · ${APP_NAME}` : APP_NAME}</title>

      <a
        href="#main"
        className="sr-only rounded-control bg-surface px-4 py-2 font-semibold text-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-20"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-10">
        <div
          className={cn(
            "mx-auto flex w-full items-center justify-between gap-3 px-5 py-4",
            maxWidth,
          )}
        >
          <Link
            to={paths.home}
            aria-label={`${APP_NAME} start page`}
            className="rounded-2xl transition-opacity outline-none hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Logo collapseOnMobile={headerActions !== undefined} />
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            {headerActions}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main
        id="main"
        tabIndex={-1}
        className={cn(
          "mx-auto flex w-full flex-1 flex-col px-5 py-10 outline-none",
          maxWidth,
          centerContent ? "items-center justify-center" : "items-stretch",
        )}
      >
        {children}
      </main>

      <footer
        className={cn(
          "mx-auto w-full px-5 py-6 text-center text-xs text-muted-foreground",
          maxWidth,
        )}
      >
        Estimate together, decide faster.
      </footer>
    </div>
  );
}
