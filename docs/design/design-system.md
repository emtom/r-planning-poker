# Design system

The visual language is friendly and calm: soft surfaces, round corners, one violet primary color and one pink accent. All values are tokens in [`src/index.css`](../../src/index.css). Components use the tokens through Tailwind utilities, never raw color values.

## Color tokens

Each token has a light and a dark value. The `dark` class on `<html>` selects the dark values.

| Token                | Utility example           | Light     | Dark      | Use                       |
| -------------------- | ------------------------- | --------- | --------- | ------------------------- |
| `background`         | `bg-background`           | `#f6f5fc` | `#131220` | Page background           |
| `surface`            | `bg-surface`              | `#ffffff` | `#1b1a2b` | Tiles, inputs, cards      |
| `surface-muted`      | `bg-surface-muted`        | `#f1eff9` | `#232136` | Hover states, quiet areas |
| `border`             | `border-border`           | `#e6e3f1` | `#312e47` | Borders and dividers      |
| `foreground`         | `text-foreground`         | `#1c1a2b` | `#edebf7` | Main text                 |
| `muted-foreground`   | `text-muted-foreground`   | `#6a6680` | `#9b97b5` | Secondary text            |
| `primary`            | `bg-primary`              | `#6c5ce7` | `#8b7cf0` | Main actions, selection   |
| `primary-foreground` | `text-primary-foreground` | `#ffffff` | `#131220` | Text on primary           |
| `accent`             | `text-accent`             | `#d6336c` | `#ff8fb0` | Special cards, card back  |
| `danger`             | `text-danger`             | `#d92d3f` | `#ff6b7a` | Errors                    |
| `ring`               | `ring-ring`               | `#6c5ce7` | `#a99ff7` | Focus indicator           |

### Measured contrast

| Pair                               | Light  | Dark   | Needed |
| ---------------------------------- | ------ | ------ | ------ |
| `muted-foreground` on `background` | 5.07:1 | 6.60:1 | 4.5:1  |
| `primary-foreground` on `primary`  | 4.86:1 | 5.50:1 | 4.5:1  |
| `primary` on `surface`             | 4.86:1 | 5.08:1 | 4.5:1  |
| `danger` on `surface`              | 4.78:1 | 6.21:1 | 4.5:1  |
| `accent` on `surface`              | 4.62:1 | 7.98:1 | 4.5:1  |
| `ring` on `background`             | 4.48:1 | 7.92:1 | 3:1    |

Measure again when you change a token. Record the new values here.

## Shape

The corner radii are concentric. A control inside a tile shares the center of the tile's corner curve.

| Token             | Value                      | Use                      |
| ----------------- | -------------------------- | ------------------------ |
| `rounded-control` | `1rem`                     | Buttons, inputs, choices |
| `rounded-tile`    | `1rem + 1.5rem` = `2.5rem` | `Surface` tiles (`p-6`)  |

Rule: `tile radius = control radius + tile padding`. If you change the `Surface` padding, change `--radius-tile` too.

## Typography

- Font: **Nunito Variable**, bundled (no third-party request, see [ADR 0006](../architecture/decisions/0006-no-third-party-requests.md)).
- Headings use `font-bold tracking-tight`. Long headings use `text-balance`. Paragraphs use `text-pretty`.

## Components

| Component     | File                                                            | Purpose                                                |
| ------------- | --------------------------------------------------------------- | ------------------------------------------------------ |
| `Button`      | [`Button.tsx`](../../src/components/ui/Button.tsx)              | Actions. Variants: primary, secondary, ghost, outline. |
| `ButtonLink`  | [`ButtonLink.tsx`](../../src/components/ui/ButtonLink.tsx)      | Navigation that looks like a button.                   |
| `TextField`   | [`TextField.tsx`](../../src/components/ui/TextField.tsx)        | Labelled input with hint and error.                    |
| `ChoiceGroup` | [`ChoiceGroup.tsx`](../../src/components/ui/ChoiceGroup.tsx)    | Single choice on native radio inputs.                  |
| `Surface`     | [`Surface.tsx`](../../src/components/ui/Surface.tsx)            | Elevated tile.                                         |
| `CardFace`    | [`CardFace.tsx`](../../src/components/ui/CardFace.tsx)          | Playing card: empty, face down or face up.             |
| `Avatar`      | [`Avatar.tsx`](../../src/components/ui/Avatar.tsx)              | Initials on a color from the participant ID.           |
| `StatusPanel` | [`StatusPanel.tsx`](../../src/components/ui/StatusPanel.tsx)    | Not-found, error and loading states.                   |
| `PageShell`   | [`PageShell.tsx`](../../src/components/layout/PageShell.tsx)    | Header, skip link, main area, footer, page title.      |
| `ThemeToggle` | [`ThemeToggle.tsx`](../../src/components/theme/ThemeToggle.tsx) | Light, dark and system theme buttons.                  |

Rules for components:

- A component in `src/components` knows nothing about features or services.
- Accept `className` last, so the caller can extend the styles. Merge classes with `cn()`.
- Use native elements first (`button`, `input type="radio"`, `fieldset`). Add ARIA only when no native element fits.

## Accessibility checklist

Check each new screen against this list.

- [ ] The page has one `h1` and a unique `<title>` (use the `title` prop of `PageShell`).
- [ ] All controls work with Tab, Shift+Tab, Enter and Space.
- [ ] Focus is visible on every control (`focus-visible:ring-3 focus-visible:ring-ring`).
- [ ] Each input has a visible `label`. Errors use `aria-invalid` and `aria-describedby`.
- [ ] Icon-only buttons have an `aria-label`.
- [ ] Decorative icons and visuals have `aria-hidden`. Hidden visuals have a `sr-only` text equivalent.
- [ ] Status changes that matter use `aria-live="polite"` or `role="status"`. Errors use `role="alert"`.
- [ ] Toggle buttons use `aria-pressed`.
- [ ] Animations use the `motion-safe:` variant.
- [ ] Controls that appear on hover also appear on focus and on touch screens (`pointer-coarse:`).
- [ ] The screen works at 320 px wide and at 200 % zoom.
- [ ] New colors meet the contrast table above.
