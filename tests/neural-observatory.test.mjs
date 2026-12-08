import test from "node:test";
import assert from "node:assert/strict";
import { FIXTURE, evaluateFixture } from "../assets/neural-observatory.mjs";

test("observatory fixture matches the documented Dense plus ReLU reference", () => {
  const result = evaluateFixture();
  assert.deepEqual(result.input, [2, 1]);
  assert.deepEqual(result.dense, [4, 3]);
  assert.deepEqual(result.output, [4, 3]);
});

test("observatory calculation responds to deliberate input changes", () => {
  const result = evaluateFixture([1, 0]);
  assert.deepEqual(result.dense, [1, 1]);
  assert.deepEqual(result.output, [1, 1]);
});

test("observatory fixture rejects invalid input shapes and non-finite values", () => {
  assert.throws(() => evaluateFixture([1]), RangeError);
  assert.throws(() => evaluateFixture([1, Number.NaN]), RangeError);
});

test("fixture parameters are immutable presentation data", () => {
  assert.equal(Object.isFrozen(FIXTURE), true);
  assert.equal(Object.isFrozen(FIXTURE.weights[0]), true);
});
