import { PageShell } from "@/components/layout/PageShell";
import { LoadingIndicator } from "@/components/ui/StatusPanel";
import type { RoomId } from "@/domain/room";
import { JoinRoomPanel } from "@/features/room/JoinRoomPanel";
import { RoomNotFound } from "@/features/room/RoomNotFound";
import { RoomView } from "@/features/room/RoomView";
import { useRoomSession } from "@/features/room/useRoomSession";

interface RoomPageProps {
  roomId: RoomId;
}

/** Picks the screen for the current room session. */
export function RoomPage({ roomId }: RoomPageProps) {
  const session = useRoomSession(roomId);

  switch (session.status) {
    case "loading":
      return (
        <PageShell title="Loading room">
          <LoadingIndicator label="Loading room…" />
        </PageShell>
      );
    case "missing":
      return <RoomNotFound />;
    case "guest":
      return (
        <PageShell title={`Join ${roomId}`}>
          <JoinRoomPanel
            room={session.room}
            wasRemoved={session.wasRemoved}
            onJoin={session.join}
          />
        </PageShell>
      );
    case "member":
      return <RoomView room={session.room} me={session.me} />;
  }
}
