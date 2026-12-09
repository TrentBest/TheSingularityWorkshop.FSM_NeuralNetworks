# NeuralNetworks MVP Contract Decisions

**Status:** Accepted for implementation  
**Applies to:** Initial CPU inference slice and later backend conformance  
**Parent architecture:** [ARCHITECTURE.md](./ARCHITECTURE.md)  
**Branch policy:** Active work on development only; preserve master  
**Publication:** No NuGet publication is authorized.

This record responds to the seven contract gaps raised in the architecture review. The user has accepted the MVP direction: retain the bounded stateless DAG evaluator and CPU reference semantics; add a representative embodied motor-control workload as a second conformance/benchmark target; and keep recurrent/stateful execution behind a separately specified contract. Acceptance authorizes implementation of the scoped evaluator, not NuGet publication, release, deployment, or changes to `master`.

## Decision summary

| Review item | MVP disposition | Rationale |
|---|---|---|
| Model graph vs. layer stack | **Decide** | Use a validated directed acyclic computation graph; layered feed-forward networks are examples built on it. |
| Logical tensor vs. physical storage | **Decide boundary; defer backend details** | Keep logical tensor meaning independent of storage, allocation, and transfer handles. |
| Numerical semantics | **Decide CPU reference; defer accelerator tolerance** | Make the CPU fixture hand-checkable and operation order explicit; set cross-backend tolerances only with a selected backend and measured behavior. |
| Model/parameter consistency | **Decide** | Each inference observes one immutable model/parameter version. |
| Bounded execution | **Decide required budget dimensions; defer numeric ceilings** | The API must carry enforceable limits; concrete ceilings require consumer and hardware evidence. |
| Trace contract | **Decide** | Stable node/port identities; optional bounded trace from the actual execution. |
| MVP acceptance fixture | **Decide** | Adopt the exact two-input/two-output ReLU fixture below as a shared conformance example. |

## 1. Model graph versus layer stack

**Disposition: Decided for the MVP.**

- The execution model is a directed acyclic computation graph (DAG).
- Every operation node has a stable identity within a model definition and explicitly declared input and output ports.
- Edges connect a source node/port to a destination node/port. Port shape and element-type compatibility are validated before execution.
- A feed-forward layered network is the first educational model expressed using this graph. A layer is a useful model-level grouping, not a requirement that all future models be represented as a simple layer list.
- The MVP evaluator rejects cycles. Recurrent/stateful execution requires a separately specified execution and state contract; it must not be approximated by allowing cycles into a DAG evaluator.
- Stable identities are model-definition identities, not runtime memory addresses or backend handles.

## 2. Logical tensor versus physical storage

**Disposition: Logical/physical boundary decided; backend-specific allocation deferred.**

A logical tensor describes:
- Shape and dimension ordering.
- Element type.
- Logical indexing and the meaning of each value.

Physical storage describes:
- Concrete allocation and memory location.
- Layout, strides, alignment, and padding.
- Host/device transfer resources and backend-specific handles.
- Temporary workspaces and synchronization primitives.

The logical tensor and model contracts must not expose vendor buffer types. A backend adapter may use any internal representation that preserves the declared logical semantics.

For the first CPU reference implementation:
- Inputs are caller-provided values validated and read during the request.
- A model version owns its parameter values; inference treats that version as read-only.
- The execution owns intermediate values and the returned result values.
- The result remains valid independently of temporary evaluator storage.
- No asynchronous execution or device-memory lifetime is implied by the CPU MVP.

For a future asynchronous backend, the backend execution owns its temporary/device allocations and exposes an explicit completion object or equivalent contract. Those allocations cannot be reused or released until completion; the exact API and disposal pattern remain deferred until a backend is selected.

## 3. Numerical semantics

**Disposition: CPU reference semantics decided; cross-backend tolerance deferred.**

For the first CPU fixture and reference path:
- Use IEEE 754 binary64 (double) values.
- Evaluate each dense output in a fixed, documented input-index order.
- Compute each affine output as the ordered sum of input-value times weight terms, followed by the bias.
- Define ReLU as max(0, x) for finite x.
- Reject NaN and positive/negative infinity in inputs and parameters during request/model validation.
- Detect and report non-finite intermediate or output values as numerical execution failures rather than returning them as ordinary successful inference results.
- Do not claim bitwise equality across future GPU backends. Their conformance policy must specify supported precision, accumulation behavior, operation ordering where controllable, and measured absolute/relative tolerances.

The binary64 choice is for a transparent correctness baseline and hand-checkable teaching example; it does not prescribe the precision or layout of a future accelerator implementation.

## 4. Model and parameter consistency

**Disposition: Decided.**

