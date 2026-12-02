# Code style

- TypeScript strict. Function components and hooks. No `any`.
- Pure logic lives in `src/utils` and gets unit tests. Hooks in `src/hooks`.
- One component per file, with its CSS file next to it.
- Do not store per-frame values in React state. Write CSS variables or transforms through refs.
- Keep files small and named for what they do.
