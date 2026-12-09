import test from "node:test";
import assert from "node:assert/strict";
import { FIXTURE, evaluateFixture, fixtureFromTraceDocument } from "../assets/neural-observatory.mjs";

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

const cpuTraceDocument = Object.freeze({
  schemaVersion: "fsm-neuralnetworks.execution-trace.v1",
  modelVersion: "observatory-fixture-v1",
  evaluatorId: "cpu-reference",
  elementType: "float64",
  truncated: false,
  records: [
    { sequence: 0, nodeId: "input-0", outputPort: "values", elementType: "float64", shape: [2], values: [2, 1] },
    { sequence: 1, nodeId: "dense-0", outputPort: "pre-activation", elementType: "float64", shape: [2], values: [4, 3] },
    { sequence: 2, nodeId: "relu-0", outputPort: "values", elementType: "float64", shape: [2], values: [4, 3] }
  ]
});

test("Observatory consumes versioned CPU evaluator trace records", () => {
  const fixture = fixtureFromTraceDocument(cpuTraceDocument);
  assert.deepEqual(fixture.input, [2, 1]);
  assert.deepEqual(fixture.dense, [4, 3]);
  assert.deepEqual(fixture.output, [4, 3]);
  assert.equal(fixture.modelVersion, "observatory-fixture-v1");
  assert.equal(fixture.truncated, false);
});

test("Observatory rejects mismatched, truncated, or reordered trace records", () => {
  assert.throws(() => fixtureFromTraceDocument({ ...cpuTraceDocument, schemaVersion: "unknown" }), RangeError);
  assert.throws(() => fixtureFromTraceDocument({ ...cpuTraceDocument, truncated: true }), RangeError);
  const reordered = { ...cpuTraceDocument, records: [...cpuTraceDocument.records].reverse() };
  assert.throws(() => fixtureFromTraceDocument(reordered), RangeError);
});
