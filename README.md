# TOUCH GRASS — THE WORLD TREE

**Close 47 browser tabs, outsmart Doctor Goon, and restore the World Tree.**

Play the live build: **[pleasetouchgrass.app](https://pleasetouchgrass.app)**

![React](https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646cff?style=flat-square&logo=vite&logoColor=white)
![HTML5 Canvas](https://img.shields.io/badge/HTML5-Canvas-e34f26?style=flat-square&logo=html5&logoColor=white)
![Gemini API](https://img.shields.io/badge/Gemini-Personalisation-00c875?style=flat-square)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

---

## Overview

**TOUCH GRASS — THE WORLD TREE** is a browser-based narrative platformer and boss-battle game built with React, TypeScript, Vite, HTML5 Canvas, and Web Audio.

Doctor Goon is stealing everyone's focus while humanity stays glued to 47 open browser tabs. Pick one of four developer archetypes, clear your tab chaos, uncover a hidden path beneath the starting platform, confront your procrastination at the World Tree, and defeat Doctor Goon in **The Four Trials** — or betray Loki for the alternate ending.

| Doctor Goon & the Void Platforms | The World Tree Sanctuary |
| :---: | :---: |
| ![Doctor Goon and floating emerald-lit Void platforms](artwork/TOUCHGRASS.png) | ![The World Tree lit by northern lights](artwork/world-tree.png) |
| *Void platforming & Doctor Goon encounter artwork (`artwork/TOUCHGRASS.png`)* | *The World Tree restoration & decision scene (`artwork/world-tree.png`)* |

---

## Gameplay Flow

1. **Goal Onboarding & Mode Selection:** Enter something you have been putting off (`START MY PERSONAL JOURNEY`) to generate tailored distractions, doubts, actions, and dialogue via Gemini, or launch directly with built-in content (`PLAY SAMPLE RUN`).
2. **Developer Selection:** Pick one of four developers (`1`–`4`, arrow keys, or click).
3. **Level 1 — 47 Tabs & Hidden Discovery:** Minimise all browser windows to reveal `LAUNCH` hidden behind Doctor Goon's seal, traverse forward across the sky platforms to the sealed bridge, turn back to the starting platform, and drop through the hidden passage beneath it to uncover the World Tree.
4. **The World Tree Decision:** Confront your procrastination doubts and choose a practical anchor action.
   - **Help Doctor Goon take the heart** → Betrayal ending with gameplay summary and **Your Personal Gameplan**.
   - **Refuse and protect Loki** → Enter **Doctor Goon: The Four Trials**.
5. **Doctor Goon: The Four Trials:** Fight a 4-round typed-answer boss battle scored deterministically (`0–100`) on concept coverage, synonyms, reasoning, and misconceptions (`BAD`, `AVERAGE`, `GOOD`, `EXCELLENT`) across progressive difficulties (`EASY` → `FINAL CHALLENGE`).
6. **Victory Finale:** Defeat Doctor Goon (`"TOUCH GRASS."`), restore the World Tree (`THE WORLD TREE LIVES.`), view the 9-step narrative conclusion, review **Your Personal Gameplan**, and reach the `MIDLARP` finale screen. Losing triggers Doctor Goon's defeat screen with a clean full-game restart.

---

## Playable Characters

| Character | Archetype | Signature Movement & Trial Focus |
|---|---|---|
| **Shaun** | The DSA Warrior | Spinning jumps, golden ring landings, and **Golden Algorithm Strike**; DSA & coding interview trials |
| **SON** | The LARP Legend | Wing-assisted jumps, wind bursts, and **Aerial Wind Attack**; frontend, CSS, UI/UX & deployment trials |
| **Howard Potts** | The Billionaire Developer | Jet-powered aerial movement, repulsor landings, and **Repulsor Blast**; AI, APIs, cloud & full-stack trials |
| **Odinson** | The Average Developer | Heavy strides, lightning landings, and **Lightning Hammer Strike**; debugging & fundamentals trials |

---

## Key Features

- **Custom Canvas Physics & Sprites:** Fixed-step platforming simulation with jump buffering, ledge grace frames, custom pixel-art animations, and `prefers-reduced-motion` support.
- **Deterministic Four Trials Combat Engine:** Local weighted-rubric scoring engine (`src/trials/evaluator.ts`) with keyword-stuffing protection, negation handling, 32 authored character-specific questions (8 per fighter, 4 drawn per run without repetition), Player HP (`100`), and Boss HP (`250`).
- **Gemini AI Personalisation with Safe Fallback:** Asynchronous server-side personalisation via `POST /api/run` with zero frontend API key exposure, multi-key failover, strict JSON validation, rate limiting, and seamless fallback to built-in sample content.
- **Portable Offline Edition:** `npm run build` packages a standalone single-file HTML build (`dist/TOUCHGRASS.html`) that runs completely offline from `file://` using built-in sample content.

---

## Gemini AI Integration & Fallback

When starting a personalised run online, the browser sends `{ goal }` to `POST /api/run` ([`api/run.ts`](api/run.ts)) while proceeding immediately to character selection without blocking gameplay:

- **Where AI Content Appears:** Tailored distraction headline (`browser_8`), procrastination doubts and practical actions in Level 1 and at the World Tree, Doctor Goon's personalised remarks (`data.lines`), and the concrete next-24-hours step inside **Your Personal Gameplan** at the end of a run.
- **Independent Combat Scoring:** Gemini never scores Four Trials answers or modifies platform physics or HP math; boss combat remains 100% deterministic and offline-safe.
- **Multi-Key Failover & Hardening:** `api/run.ts` reads server-side keys sequentially (`GEMINI_API_KEY_1` → `GEMINI_API_KEY_2` → `GEMINI_API_KEY_3` → `GEMINI_API_KEY`), validates JSON against the shared schema ([`api/_content.mjs`](api/_content.mjs)), enforces a `2048`-byte body limit, `2` s stream read timeout, `8.5` s failover budget, and Upstash Redis / in-memory rate limiting.
- **Sample & Fallback Modes:** Selecting **PLAY SAMPLE RUN**, running offline (`dist/TOUCHGRASS.html`), or encountering an API timeout/error automatically runs with built-in sample data and labels the recap accordingly.

---

## Tech Stack

- **Frontend:** React 19, TypeScript 5.9, Vite 7, HTML5 Canvas, CSS3 animations, Web Audio API
- **Serverless API:** Node.js HTTP function (`api/run.ts`) targeting Vercel + Gemini REST API (`gemini-3.5-flash-lite` default)
- **Rate Limiting (Optional Production Store):** Upstash Redis REST API (with bounded per-instance memory fallback in local development)
- **Testing:** Built-in Node.js test runner (`node --experimental-strip-types --test`)

---

## Local Setup & Commands

**Prerequisites:** Node.js 24+ and npm.

```bash
npm ci
```

Create an untracked `.env.local` file in the project root to test Gemini personalisation locally (optional — **PLAY SAMPLE RUN** works without any keys):

```env
GEMINI_API_KEY_1=your_primary_key
GEMINI_API_KEY_2=optional_backup_key
GEMINI_API_KEY_3=optional_third_key
# Optional overrides
GEMINI_MODEL=gemini-3.5-flash-lite
```

### Commands

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server with local `/api/run` middleware |
| `npm test` | Run all automated unit and integration tests (`tests/*.ts`) |
| `npx tsc --noEmit` | Run strict TypeScript type-checking |
| `npm run build` | Type-check, build production assets to `dist/`, and generate offline `dist/TOUCHGRASS.html` |
| `npm run preview` | Preview the production `dist/` build locally with `/api/run` |

---

## Environment Variables (Vercel Deployment)

| Variable | Required | Purpose |
|---|---|---|
| `GEMINI_API_KEY_1` | Yes (for AI) | Primary Gemini API key (keep server-side only; never prefix with `VITE_`) |
| `GEMINI_API_KEY_2`, `GEMINI_API_KEY_3`, `GEMINI_API_KEY` | Optional | Sequential failover Gemini keys |
| `GEMINI_MODEL` | Optional | Gemini model ID (defaults to `gemini-3.5-flash-lite`) |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Recommended | Upstash Redis REST credentials for distributed rate limiting across Vercel instances (also accepts `KV_REST_API_URL` / `KV_REST_API_TOKEN`) |
| `RATE_LIMIT_MAX`, `RATE_LIMIT_WINDOW_SEC`, `RATE_LIMIT_SALT` | Optional | Rate-limit tuning (defaults: `10` requests per `60` s) |

*Without Redis environment variables, `/api/run` falls back to an in-memory per-instance limiter suited for local development only.*

---

## Project Structure

```text
├── api/
│   ├── run.ts                  # Vercel Node function: Gemini failover, validation & rate limiting
│   ├── _content.mjs            # Shared runtime Content schema & validator
│   └── _content.d.mts          # TypeScript declarations for _content.mjs
├── artwork/                    # Pixel sprites and scene illustrations
├── docs/
│   └── DOCTOR-GOON-QUIZ-SOLUTIONS.pdf
├── scripts/
│   └── offline.mjs             # Single-file offline HTML bundler (dist/TOUCHGRASS.html)
├── src/
│   ├── tabs/                   # Level 1 hidden-launch & World Tree discovery mechanics
│   ├── trials/                 # Four Trials question banks, evaluator, battle UI & MIDLARP ending
│   ├── Game.tsx                # Core state machine, onboarding, 47 Tabs & betrayal report
│   ├── Select.tsx              # Developer roster selection & portraits
│   ├── WorldTree.tsx           # World Tree doubts, practical actions & choice encounter
│   ├── Void.tsx & physics.ts   # Void platforming simulation & renderer
│   └── roster.ts, taunts.ts    # Official character metadata & taunts
└── tests/                      # Deterministic, character, physics, discovery, trials & API tests
```

---

## Testing

Run the full automated suite, type check, and production/offline build:

```bash
npm test
npx tsc --noEmit
npm run build
```

Test coverage spans [`tests/api.ts`](tests/api.ts), [`tests/characters.ts`](tests/characters.ts), [`tests/core.ts`](tests/core.ts), [`tests/physics.ts`](tests/physics.ts), [`tests/tabs.ts`](tests/tabs.ts), and [`tests/trials.ts`](tests/trials.ts) (API failover, rate limiting, oversized payloads, Vercel ESM compilation, character names/animations, platform physics, Level 1 discovery progression, and Four Trials deterministic evaluation).

---

## Documentation

- **[How to Play](docs/HOW-TO-PLAY.pdf)** — 3-page illustrated player's manual covering controls, step-by-step level walkthrough, hidden World Tree discovery, all four characters, Four Trials combat scoring, tips, and endings.
- **[Doctor Goon Quiz Solutions](docs/DOCTOR-GOON-QUIZ-SOLUTIONS.pdf)** — Complete 37-page technical reference containing all 32 Doctor Goon quiz questions, 96 sample answers (`BAD`, `AVERAGE`, and `GOOD` examples), scoring rubrics, accepted concepts and synonyms, and evaluation references.
- **[Implementation Plan](TOUCHGRASS-PLAN.md)** — Original architecture design and scope notes.
