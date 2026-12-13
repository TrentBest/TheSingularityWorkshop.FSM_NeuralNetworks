# NeuralNetworks — Repository Experience Brief

**Visitor identity:** Neural Computation Lab  
**Owning repository:** TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks  
**Primary interaction mode:** domain-specific instrument panel and inspectable node graph  
**Coordinator:** StoryBuilder — [coordination issue #25](https://github.com/TrentBest/StoryBuilder/issues/25)  
**Readiness:** partial; CPU inference and static Pages artifact are implemented and verified; public deployment and live route remain unverified

## Domain responsibility

NeuralNetworks owns backend-neutral neural model semantics, graph validation, numerical operations, bounded inference, and computation evidence. The current reference implementation is a stateless DAG evaluated by a deterministic binary64 .NET 10 CPU reference evaluator. Its implemented operations are Input, Dense, ReLU, Sigmoid, Tanh, Softmax, and element-wise Add.

The architecture is GPU-first in intent, not GPU-only. No accelerator backend, device-selection contract, training engine, recurrent/stateful evaluator, or live consumer integration is implemented. The CPU reference is a correctness path, not a claim of GPU performance.

## Visitor journey

The Pages destination is a compact lab instrument, not a generic documentation landing page:

1. **Arrival:** a signal-to-computation opening introduces the lab and offers skip/replay.
2. **Purpose:** explain bounded, inspectable neural inference and distinguish computation from agency, embodiment, and physical outcomes.
3. **Composition:** show the intended Workshop neighborhood while preserving ownership: NeuralNetworks computes; FSM_COS composes; FSM_Execution owns execution lifecycle/scheduling; Hermit owns goals, permissions, planning, and action authority.
4. **Proof:** inspect the 3D Observatory's captured .NET CPU trace, compare named shoulder/elbow/finger CPU traces in the Trace Gallery, and explore the synthetic Joint Proposal Bench.
5. **Handoff:** return to the StoryBuilder Archive or Workshop front door, or follow source and architecture evidence.

The browser Dense + ReLU calculator and activation lens are teaching calculations, not the .NET evaluator. The Observatory now renders its graph with WebGL and consumes a build-generated, versioned .NET CPU trace; WebGL is used for graphics only, not neural computation. The browser validates and presents captured values rather than recomputing neural outputs. The Trace Gallery likewise consumes build-generated CPU-reference evidence. The Joint Proposal Bench is a browser teaching instrument paired with repeated-inference conformance tests; it is not a learned policy, batch evaluator, actuator command, rig integration, or physical simulation.

## Implemented and verified evidence

- The .NET 10 library provides the stateless graph, supported operation nodes, finite evaluation budgets, immutable model-parameter snapshots, evaluator-owned input snapshots, bounded cancellation/deadline observation, results, and optional bounded execution traces.
- The exact source checkpoint `b88b618800f37405dfc64eb6793a9b6680ae2814` passed [.NET workflow run #35](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/actions/runs/48256146391): **31/31 tests**, zero warnings, zero errors. The two newest regression tests prove that cancellation is observed during caller-input capture and that the duration budget includes caller-input snapshotting.
- The provenance-aware multi-workload gallery was added in [commit 91c10aa](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/commit/91c10aa5c3994303f0fb2798c936bbfb595e78aa). [Pages artifact run #182](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/actions/runs/48250794378) passed and packaged the Observatory trace, three independent joint-proposal traces, and gallery route. Deployment was skipped.
- The Pages workflow records exact source/run provenance in build.json. The StoryBuilder destination declaration is generated into the Pages artifact with the exact checked-out source SHA; its handoff URLs are explicitly marked unverified until public-route observation.

## Technical and integration boundaries

- The graph is rank-1 vector inference only. Rank-2+ tensors, batches, broadcasting, arbitrary-axis operations, and recurrent/stateful execution are not implemented.
- No GPU backend or accelerator performance claim exists.
- No loss/gradient/backpropagation, optimizer, training session, model zoo, or model import API exists.
- No live Hermit, Gestures, Physics, FSM_Execution provider, or FSM_COS RuntimeAssembly execution integration is claimed.
- The synthetic joint workload is repeated independent inference using one immutable Dense → Tanh graph. It is not batched inference, a learned policy, or a Gestures-owned observation/action contract.
- DataWarehouse remains the intended storage foundation; NeuralNetworks does not introduce a competing general-purpose memory manager.
- StoryBuilder owns shared narrative continuity and the destination register. NeuralNetworks owns the instrument's technical claims, browser manifestation, and source evidence. A navigation link is not an integration.

## Shared handoffs and publication

- StoryBuilder Archive: https://trentbest.github.io/StoryBuilder/ (declared destination; live route not independently verified).
- Workshop front door (WebPage): https://trentbest.github.io/WebPage/ (linked by the StoryBuilder Archive; live route not independently verified).
- NeuralNetworks' own canonical public route remains unverified. Pages pushes build and upload an artifact; deployment remains available only through the explicit manual CiAi gate. No deployment, release, NuGet publication, merge, master update, or branch deletion is authorized by this brief.

## Coordination references

- [StoryBuilder cinematic Pages contract](https://github.com/TrentBest/StoryBuilder/blob/development/docs/CINEMATIC_PAGES_EXPERIENCE_CONTRACT.md)
- [StoryBuilder repository navigation contract](https://github.com/TrentBest/StoryBuilder/blob/development/docs/REPOSITORY_CINEMATIC_AND_NAVIGATION_CONTRACT.md)
- [StoryBuilder coordination issue #25](https://github.com/TrentBest/StoryBuilder/issues/25)
- [Pages experience contract](../PAGES_EXPERIENCE.md)
- [Accepted MVP contract](../Architecture/MVP_CONTRACT_DECISIONS.md)
- [Architecture and experiments guide](../Architecture/ARCHITECTURE.md)
- [Repeated joint-control workload](../Architecture/REPEATED_JOINT_CONTROL_WORKLOAD.md)
