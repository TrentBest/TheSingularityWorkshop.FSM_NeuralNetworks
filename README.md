<!-- The Singularity Workshop animated moniker -->
<p align="center"><a href="https://github.com/TrentBest"><img src="https://raw.githubusercontent.com/TrentBest/TheSingularityWorkshop.Visualize/development/docs/assets/moniker.svg" alt="The Singularity Workshop animated moniker" width="720" /></a></p>

# TheSingularityWorkshop.FSM_NeuralNetworks

[![Sith Policy](assets/sith-policy.svg)](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/actions/workflows/sith-policy.yml)

GPU-first neural computation and educational experimentation for The Singularity Workshop.

## 01 — Explore NeuralNetworks

**[Enter the Neural Computation Lab](https://trentbest.github.io/TheSingularityWorkshop.FSM_NeuralNetworks/)** — experiment with the documented two-input/two-output Dense + ReLU fixture, compare ReLU/Sigmoid/Tanh/Softmax on the same pre-activations, inspect the model path, and review evidence and implementation boundaries. The browser activation lens is a separate teaching calculation, not execution of the .NET nodes. The browser lesson is an educational calculation, not the .NET evaluator, a GPU backend, or a live Hermit integration.

**[Enter the 3D Neural Computation Observatory](https://trentbest.github.io/TheSingularityWorkshop.FSM_NeuralNetworks/neural-observatory.html)** — orbit the WebGL-rendered holographic graph, slow or pause signal propagation, step through Dense and ReLU, and inspect values captured from the .NET CPU reference evaluator. WebGL accelerates scene rendering only; it is not a GPU neural-computation backend. The Pages build runs the .NET TraceExporter, publishes versioned JSON trace snapshots and a provenance-aware multi-workload gallery, and the browser validates and renders that evidence; it does not execute .NET at runtime or imply GPU execution. If the trace artifact is unavailable or invalid, the Observatory clearly labels its independent browser teaching-fixture fallback.

**[Inspect the CPU Trace Gallery](https://trentbest.github.io/TheSingularityWorkshop.FSM_NeuralNetworks/trace-gallery.html)** — compare the Observatory's Dense → ReLU execution with three independent shoulder/elbow/finger proposal traces exported by the .NET evaluator, including model, evaluator, schema, and node-level provenance.

**[Open the Joint Proposal Bench](https://trentbest.github.io/TheSingularityWorkshop.FSM_NeuralNetworks/joint-proposal-bench.html)** — inspect three independent synthetic joint-observation examples through one fixed Dense → Tanh graph. Adjust normalized inputs and observe bounded numerical proposals. This is a browser teaching instrument paired with a .NET repeated-inference conformance fixture; it is not a learned policy, batch evaluator, actuator command, rig integration, or physical simulation.

The Pages artifact includes a [StoryBuilder destination declaration template](storybuilder.destination.template.json), stamped at build time with the exact source SHA; handoff routes remain explicitly unverified until independently observed. The trace-gallery navigation acceptance checkpoint is [Pages run #195](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/actions/runs/48450592448), built from exact source [`f536b958`](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/commit/f536b95859e0fdc34c3f15e3362837bef458f613). Its `build.json` and StoryBuilder declaration carry that same full SHA; the Observatory trace and three-entry CPU-reference gallery are packaged; the gallery is linked from the Lab arrival, masthead, and workload notebook. The Pages workflow asserts the gallery link in both source and assembled `index.html`. The inspected artifact SHA-256 is `dafba23752e6ad7f217cca155b7695a53a4fe3977816064e753a6b95ba17a038`. The build passed and deployment was skipped.

See the [repository experience brief](Documentation/Experience/EXPERIENCE_BRIEF.md), [Pages experience contract](Documentation/PAGES_EXPERIENCE.md), [repeated joint-control workload contract](Documentation/Architecture/REPEATED_JOINT_CONTROL_WORKLOAD.md), StoryBuilder's [Cinematic Pages Experience Contract](https://github.com/TrentBest/StoryBuilder/blob/development/docs/CINEMATIC_PAGES_EXPERIENCE_CONTRACT.md), its [Repository Cinematic and Navigation Contract](https://github.com/TrentBest/StoryBuilder/blob/development/docs/REPOSITORY_CINEMATIC_AND_NAVIGATION_CONTRACT.md), and the [NeuralNetworks coordination request](https://github.com/TrentBest/StoryBuilder/issues/25).

## 1. Purpose and status

NeuralNetworks owns backend-neutral neural model semantics and bounded computation: tensors, operations, model graphs, inference, later learning, and execution evidence.

The design is intentionally **GPU-first, not GPU-only**. The CPU reference path establishes correctness and portability; it is not evidence of GPU acceleration and must never silently replace a requested accelerator.

**Current status:** the owner has accepted the MVP contract on `development`. The first implementation slice now exists as a .NET 10 library and test project: bounded stateless DAG, binary64 CPU reference, immutable parameter snapshots and evaluator-owned input snapshots, finite-value validation, explicit input/work/trace/time budgets, and opt-in traces from the evaluated graph. The dense/ReLU [4, 3] fixture and initial validation/budget tests are included. The implementation also supports Sigmoid, Tanh, vector-wide Softmax, and two-input element-wise Add. The original .NET checkpoint [`de30a272`](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/commit/de30a272111ba6c1ea95f0ebcd6cd48b5efc8fb0) passed [.NET run #23](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/actions/runs/47941888019). The current evaluator suite passed [.NET run #35](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/actions/runs/48256146391): 31/31 tests, zero build warnings and errors. The same source and documentation checkpoint passed [.NET run #36](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/actions/runs/48257721691): 31/31 tests, zero warnings and errors.

The evaluator also exports opt-in execution evidence through the versioned fsm-neuralnetworks.execution-trace.v1 JSON interchange. Records carry deterministic sequence, stable node/output-port identity, float64 element type, rank-1 shape, captured values, and explicit truncation state; the document identifies the cpu-reference evaluator. The Pages build runs a small .NET exporter and the Observatory validates and renders that captured trace artifact; the browser does not execute .NET or imply GPU execution. The exact-source [Pages build #186](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/actions/runs/48257722354) successfully assembled and uploaded the trace-backed site artifact and source-stamped StoryBuilder declaration; its deployment job was skipped. See the MVP trace contract in Documentation/Architecture/MVP_CONTRACT_DECISIONS.md.

The repeated joint-proposal fixture is a synthetic workload, not a learned policy or live Hermit controller. It exercises repeated independent rank-1 evaluations using the same immutable Dense → Tanh graph and verifies determinism, bounded outputs, and trace correspondence. See [Repeated Joint-Control Workload](Documentation/Architecture/REPEATED_JOINT_CONTROL_WORKLOAD.md) and [NeuralNetworks issue #5](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/issues/5). It does not add batching, training, actuator authority, or a Gestures contract.

## 2. Architecture at a glance

- **Model semantics:** validated directed acyclic computation graphs with stable node and port identities.
- **Current CPU reference operations:** `Input`, `Dense`, `ReLU`, `Sigmoid`, `Tanh`, `Softmax`, and element-wise `Add`; binary64 values; immutable model-version snapshots; finite enforceable execution budgets.
- **Execution evidence:** optional, bounded traces captured from the same execution that produces the result.
- **Backend boundary:** backend-neutral contracts; actual backend/device and fallback behavior must be observable.
- **Memory:** DataWarehouse is the storage foundation. NeuralNetworks does not create a competing general-purpose memory manager.
- **Authority:** NeuralNetworks computes; Hermit owns goals, planning, permissions, and action authority.

The initial hand-checkable Dense + ReLU acceptance fixture is:

```text
x = [2, 1]
W = [[ 2, 1],
     [-1, 3]]
b = [-1, 2]

Dense(x, W, b) = [4, 3]
ReLU([4, 3])   = [4, 3]
```

The expected output is `[4, 3]`. This fixture is intended to become the shared CPU, trace, and future backend-conformance example.

## 3. Source and verification

- Solution: [`FsmNeuralNetworks.sln`](FsmNeuralNetworks.sln)
- CPU reference evaluator: [`src/FsmNeuralNetworks/NeuralGraph.cs`](src/FsmNeuralNetworks/NeuralGraph.cs)
- Acceptance and boundary tests: [`tests/FsmNeuralNetworks.Tests/EvaluatorTests.cs`](tests/FsmNeuralNetworks.Tests/EvaluatorTests.cs)
- Repeated joint workload tests: [`tests/FsmNeuralNetworks.Tests/MotorControlWorkloadTests.cs`](tests/FsmNeuralNetworks.Tests/MotorControlWorkloadTests.cs)
- CI: [NeuralNetworks .NET workflow](.github/workflows/neuralnetworks-dotnet.yml)

The current implementation is an initial reference slice, not yet a GPU backend, training engine, recurrent runtime, or Hermit controller. Do not treat a commit as proof of a passing build; use the exact-commit workflow result.

## 4. Documentation

Explore the proposed [Intentional Network Authoring contract](Documentation/Architecture/INTENTIONAL_NETWORK_AUTHORING.md) for the future path from explicit intent to validated graph changes. This is a design proposal, not an implemented authoring API.

Start with the [Neural Networks theory and experiments guide](Documentation/Architecture/NEURAL_NETWORKS_THEORY_AND_EXPERIMENTS.md) for the mathematics, graph model, tensor semantics, inference-versus-training boundary, and planned hands-on experiments.

| Document | Responsibility |
|---|---|
| [Architecture](Documentation/Architecture/ARCHITECTURE.md) | Domain boundaries, model vocabulary, execution flow, backend strategy, testing, and milestones |
| [MVP contract decisions](Documentation/Architecture/MVP_CONTRACT_DECISIONS.md) | Exact first-slice numerical, graph, budget, trace, and acceptance-fixture rules |
| [Tensor shape and batch semantics](Documentation/Architecture/TENSOR_SHAPE_AND_BATCH_SEMANTICS.md) | Current rank-1 vector contract and the explicit gate for future tensor/batch support |
| [Repeated joint-control workload](Documentation/Architecture/REPEATED_JOINT_CONTROL_WORKLOAD.md) | Synthetic repeated-inference workload, proposal semantics, and future experiment gate |
| [Intentional network authoring](Documentation/Architecture/INTENTIONAL_NETWORK_AUTHORING.md) | Proposed LLM-assisted, change-driven model synthesis with hard constraints, explicit acceptance cases, and human approval |
| [DataWarehouse and byte-state storage](Documentation/Architecture/DATAWAREHOUSE_AND_BYTE_STATE_STORAGE.md) | Storage ownership, neural record mapping, bulk tensor regions, and discrete FSM-state encoding |
| [Workshop runtime integration](Documentation/Architecture/WORKSHOP_RUNTIME_INTEGRATION.md) | FSM_COS composition, FSM_Execution lifecycle, provider boundaries, and Hermit authority |

These documents distinguish accepted architectural direction, proposed implementation details, and capabilities that do not yet exist. In particular, the DataWarehouse GPU resource/region contract and the FSM_Execution RuntimeAssembly execution handoff are not claimed to be implemented.

## 5. Workshop boundaries

| System | Owns |
|---|---|
| NeuralNetworks | Neural semantics, validation, bounded evaluation, and computation traces |
| DataWarehouse | Storage allocation, shelves, handles, liveness, dirty tracking, and storage lifetime |
| FSM_COS | MicroBundle composition, validation, loading, and arbitration |
| FSM_Execution | Execution lifecycle, scheduling, dispatch, cancellation, cleanup, and outcomes |
| FSM_API | FSM mechanics where an actual state/context contract is required |
| Hermit | Goals, observations, policy, permissions, planning, and action authority |
| Gestures / Physics | Optional embodiment and environment interfaces for later experiments |
| Visualize | Presentation of actual execution evidence; it must not recompute neural results |

The neural graph remains internal to NeuralNetworks and is evaluated as one bounded capability. It is not automatically expanded into FSM states or FSM_Execution workflow steps.

## 6. Development and guardrails

- Active work belongs on `development`; preserve `master` as the released/NuGet-aligned state.
- Keep exactly the `master` and `development` branches.
- Do not add a vendor-specific GPU dependency to the neural semantic core.
- Do not introduce a parallel general-purpose memory manager.
- Do not claim GPU acceleration without named hardware and end-to-end measurements.
- Do not add training, recurrent execution, a model zoo, or broad framework dependencies before the inference foundation is proven.
- Do not publish a NuGet package without explicit authorization.

**Implementation gate:** satisfied for the scoped CPU evaluator by explicit owner acceptance. See [the accepted MVP contract](Documentation/Architecture/MVP_CONTRACT_DECISIONS.md).

---

![The Singularity Workshop](https://raw.githubusercontent.com/TrentBest/FSM_API/master/Documentation/Branding/TheSingularityWorkshop.png)
