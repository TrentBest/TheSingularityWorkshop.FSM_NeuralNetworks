# NeuralNetworks — Repository Experience Brief

**Visitor identity:** Neural Computation Lab  
**Owning repository:** `TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks`  
**Primary interaction mode:** domain-specific instrument panel / inspectable node graph  
**Coordinator:** StoryBuilder  
**Status:** partial; exact-head .NET tests and static Pages artifact verified, public deployment not verified

## Domain responsibility

NeuralNetworks owns backend-neutral neural model semantics and bounded numerical inference. The current implementation is a stateless directed acyclic graph (DAG) evaluated by a deterministic binary64 CPU reference implementation. Its operation vocabulary is deliberately bounded: Input, Dense, ReLU, Sigmoid, Tanh, Softmax, and element-wise Add. Softmax is a max-shifted, three-pass vector normalization operation with explicit work accounting. Add enables explicit two-input graph merging; Sigmoid and Tanh extend the unary activation family.

The repository is GPU-first in architectural intent, not GPU-only. No accelerator backend or device-selection contract is implemented. The CPU reference is a correctness and portability path, not a claim of GPU performance.

## Visitor journey

The Pages experience is a compact Neural Computation Lab rather than a generic documentation landing page:

1. **Arrival:** two input signals enter a neural computation instrument.
2. **Purpose:** explain bounded, inspectable inference and the separation between inference and training.
3. **Composition:** show the intended Workshop neighborhood while preserving ownership: NeuralNetworks computes; FSM_COS composes; FSM_Execution owns workflow lifecycle; Hermit owns goals, permissions, and action authority.
4. **Proof:** expose the browser Dense + ReLU teaching calculator, a static source-backed Add merge example, and exact-revision .NET evaluator evidence.
5. **Handoff:** let visitors adjust the browser fixture and inspect architecture, evidence, and boundaries.

The browser Dense + ReLU fixture is a teaching calculation. Its activation lens applies ReLU, Sigmoid, and Tanh, plus a max-shifted Softmax probability normalization, to the same pre-activation values so visitors can compare their shapes and outputs; this is separate JavaScript teaching code, not the .NET nodes. The notebook's Add merge example is static and sourced from the .NET conformance test. No browser element loads or invokes the .NET assembly. No GPU backend, Hermit, Gestures, or Physics integration is invoked.

## Implemented and verified evidence

- The .NET 10 library contains `NeuralGraph`, `InputNode`, `DenseNode`, `ReluNode`, `SigmoidNode`, `TanhNode`, `AddNode`, `EvaluationBudget`, `CpuReferenceEvaluator`, bounded results, and optional bounded execution traces.
- The initial evaluator revision `efb2b9557c624484ab04e9e4c977e0b2a89c3956` passed its exact-revision build and 14 tests: [GitHub Actions run #45781809556](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/actions/runs/45781809556).
- Code checkpoint `7cd2be0e4dcfb6dff02f177c200f4b8fb4cb7ea0` adds the deterministic joint-target proposal fixture and a separate input fan-out test. Exact-head .NET run [#13](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/actions/runs/47702376961) passed **15/15 tests**, with zero warnings and errors. The joint-target fixture maps consumer-derived shoulder/elbow error values through a small Dense graph, checks repeatability and trace order, and demonstrates a consumer-side clamp. The fan-out test verifies one input can feed two independent operations and expose both outputs. Neither test simulates a physical arm, solves inverse kinematics, models torque/force, or controls a live rig.
- Code checkpoint `fc8b3942555601a2380068a4537616a6e277182d` adds multi-input `AddNode` and its merge/validation tests: [exact-head .NET run #18](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/actions/runs/47703261594) passed **18/18 tests**, with zero build warnings and errors. `AddNode` requires same-width `left` and `right` inputs, produces `values`, rejects missing or shape-mismatched ports, and participates in finite work/memory/cancellation/trace budgets.
- Code checkpoint `de30a272111ba6c1ea95f0ebcd6cd48b5efc8fb0` adds `SoftmaxNode` with max-shifted exponentiation and a three-pass work estimate: [exact-head .NET run #23](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/actions/runs/47941888019) passed **23/23 tests**, with zero build warnings and errors. Tests verify uniform probabilities, extreme finite logits, normalization, trace consistency, and work-budget rejection.
- The Pages artifact for code revision `fc8b3942555601a2380068a4537616a6e277182d` passed [run #75](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/actions/runs/47703261915). The artifact was assembled and uploaded; its deployment job was skipped.
- The Softmax browser teaching lens is independently implemented in JavaScript and covered by Node tests; it is not execution of the .NET node. The Softmax browser lens and Node tests passed [Pages run #121](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/actions/runs/47942449823) at source revision `f4dca74c035d8f69f1b4260504f25dc66fd3c708`; the artifact was uploaded and deployment was skipped.

## Explicit boundaries

- No GPU backend, training/optimizer, recurrent/stateful evaluator, model zoo, or live Hermit controller is implemented. Sigmoid and Tanh are inference-only activations; Softmax normalizes one fixed-width vector and is not a batch-axis or tensor-axis API; gradients and backpropagation are not implemented.
- No imported Unity armature or per-joint FSM array is claimed.
- The joint-target proposal fixture is a conformance example for the existing evaluator, not a physical simulation or a complete embodied-control solution. Fan-out is supported and tested; `AddNode` supplies the current explicit two-input merge. Arbitrary multi-input operators, broadcasting, dynamic shapes, and recurrent execution are not implemented.
- DataWarehouse remains the intended storage foundation; NeuralNetworks does not own a competing general-purpose memory manager.
- StoryBuilder owns the shared roster, destination identity, and visitor continuity. NeuralNetworks owns its technical content, instrument metaphor, browser demonstration, and source evidence.
- No public Pages deployment or canonical live route is verified. The CiAi deployment path remains manual and gated.

## Coordination references

- [StoryBuilder cinematic Pages contract](https://github.com/TrentBest/StoryBuilder/blob/development/docs/CINEMATIC_PAGES_EXPERIENCE_CONTRACT.md)
- [StoryBuilder repository navigation contract](https://github.com/TrentBest/StoryBuilder/blob/development/docs/REPOSITORY_CINEMATIC_AND_NAVIGATION_CONTRACT.md)
- [StoryBuilder coordination issue #26](https://github.com/TrentBest/StoryBuilder/issues/26)
- [NeuralNetworks Pages experience notes](../PAGES_EXPERIENCE.md)
- [Architecture and experiments guide](../Architecture/NEURAL_NETWORKS_THEORY_AND_EXPERIMENTS.md)


## 3D Neural Computation Observatory

A new browser destination, `neural-observatory.html`, presents the documented 2 → 2 Dense → ReLU fixture as an orbitable perspective graph. It supports pointer-drag orbit, wheel zoom, play/pause, adjustable propagation speed, deterministic stage stepping, reset, and an execution inspector that reveals input, Dense pre-activation, and ReLU output values as the signal advances. Its independent Node tests verify the reference fixture and input validation.

This is a presentation-side fixture calculation, not a live .NET evaluator trace. The next architectural step is a versioned trace interchange format carrying model version, node/port identity, logical shape, element type, values or summaries, and explicit truncation metadata. The visualization should consume that evidence rather than reimplement neural semantics. The current browser renderer is a 3D perspective projection on canvas, not a GPU compute backend.
