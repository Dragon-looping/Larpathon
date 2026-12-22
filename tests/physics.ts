import { world, step } from "../src/physics.ts";
import assert from "node:assert/strict";
import test from "node:test";
for (const dir of [-1, 0, 1])
  test("finish with leap input " + dir, () => {
    const s = world(["one", "two", "three"]);
    for (let i = 0; i < 2000 && !s.done; i++) {
      const p = s.ledges[s.safe];
      if (s.on >= 0 && s.safe < 12 && s.x >= p.x + p.w - 18) s.buffer = 8;
      step(s, s.leap && s.on < 0 ? dir : 1);
    }
    assert.equal(s.falls, 0);
    assert.ok(s.done);
    assert.ok(s.ledges.every((p) => p.hit));
  });
