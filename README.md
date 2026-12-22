# Touch Grass

A single-player browser game for LARPATHON. Rescue three practical ideas from a chaotic desktop and use them to cross the Void with Doctor Goon.

Doctor Goon presides over the desktop, judges advice and joins the final jump. Doctor Goon uses the same animated artwork from `artwork/doom.png` throughout. Choose Shaun, SON, Howard Potts or Odinson before the desktop opens. Each has a distinct sprite, selection animation, running cycle, jump and landing. Doctor Goon reacts to each developer when tabs multiply, when they take the bait and when they hesitate, fall or land in the Void. Stats are jokes and do not change the platform physics. The starfield and floating ledges come from `artwork/void.html`. After the shared leap, Loki meets you at the World Tree. Help Doctor Goon take the heart to trigger defeat, or refuse and wait through a 2.2-second blackout to save the tree. Both endings include a replay button and an assessment calculated locally from tab closures, headline clicks, incorrect choices, the first rescued action, idle simulation time, jumps and falls. The longest pause excludes time spent in the pause menu. Reduced motion skips the slow motion, camera zoom and particle bursts.

## Quick start

Use Node 24 and npm. Run `npm ci` and `npm run dev`. Open the local URL Vite prints. Choose **Play sample** to start without any external service.

Run `npm test` for deterministic physics and content tests. Run `npm run build` for type checking, the Vite production build, and a portable file at `dist/TOUCHGRASS.html`. Open that file directly in Chrome for the offline sample. Use `npm run preview` to serve the production build locally with the API.

## Controls

- Select a developer by clicking a portrait, using the arrows or pressing 1–4. Confirm with Enter or the Choose button. Escape returns to the goal. The last confirmed developer is saved locally when browser storage is available.

- Drag windows by their title bars or use the minus buttons. Closing a tab creates two. Find Launch near the middle.
- Click, drag to Doctor Goon, or press 1–6 to save actionable cards. The selection order sets the route.
- Move with A/D or the arrows. Jump near each edge with Space, W or Up. Escape pauses and resumes. Touch controls appear on coarse pointers.
- On the last ledge, jump with Doctor Goon and keep moving right. At the World Tree, click a choice or use Tab and Enter. Use the circular arrow in the top bar to restart.

## Optional personalisation

Set `GEMINI_API_KEY_1` (and optional failover keys `GEMINI_API_KEY_2`, `GEMINI_API_KEY_3`, or `GEMINI_API_KEY`) in an untracked `.env.local` file and restart Vite. The optional `GEMINI_MODEL` defaults to `gemini-3.5-flash-lite`. Never prefix any key with `VITE_`. For deployment use a host that runs the Node function in `api/run.ts` alongside the Vite build, such as Vercel. Set the keys in the hosting environment before sharing publicly.

For distributed rate limiting across Vercel serverless instances, configure an Upstash Redis REST integration and set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (or Vercel Redis aliases `KV_REST_API_URL` and `KV_REST_API_TOKEN`), plus optional `RATE_LIMIT_MAX` (default `10`), `RATE_LIMIT_WINDOW_SEC` (default `60`), and `RATE_LIMIT_SALT`. Without external Redis env vars, `api/run.ts` falls back to a per-instance in-memory limiter (which only protects warm single instances, not cross-instance traffic).

One POST to `/api/run` sends the goal for copy generation. The game uses the sample if the keys are absent, the response is invalid, the request times out, or the player launches before the response arrives. The recap identifies which content was used. The offline edition and Play sample skip the request entirely.

## Project map

The scene flow lives in `src/Game.tsx`. The fixed-step simulation lives in `src/physics.ts`, with Canvas rendering and input in `src/Void.tsx`. See `src/doom.ts` for the ten companion poses, `src/player.ts` for the player sprite, and `src/content.ts` for the content contract. The design and original time budget are in [the implementation plan](TOUCHGRASS-PLAN.md).

