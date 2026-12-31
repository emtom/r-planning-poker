/**
 * One WebSocket for one room, shared by all subscribers of that room.
 *
 * - On open, it sends `hello` with the token for the room (or `null`).
 * - It sends `ping` every 30 seconds. If no message comes back for two
 *   intervals, it drops the socket.
 * - On a lost socket, it rejects open requests and reconnects with
 *   backoff (1 s, 2 s, 4 s … 30 s, with jitter). The fresh snapshot then
 *   replaces the old room.
 * - A request with no reply after 10 seconds fails.
 * - When another tab changes the token, it sends `hello` again, so the
 *   socket binds to the new participant.
 * - It stops when the last subscriber leaves.
 */
import type { RoomId } from "@/domain/room";
import type { RoomView } from "@/domain/room-view";
import {
  PING,
  PONG,
  type CommandMessage,
  type HelloMessage,
  type JoinMessage,
  type ReplyMessage,
} from "@/protocol/messages";
import { parseServerMessage } from "@/protocol/parse";
import {
  RoomConnectionError,
  RoomNotFoundError,
  type ConnectionListener,
  type ConnectionStatus,
  type RoomListener,
  type Unsubscribe,
} from "@/services/room-service";

const PING_INTERVAL_MS = 30_000;
const RECONNECT_BASE_MS = 1_000;
const RECONNECT_MAX_MS = 30_000;
const REQUEST_TIMEOUT_MS = 10_000;

export interface RoomConnectionOptions {
  roomId: RoomId;
  /** The `ws:` or `wss:` URL of the room socket. */
  url: string;
  /** Read at each `hello`, so a token saved after a join is used. */
  getToken: () => string | null;
  /** Calls the listener when another tab changes the token. */
  watchToken: (listener: () => void) => () => void;
  /** The server refused this token. Forget it if it is still stored. */
  onTokenRevoked: (token: string) => void;
  /** The room does not exist. */
  onMissing: () => void;
  /** Called after the connection stopped because no one listens. */
  onIdle: () => void;
}

interface PendingRequest {
  resolve: (reply: ReplyMessage) => void;
  reject: (error: Error) => void;
}

export class RoomConnection {
  readonly #options: RoomConnectionOptions;
  readonly #roomListeners = new Set<RoomListener>();
  readonly #statusListeners = new Set<ConnectionListener>();
  readonly #pending = new Map<string, PendingRequest>();

  #socket: WebSocket | null = null;
  #status: ConnectionStatus = "connecting";
  /** `undefined` until the first snapshot. `null`: the room does not exist. */
  #room: RoomView | null | undefined = undefined;
  #attempt = 0;
  #nextRequestId = 1;
  #lastMessageAt = 0;
  #pingTimer: ReturnType<typeof setInterval> | undefined;
  #reconnectTimer: ReturnType<typeof setTimeout> | undefined;
  #stopped = false;
  /** The token the server knows for this socket: from `hello` or `joined`. */
  #socketToken: string | null = null;
  readonly #unwatchToken: () => void;

  constructor(options: RoomConnectionOptions) {
    this.#options = options;
    window.addEventListener("online", this.#handleOnline);
    window.addEventListener("offline", this.#handleOffline);
    this.#unwatchToken = options.watchToken(this.#handleTokenChange);
    this.#connect();
  }

  addRoomListener(listener: RoomListener): Unsubscribe {
    this.#roomListeners.add(listener);
    // Deliver the known room asynchronously, as for a new snapshot.
    queueMicrotask(() => {
      const room = this.#room;
      if (this.#roomListeners.has(listener) && room !== undefined) {
        listener(room);
      }
    });
    return () => {
      this.#roomListeners.delete(listener);
      this.#stopIfIdle();
    };
  }

  addStatusListener(listener: ConnectionListener): Unsubscribe {
    this.#statusListeners.add(listener);
    queueMicrotask(() => {
      if (this.#statusListeners.has(listener)) listener(this.#status);
    });
    return () => {
      this.#statusListeners.delete(listener);
      this.#stopIfIdle();
    };
  }

  /**
   * Sends a request and resolves with its reply. The server sends the new
   * snapshot before the reply, so subscribers have it first.
   */
  request(
    build: (requestId: string) => JoinMessage | CommandMessage,
  ): Promise<ReplyMessage> {
    const { roomId } = this.#options;
    if (this.#room === null) {
      return Promise.reject(new RoomNotFoundError(roomId));
    }
    const socket = this.#socket;
    if (this.#status !== "open" || socket === null) {
      return Promise.reject(new RoomConnectionError(roomId));
    }

    const requestId = String(this.#nextRequestId);
    this.#nextRequestId += 1;
    return new Promise<ReplyMessage>((resolve, reject) => {
      const timer = setTimeout(() => {
        if (this.#pending.delete(requestId)) {
          reject(new RoomConnectionError(roomId));
        }
      }, REQUEST_TIMEOUT_MS);
      this.#pending.set(requestId, {
        resolve: (reply) => {
          clearTimeout(timer);
          resolve(reply);
        },
        reject: (error) => {
          clearTimeout(timer);
          reject(error);
        },
      });
      socket.send(JSON.stringify(build(requestId)));
    });
  }

  #connect(): void {
    this.#reconnectTimer = undefined;

    let socket: WebSocket;
    try {
      socket = new WebSocket(this.#options.url);
    } catch {
      this.#scheduleReconnect();
      return;
    }
    this.#socket = socket;

    socket.addEventListener("open", () => {
      if (this.#socket !== socket) return;
      this.#sendHello(socket);
      this.#lastMessageAt = Date.now();
      this.#pingTimer = setInterval(() => {
        this.#ping(socket);
      }, PING_INTERVAL_MS);
    });
    socket.addEventListener("message", (event: MessageEvent) => {
      if (this.#socket !== socket) return;
      this.#lastMessageAt = Date.now();
      const data: unknown = event.data;
      this.#handleMessage(data);
    });
    socket.addEventListener("close", () => {
      this.#drop(socket);
    });
  }

  #sendHello(socket: WebSocket): void {
    const hello: HelloMessage = {
      type: "hello",
      token: this.#options.getToken(),
    };
    this.#socketToken = hello.token;
    socket.send(JSON.stringify(hello));
  }

  #ping(socket: WebSocket): void {
    if (Date.now() - this.#lastMessageAt > 2 * PING_INTERVAL_MS) {
      // No answer, not even `pong`: the link is dead.
      this.#drop(socket);
      return;
    }
    if (socket.readyState === WebSocket.OPEN) socket.send(PING);
  }

