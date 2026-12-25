## Linting

The `lint` script runs Oxlint with the rules in `oxlint.config.ts`.
Run it after changing code and fix each finding in the code: do not disable a
rule, add an ignore or add a cast. Fix type errors first.

Common findings:

- Unhandled promise: `await` it, return it or give it a `.catch()`. Use `void`
  only when a failure needs no handling.
- `as` cast: check the value instead.
- `sort()` or `reverse()`: use `toSorted()` or `toReversed()`.
- Impure render: read the clock, random values and refs in an effect or a
  handler.
- Component defined inside a component: move it to module level.
- File over 600 lines: move a component, hook or helper into its own file.

## Project structure

- Framework is TanStack Start.
- Page sections live in `src/components/<page>/`, shared pieces in `src/components/common`, header/footer in `src/components/layout`, scroll and counter animation in `src/components/motion` (use `Reveal` and `Counter`, not ad-hoc motion code), so every page animates the same way and respects reduced motion.
- Site content (areas, items, access labels, nav) is defined once in `src/lib/site-data.ts`; pages read from it so the offer stays consistent.
- Colors, fonts and shadows are tokens in `src/styles.css`; components never hard-code colors.
