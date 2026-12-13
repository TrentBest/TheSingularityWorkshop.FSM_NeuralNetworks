import test from "node:test";
import assert from "node:assert/strict";
import { fixtureFromTraceDocument } from "../assets/neural-observatory-webgl.mjs";

function traceDocument() {
  return {
    schemaVersion: "fsm-neuralnetworks.execution-trace.v1",
    evaluatorId: "cpu-reference",
    elementType: "float64",
    modelVersion: "observatory-fixture-v1",
    truncated: false,
    records: [
      { sequence: 0, nodeId: "input-0", outputPort: "values", elementType: "float64", shape: [2], values: [2, 1] },
      { sequence: 1, nodeId: "dense-0", outputPort: "pre-activation", elementType: "float64", shape: [2], values: [4, 3] },
      { sequence: 2, nodeId: "relu-0", outputPort: "values", elementType: "float64", shape: [2], values: [4, 3] }
    ]
  };
}

test("WebGL Observatory accepts complete CPU-reference trace evidence", () => {
  const fixture = fixtureFromTraceDocument(traceDocument());
  assert.deepEqual(fixture.input, [2, 1]);
  assert.deepEqual(fixture.dense, [4, 3]);
  assert.deepEqual(fixture.output, [4, 3]);
  assert.equal(fixture.modelVersion, "observatory-fixture-v1");
});

test("WebGL Observatory rejects truncated trace evidence", () => {
  const document = traceDocument();
  document.truncated = true;
  assert.throws(() => fixtureFromTraceDocument(document), /Unsupported or malformed/);
});

test("WebGL Observatory rejects reordered or substituted node records", () => {
  const document = traceDocument();
  [document.records[1], document.records[2]] = [document.records[2], document.records[1]];
  assert.throws(() => fixtureFromTraceDocument(document), /do not match/);
});

test("WebGL Observatory rejects non-finite captured values", () => {
  const document = traceDocument();
  document.records[1].values[0] = Number.NaN;
  assert.throws(() => fixtureFromTraceDocument(document), /do not match/);
});