  #handleMessage(data: unknown): void {
    if (typeof data !== "string" || data === PONG) return;

    const message = parseServerMessage(data);
    if (!message) {
      console.warn("Ignored a server message that is not valid.");
      return;
    }

    switch (message.type) {
      case "room":
        this.#attempt = 0;
        this.#setStatus("open");
        this.#setRoom(message.room);
        return;
      case "missing":
        this.#rejectPending(new RoomNotFoundError(this.#options.roomId));
        this.#options.onMissing();
        this.#setRoom(null);
        return;
      case "token-revoked": {
        const token = this.#socketToken;
        this.#socketToken = null;
        if (token !== null) this.#options.onTokenRevoked(token);
        return;
      }
      case "joined":
        this.#socketToken = message.token;
        this.#settle(message);
        return;
      case "ok":
      case "error":
        this.#settle(message);
        return;
    }
  }

  #settle(reply: ReplyMessage): void {
    if (reply.requestId === null) {
      console.warn("The server refused a message.");
      return;
    }
    const pending = this.#pending.get(reply.requestId);
    if (!pending) return;
    this.#pending.delete(reply.requestId);
    pending.resolve(reply);
  }

  /** Forgets the socket. Reconnects unless stopped or the room is gone. */
  #drop(socket: WebSocket): void {
    if (this.#socket !== socket) return;
    this.#socket = null;
    clearInterval(this.#pingTimer);
    this.#pingTimer = undefined;
    try {
      socket.close();
    } catch {
      // The socket is closed already.
    }
    this.#rejectPending(new RoomConnectionError(this.#options.roomId));

    if (this.#stopped || this.#room === null) return;
    this.#setStatus("reconnecting");
    this.#scheduleReconnect();
  }

  #scheduleReconnect(): void {
    const base = Math.min(
      RECONNECT_MAX_MS,
      RECONNECT_BASE_MS * 2 ** this.#attempt,
    );
    // ±20 % jitter, so many clients do not reconnect at the same moment.
    const delay = base * (0.8 + Math.random() * 0.4);
    this.#attempt += 1;
    this.#reconnectTimer = setTimeout(() => {
      this.#connect();
    }, delay);
  }

  /** The network is back: try now, not after the backoff. */
  #handleOnline = (): void => {
    if (this.#stopped || this.#reconnectTimer === undefined) return;
    clearTimeout(this.#reconnectTimer);
    this.#attempt = 0;
    this.#connect();
  };

  /** Another tab joined (or lost its seat): bind this socket again. */
  #handleTokenChange = (): void => {
    const socket = this.#socket;
    if (socket && socket.readyState === WebSocket.OPEN) {
      this.#sendHello(socket);
    }
  };

  /** The browser knows the network is gone. Do not wait for the ping. */
  #handleOffline = (): void => {
    if (this.#socket) this.#drop(this.#socket);
  };

  #setStatus(status: ConnectionStatus): void {
    if (this.#status === status) return;
    this.#status = status;
    for (const listener of this.#statusListeners) listener(status);
  }

  #setRoom(room: RoomView | null): void {
    this.#room = room;
    for (const listener of this.#roomListeners) listener(room);
  }

  #rejectPending(error: Error): void {
    const pending = [...this.#pending.values()];
    this.#pending.clear();
    for (const { reject } of pending) reject(error);
  }

  /**
   * Stops when no one listens. The check waits for a microtask, so a
   * quick unsubscribe and subscribe (React Strict Mode) keeps the socket.
   */
  #stopIfIdle(): void {
    queueMicrotask(() => {
      if (
        this.#stopped ||
        this.#roomListeners.size > 0 ||
        this.#statusListeners.size > 0
      ) {
        return;
      }
      this.#stop();
      this.#options.onIdle();
    });
  }

  #stop(): void {
    this.#stopped = true;
    window.removeEventListener("online", this.#handleOnline);
    window.removeEventListener("offline", this.#handleOffline);
    this.#unwatchToken();
    clearTimeout(this.#reconnectTimer);
    this.#reconnectTimer = undefined;
    const socket = this.#socket;
    if (socket) this.#drop(socket);
  }
}
