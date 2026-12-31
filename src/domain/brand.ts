/**
 * Nominal ("branded") type helper.
 *
 * `Brand<string, "RoomId">` is still a string at runtime, but the compiler
 * refuses to mix it with a plain string or another brand. Values get their
 * brand only through the parse/create functions that check them.
 */
export type Brand<T, Name extends string> = T & { readonly __brand: Name };
