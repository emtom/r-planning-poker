import { SpinnerIcon } from "@/components/ui/icons";
import type { RoomId } from "@/domain/room";
import { useConnectionStatus } from "@/features/room/useConnectionStatus";

interface ConnectionNoticeProps {
  roomId: RoomId;
}

/**
 * Tells the user when the live link to the room is down. The live region
 * is always in the page, so screen readers announce the change (polite).
 */
export function ConnectionNotice({ roomId }: ConnectionNoticeProps) {
  const status = useConnectionStatus(roomId);
  const reconnecting = status === "reconnecting";

  return (
    <p
      role="status"
      aria-live="polite"
      className={
        reconnecting
          ? "flex items-center gap-2 rounded-control border border-border bg-surface-muted px-4 py-2 text-sm text-foreground"
          : "sr-only"
      }
    >
      {reconnecting ? (
        <>
          <SpinnerIcon className="motion-safe:animate-spin" />
          Reconnecting…
        </>
      ) : null}
    </p>
  );
}
