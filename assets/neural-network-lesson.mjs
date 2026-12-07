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