An inference request observes exactly one immutable model version:
- A model version contains a validated graph and a consistent parameter set.
- Parameter updates produce a new version; they do not mutate parameter storage visible to an in-flight inference.
- An inference captures its model version before execution and uses that version for every operation.
- Caller-owned input vectors are copied once into evaluator-owned snapshots before finite-value validation and execution; validation and computation consume the same captured values.
- Results and traces identify the model version used.
- Implementations may use immutable value objects, copy-on-write storage, or another mechanism, provided the observable snapshot guarantee holds.

This avoids an inference observing a mixture of old and new weights or biases. The internal versioning mechanism is an implementation detail.

## 5. Bounded execution contract

**Disposition: Required contract dimensions decided; concrete numeric ceilings deferred.**

Every consumer-facing inference or experiment request must be subject to explicit limits. The contract must be able to express:
- Maximum input elements and accepted tensor shapes.
- Maximum graph nodes/operations and estimated or actual work.
- Maximum temporary and result memory.
- A deadline or execution-time budget.
- Cancellation behavior and the point at which cancellation can be observed.
- Maximum trace bytes, values, or records.
- Whether batching is allowed and its maximum size, when batching is introduced.

The MVP must reject requests that exceed configured limits rather than silently dropping limits. Initial numeric defaults should be chosen from actual first-consumer needs and measured resource behavior; this record does not invent universal ceilings. Cancellation cannot promise instantaneous interruption inside an indivisible backend operation; the backend contract must state its cancellation granularity.

NeuralNetworks supplies bounded computation and evidence. Hermit continues to own goals, permissions, planning, and action authority. Gestures and Physics remain external experiment interfaces, not dependencies of the neural core.

## 6. Trace contract

**Disposition: Decided; versioned CPU-reference interchange implemented.**

- Each in-memory trace record identifies its zero-based sequence in deterministic topological execution order, model version, stable node identity, output-port identity, element type (float64), logical shape ([width]), and captured values.
- A trace is captured from the same execution that produced the inference result; it is not recomputed by a separate visualization path.
- Trace capture is opt-in. When disabled, no trace records are retained.
- Trace collection is bounded by both maximum record count and maximum captured element count. Exceeding either limit sets an explicit truncated flag; inference continues without unbounded trace allocation.
- ExecutionTraceDocument exports a portable JSON snapshot using schema identifier fsm-neuralnetworks.execution-trace.v1. The document records schema version, model version, evaluator identity (cpu-reference), element type, truncation state, and ordered records. Each record carries sequence, node ID, output port, element type, logical shape, and values.
- ExecutionTraceSerializer.Serialize creates the versioned document from one EvaluationResult; Deserialize accepts the current schema version and rejects unknown versions. Exported records own copies of shape/value data and are independent of evaluator buffers.
- The current interchange profile is intentionally rank-1 binary64 only. It does not claim arbitrary tensor ranks, batch axes, backend/device portability, timings, or GPU execution metadata. The static Pages Observatory consumes a CPU-reference trace snapshot generated during the site build; it does not execute .NET in the browser or imply GPU execution.
- The MVP educational fixture uses full values because its tensors are deliberately tiny. Larger future traces may introduce explicit summary/sampling modes under a separately versioned contract.
- Trace data is evidence about computation, not a second source of model semantics.

## 7. MVP acceptance fixture

**Disposition: Decided.**

Use one dense 2-input / 2-output operation followed by ReLU.

Inputs: x = [2, 1]

Weights (rows are output units; columns are input features): W = [[2, 1], [-1, 3]]

Bias: b = [-1, 2]

Affine calculation:
- Output 0: (2 × 2) + (1 × 1) + (-1) = 4
- Output 1: (2 × -1) + (1 × 3) + 2 = 3

Activation:
- ReLU(4) = 4
- ReLU(3) = 3

Expected output: y = [4, 3]

The fixture has the following logical dataflow:
1. Input node input-0, output port values, shape [2].
2. Dense node dense-0, input port values, output port pre-activation, shape [2].
3. ReLU node relu-0, input port values, output port values, shape [2].

The graph edges connect input-0.values to dense-0.values, then dense-0.pre-activation to relu-0.values. The final result is relu-0.values = [4, 3].

This fixture must be reused for:
- CPU inference expected-value tests.
- Graph and shape validation tests.
- Trace/result consistency tests.
- Future backend semantic conformance tests, with the documented backend tolerance policy.
- Educational documentation showing inputs, weights, biases, pre-activation values, activation, and outputs.

## 8. Final MVP precision decisions

**Disposition: Proposed clarifications responding to the follow-up review.**

### Element type

The MVP evaluator accepts only IEEE 754 binary64 (double) tensors and parameters. Any other element type is rejected during model/request validation. Future backends may advertise additional types only through separately named conformance profiles; they do not silently widen the MVP contract.

### Dense operation

For an input vector of length n, output width m, weights shaped [m,n], and bias shaped [m], output unit j is:

    z_j = b_j + sum(i = 0..n-1, x_i * W[j,i])

