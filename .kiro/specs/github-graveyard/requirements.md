# Requirements: GitHub Graveyard (Phase 1)

Hackathon: Kiroween, **Costume Contest**. Spooky design must enhance function.
Out of scope for Phase 1: AI features, backend, auth, resurrection.

## 1. Landing screen
1.1 WHEN the app loads THEN a full-screen night scene SHALL show a gradient sky, large glowing moon, drifting fog, a dead-tree silhouette and a gothic iron fence.
1.2 The title "GitHub Graveyard" SHALL use a gothic display font with a subtle flicker glow and appear letter by letter.
1.3 The tagline SHALL read "Every developer has a graveyard. Let's visit yours."
1.4 A username input styled as an engraved stone slab and a "Dig up my projects" button (hover glow, press animation) SHALL be present.
1.5 Entrance order: fog rolls in, moon fades up, title appears.
1.6 WHEN the input is empty THEN submission SHALL be blocked with a themed hint.

## 2. Data and dead-repo detection
2.1 The app SHALL fetch public repos once from `GET /users/{u}/repos?per_page=100&sort=pushed&type=owner` (max 100).
2.2 A repo is dead WHEN its last push is >= the threshold days ago. Threshold options: 30 / 90 / 180 / 365 (default 90).
2.3 Forks SHALL be excluded by default, with a toggle to include them.
2.4 Changing the slider or toggle SHALL re-filter client-side with no network call.
2.5 Results SHALL be cached in localStorage for 10 minutes per lowercased username.
2.6 An optional `VITE_GITHUB_TOKEN` SHALL be sent as a Bearer token when set.
2.7 While loading, a "Digging..." view with a shovel animation and dirt particles SHALL show.
2.8 Errors SHALL be themed:
   - 404: "No grave by that name..."
   - 403/429 with no remaining quota: "The spirits are tired. Come back later."
   - network failure: a themed network message
   - zero dead repos: "Your graveyard is empty... suspiciously alive."
2.9 Archived status SHALL only influence epitaphs, not deadness.

## 3. Graveyard view
3.1 A wide scrollable parallax scene SHALL have at least 3 layers (hills, trees, tombstones, ground fog) moving at different speeds on scroll or mouse move.
3.2 Each dead repo SHALL be a tombstone whose shape (rounded, cross, obelisk, broken), tilt, moss and cracks are derived deterministically from the repo name.
3.3 A tombstone SHALL show name (carved text), language, stars, Born, Died, and "Rested X days/months/years".
3.4 A rule-based epitaph (3-4 variants per rule, no LLM) SHALL be shown.
3.5 Tombstones SHALL rise in sequence with a dust puff.
3.6 Hover SHALL lift, wobble and glow the tombstone and brighten nearby candles.
3.7 A stats header SHALL show "X projects buried", "oldest grave: <repo> (<years> ago)", "Most haunted language: <lang>".
3.8 Clicking a tombstone SHALL open an accessible modal with details and a "View on GitHub" link.

## 4. Spooky UI
4.1 Palette via CSS variables: #0b0614, deep indigo, #7CFFB2, #EDE7D9, blood red.
4.2 Gothic display font for headings, Inter for body; body text SHALL meet WCAG AA.
4.3 The cursor SHALL act as a lantern (radial light over dark overlay). On touch devices an ambient glow plus tap highlights SHALL replace it.
4.4 Ambient life: fog, bats, candles, stars, fireflies/dust (lightweight, ~60fps).
4.5 A fog-wipe transition SHALL connect landing and graveyard.
4.6 The layout SHALL be mobile-first and responsive.
4.7 `prefers-reduced-motion` SHALL disable heavy animation.
4.8 All interactive elements SHALL be keyboard accessible with visible focus.
