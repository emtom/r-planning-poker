# 0008. Strict tooling and pinned dependencies

- Status: Accepted
- Date: 2026-12-31

## Context

The project must look and be carefully built. Tooling catches many defects before review, and it keeps the style the same in all files.

## Decision

- **TypeScript** runs with `strict`, `noUncheckedIndexedAccess`, `noImplicitReturns`, `noImplicitOverride` and `noPropertyAccessFromIndexSignature`.
- **ESLint** uses the type-aware `strictTypeChecked` and `stylisticTypeChecked` configs, plus the React Hooks and React Refresh rules. Warnings fail the lint.
- **Prettier** formats all files. The Tailwind plugin sorts class names.
- **Imports** across folders use the `@/` alias. Relative parent imports (`../`) fail the lint.
- **Dependencies** have exact versions. The pnpm `minimumReleaseAge` setting (7 days) blocks very new releases, as a supply-chain guard.
- **React Compiler** handles memoization. We do not write `useMemo`, `useCallback` or `memo` by hand.

We did not add `eslint-plugin-jsx-a11y`: it does not support ESLint 10 yet. We follow the accessibility checklist in the [design system](../../design/design-system.md#accessibility-checklist) by hand.

## Consequences

- `pnpm run check` gives one clear pass or fail.
- Some code needs explicit guards (for example, for array index access). This is the intended effect.
