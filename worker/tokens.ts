/**
 * Participant tokens.
 *
 * A token proves that a socket belongs to a participant. The client keeps
 * it in `localStorage`. The room object stores only its SHA-256 hash.
 */

const TOKEN_BYTES = 32;

/** 32 random bytes, base64url without padding (43 characters). */
export function createToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(TOKEN_BYTES));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

/** The SHA-256 hash of a token, as lowercase hex. */
export async function hashToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(token),
  );
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}
