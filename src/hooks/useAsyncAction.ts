import { useState } from "react";

export interface AsyncAction<Args extends unknown[]> {
  /** Starts the action. Calls made while it is pending are ignored. */
  run: (...args: Args) => void;
  pending: boolean;
  /** The last failure, cleared when the action runs again. */
  error: unknown;
}

/**
 * Runs an async action from an event handler and tracks its state.
 * The UI gets `pending` and `error` and never handles promises itself.
 */
export function useAsyncAction<Args extends unknown[]>(
  action: (...args: Args) => Promise<void>,
): AsyncAction<Args> {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const run = (...args: Args) => {
    if (pending) return;
    setPending(true);
    setError(null);
    action(...args).then(
      () => {
        setPending(false);
      },
      (reason: unknown) => {
        setError(reason);
        setPending(false);
      },
    );
  };

  return { run, pending, error };
}
