# FSM_Execution Performance Experiment

**Status:** investigation plan; no FSM_Execution performance result is claimed.
**Applies to:** `development` CPU reference evaluator and a future source-backed FSM_Execution provider adapter.

## Question

Does placing repeated neural inference under FSM_Execution provide useful throughput, latency, cancellation, or resource-management benefits that outweigh orchestration overhead?

The answer must be measured at the correct boundary. FSM_Execution owns work admission, lifecycle, scheduling, provider dispatch, outcomes, cancellation, and cleanup. NeuralNetworks owns graph semantics, tensor values, numerical evaluation, computation budgets, and computation traces.

## Current source-backed position

- NeuralNetworks currently evaluates a complete stateless DAG directly through `CpuReferenceEvaluator.Evaluate`.
- The production project has no FSM_Execution dependency or provider adapter.
- The evaluator already performs graph validation, finite budget checks, caller-input snapshots, deterministic topological evaluation, cancellation checks, and optional bounded tracing.
- FSM_Execution's current sequential workflow runner is not the typed FSM_COS `RuntimeAssembly` execution contract. The latter remains an upstream integration gate in [FSM_Execution issue #23](https://github.com/TrentBest/TheSingularityWorkshop.FSM_Execution/issues/23); scheduling intent is tracked in [issue #2](https://github.com/TrentBest/TheSingularityWorkshop.FSM_Execution/issues/2).

Consequently, there is no valid end-to-end FSM_Execution path to benchmark yet. A synthetic wrapper around the existing workflow runner would measure the wrong abstraction and must not be presented as the future provider path.

## Hypotheses to test

1. **Small inference:** direct evaluation wins because orchestration and dispatch are a larger fraction of total work.
2. **Repeated independent inference:** a runtime-managed submission may improve admission, cancellation, fairness, or resource coordination, but only if it avoids serializing/copying tensor payloads and does not add per-node workflow steps.
3. **Large or concurrent workloads:** execution-level scheduling may improve throughput or tail latency when work is genuinely independent and provider/resource contention is managed correctly.
4. **Tracing:** trace capture may dominate allocation and memory traffic; compare trace-off and trace-on independently so orchestration is not blamed for evaluator instrumentation.
5. **Cancellation:** a runtime may improve cancellation ownership and cleanup guarantees, but cancellation latency must be measured through terminal outcome, not merely token signaling.

These are hypotheses, not expected results.

## Required benchmark matrix

Use the same immutable graph, parameters, input fixtures, evaluation budget, runtime, and hardware for each compared path.

| Dimension | Cases |
|---|---|
| Graph size | tiny Dense + activation; medium multi-layer DAG; larger bounded DAG |
| Repetition | one invocation; repeated independent calls; sustained repeated workload |
| Concurrency | 1; several independent callers; saturation point |
| Trace | disabled; enabled with bounded trace budget |
| Cancellation | no cancellation; cancellation during queued/admitted work; cancellation during evaluation |
| Warm state | cold setup measured separately; warmed steady-state |
| Outcome | p50/p95/p99 latency; throughput; allocated bytes/op; GC counts/bytes; peak retained memory; cancellation-to-terminal latency |

Use the accepted repeated joint-control fixture as a deterministic workload. Preserve its current semantics: each joint invocation is an independent rank-1 input to the same immutable model, not a fabricated batch tensor.

## Comparison paths

1. **Direct baseline:** call `CpuReferenceEvaluator.Evaluate` directly. This is the numerical reference and must remain independently usable.
2. **Adapter-only control:** once a real provider contract exists, invoke the same evaluator through the thinnest provider adapter without runtime scheduling. This isolates adapter and boundary cost.
3. **FSM_Execution-managed path:** submit the same neural work through the typed, supported execution contract. Keep tensor data in typed in-process memory; do not encode tensor payloads as bounded workflow JSON merely to cross a boundary.
4. **End-to-end host path:** only after FSM_COS composition and FSM_Execution handoff are source-backed, include composition/admission/setup separately from steady-state inference.

Report both end-to-end time and the component costs. Never subtract noisy measurements and call the remainder a runtime benefit.

## Design constraints

- Keep a neural graph as one bounded computational unit by default. Do not turn every mathematical node into a workflow step or FSM state.
- Do not invent a local runner, synthetic `Execute`/ `Tick` contract, or a parallel scheduler in NeuralNetworks.
- Runtime scheduling must respect graph/work-unit dependencies. Priority must not reorder producer/consumer dependencies.
- Keep numerical budgets in NeuralNetworks. FSM_Execution may supply host policy, but JSON context limits are not tensor, graph-work, intermediate-memory, or trace budgets.
- Preserve the exact evaluator result and trace semantics across paths.
- Distinguish queue/admission delay, dispatch overhead, provider execution, synchronization, and cleanup.
- Record CPU, OS, .NET runtime, power mode, hardware, commit SHAs, build configuration, warm-up, iteration counts, and benchmark tool/version.
- Benchmark Release builds; include reproducible commands and raw results as artifacts.

## Decision gate

Adopt FSM_Execution for neural inference only if the typed provider/handoff contract is implemented and tested upstream, and measurements show a useful system-level benefit for a named workload without unacceptable small-workload regression or loss of numerical/cancellation guarantees.

If orchestration overhead dominates small inference, keep direct evaluation as the low-latency path and use FSM_Execution only for admission, lifecycle, cancellation, and coordination of larger or repeated work. Do not add a mandatory runtime dependency to the neural core merely for architectural uniformity.

## Evidence status

No benchmark numbers have been collected for an FSM_Execution-managed neural path because that path does not yet exist. This document defines the experiment needed to produce an honest comparison once the upstream typed contract is available.
