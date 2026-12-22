# Touch Grass

Six-hour implementation plan for LARPATHON · One builder · Four-minute browser game

## The promise

Start with something you've been putting off. Rescue three useful ideas from 47 tabs. Walk across those same ideas in the dark. Take a leap with Doctor Doom and leave with one thing you can do today.

**The first proof is a single jump.** Drag “Sketch one screen” onto Doom, watch the card fold into a ledge, then land on the same words. If a tester can explain that connection without help, the rest of the game has a foundation.

Assume a laptop demo, one deployment target that can run a TypeScript function, and access to a Gemini key. Check event rules, permitted services, submission deadline and required links at kickoff. No event rubric or credentials were provided with this plan. Keep a local production build ready.

## Six hours on the clock

Work in order. Each row ends with an observable result. Switch to the cut list at a missed checkpoint.

| Elapsed | Budget | Build | Exit check |
|---|---:|---|---|
| 0:00–0:20 | 20 min | Scaffold Vite, React and TypeScript. Set up scene reducer, fixture data, global mute and restart. Check hosting access, server function support and key availability. | Production build opens. A placeholder scene can restart. |
| 0:20–1:10 | 50 min | Build Canvas movement, camera, one-way ledges, card texture, fall recovery and a guaranteed catch. Start with one fixture card and three jumps. | A step reveals a readable ledge. A missed jump retries immediately. The leap catches short and long jumps. |
| 1:10–1:45 | 35 min | Build the boot prompt, 47-title desktop, multiplying close buttons, Doom hints and Launch. | A first-time player can reach Launch with either mouse or keyboard. Repeated closing cannot bury it forever. |
| 1:45–2:15 | 30 min | Implement the six-window selection, click and key controls first, then drag. Pass the three saved objects into the level. | Saved text and colours survive the cut to black. A wrong pick cannot block the run. |
| 2:15–3:00 | 45 min | Lay out the full route, idle doubts, companion leap, royal citadel, event recap and replay. Use authored content throughout. | **Checkpoint A** — Finish from a fresh load with no network, then restart without stale state. |
| 3:00–3:40 | 40 min | Add one server endpoint, validate output, set a deadline, wire content to all scenes. Test success and forced failure. | Two different goals produce meaningfully different runs with a working key. An invalid response uses the authored run. |
| 3:40–4:15 | 35 min | Deploy a production candidate, configure server secret, inspect browser requests, smoke-test from the hosted link. Save a known-good build. | **Checkpoint B** — Complete a hosted run. Record whether live AI was verified. If hosting is blocked, secure the local demo and resume hosting in the buffer. |
| 4:15–4:55 | 40 min | Draw Doom expressions, refine the card handoff and energy reveal, add sound cues, tune control feel and reduced motion. | The silence, shared jump and Ascension read clearly with sound on or off. |
| 4:55–5:30 | 35 min | Watch two fresh players, time each act, fix blockers, retest failure paths and redeploy. | Both can finish without coaching. Freeze features. |
| 5:30–6:00 | 30 min | Verify final link in a clean browser, capture a backup run, finish README and submission fields, rehearse, submit before cutoff. | **Checkpoint C** — Working link, recorded backup, setup instructions and submission confirmation. |

Total budget is 360 minutes. Treat the last 30 minutes as release time. If the event closes early, move that block forward.

## The playable run

Times are pacing targets. Start the clock after the goal prompt. Never gate progress behind a timer.

### Boot · One optional question

Open directly inside a fictional operating system. The title is the wallpaper. Doctor Doom presides over the goal prompt.

> What's something you've been putting off?

“Start” accepts up to 120 characters. “Play a sample” runs the authored project scenario immediately. Explain before submission that the goal goes to an AI service for this run and ask players to omit personal details. Blank input uses the sample. Start audio only after a gesture. Keep mute available.

### 1 · 47 Tabs · 45 seconds

