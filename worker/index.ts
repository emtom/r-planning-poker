/**
 * Worker entry. Static assets (the SPA) need no Worker code: wrangler.jsonc
 * runs the Worker first only for `/api/*`.
 *
 * Routes:
 * - `GET /api/health`: liveness check.
 * - `POST /api/rooms`: create a room.
 * - `GET /api/rooms/:roomId/socket`: WebSocket upgrade, sent to the room object.
 */
import type { Participant, ParticipantId, RoomId } from "@/domain/room";
import { generateRoomId } from "@/domain/room-id";
import { parseRoomId } from "@/domain/validation";
import {
  API_PATHS,
  MAX_MESSAGE_LENGTH,
  type CreateRoomResult,
} from "@/protocol/messages";
import { parseCreateRoomBody, parseJson } from "@/protocol/parse";

import { RoomObject } from "./room-object";
import { createToken, hashToken } from "./tokens";

export { RoomObject };

/** Stops room creation from looping if IDs keep colliding. */
const MAX_ID_ATTEMPTS = 5;

const SOCKET_PATH = /^\/api\/rooms\/([^/]+)\/socket$/;

export default {
  fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (request.method === "GET" && pathname === API_PATHS.health) {
      return Response.json({ ok: true });
    }
    if (request.method === "POST" && pathname === API_PATHS.rooms) {
      return createRoom(request, env);
    }
    const socketMatch = SOCKET_PATH.exec(pathname);
    if (request.method === "GET" && socketMatch) {
      return openSocket(request, env, url, socketMatch[1] ?? "");
    }
    return new Response("Not found", { status: 404 });
  },
} satisfies ExportedHandler<Env>;

async function createRoom(request: Request, env: Env): Promise<Response> {
  // A JSON content type forces a CORS preflight for cross-site requests.
  const contentType = request.headers.get("Content-Type") ?? "";
  // Refuse a body with no valid length (for example a chunked upload)
  // before reading it, so a large body never fills the memory.
  const lengthHeader = request.headers.get("Content-Length");
  const declaredLength =
    lengthHeader === null ? Number.NaN : Number(lengthHeader);
  if (
    !contentType.startsWith("application/json") ||
    !Number.isSafeInteger(declaredLength) ||
    declaredLength <= 0 ||
    declaredLength > MAX_MESSAGE_LENGTH
  ) {
    return badRequest();
  }

  const text = await request.text();
  const body =
    text.length > MAX_MESSAGE_LENGTH
      ? null
      : parseCreateRoomBody(parseJson(text));
  if (!body) return badRequest();

  const token = createToken();
  const host: Participant = {
    id: crypto.randomUUID() as ParticipantId,
    name: body.hostName,
    role: body.hostRole,
    joinedAt: new Date().toISOString(),
  };
  const hostTokenHash = await hashToken(token);

  for (let attempt = 0; attempt < MAX_ID_ATTEMPTS; attempt += 1) {
    const roomId = generateRoomId();
    const created = await roomObject(env, roomId).create({
      roomId,
      deckType: body.deckType,
      host,
      hostTokenHash,
    });
    if (created) {
      const result: CreateRoomResult = {
        roomId,
        participantId: host.id,
        token,
      };
      return Response.json(result, {
        status: 201,
        headers: { "Cache-Control": "no-store" },
      });
    }
  }

  return new Response("No free room ID. Try again.", { status: 503 });
}

function openSocket(
  request: Request,
  env: Env,
  url: URL,
  rawRoomId: string,
): Response | Promise<Response> {
  if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
    return badRequest();
  }

  // Refuse sockets from other sites (cross-site WebSocket hijacking).
  const origin = request.headers.get("Origin");
  if (origin !== null && origin !== url.origin) return badRequest();

  let decoded: string;
  try {
    decoded = decodeURIComponent(rawRoomId);
  } catch {
    return badRequest();
  }
  const roomId = parseRoomId(decoded);
  if (roomId === null || roomId !== decoded) return badRequest();

  return roomObject(env, roomId).fetch(request);
}

function roomObject(env: Env, roomId: RoomId) {
  return env.ROOMS.get(env.ROOMS.idFromName(roomId));
}

function badRequest(): Response {
  return new Response("Bad request", { status: 400 });
}
