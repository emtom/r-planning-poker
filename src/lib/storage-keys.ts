/**
 * Every key the app writes to Web Storage, in one place.
 *
 * All keys use the "ppoker" prefix so they never clash with other apps on
 * the same origin. The theme key is also read by the inline script in
 * index.html: change both together.
 */
export const STORAGE_KEYS = {
  theme: "ppoker-theme",
  displayName: "ppoker:display-name",
  roomPrefix: "ppoker:room:",
  membershipPrefix: "ppoker:membership:",
  tokenPrefix: "ppoker:token:",
} as const;
