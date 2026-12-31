/**
 * Join conditional class names into a single string.
 * Falsy values are ignored; consumer-supplied classes should be passed
 * last so they can override base styles.
 */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}
