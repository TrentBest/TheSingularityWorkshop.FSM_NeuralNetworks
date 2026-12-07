import test from "node:test";
import assert from "node:assert/strict";
import { evaluateDenseRelu, evaluateActivations, evaluateSoftmax } from "../assets/neural-network-lesson.mjs";

test("matches the documented two-input Dense + ReLU fixture", () => {
  const result = evaluateDenseRelu(2, 1);
  assert.deepEqual(result.dense, [4, 3]);
  assert.deepEqual(result.output, [4, 3]);
});

test("ReLU clamps negative Dense outputs to zero", () => {
  const result = evaluateDenseRelu(-10, -10);
  assert.deepEqual(result.output, [0, 0]);
});

test("rejects non-finite inputs", () => {
  assert.throws(() => evaluateDenseRelu(Number.NaN, 1), RangeError);
  assert.throws(() => evaluateDenseRelu(1, Number.POSITIVE_INFINITY), RangeError);
});

test("rejects non-finite intermediate values", () => {
  assert.throws(() => evaluateDenseRelu(1e308, 1), RangeError);
});

test("compares ReLU, Sigmoid, and Tanh on the same finite pre-activations", () => {
  const values = [-1, 0, 1];
  const result = evaluateActivations(values);
  assert.deepEqual(values.map(value => Math.max(0, value)), [0, 0, 1]);
  assert.deepEqual(result.sigmoid, [
    1 / (1 + Math.exp(1)),
    0.5,
    1 / (1 + Math.exp(-1))
  ]);
  assert.deepEqual(result.tanh, values.map(value => Math.tanh(value)));
});

test("browser Sigmoid remains finite for extreme finite values", () => {
  const result = evaluateActivations([-1e308, 0, 1e308]);
  assert.deepEqual(result.sigmoid, [0, 0.5, 1]);
  assert.deepEqual(result.tanh, [-1, 0, 1]);
});

test("browser activation comparison rejects non-finite inputs", () => {
  assert.throws(() => evaluateActivations([0, Number.NaN]), RangeError);
});

test("browser Softmax normalizes equal logits to a uniform distribution", () => {
  assert.deepEqual(evaluateSoftmax([5, 5, 5, 5]), [0.25, 0.25, 0.25, 0.25]);
});

test("browser Softmax remains stable for extreme finite logits", () => {
  const probabilities = evaluateSoftmax([1e308, 1e308, -1e308]);
  assert.deepEqual(probabilities, [0.5, 0.5, 0]);
  assert.equal(probabilities.reduce((sum, value) => sum + value, 0), 1);
});

test("browser Softmax rejects empty and non-finite logits", () => {
  assert.throws(() => evaluateSoftmax([]), RangeError);
  assert.throws(() => evaluateSoftmax([0, Number.POSITIVE_INFINITY]), RangeError);
});
