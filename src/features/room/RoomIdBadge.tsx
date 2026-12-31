import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { CheckIcon, CopyIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

interface RoomIdBadgeProps {
  roomId: string;
}

/**
 * Shows the room id and copies a shareable invite link to the clipboard.
 * Copies the full URL (not just the id) since the intent is sharing.
 */
export function RoomIdBadge({ roomId }: RoomIdBadgeProps) {
  const { copied, copy } = useCopyToClipboard();

  const handleCopy = () => {
    void copy(window.location.href);
  };

  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-border bg-surface/70 py-1 pr-1 pl-3 backdrop-blur-sm">
      <span className="text-xs font-medium text-muted-foreground">Room</span>
      <span className="max-w-[8rem] truncate text-sm font-semibold text-foreground sm:max-w-[14rem]">
        {roomId}
      </span>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? "Invite link copied" : "Copy invite link"}
        title={copied ? "Copied!" : "Copy invite link"}
        className={cn(
          "grid size-8 place-items-center rounded-full transition-colors",
          "focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none",
          copied
            ? "text-emerald-500"
            : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
        )}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </button>
    </div>
  );
}
