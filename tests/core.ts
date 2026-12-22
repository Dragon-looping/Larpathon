import { world, step } from "../src/physics.ts";
import { valid, sample, titles } from "../src/content.ts";
import assert from "node:assert/strict";
import test from "node:test";
test("walk onto first stone", () => {
  const s = world(sample.actions);
  for (let i = 0; i < 74; i++) step(s, 1);
  assert.equal(s.on, 1);
  assert.ok(s.ledges[0].grass === 1);
});
test("content checks", () => {
  assert.equal(titles.length + 6, 47);
  assert.ok(valid(sample));
  for (const data of [
    null,
    {},
    { ...sample, actions: ["hi"] },
    { ...sample, lines: [0, 1] },
    { ...sample, action: "x".repeat(165) },
  ])
    assert.ok(!valid(data));
});

test("a jump just after the edge still works", () => {
  const s = world(sample.actions);
  for (let i = 0; i < 104; i++) step(s, 1);
  assert.equal(s.on, -1);
  s.buffer = 8;
  step(s, 1);
  assert.ok(s.vy < 0);
});
test("missing a gap returns to the last landing", () => {
  const s = world(sample.actions);
  for (let i = 0; i < 170 && !s.falls; i++) step(s, 1);
  assert.equal(s.falls, 1);
  assert.equal(s.on, 1);
  assert.equal(s.y, s.ledges[1].y);
});
test("buffered jump fires on landing", () => {
  const s = world(sample.actions);
  s.on = -1;
  s.grace = 0;
  s.y = 367;
  s.vy = 180;
  s.buffer = 8;
  step(s, 0);
  assert.equal(s.on, 0);
  step(s, 0);
  assert.ok(s.vy < 0);
});
