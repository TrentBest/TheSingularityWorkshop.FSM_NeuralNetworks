# Repeated Joint-Control Workload Contract

**Status:** Accepted as a reference workload for repeated stateless inference; generalized batching remains deferred  
**Applies to:** `development` CPU reference evaluator  
**Related:** [Tensor Shape and Batch Semantics](TENSOR_SHAPE_AND_BATCH_SEMANTICS.md), [NeuralNetworks issue #5](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/issues/5)

## Purpose

Provide a small, deterministic workload that exercises the neural core in the direction of Hermit's future hierarchical motor-control experiments. This workload tests repeated evaluation of one immutable model against independent per-joint observations. It does **not** introduce a robotics dependency, a controller, a training system, a batch tensor, or a live integration.

## Ownership and authority

- **Hermit** owns goals, intent, coordination, permissions, and action authority.
- **Gestures** owns armature/joint topology and typed observation, action, and procedure contracts.
- **NeuralNetworks** owns numerical inference and inspectable computation traces.
- **A bounded FSM supervisor** may own local joint modes and limits.
- **Physics** owns movement, contact, load, collision, and physical failure.

The values below are synthetic normalized fixture values. They are not a Gestures schema, a real rig capture, or a claim about the Unity Input Sample armature. The target rig audit (source, license, hierarchy, compatibility) remains separate work.

## Reference observation and proposal

For this isolated fixture only, each joint invocation supplies a rank-1 observation vector:

| Index | Fixture meaning | Expected normalized range |
|---:|---|---:|
| 0 | normalized position error | [-1, 1] |
| 1 | normalized joint velocity | [-1, 1] |
| 2 | normalized supervisor margin | [0, 1] |

A fixed Dense(3 → 1) followed by Tanh produces one scalar **proposal** in [-1, 1]. The parameter snapshot is:

`weights = [0.6, -0.2, 0.1]`, `bias = [0]`.

The proposal is a numerical example only. It is not a torque, angle, velocity command, actuator unit, safe action, or authorization to move. Consumer-side validation and clamping are not implemented by this fixture.

## Hand-checkable repeated workload

| Invocation label | Observation | Dense pre-activation | Tanh proposal |
|---|---|---:|---:|
| shoulder-example | [0.5, -0.1, 0.8] | 0.40 | 0.3799489623 |
| elbow-example | [-0.25, 0.2, 0.6] | -0.13 | -0.1292725836 |
| finger-example | [0.1, -0.3, 0.9] | 0.21 | 0.2069664997 |

Each row is a separate call to the same stateless graph and immutable parameter snapshot. The order may be changed without changing any row's result. No invocation reads another invocation's state.

**This is repeated inference, not batched inference.** The evaluator still accepts one fixed-width vector per input node and returns one vector per graph node. Concatenating rows would change the graph's mathematical meaning and is not supported.

## Acceptance criteria

1. The graph is backend-neutral and has no Gestures, Physics, Hermit, or UI dependency.
2. Each invocation is independently validated, budgeted, cancellable, and optionally traced.
3. Reordering repeated calls does not change a proposal.
4. Trace values correspond to the same evaluation that produced each proposal.
5. The educational Dense + ReLU fixture remains separate and available.
6. No claim is made that this synthetic fixture is trained, learned, connected to a rig, or physically validated.

## Deliberately deferred

- Gestures-owned observation/action DTOs and the exact joint hierarchy.
- Real armature asset provenance, licensing, and compatibility audit.
- Batch dimensions, rank-2+ tensors, broadcasting, and arbitrary-axis operations.
- Stateful/recurrent policy execution and sequence semantics.
- Training, loss functions, gradients, and a learned policy checkpoint.
- Supervisor implementation, command acceptance, clamping, and physical outcomes.
- Live Hermit, Gestures, Physics, FSM, GPU, or Visualize integration.

## Next experiment gate

Before comparing a deterministic baseline with a learned policy on reach-and-touch, obtain a real consumer-owned observation/action contract and a reproducible rig/physics fixture. Record the baseline's units, limits, and outcome metrics. A learned-policy comparison requires an actual trained, versioned model and an evaluation protocol; this fixed parameter fixture is not a substitute.
