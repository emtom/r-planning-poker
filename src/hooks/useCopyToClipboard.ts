import { useEffect, useRef, useState } from "react";

interface UseCopyToClipboardResult {
  copied: boolean;
  copy: (value: string) => Promise<void>;
}

/**
 * Copy text to the clipboard and expose a transient `copied` flag
 * (auto-resets after `resetMs`) so callers can show confirmation UI.
 */
export function useCopyToClipboard(resetMs = 1800): UseCopyToClipboardResult {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  useEffect(() => {
    return () => {
      clearTimeout(timeoutRef.current);
    };
  }, []);

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        setCopied(false);
      }, resetMs);
    } catch {
      setCopied(false);
    }
  };

  return { copied, copy };
}
