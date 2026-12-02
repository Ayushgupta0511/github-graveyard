# Design: GitHub Graveyard (Phase 1)

## Stack
React + Vite + TypeScript, plain CSS with variables, Framer Motion, Vitest + RTL. Client-only.

## Flow
`landing -> digging -> graveyard | error | empty`, held in a small state machine in `App`. `AnimatePresence` plays a fog wipe between phases.

```mermaid
flowchart LR
  Landing -->|submit| Digging
  Digging -->|dead repos| Graveyard
  Digging -->|404 / rate limit / network| Error
  Digging -->|0 dead| Empty
  Graveyard -->|click| Modal
  Error --> Landing
  Empty --> Landing
```

## Data
- `githubClient` makes the single request and throws a typed `GhError` (`not_found | rate_limit | network`).
- `cache` stores `{ts, repos}` under `ghg:v1:<username>` for 10 minutes and tolerates corrupt JSON or missing storage.
- `useGithubRepos` returns raw repos. `deadness.filterDead` is a pure function, so the slider is instant.

## Determinism
FNV-1a hash of the repo name seeds mulberry32. The PRNG drives shape, tilt (+-4 deg), moss, cracks and epitaph variant.

## Rendering
SVG for tombstones, trees, fence, bats and hills. CSS for fog and layers. One Canvas for stars, fireflies and dust (capped counts, paused when the tab is hidden).

## Lantern
A fixed overlay with a radial-gradient mask driven by `--lx` / `--ly`. A rAF-throttled pointer handler writes the variables directly, so there are no React re-renders per move. `pointer: coarse` switches to an ambient glow.

## Parallax
A horizontally scrollable scene. Each layer gets `translate3d(scrollLeft * factor + mouse offset)`, transform only. Tombstones occupy two depth rows. Width scales with the repo count.

## Accessibility
Tombstones are buttons with accessible names. The modal traps focus, closes on Esc or backdrop, and restores focus. `useReducedMotion` plus a CSS media query disable heavy motion.

## Layout
```
src/components/{landing,graveyard,atmosphere,ui}
src/hooks  src/utils  src/styles
```
