import test from "node:test";
import assert from "node:assert/strict";
import { validateTraceDocument, validateTraceGallery } from "../assets/trace-gallery.mjs";

function trace(modelVersion, records) {
  return {
    schemaVersion: "fsm-neuralnetworks.execution-trace.v1",
    modelVersion,
    evaluatorId: "cpu-reference",
    elementType: "float64",
    truncated: false,
    records
  };
}

function record(sequence, nodeId, values) {
  return {
    sequence,
    nodeId,
    outputPort: nodeId === "proposal-score" ? "pre-activation" : "values",
    elementType: "float64",
    shape: [values.length],
    values
  };
}

function manifest() {
  return {
    schemaVersion: "fsm-neuralnetworks.trace-gallery.v1",
    generatedBy: "cpu-reference",
    entries: [{
      id: "shoulder",
      title: "Shoulder proposal",
      description: "Synthetic sample.",
      input: [0.5, -0.1, 0.8],
      trace: trace("joint-proposal-fixture-v1", [
        record(0, "joint-observation", [0.5, -0.1, 0.8]),
        record(1, "proposal-score", [0.4]),
        record(2, "bounded-proposal", [0.3799489622552249])
      ])
    }]
  };
}

test("accepts complete evaluator-generated gallery entries and preserves provenance", () => {
  const result = validateTraceGallery(manifest());
  assert.equal(result.entries[0].trace.modelVersion, "joint-proposal-fixture-v1");
  assert.equal(result.entries[0].trace.records.length, 3);
  assert.deepEqual(result.entries[0].input, [0.5, -0.1, 0.8]);
});

test("rejects a gallery input that differs from the captured input record", () => {
  const value = manifest();
  value.entries[0].input[0] = 0.25;
  assert.throws(() => validateTraceGallery(value), /does not match/);
});

test("rejects incomplete, truncated, or wrong-evaluator trace documents", () => {
  const value = manifest();
  value.entries[0].trace.truncated = true;
  assert.throws(() => validateTraceGallery(value), /incomplete CPU execution trace/);
  const wrong = manifest();
  wrong.entries[0].trace.evaluatorId = "browser";
  assert.throws(() => validateTraceGallery(wrong), /incomplete CPU execution trace/);
});

test("rejects malformed shape, sequence, and non-finite values", () => {
  const value = manifest();
  value.entries[0].trace.records[1].shape = [2];
  assert.throws(() => validateTraceDocument(value.entries[0].trace), /shape/);
  const sequence = manifest();
  sequence.entries[0].trace.records[2].sequence = 9;
  assert.throws(() => validateTraceDocument(sequence.entries[0].trace), /sequence/);
  const nonFinite = manifest();
  nonFinite.entries[0].trace.records[1].values[0] = Infinity;
  assert.throws(() => validateTraceDocument(nonFinite.entries[0].trace), /finite-value/);
});

test("rejects duplicate workload identities", () => {
  const value = manifest();
  value.entries.push({ ...value.entries[0] });
  assert.throws(() => validateTraceGallery(value), /unique identity/);
});
