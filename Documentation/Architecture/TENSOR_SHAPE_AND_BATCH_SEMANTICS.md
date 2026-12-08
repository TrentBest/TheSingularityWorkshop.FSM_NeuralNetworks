# Tensor Shape and Batch Semantics Decision

**Status:** Accepted for the current reference profile; generalized tensor execution deferred  
**Applies to:** `development` CPU reference evaluator  
**Scope:** Logical shape semantics for the existing stateless DAG  
**Publication:** No package publication or API-version increment is implied.

## Decision

The current evaluator is a **rank-1 vector evaluator**, not a general tensor engine. Every current node consumes or produces one fixed-width vector. Its logical shape is therefore `[width]`; element count and width are identical.

The existing integer-width constructors remain the public construction surface for this profile. The implementation must not imply rank-2 matrices as graph values merely because Dense parameters are stored as a row-major matrix.

## Current operation shapes

| Operation | Input shape | Parameter shape | Output shape |
|---|---|---|---|
| Input | declared input `[n]` | — | `[n]` |
| Dense | `[n]` | weights `[m,n]`, bias `[m]` | `[m]` |
| ReLU / Sigmoid / Tanh | `[n]` | — | `[n]` |
| Softmax | one complete vector `[n]` | — | `[n]` |
| Add | left `[n]`, right `[n]` | — | `[n]` |

Dense's weight matrix is parameter storage used by the operation. It is not a rank-2 graph tensor and does not make the evaluator batch-capable.

## Explicit non-goals of this profile

The current contract does not support:
- rank-2 or higher graph-value tensors;
- batch dimensions or batched inference;
- broadcasting, implicit reshape, transpose, or implicit layout conversion;
- arbitrary-axis reductions or activation functions;
- masks, ragged dimensions, dynamic shapes, or symbolic dimensions;
- recurrent edges, state carry-over, or sequence execution.

In particular, Softmax normalizes across the entire input vector. It has no batch or axis argument. Treating concatenated examples as one vector would change its mathematical meaning and is not an acceptable batching workaround.

## Graph compatibility

An edge is compatible only when its source and target logical shapes are equal for the current element-wise operations, or when it matches Dense's declared input vector width. The current width checks are therefore the complete shape check for this rank-1 profile; they are not a general shape-unification algorithm.

The CPU reference uses binary64 values. Backend adapters must preserve the logical shape and operation semantics or reject unsupported requests explicitly. No backend may silently flatten, broadcast, reshape, or reinterpret dimensions.

## Gate before generalized tensors or batching

Before introducing rank-2+ graph values or batching, record and test decisions for:

1. Dimension order and named-axis policy.
2. Whether batch is an ordinary leading dimension or a separately typed execution dimension.
3. Dense semantics for one example versus a batch, including parameter reuse and accumulation order.
4. Softmax axis requirements and whether a missing axis is ever legal.
5. Add broadcasting policy (default remains no broadcasting).
6. Logical indexing versus physical layout/strides and contiguity.
7. Input, intermediate, result, trace, and work-budget accounting across all dimensions.
8. Backend transfer, ownership, and asynchronous lifetime rules.
9. Determinism and numerical tolerance across batch sizes and backends.

The next implementation must be driven by a real workload (the accepted repeated/batched motor-control benchmark is a candidate), with hand-checkable conformance fixtures. Do not add a speculative generic tensor abstraction solely to advertise framework breadth.

## Consequences

- The present fixed-width API remains honest, small, and testable.
- Existing Dense, activation, Softmax, and Add behavior remains unchanged.
- The browser teaching instrument must continue to label its JavaScript calculations separately from .NET execution.
- The Neural Computation Lab should present the current model as vector inference and identify batching as a future contract, not a hidden capability.
- A future tensor-shape implementation can be additive once the axis, layout, and budget semantics are accepted and covered by conformance tests.