The evaluator accumulates input features in ascending index order, then adds the bias once. Weight row j belongs to output unit j; weight column i belongs to input feature i. The input shape is [n], weight shape is [m,n], bias shape is [m], and output shape is [m]. The acceptance fixture therefore has input [2], weights [2,2], bias [2], and output [2].

### MVP operation set and graph validation

The first evaluator supports exactly these operation kinds:

- Input: declares a named input port and its fixed logical shape/type.
- Dense: consumes one input tensor plus immutable weights and bias, and produces one affine output.
- ReLU: consumes one tensor and produces one tensor of the same shape/type.

Before execution, validation must establish unique stable node identities; known operation kinds; required ports; valid edge endpoints; one producer per non-input port; no missing required inputs; no duplicate/ambiguous edges; compatible shapes and element types; and a valid topological order. Cycles, unknown operations, unsupported element types, malformed ports, and shape mismatches fail validation. The evaluator must not skip or reinterpret unknown nodes.

### Enforceable request budget

Every evaluation requires an enforceable finite budget. It may be supplied by the request or inherited from an explicitly configured evaluator policy. If neither supplies a complete enforceable budget, the request is rejected before execution. The policy must bound at least input elements, graph nodes/operations, intermediate/result memory, trace records or bytes, and execution time/cancellation observation. The selected values are configuration, not universal library constants; the evaluator must enforce them and return a budget-exceeded outcome when a limit is crossed. An unbounded/default-unlimited mode is not part of the MVP.

The duration limit is an end-to-end wall-clock budget for the evaluator request, beginning before graph preflight and caller-input snapshotting and continuing through execution and result/trace construction. Cancellation is cooperative and observed during preflight, input capture, and node execution at bounded intervals. A caller-owned collection accessor or indivisible backend operation cannot be forcibly interrupted by the CPU evaluator; cancellation and deadline checks run as soon as control returns from that operation.

A FSM_Execution host may derive and pass an inference budget from its own run policy, but FSM_Execution's workflow context JSON size limits are not neural-compute budgets and must not be reused as if they were. FSM_Execution remains responsible for run lifecycle and scheduling; NeuralNetworks enforces the computation-specific limits within its evaluator/provider boundary.

### Numerical failure

Any non-finite value detected during multiplication/accumulation, bias addition, or activation is a numerical execution failure (category: NumericalFailure). The evaluator must not return a successful partial result. It may return bounded diagnostic/trace evidence that identifies the failing node/port and model version, subject to the trace budget. Invalid non-finite inputs/parameters remain validation failures; non-finite values generated during evaluation are execution failures.


## 9. Embodied motor-control conformance workload

**Disposition: Accepted as a second workload target; implementation follows the core evaluator.**

The motor-control workload exercises the same stateless DAG evaluator. It does not change the MVP graph semantics or make the neural core depend on Hermit, Gestures, Physics, Unity, or Renderer.

The workload should model one bounded control observation and produce a bounded vector of actuator proposals:

- Inputs are a fixed-shape numeric observation assembled by the consuming experiment from stable joint/actuator identifiers, joint state, local supervisor mode, target/achieved movement error, and other explicitly selected sensor values.
- The graph is an ordinary acyclic feed-forward model using only operations supported by the MVP profile.
- Outputs are finite numeric proposals interpreted by the consumer as bounded activation/effort/trajectory requests. They are not direct physical state mutations, permissions, or authoritative joint commands.
- The consumer applies its own safety bounds and local FSM/supervisor rules; Physics or the relevant physical simulator remains authoritative for outcomes.
- A deterministic, hand-checkable small fixture is required first. A representative wider/batched workload may then be added for performance measurement.
- The workload must report graph size, input/output dimensions, batch size, evaluation count, trace mode, and budget settings so benchmark results are reproducible.

The motor-control target is a second conformance and benchmark workload, not a second evaluator implementation. The original dense/ReLU acceptance fixture remains the small numerical correctness oracle. Benchmark arithmetic separately from validation, allocations, tracing, orchestration, observation adaptation, and any device transfer.

### Recurrent and stateful execution boundary

Recurrent networks, feedback edges, hidden state, temporal windows, and state carry-over are **not** part of this accepted stateless DAG implementation. They require a separate contract covering at least state ownership and lifetime, sequence/batch semantics, reset behavior, deterministic replay, concurrency/isolation, bounded memory/work, cancellation, and trace representation. Do not smuggle recurrence into the DAG evaluator or treat an ordinary input/output loop in a consumer as an internal recurrent graph.


## 10. Post-acceptance extension: multi-input element-wise addition

The original accepted MVP operation set above remains the historical baseline: Input, Dense, and ReLU. The implementation has since been extended additively with `AddNode` to make graph merging executable without changing the stateless DAG or binary64 reference semantics.