- Start the window cascade immediately with authored headlines. Show 47 tab titles in overlapping groups across roughly eight movable windows. Only the front few need full bodies. Keep Doom, mute and the taskbar visible.
- Close one tab and two appear. Increment the counter, recycle background visuals and cap the number of interactive windows. On the first close Doom says, “Fool. You have taught them to multiply.” A fake RAM meter reacts but never ends the game.
- Place Launch under two foreground windows at a fixed desktop coordinate. Drag a title bar aside or click its minimise icon. Keyboard users can focus a window and press Enter to minimise. Keep new popups away from cleared space.
- After 10 seconds Doom looks at the covered corner. At 20 seconds, highlight the covering title bars and say “Try moving them.” At 35 seconds Doom nudges them aside. Launch remains a deliberate click or keypress.
- Launch freezes the cascade and cuts the notification sounds. Flash “Too much noise.” Six existing windows remain, including the personalised headlines. The rest dim.

### 2 · Stop the Noise · 35 seconds

**Keep three things you can actually do.** Doom opens three metallic slots. Present three actionable windows, two fear windows and one vague distraction in a shuffled order. Keep their original desktop styling. No classification labels or countdown.

- Drag a useful window to Doom, click it or press its visible number key. It folds into a miniature ledge. Keep its ID, title, icon and accent colour. Doom acknowledges the selection.
- A distraction crumples away with one short authored response. “That's a prediction. What's the action?” Fear titles become later doubt text. A miss costs no lives. After two misses, gently highlight one useful title.
- On the third save, hold the three ledges in view for a beat. The wallpaper falls away. The first ledge stays in place as the player appears on it. Transfer focus to the game. Keep the same title readable through the transition.

### 3 · The Void · 120 seconds

Build a short authored route in three sections. Use the three saved cards in selection order as the starting ledge and two later checkpoints. Smaller stepping stones grow from their edges. No procedural level generation.

| Section | What the player learns | Initial layout |
|---|---|---|
| First steps | Walking creates a path. | One safe walk-on extension, then two short jumps to the second card. Show movement keys in the world. |
| Doubt | Movement clears the words. | Four staggered jumps, one gentle descent, third card. Reuse the player's fear headlines. |
| Trust | Doom is coming too. | Two easy jumps, a wide empty gap, the shared leap and a short walk into daylight. |

**Feel targets for the first playtest**

- Use a 960 × 540 logical viewport with proportional scaling. Start at 240 px/s horizontal speed, 540 px/s upward jump speed and 1,500 px/s² gravity. A full-speed level jump covers about 173 px. Start with 65–110 px gaps, rises up to 40 px and ledges at least 140 px wide. Test every jump from rest.
- A/D or arrows move. Space, W or Up jumps. Give 100 ms of grace after leaving an edge and remember a jump pressed up to 120 ms before landing. Clear held inputs on blur. Pause when hidden. Escape pauses and resumes.
- Reveal ordinary ledges when moving toward the edge, roughly 90 px before takeoff. Make them solid immediately. A 160 ms unfurl is visual only. Keep revealed ledges visible. Use downward crossing of the platform top for landing.
- After 3 seconds idle, fade in one doubt at the periphery. Cap at three. Keep the character, landing area and controls clear. Dissolve on movement. Never change physics, remove a ledge or log a pause as a personal failing.
- Return falls to the last safe landing within half a second. After two falls at the same gap, extend the target ledge. Count retries without scoring them.
- At the final edge, Doom stops. Doom orders the apprentice to stand firm. Allow immediate input. On a forward jump, Doom leaps alongside the player. Reveal a charged ledge under the projected landing just before descent ends. Cover the reachable landing range even if the player releases movement. Trigger the catch once. Test early jumps, taps, held movement and reversal.
- Tune from observed playtime. If the route is short, prioritise a satisfying finish over padding it to two minutes.

### 4 · The Ascension · 40 seconds

The citadel rises under emerald light. Doom judges the most frequent distraction, the first action, the longest stationary interval in the Void, jumps and falls. Show the next mission from the locked run content. Keep the report local.

## One request that changes the run

Use one same-origin TypeScript function at `POST /api/run`. Keep the Gemini key in the server environment. Skip the separate FastAPI service to save deployment time. Use the host's local function runner for live development or default Vite to authored fixtures.

1. Send only the trimmed goal. Reject oversized input. Treat it as data. Ask for short plain text, gentle humour and no personal judgments. Do not persist goals or log request bodies in app code.
2. Request exactly three concrete actions, two mild doubts, one vague distraction, two Doom lines and one first step. Assign IDs and roles in code by field. The model supplies copy only.
3. Validate counts, nonempty strings, distinct titles and lengths. Cap headlines at 42 characters, jokes at 80 and the final action at 160. Render plain text. Reject malformed results as a unit.
4. Start with a complete local fixture. Reserve six windows in the cascade. Lock content at the earlier of Launch or a four-second deadline. Ignore late responses and responses from a previous run. Abort on restart. Never pause play for AI.
5. Make the source visible in the recap as “Personalised run” or “Sample run.” A missing key, timeout, rate limit or invalid response must leave a complete sample run. Use host request limits where available and cap output size.

