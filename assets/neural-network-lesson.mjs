export function evaluateDenseRelu(input1, input2) {
  if (!Number.isFinite(input1) || !Number.isFinite(input2)) {
    throw new RangeError("Inputs must be finite numbers.");
  }

  const dense = [
    (2 * input1) + input2 - 1,
    (-1 * input1) + (3 * input2) + 2
  ];

  if (!dense.every(Number.isFinite)) {
    throw new RangeError("Dense layer produced a non-finite value.");
  }

  return Object.freeze({
    input: Object.freeze([input1, input2]),
    dense: Object.freeze(dense),
    output: Object.freeze(dense.map(value => Math.max(0, value)))
  });
}

/**
 * Browser-only teaching calculation for comparing common activation functions.
 * This is deliberately separate from the .NET CPU reference evaluator.
 */
export function evaluateActivations(values) {
  if (!Array.isArray(values) || !values.every(Number.isFinite)) {
    throw new RangeError("Activation inputs must be a finite numeric array.");
  }

  const sigmoid = values.map(value => {
    if (value >= 0) {
      const exp = Math.exp(-value);
      return 1 / (1 + exp);
    }
    const exp = Math.exp(value);
    return exp / (1 + exp);
  });
  const tanh = values.map(value => Math.tanh(value));

  if (![...sigmoid, ...tanh].every(Number.isFinite)) {
    throw new RangeError("Activation produced a non-finite value.");
  }

  return Object.freeze({
    sigmoid: Object.freeze(sigmoid),
    tanh: Object.freeze(tanh)
  });
}

/**
 * Browser-only max-shifted Softmax teaching calculation.
 * It is intentionally separate from the .NET CPU reference evaluator.
 */
export function evaluateSoftmax(values) {
  if (!Array.isArray(values) || values.length === 0 || !values.every(Number.isFinite)) {
    throw new RangeError("Softmax logits must be a non-empty finite numeric array.");
  }

  const maximum = values.reduce((current, value) => Math.max(current, value), Number.NEGATIVE_INFINITY);
  const exponentials = values.map(value => Math.exp(value - maximum));
  const denominator = exponentials.reduce((sum, value) => sum + value, 0);
  if (!Number.isFinite(denominator) || denominator <= 0) {
    throw new RangeError("Softmax normalization must have a finite positive denominator.");
  }
  const probabilities = exponentials.map(value => value / denominator);
  if (!probabilities.every(Number.isFinite)) {
    throw new RangeError("Softmax produced a non-finite probability.");
  }
  return Object.freeze(probabilities);
}
