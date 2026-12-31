/**
 * SQLite access for one room object: the room and the token hashes.
 *
 * The SQL API is synchronous. So a caller can load, change and save a
 * room with no `await` in between, and no other event runs in the middle.
 * Call the token methods only after `loadRoom` found a room, because the
 * tables exist only then.
 */
import type { ParticipantId, Room } from "@/domain/room";
import { parseParticipantId, parseRoom } from "@/domain/validation";

/** Increase when the stored shape changes, and add a migration. */
const SCHEMA_VERSION = 1;

export interface StoredRoom {
  room: Room;
  /** Increases by 1 with each change. */
  revision: number;
}

export class RoomStore {
  readonly #sql: SqlStorage;

  constructor(sql: SqlStorage) {
    this.#sql = sql;
  }

  /**
   * Creates the tables if they do not exist. Call it only to create a
   * room: a visit to a room that does not exist must write nothing.
   */
  createTables(): void {
    this.#sql.exec(`
      CREATE TABLE IF NOT EXISTS room (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        schema_version INTEGER NOT NULL,
        revision INTEGER NOT NULL,
        data TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS participant_token (
        participant_id TEXT PRIMARY KEY,
        token_hash TEXT NOT NULL UNIQUE
      );
    `);
  }

  /** True if a room row exists, valid or not. */
  hasRoom(): boolean {
    if (!this.#hasTables()) return false;
    return (
      this.#sql.exec("SELECT 1 FROM room WHERE id = 1").toArray().length > 0
    );
  }

  /** The room, or `null` if there is none or the data is not valid (NFR-40). */
  loadRoom(): StoredRoom | null {
    if (!this.#hasTables()) return null;
    const [row] = this.#sql
      .exec("SELECT schema_version, revision, data FROM room WHERE id = 1")
      .toArray();
    if (!row) return null;

    const schemaVersion = row["schema_version"];
    const revision = row["revision"];
    const data = row["data"];
    if (
      schemaVersion !== SCHEMA_VERSION ||
      typeof revision !== "number" ||
      typeof data !== "string"
    ) {
      return null;
    }

    try {
      const room = parseRoom(JSON.parse(data));
      return room ? { room, revision } : null;
    } catch {
      return null;
    }
  }

  saveRoom({ room, revision }: StoredRoom): void {
    this.#sql.exec(
      `INSERT INTO room (id, schema_version, revision, data)
       VALUES (1, ?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET
         schema_version = excluded.schema_version,
         revision = excluded.revision,
         data = excluded.data`,
      SCHEMA_VERSION,
      revision,
      JSON.stringify(room),
    );
  }

  saveTokenHash(participantId: ParticipantId, tokenHash: string): void {
    this.#sql.exec(
      `INSERT INTO participant_token (participant_id, token_hash)
       VALUES (?, ?)
       ON CONFLICT (participant_id) DO UPDATE SET
         token_hash = excluded.token_hash`,
      participantId,
      tokenHash,
    );
  }

  /** The participant that owns the token hash, or `null`. */
  findParticipantByTokenHash(tokenHash: string): ParticipantId | null {
    const [row] = this.#sql
      .exec(
        "SELECT participant_id FROM participant_token WHERE token_hash = ?",
        tokenHash,
      )
      .toArray();
    return row ? parseParticipantId(row["participant_id"]) : null;
  }

  deleteTokenHash(participantId: ParticipantId): void {
    this.#sql.exec(
      "DELETE FROM participant_token WHERE participant_id = ?",
      participantId,
    );
  }

  /** A read only check. The token table always comes with the room table. */
  #hasTables(): boolean {
    return (
      this.#sql
        .exec(
          "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'room'",
        )
        .toArray().length > 0
    );
  }
}