**Example authored fixture** for “Build my first app”

| Field | Content |
|---|---|
| Actions | Sketch one screen · Pick one button · Make the button work |
| Doubts | Everyone else shipped already · What if nobody uses it? |
| Distraction | The ultimate productivity setup |
| Doom | “Shall I summon the entire court to choose a typeface?” |
| First step | Spend 20 minutes sketching one screen. Show what changes when someone presses the main button. |

## Implementation map

| File | Owns |
|---|---|
| `src/Game.tsx` | Boot, desktop, selection, Void and Ascension states. Persistent mute, focus, pause and restart. |
| `src/run.ts` | Pure transitions, unique saved IDs, tab counts, fall counts, leap event and recap text. |
| `src/content.ts` | 47 authored titles including six reserved slots, sample run, jokes and hints. |
| `src/Desktop.tsx` | Window stacking, pointer capture, minimise, Launch and saving cards. Reuse the same scene for both acts. |
| `src/Art.tsx` | Ten pixel-art poses. Position a DOM companion over the canvas using camera coordinates. |
| `src/void/physics.ts`, `level.ts`, `Void.tsx` | Pure movement and collisions, route geometry, canvas rendering and input lifecycle. |
| `src/Art.tsx`, `src/audio.ts`, `src/game.css` | Citadel reveal, event note, synthesised Web Audio cues and visual tokens. |
| `shared/runContent.ts`, `api/run.ts` | Shared response contract, runtime validation and server-only model request. |

Keep per-frame positions outside React state. Use one animation loop, a fixed 1/60-second simulation step and a 50 ms elapsed-time cap. Dispose listeners, timers, audio nodes and the loop on scene exit. State changes drive transitions even with animations disabled. No database, accounts or external art pipeline.

## Art and sound direction

Use an iron desktop with silver window bars, a green hood and silver armour. Keep the mentor at the left of the astronaut, then bring them together for the shared leap. Preserve the symbol and title of each rescued card. The last scene pulls back to reveal the throne.

Limit sound to overlapping pings, a hard cut, soft landing notes and a resolving chord. Reduced motion removes shake, long camera moves and large-scale transforms. Retain clear ledge reveals and readable subtitles. Test keyboard focus and mute throughout. Prioritise laptop controls. Scale the scene on narrow screens and add touch movement only if the laptop build passes early.

## Verification and cuts

- [ ] Run type checking and production build. Test reducer invariants, duplicate saves, invalid content, fall recovery and leap catches with deterministic inputs.
- [ ] Complete one keyboard-only run and one pointer plus keyboard run. Check 1366 × 768 and 1920 × 1080, resize mid-jump, switch tabs, resume, restart during an AI request and replay twice.
- [ ] Verify a real hosted response with two different goals. Force timeout and malformed content. Confirm no key appears in the client bundle or browser request. Check sample mode with network disabled after load.
- [ ] Ask two testers separately “What did you build the path out of?” and “What made you jump?” Watch for confusion before giving hints. If they miss the connection, lengthen the card handoff and repeat the icon on landing.
- [ ] If behind at hour 1, use fixed camera sections and flat ledges. At hour 2, cut dragging in selection and keep click/key saves. At hour 3, use a static illustrated citadel and simple fades. At hour 4, stop API troubleshooting after the allotted block and disclose sample mode if live generation remains unavailable.
- [ ] Protect the multiplying tabs, saved-card platforms, gentle doubts, shared leap, playable ending and release buffer. Defer achievements, alternate endings, daily challenges, chat, collectibles and persistent profiles.

## Demo rehearsal

Open with “What if the advice you kept became the ground you walked on?” Enter a concrete goal. Close one tab, show the multiplication, rescue a recognisable action and point to the same words beneath the player. Pause briefly so a doubt appears, move to clear it, then let the leap play without narration. End on the first step. For a short judging slot, prepare a 60–90 second recording of the real run with the middle traversal trimmed.
