import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  createDiscoveryState,
  DISCOVERY_LEDGES,
  stepDiscovery,
} from "../src/tabs/discoveryPhysics.ts";

test("Level 1 hides launch button behind Doctor Goon's seal until all tabs are minimized", () => {
  const gameSrc = readFileSync("src/Game.tsx", "utf8");
  assert.ok(gameSrc.includes("const launchReady = hidden.length === positions.length;"));
  assert.ok(gameSrc.includes("goonObstruction"));
  assert.ok(gameSrc.includes("!launchReady ?"));
  assert.ok(gameSrc.includes("if (launchedRef.current || hidden.length < positions.length) return;"));
  assert.ok(gameSrc.includes('<TabsDiscovery fighter={fighter} onComplete={() => set("tree")} />'));
});

test("Level 1 discovery enforces forward traversal -> blocked end -> physical return -> hidden drop -> fall", () => {
  const s = createDiscoveryState();
  assert.equal(s.mode, "launch");

  // Finish launch onto starting platform
  for (let i = 0; i < 60 && s.mode === "launch"; i++) stepDiscovery(s, 0);
  assert.equal(s.mode, "explore");
  assert.equal(s.on, 0);
  assert.equal(s.reachedEnd, false);
  assert.equal(s.discoveredClue, false);

  // Walking left BEFORE reaching the forward end cannot drop into the secret passage
  for (let i = 0; i < 120; i++) stepDiscovery(s, -1);
  assert.equal(s.mode, "explore");
  assert.ok(s.x >= 150, "Left boundary keeps player on starting area until forward end is reached");

  // Traverse forward (right) across all platforms to the blocked endpoint
  for (let i = 0; i < 1200 && !s.reachedEnd; i++) {
    const p = DISCOVERY_LEDGES[s.safe];
    if (s.on >= 0 && s.safe < DISCOVERY_LEDGES.length - 1 && s.x >= p.x + p.w - 18) {
      s.buffer = 8;
    }
    stepDiscovery(s, 1);
  }
  assert.equal(s.reachedEnd, true, "Player must reach forward endpoint");
  assert.equal(s.on, DISCOVERY_LEDGES.length - 1);
  assert.equal(s.discoveredClue, false, "Clue only appears after returning toward start");

  // Physically return (left) across the same platforms back to the starting area and drop
  for (let i = 0; i < 1400 && s.mode === "explore"; i++) {
    const p = DISCOVERY_LEDGES[s.safe];
    if (s.on >= 0 && s.safe > 0 && s.x <= p.x + 18) {
      s.buffer = 8;
    }
    stepDiscovery(s, -1);
  }
  assert.equal(s.discoveredClue, true, "Narrative clue must trigger upon returning to start");
  assert.equal(s.mode, "fall", "Secret passage below start must trigger fall after returning");

  // Complete falling sequence cleanly
  for (let i = 0; i < 300 && !s.done; i++) stepDiscovery(s, 0);
  assert.equal(s.done, true);
});

test("accidental fall during forward traversal recovers to last safe ledge without entering fall sequence", () => {
  const s = createDiscoveryState();
  for (let i = 0; i < 60 && s.mode === "launch"; i++) stepDiscovery(s, 0);
  // Walk right off ledge 0 without jumping
  for (let i = 0; i < 160; i++) stepDiscovery(s, 1);
  assert.equal(s.mode, "explore");
  assert.equal(s.on, 0);
  assert.equal(s.reachedEnd, false);
});

test("TabsDiscovery renders required clue and has no hovering Doctor Goon obstruction", () => {
  const discoverySrc = readFileSync("src/tabs/TabsDiscovery.tsx", "utf8");
  assert.ok(
    discoverySrc.includes(
      "You've spent all this time looking up. Have you ever wondered what's beneath you?",
    ),
  );
  assert.ok(!discoverySrc.includes("renderDoom"));
  assert.ok(discoverySrc.includes("world-tree.png"));
});
