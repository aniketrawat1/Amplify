import test from "node:test";
import assert from "node:assert/strict";
import { introMotion } from "../src/components/introMotion.js";

test("one glide ends at the store on both phone and desktop", () => {
  for (const height of [600, 844, 1080]) {
    const start = { at: 5000, from: 0 };
    let y = 0;
    for (let t = 0; t <= 950; t += 10) {
      const frame = introMotion(start, height, y, start.at + t);
      assert.ok(frame.top >= y && frame.top <= height);
      y = frame.top;
    }
    assert.equal(y, height);
    assert.ok(introMotion(start, height, y, 5950).complete);
  }
});

test("a swipe can overtake the animation without scrolling back", () => {
  const start = { at: 120, from: 150 };
  assert.equal(introMotion(start, 800, 150, 119).top, 150);
  assert.equal(introMotion(start, 800, 675, 260).top, 675);
  const fast = introMotion(start, 800, 890, 360);
  assert.equal(fast.top, 890);
  assert.ok(fast.complete);
});

test("early entry reveals the vinyl by the halfway point", () => {
  const midway = introMotion({ at: 0, from: 0 }, 800, 0, 475);
  assert.equal(midway.top, 400);
  assert.equal(midway.pressTime, 3);
});
