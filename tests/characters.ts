import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { motion } from "../src/motion.ts";
import { remember, remembered, roster } from "../src/roster.ts";
import { taunts } from "../src/taunts.ts";

const tauntKeys = [
  "tabs",
  "close",
  "bait",
  "idle",
  "fall",
  "land",
  "demand",
] as const;

function mockCanvasContext() {
  const calls: string[] = [];
  const ctx = {
    globalAlpha: 1,
    strokeStyle: "",
    fillStyle: "",
    lineWidth: 1,
    save: () => calls.push("save"),
    restore: () => calls.push("restore"),
    beginPath: () => calls.push("beginPath"),
    moveTo: () => calls.push("moveTo"),
    lineTo: () => calls.push("lineTo"),
    stroke: () => calls.push("stroke"),
    fill: () => calls.push("fill"),
    fillRect: () => calls.push("fillRect"),
    arc: () => calls.push("arc"),
    ellipse: () => calls.push("ellipse"),
    translate: () => calls.push("translate"),
    rotate: () => calls.push("rotate"),
    transform: () => calls.push("transform"),
  };
  return { ctx: ctx as unknown as CanvasRenderingContext2D, calls };
}

test("all four character configurations use official names and preserve IDs", () => {
  assert.equal(roster.length, 4);
  assert.deepEqual(
    roster.map((f) => f.id),
    ["shang", "falcon", "iron", "thor"],
  );
  assert.deepEqual(
    roster.map((f) => f.name),
    ["Shaun", "SON", "Howard Potts", "Odinson"],
  );
  for (const f of roster) {
    assert.ok(f.title.trim().length > 0);
    assert.ok(f.color.startsWith("#"));
    assert.ok(f.skill.trim().length > 0);
    assert.ok(f.personality.trim().length > 0);
    assert.ok(f.quote.trim().length > 0);
    assert.equal(Object.keys(f.stats).length, 4);
  }
  assert.equal(remembered(), "shang");
  assert.doesNotThrow(() => remember("thor"));
});

test("character-specific movement and landing effects execute for all four fighters", () => {
  for (const [id, landingCall, airCall] of [
    ["shang", "ellipse", "arc"],
    ["falcon", "stroke", "fill"],
    ["iron", "fillRect", "fillRect"],
    ["thor", "stroke", "stroke"],
  ] as const) {
    const landing = mockCanvasContext();
    motion(landing.ctx, id, 12, false, false, 3, 0);
    assert.ok(
      landing.calls.includes(landingCall),
      `${id} landing should call ${landingCall}`,
    );

    const airborne = mockCanvasContext();
    motion(airborne.ctx, id, 24, true, true, 20, -200);
    assert.ok(
      airborne.calls.includes(airCall),
      `${id} airborne should call ${airCall}`,
    );
  }
});

test("all four characters have all seven taunt keys", () => {
  for (const f of roster) {
    const entry = taunts[f.id];
    assert.ok(entry, `Missing taunts for ${f.id}`);
    assert.deepEqual(Object.keys(entry).sort(), [...tauntKeys].sort());
    for (const key of tauntKeys) {
      assert.equal(typeof entry[key], "string");
      assert.ok(entry[key].trim().length > 0, `Empty taunt ${f.id}.${key}`);
    }
    assert.ok(
      entry.tabs.includes(f.name) && entry.demand.includes(f.name),
      `Expected ${f.name} in tabs and demand taunts`,
    );
  }
});

test("old player-facing superhero names are absent", () => {
  const files = [
    "src/roster.ts",
    "src/taunts.ts",
    "src/Game.tsx",
    "src/Art.tsx",
    "src/Void.tsx",
    "src/WorldTree.tsx",
    "api/run.ts",
    "README.md",
  ];
  const forbidden = [
    /Shang-Chi/i,
    /\bIron Man\b/i,
    /\bStark\b/,
    /\bDoctor Doom\b/i,
    /\bFalcon\b/,
    /\bThor\b/,
    /"[^"\r\n]*(?<!Doctor )\bDoom\b[^"\r\n]*"/,
    />[^<\r\n]*(?<!Doctor )\bDoom\b[^<\r\n]*</,
  ];
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    for (const pattern of forbidden) {
      assert.ok(
        !pattern.test(text),
        `Found forbidden pattern ${pattern} in ${file}`,
      );
    }
    if (file === "README.md") {
      assert.ok(
        !/\bDoctor Doom\b|\bDoom\b(?![.`-])/.test(text),
        `Found old name in ${file}`,
      );
    }
  }
});
