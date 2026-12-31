/** Build-time settings. See `.env.example`. */
interface ImportMetaEnv {
  /** `remote` (default) uses the server. `local` keeps rooms in this browser. */
  readonly VITE_ROOM_SERVICE?: "local" | "remote";
}
