<div align="center">

<img src="public/favicon.svg" width="84" alt="Tombstone icon" />

# ☠️ GitHub Graveyard

### *Every developer has a graveyard. Let's visit yours.*

Type a GitHub username. Every abandoned repo rises from the earth as a tombstone
in a haunted, lantern-lit, parallax cemetery. **The graveyard is the dashboard.**

<br />

![Kiroween](https://img.shields.io/badge/Kiroween-Costume%20Contest-7CFFB2?style=for-the-badge&labelColor=0b0614)
![React](https://img.shields.io/badge/React-19-EDE7D9?style=for-the-badge&logo=react&logoColor=7CFFB2&labelColor=0b0614)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-EDE7D9?style=for-the-badge&logo=typescript&logoColor=7CFFB2&labelColor=0b0614)
![Vite](https://img.shields.io/badge/Vite-8-EDE7D9?style=for-the-badge&logo=vite&logoColor=7CFFB2&labelColor=0b0614)
![Built with Kiro](https://img.shields.io/badge/Built%20with-Kiro-d6334a?style=for-the-badge&labelColor=0b0614)

<br />

`🌕 moonlit landing` &nbsp;·&nbsp; `🐦‍⬛ crows` &nbsp;·&nbsp; `🏮 lantern cursor` &nbsp;·&nbsp; `🪦 deterministic tombstones` &nbsp;·&nbsp; `🕯️ reactive candles` &nbsp;·&nbsp; `🦇 bats`

</div>

---

## 📖 The idea

Most developers have dozens of half-finished repos. GitHub shows them as a flat list. **GitHub Graveyard** shows them as what they are: a cemetery.

Enter a username and the app fetches the user's public repos, decides which ones are **dead** (untouched for 30, 90, 180 or 365 days, your choice), and buries each one as a unique tombstone. Each stone shows when the project was **born**, when it **died**, how long it has **rested**, and a short rule-based **epitaph** such as *"Died without explaining itself."*

The spooky design does real work. The lantern cursor makes you explore. Depth and parallax show how many projects you have lost. Hover reveals details. Nothing is decoration only.

> Built for the **Kiroween Costume Contest**: a polished, unforgettable haunting UI whose spooky elements enhance the app's function. It runs entirely in the browser with no backend.

---

## ✨ Features

| | |
|---|---|
| 🌙 **Landing scene** | Gradient night sky, glowing moon, drifting fog, a dead tree, an iron fence, flocks of crows that swoop in and vanish, and a flickering title that appears letter by letter. |
| 🪨 **Stone-slab input** | The username field is engraved stone. The "Dig up my projects" button glows on hover and sinks when pressed. |
| ⛏️ **Digging** | A themed loading screen with a shovel, flying dirt and a growing mound. |
| 🧟 **Dead-repo detection** | One API call for up to 100 repos. A slider (30 / 90 / 180 / 365 days) and a fork toggle re-filter **instantly with no refetch**. |
| 🪦 **Unique tombstones** | Shape (rounded, cross, obelisk, broken), tilt, moss and cracks are all derived from the repo name, so a repo always gets the same grave. |
| 📜 **Epitaphs** | A rule-based pool with 3 to 4 variants per rule, with no LLM involved. |
| 🏮 **Lantern cursor** | The world is dim except near your light. On touch devices it becomes an ambient glow with tap highlights. |
| 🕯️ **Ambient life** | Fog, stars, fireflies, dust, bats at random intervals, and candles that flare when you hover a grave. |
| 🌫️ **Cinematic transitions** | A fog wipe and a "descending into the cemetery" zoom between screens. |
| ♿ **Accessible** | Keyboard navigation, visible focus, a focus-trapped modal, and `prefers-reduced-motion` support. |
| 📱 **Responsive** | Mobile first, with swipe scrolling through the graveyard. |

### Themed messages

| Situation | Message |
|---|---|
| User not found | *No grave by that name...* |
| Rate limited | *The spirits are tired. Come back later.* |
| Network failure | *The ghost lines are down.* |
| No dead repos | *Your graveyard is empty... suspiciously alive.* |

---

## 🏗️ Architecture

Everything runs client-side. The only external service is the public GitHub REST API.

```mermaid
flowchart TB
  subgraph Browser["🌐 Browser (React + Vite, no backend)"]
    direction TB

    subgraph Shell["App shell"]
      App["App.tsx<br/>view state machine"]
      Lantern["Lantern overlay<br/>(global)"]
      Wipe["FogWipe transition"]
    end

    subgraph Views["Views"]
      Landing["Landing<br/>+ Crows + NightScene"]
      Digging["Digging"]
      Status["StatusScreen<br/>(error / empty)"]
      Graveyard["GraveyardPage"]
    end

    subgraph GY["Graveyard internals"]
      Header["GraveyardHeader<br/>stats + slider + fork toggle"]
      Scene["GraveyardScene<br/>parallax layers"]
      Tomb["Tombstone<br/>+ Candle"]
      Modal["GraveModal"]
    end

    subgraph Data["Data layer"]
      Hook["useGithubRepos"]
      Client["githubClient<br/>(typed GhError)"]
      Cache[("localStorage cache<br/>ghg:v1:username, 10 min")]
    end

    subgraph Logic["Pure logic (utils/, unit tested)"]
      Dead["deadness<br/>isDead / filterDead"]
      Pick["tombstone picker<br/>FNV-1a + mulberry32"]
      Epi["epitaph rules"]
      Stats["stats"]
      Dates["dates"]
    end

    subgraph Atmos["Atmosphere"]
      Canvas["AmbientCanvas<br/>stars, fireflies, dust"]
      Fog["Fog"]
      Bats["Bats"]
      Crows["Crows"]
    end
  end

  GH[("GitHub REST API<br/>api.github.com")]

  App --> Landing & Digging & Status & Graveyard
  App --> Lantern & Wipe
  App --> Hook
  Hook --> Cache
  Hook --> Client --> GH
  Graveyard --> Header & Scene & Modal
  Scene --> Tomb
  Graveyard --> Dead & Stats
  Tomb --> Pick & Epi & Dates
  Landing & Scene --> Atmos
```

### Layers at a glance

| Layer | Folder | Responsibility |
|---|---|---|
| **Views** | `src/components/{landing,graveyard,ui}` | Screens and their styles, one CSS file per area. |
| **Atmosphere** | `src/components/atmosphere` | Reusable spooky building blocks: sky, fog, canvas particles, bats, crows, lantern. |
| **Hooks** | `src/hooks` | `useGithubRepos`, `useLantern`, `useParallax`, `useReducedMotion`, `useMediaQuery`. |
| **Utils** | `src/utils` | Pure, tested logic: deadness, epitaphs, tombstone picker, dates, stats, GitHub client, cache, layout, parallax math. |
| **Styles** | `src/styles` | CSS variable tokens, base styles, shared animations. |

---

## 🔄 Workflow

### 1. User journey

```mermaid
stateDiagram-v2
  [*] --> Landing
  Landing --> Digging: submit username
  Digging --> Graveyard: dead repos found
  Digging --> Empty: 0 dead repos
  Digging --> Error: 404 / rate limit / network
  Graveyard --> Modal: click or Enter on a tombstone
  Modal --> Graveyard: Esc / backdrop / Close
  Graveyard --> Graveyard: slider or fork toggle
  Graveyard --> Landing: Leave
  Error --> Landing: Try another name
  Empty --> Landing: Try another name
```

Each arrow between screens plays a **fog wipe**, and entering the graveyard adds a slow descending zoom.

### 2. Request and caching sequence

```mermaid
sequenceDiagram
  actor U as User
  participant L as Landing
  participant A as App
  participant H as useGithubRepos
  participant C as localStorage
  participant G as GitHub API

  U->>L: types "octocat", presses Enter
  L->>A: onSubmit("octocat")
  A->>A: show Digging (minimum 1.8s for drama)
  A->>H: load("octocat")
  H->>C: read ghg:v1:octocat
  alt fresh cache (under 10 min)
    C-->>H: repos
  else miss or expired
    H->>G: GET /users/octocat/repos?per_page=100&sort=pushed&type=owner
    alt 200
      G-->>H: repos
      H->>C: write {ts, repos}
    else 404
      G-->>H: not_found
    else 403 / 429 with no quota
      G-->>H: rate_limit
    else request fails
      H-->>H: network
    end
  end
  H-->>A: result
  A->>A: filterDead(repos, 90 days, no forks)
  A-->>U: Graveyard, Empty or Error screen
```

### 3. How a repo becomes a tombstone

```mermaid
flowchart LR
  R["Repo from GitHub"] --> D{"last push<br/>≥ threshold days?<br/>fork allowed?"}
  D -- no --> X["stays alive<br/>(not buried)"]
  D -- yes --> S["Seeded by repo name<br/>FNV-1a → mulberry32"]
  S --> Shape["shape<br/>rounded / cross / obelisk / broken"]
  S --> Look["tilt ±4°, moss, cracks"]
  R --> E["epitaph rules<br/>archived, popular, no description,<br/>0 stars, ancient, fallback"]
  R --> T["Born, Died, Rested X"]
  Shape & Look & E & T --> G["🪦 Tombstone"]
  G --> P["Placed in one of two depth rows<br/>by its index"]
```

The same repo name always produces the same grave, so your cemetery looks the same every visit.

### 4. Parallax depth

The graveyard scrolls sideways. Far layers move slowly, near layers quickly, and the front fog overtakes the tombstones.

```mermaid
flowchart LR
  subgraph far["farther (moves less)"]
    M["Moon ×0.03"] --> HF["Far hills ×0.12"] --> HN["Near hills ×0.28"] --> TR["Tree line ×0.50"] --> FE["Iron fence ×0.75"]
  end
  FE --> GR["🪦 Tombstones ×1.00<br/>(native scroll)"]
  GR --> FF["Front fog ×1.35"]
```

Layers move with `transform` only, updated in one `requestAnimationFrame` per frame, so there are no React re-renders while you scroll. A small pointer-driven shift adds depth on desktop.

### 5. Lantern pipeline

```mermaid
flowchart LR
  P["pointermove"] --> R["rAF-throttled handler"]
  R --> V["writes --lx / --ly<br/>CSS variables"]
  V --> O["dark overlay with a<br/>radial-gradient hole"]
  T["touch device<br/>(pointer: coarse)"] --> Amb["ambient glow +<br/>tap highlight"]
  RM["reduced motion"] --> Soft["larger, softer light,<br/>no easing"]
```

The overlay sits above the scene and below the interface, so text controls stay readable while the world stays dim.

---

## 🎨 Spooky design system

| Token | Value | Use |
|---|---|---|
| `--c-void` | `#0b0614` | Near-black purple background |
| `--c-indigo` | `#1d1240` | Sky and hills |
| `--c-green` | `#7CFFB2` | Sickly green glow: focus, links, stats |
| `--c-bone` | `#EDE7D9` | Body text and moon |
| `--c-blood` | `#d6334a` | Errors and the "Rested" line |

**Fonts:** Creepster and UnifrakturCook for display text, Inter for readable body text. All colors, fonts and z-index layers live in `src/styles/tokens.css`.

**Performance:** animation uses `transform` and `opacity` only. All stars, fireflies and dust share **one canvas** with capped particle counts, and it pauses when the tab is hidden.

---

## 🚀 Getting started

```bash
git clone <your-repo-url>
cd github-graveyard
npm install
npm run dev        # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Typecheck and build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm test` | Run unit and component tests once |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit |

### Optional GitHub token

Unauthenticated requests are limited to **60 per hour**. Results are cached for 10 minutes to stay under that. To raise the limit to 5000 per hour:

```bash
cp .env.example .env
# then set VITE_GITHUB_TOKEN=<token>
```

> ⚠️ **Security caveat:** `VITE_` variables are bundled into the client and visible to anyone who loads the site. Use a token with **no scopes** (public data only), keep it **local**, and never deploy a privileged token.

### Deploy

It's a static site. `vercel.json` and `netlify.toml` are included.

- Build command: `npm run build`
- Output directory: `dist`

---

## 🗂️ Project structure

```
src/
├── App.tsx                     view state machine + transitions
├── types.ts
├── components/
│   ├── landing/                Landing, FlickerTitle, StoneSlabInput
│   ├── graveyard/              GraveyardPage, GraveyardScene, GraveyardHeader,
│   │                           Tombstone, TombstoneArt, Candle, GraveModal, SceneArt
│   ├── atmosphere/             NightScene, Fog, AmbientCanvas, Bats, Crows,
│   │                           Lantern, Silhouettes
│   └── ui/                     Digging, StatusScreen, FogWipe
├── hooks/                      useGithubRepos, useLantern, useParallax,
│                               useReducedMotion, useMediaQuery
├── utils/                      deadness, epitaph, tombstone, hash, dates, stats,
│                               githubClient, cache, layout, parallax, particles,
│                               bats, crows, messages
├── styles/                     tokens.css, base.css, animations.css
└── test/                       setup and fixtures
.kiro/
├── specs/github-graveyard/     requirements.md, design.md, tasks.md
├── steering/                   product.md, theme.md, code-style.md
└── hooks/                      verify-on-save.json
```

---

## 🧪 Testing

Vitest and React Testing Library cover:

- **Logic:** hashing and determinism, dead-repo threshold boundaries, fork filtering, every epitaph rule and its priority, stats, and date formatting.
- **Data:** the GitHub client for 200, 404, rate-limit and network failures, token header, cache hit, expiry and corruption.
- **UI:** the landing form, the whole error flow, tombstone rendering, the live slider and fork toggle with no network call, the modal focus trap and focus restore, and the lantern for fine, coarse and reduced-motion pointers.

---

## 🧙 Built with Kiro

This project was built spec-first with [Kiro](https://kiro.dev):

- **Specs:** `requirements.md`, `design.md` and `tasks.md` in `.kiro/specs/github-graveyard/` drove each task in order.
- **Steering:** `product.md` (scope), `theme.md` (palette, motion rules) and `code-style.md` kept every change on-brief.
- **Hooks:** `verify-on-save.json` runs lint, typecheck and tests when a source file is saved.

Details are in [KIRO_USAGE.md](./KIRO_USAGE.md).

---

## 🔮 Roadmap

Phase 1 is complete. Planned next:

- Resurrection flows for abandoned repos
- AI-written epitaphs
- Optional ambient sound toggle

---

<div align="center">

*Rest in peace, `todo-app-final-v2`.* 🪦

</div>