- `AddNode` declares two required input ports, `left` and `right`, and one output port, `values`.
- Both inputs must have the same fixed width as the node. Broadcasting and implicit shape conversion are not supported.
- Each required input port must have exactly one producer. A missing port, duplicate producer, unknown port, or shape mismatch is rejected during graph construction.
- The operation computes element-wise addition in index order and rejects non-finite results as a numerical failure.
- Addition contributes its output width to the evaluator's bounded work estimate and uses the same intermediate-memory, cancellation, duration, and optional trace budgets as other operations.
- The graph may now express both fan-out (one producer feeding independent consumers) and fan-in (two producers feeding one Add node), while remaining acyclic and stateless.

Exact code checkpoint `fc8b3942555601a2380068a4537616a6e277182d` passed .NET 10 run [#18](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/actions/runs/47703261594): 18/18 tests, zero build warnings, and zero build errors. Coverage includes successful Add → ReLU evaluation, trace inspection of the merged tensor, missing-port rejection, and shape-mismatch rejection.

This is an additive pre-publication implementation extension, not a parallel API-version family. The original acceptance fixture and its semantics remain intact; no NuGet publication, release, or `master` change is implied.

## Deferred evidence items

These are intentionally not selected by this record:
- GPU API, hardware targets, driver/runtime versions, and deployment constraints.
- Accelerator precision and cross-backend numerical tolerances.
- Device allocation, transfer, queue, fence, and asynchronous disposal APIs.
- Numeric default budgets for input size, work, memory, duration, cancellation, and trace volume.
- Whether future model formats require graph features beyond the initial DAG.
- Any recurrent/stateful execution semantics.

Each deferred item should be resolved with alternatives, evidence, trade-offs, and a recorded decision before it becomes an implementation assumption.

## Gate to the first implementation

**Gate satisfied:** the user accepted the MVP direction. Implementation may begin on `development`. The first CPU inference slice should implement only the DAG subset, logical tensor boundary, immutable model-version behavior, finite-value validation, bounded optional trace, and the acceptance fixture. The embodied motor-control workload follows as a second conformance/benchmark target on the same evaluator. It should not introduce a GPU dependency, training framework, broad model zoo, or consumer-specific authority.

No NuGet publication, master change, or additional branch is authorized by this record.


## 11. Post-acceptance extension: Sigmoid and Tanh activations

**Disposition: Additive pre-publication implementation extension; does not revise the historical MVP acceptance contract.**

The CPU reference evaluator now also supports two fixed-width unary activation nodes:

- `SigmoidNode`: computes the logistic function `1 / (1 + exp(-x))` and emits values in [0, 1].
- `TanhNode`: computes the hyperbolic tangent and emits values in [-1, 1].

Both consume and produce the `values` port with the same fixed width. They require one producer, reject missing or shape-incompatible edges through normal graph validation, and add one unit of declared work per tensor element to the finite work budget. Their loops observe cancellation and duration limits at the same bounded interval as the other element-wise operations. Outputs pass through the evaluator's common finite-value validation and may be captured in the existing bounded trace.

Sigmoid uses a sign-dependent formulation: for nonnegative x it evaluates `1 / (1 + exp(-x))`; for negative x it evaluates `exp(x) / (1 + exp(x))`. This avoids evaluating an exponentially large positive argument and keeps finite extreme inputs within the representable output range. Tanh uses `Math.Tanh` on binary64 values.

The conformance tests cover ordinary values for both activations and extreme finite inputs for Sigmoid. These additions do not introduce training, derivatives/backpropagation, parameter updates, arbitrary activation plug-ins, broadcasting, dynamic shapes, recurrence, GPU execution, or a new public API version family.


## 11. Post-acceptance extension: stable Softmax normalization

The reference evaluator now includes `SoftmaxNode` as a fixed-width vector operation. It consumes one required `values` port and produces a same-width `values` vector. It does not add tensor-axis, batch-axis, masking, temperature, or dynamic-shape semantics.

For logits \(z\), the operation computes:

\[
p_i = \frac{\exp(z_i - \max_j z_j)}{\sum_k \exp(z_k - \max_j z_j)}
\]

Subtracting the maximum ensures every exponent argument is non-positive, avoiding exponential overflow for finite binary64 logits. The implementation performs three bounded passes (maximum, exponentiation/summation, normalization), charges three work units per element, and observes cancellation and duration limits during each pass. The denominator must be finite and positive; outputs are checked for finite values by the evaluator. The output is a probability vector whose elements sum to approximately one within binary64 rounding.

The conformance suite covers uniform logits, extreme finite logits, probability normalization, trace consistency, and rejection when the work budget is below the declared three-pass estimate. This is an additive inference operation, not training support: no Softmax gradient, loss, backpropagation, or optimizer is implemented.

