import { Filter, Traffic, turn, trajectory } from "../lib/simulation.ts";
import assert from "node:assert/strict";
import test from "node:test";
test("Continuous traffic paths and vehicle exits", () => {
  for (let arm = 0; arm < 4; arm++)
    for (let exit = 1; exit <= 3; exit++)
      for (let d = 0; d < 620; d++) {
        const a = trajectory(d, arm, exit),
          b = trajectory(d + 1, arm, exit);
        assert.ok(Math.hypot(b.x - a.x, b.y - a.y) < 2);
      }
  const w = new Traffic();
  for (let i = 0; i < 1800; i++) w.step(1 / 30, 1, 0.5, true, 0.3);
  assert.ok(w.id - w.cars.length > 20);
  assert.equal(turn(350).y, 220);
});
test("Filter updates from wall measurements, then recovers after relocation", () => {
  let seed = 8;
  const old = Math.random;
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  try {
    const f = new Filter();
    f.reset(600);
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 40; j++) f.step(0, 0, 16, 0);
      assert.ok(
        Math.hypot(f.robot.x - f.estimate.x, f.robot.y - f.estimate.y) < 26,
      );
      assert.equal(f.points.length, 600);
      f.relocate();
    }
  } finally {
    Math.random = old;
  }
});
