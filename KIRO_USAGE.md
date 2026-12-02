# How Kiro built GitHub Graveyard

## Spec-driven development
`.kiro/specs/github-graveyard/` holds `requirements.md`, `design.md` and `tasks.md`, generated from the project brief. Work followed `tasks.md` in order, and each task ended in a demoable, tested increment.

## Steering
`.kiro/steering/` keeps Kiro on-brief:
- `product.md`: scope guard (Phase 1 only).
- `theme.md`: palette variables, fonts, motion and reduced-motion rules.
- `code-style.md`: TypeScript, pure-logic-in-utils, no per-frame React state.

## Hooks
`.kiro/hooks/verify-on-save.json` runs lint, typecheck and tests when a source file is saved, so regressions surface immediately.

## Log
- Task 1: scaffolded Vite + React + TS, wrote the spec, steering and hook, defined theme tokens.
- Tasks 2-3: utils and data layer written test-first (hash, deadness, epitaphs, cache, GitHub client).
- Tasks 4-7: night scene, landing, lantern overlay, digging and error screens, fog-wipe transitions.
- Tasks 8-12: parallax scene, tombstones, stats header and live controls, modal, bats, fireflies, candles.
- Task 14: README, Vercel and Netlify configs. The optional sound toggle was skipped.
