# NeuralNetworks — Repository Experience Brief

**Visitor identity:** Neural Computation Lab  
**Owning repository:** `TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks`  
**Primary interaction mode:** domain-specific instrument panel / inspectable node graph  
**Coordinator:** StoryBuilder  
**Status:** partial; static Pages artifact verified, public deployment not verified

## Domain responsibility

NeuralNetworks owns backend-neutral neural model semantics and bounded numerical inference. The accepted first slice is a stateless directed acyclic graph (DAG) evaluated by a deterministic binary64 CPU reference implementation. Its current operation vocabulary is deliberately small: Input, Dense, and ReLU.

The repository is GPU-first in architectural intent, not GPU-only. No accelerator backend or device-selection contract is implemented. The CPU reference is a correctness and portability path, not a claim of GPU performance.

## Visitor journey

The Pages experience is a compact Neural Computation Lab rather than a generic documentation landing page:

1. **Arrival:** two input signals enter a neural computation instrument.
2. **Purpose:** explain bounded, inspectable inference and the separation between inference and training.
3. **Composition:** show the intended Workshop neighborhood while preserving ownership: NeuralNetworks computes; FSM_COS composes; FSM_Execution owns workflow lifecycle; Hermit owns goals, permissions, and action authority.
4. **Proof:** expose the browser Dense + ReLU teaching fixture and link to the .NET evaluator's exact-revision evidence.
5. **Handoff:** let visitors adjust the browser fixture and inspect architecture, evidence, and boundaries.

The browser fixture is a teaching calculation. It does not load or invoke the .NET assembly, a GPU backend, Hermit, Gestures, or Physics.

## Implemented and verified evidence

- The .NET 10 library contains `NeuralGraph`, `InputNode`, `DenseNode`, `ReluNode`, `EvaluationBudget`, `CpuReferenceEvaluator`, bounded results, and optional bounded execution traces.
- The initial evaluator revision `efb2b9557c624484ab04e9e4c977e0b2a89c3956` passed its exact-revision build and 14 tests: [GitHub Actions run #45781809556](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/actions/runs/45781809556).
- The later source revision `f17423715f6ac6cd43fbfc672556d976dc52a858` adds a deterministic joint-target proposal conformance fixture. It maps consumer-derived shoulder/elbow error values through a small Dense graph, checks repeatability and trace order, and demonstrates a consumer-side clamp. It does not simulate a physical arm, solve inverse kinematics, model torque/force, or control a live rig. This later workload has not yet been verified by an exact-head .NET workflow run.
- The Pages artifact for revision `f17423715f6ac6cd43fbfc672556d976dc52a858` passed [run #47690866150](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/actions/runs/47690866150). The artifact was assembled and uploaded; its deployment job was skipped.

## Explicit boundaries

- No GPU backend, training/optimizer, recurrent/stateful evaluator, model zoo, or live Hermit controller is implemented.
- No imported Unity armature or per-joint FSM array is claimed.
- The joint-target proposal fixture is a conformance example for the existing evaluator, not a physical simulation or a complete embodied-control solution.
- DataWarehouse remains the intended storage foundation; NeuralNetworks does not own a competing general-purpose memory manager.
- StoryBuilder owns the shared roster, destination identity, and visitor continuity. NeuralNetworks owns its technical content, instrument metaphor, browser demonstration, and source evidence.
- No public Pages deployment or canonical live route is verified. The CiAi deployment path remains manual and gated.

## Coordination references

- [StoryBuilder cinematic Pages contract](https://github.com/TrentBest/StoryBuilder/blob/development/docs/CINEMATIC_PAGES_EXPERIENCE_CONTRACT.md)
- [StoryBuilder repository navigation contract](https://github.com/TrentBest/StoryBuilder/blob/development/docs/REPOSITORY_CINEMATIC_AND_NAVIGATION_CONTRACT.md)
- [StoryBuilder coordination issue #26](https://github.com/TrentBest/StoryBuilder/issues/26)
- [NeuralNetworks Pages experience notes](../PAGES_EXPERIENCE.md)
- [Architecture and experiments guide](../Architecture/NEURAL_NETWORKS_THEORY_AND_EXPERIMENTS.md)
