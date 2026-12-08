# Intentional Neural Network Authoring Contract

**Status:** Exploration proposal; not an implemented capability  
**Owner:** FSM_NeuralNetworks  
**Purpose:** Define a safe, inspectable path from explicit intent to a validated neural computation graph.

## 1. Design goal

Enable an AI-assisted authoring tool to construct a network because a person specifies what the network must do—not because a training corpus happens to contain examples of the desired behavior.

The authoring experience should let a person state:
- the transformation or decision to implement;
- accepted input and output domains, shapes, types, and units;
- exact rules, invariants, and forbidden outcomes;
- examples, counterexamples, and boundary cases;
- which requirements are mandatory versus weighted preferences;
- what change is desired relative to an existing model;
- resource, latency, memory, trace, and backend constraints.

An LLM may interpret the request and propose a graph. It is not the authority that certifies correctness. The compiler, graph validator, deterministic reference evaluator, and explicit acceptance suite establish whether the proposal satisfies the contract.

## 2. Intent is not training data

Keep these concepts separate:

| Concept | Meaning | Changes model parameters? |
|---|---|---:|
| Intent specification | Human-authored goal, invariants, constraints, and desired behavior | No |
| Acceptance cases | Explicit input/output examples and counterexamples | No |
| Requirement priority | Relative importance of soft goals when trade-offs are permitted | No |
| Model parameters | Actual coefficients, weights, biases, constants, and gate configuration | Yes, when a reviewed model revision changes |
| Training data | Observations used by a learning procedure | Only through a separately authorized training workflow |

A weighted acceptance suite is not a training set. Priority weights can rank trade-offs among *soft* requirements; they must never weaken a hard invariant. The word “weight” must be qualified in APIs and UI to avoid confusing requirement priority with neural model coefficients.

## 3. Change-driven authoring

A model change request should be represented as a versioned delta, not as an opaque instruction to regenerate everything.

Proposed flow:

1. **Capture intent:** parse a typed specification and ask for clarification where requirements conflict or are underspecified.
2. **Inspect current model:** load its graph, parameters, model version, declared operations, and existing acceptance suite.
3. **Derive the delta:** identify which outputs, rules, subgraphs, parameters, and tests must change—and which must remain invariant.
4. **Choose the right representation:** exact Boolean/bitwise logic for exact discrete transformations; neural numerical operations for continuous or approximate mappings; a hybrid graph only when an explicit boundary is justified.
5. **Synthesize a candidate:** propose the smallest sensible topology and parameter change that meets the constraints. Do not default to adding neurons.
6. **Validate:** run graph/type/shape/budget checks, hard invariants, acceptance cases, counterexamples, numerical stability checks, and regression cases against the CPU reference.
7. **Explain:** show the graph diff, parameter diff, changed behaviors, preserved invariants, costs, and evidence.
8. **Approve and version:** a person accepts the candidate before it becomes the new immutable model version. No silent mutation of a model already in use.

The tool should retain the previous model version and its evidence so a candidate can be compared or rolled back without ambiguity.

## 4. Exact discrete transformations

For exact Boolean requirements, use Boolean algebra or explicit logic operations rather than forcing an approximate neural network to rediscover a truth table.

For example, if current bits are `1111` and the desired bits are `1101`, the differing-bit mask is:

```text
current XOR desired = 0010
```

The mask identifies the bit that must change. Apply that mask with XOR:

```text
current XOR differenceMask = desired
1111 XOR 0010 = 1101
```

XNOR is the complement of XOR. For the two complete values, `1111 XNOR 1101 = 1101` identifies matching bit positions; it is not the operation that applies the difference mask. The implementation must distinguish the *difference mask*, the *mask application*, and an *XNOR comparison*; they are not interchangeable. A small exact logic network can encode the transformation and prove it over the complete finite input domain. Neural layers are appropriate only if the requirement is genuinely numerical, approximate, adaptive, or generalizes beyond a finite truth table.

The current evaluator does not yet implement Boolean/bitwise operators. This section is a design direction, not a claim that XOR/XNOR nodes exist today.

## 5. Proposed authoring artifacts

A candidate package should be inspectable and machine-readable:

- **IntentSpec:** objective, hard invariants, soft objectives, typed domains, units, and resource limits.
- **ModelDefinition:** stable graph/node/port identities, operation kinds, topology, and declared parameter references.
- **ParameterSet:** immutable, versioned coefficients/constants with provenance.
- **ChangeSet:** base model version, proposed graph/parameter edits, rationale, and expected impact.
- **AcceptanceSuite:** positive cases, counterexamples, boundary cases, regression cases, and explicit pass criteria.
- **ValidationReport:** graph validity, case outcomes, numerical/budget behavior, warnings, and exact evaluator identity.
- **Explanation:** human-readable mapping from intent clauses to graph elements and tests.

The exact public .NET types and serialization format are deferred until the contracts have been reviewed against existing Workshop tooling.

## 6. Sensible topology and capacity exploration

“More neurons” is not itself a success metric. The tool should report useful capacity as a measured envelope:

- node count, edge count, fan-in/fan-out, and operation mix;
- parameter count and model memory;
- input/output width and supported shape profile;
- estimated and observed work;
- evaluation latency distributions and throughput under a declared workload;
- trace volume and visualization frame rate;
- backend, device, precision, and fallback status;
- accuracy or exact-case pass rate against the declared objective.

Start with the smallest topology that satisfies the acceptance suite. Expand width, depth, or operation diversity only when a measured failure or workload justifies it. The current CPU reference is rank-1 and stateless; batching, recurrent state, generalized tensors, and GPU execution remain separate contract gates.

## 7. Workshop tooling boundaries

Potential collaborators should be selected by their actual existing contracts, not by their names:

- NeuralNetworks owns model semantics, graph validation, numerical execution, and execution evidence.
- **HeadlessAi** is the candidate LLM transport boundary: its current domain sends bounded HTTP requests through explicit endpoint adapters and returns response content. It does not own graph authoring, output meaning, or execution authority.
- **ProtocolAi** can provide application-owned vocabulary identities and typed/versioned event exchange. Its current contract does not provide an LLM client or model inference.
- **GrammarAi** can describe and validate structural grammars and typed knowledge-map relationships. Its current contract does not own the LLM, neural model, inference, tokenization, or tool execution.
- A future authoring host could compose these boundaries: HeadlessAi transports the prompt/response, ProtocolAi identifies domain vocabulary, GrammarAi structures an authoring language, and NeuralNetworks validates and evaluates the proposed graph. This is an integration hypothesis, not an existing end-to-end pipeline.
- An LLM-facing authoring tool may propose a candidate and explain it; it does not bypass validators or approval.
- DataWarehouse may own durable versioned artifacts and evidence storage under its own storage contracts.
- Hermit may consume validated model results under its own goal, permission, and action-authority rules; it does not become the neural model compiler by implication.
- Visualize owns presentation of actual traces and model diffs; the observatory is a current browser-side teaching visualization, not yet a live trace viewer.

No direct dependency on any candidate collaborator is established by this proposal.

## 8. Acceptance gates before implementation

Before exposing a public authoring API, settle:

1. Typed intent schema and hard/soft constraint semantics.
2. Exact Boolean/bitwise operation profile and finite-domain proof strategy.
3. Model diff and immutable versioning rules.
4. LLM proposal envelope, validation boundary, and human approval behavior.
5. Acceptance-suite schema and deterministic replay.
6. Resource-budget and model-complexity reporting.
7. Serialization, provenance, and storage ownership.
8. Conformance tests proving invalid or conflicting proposals cannot silently become executable models.

**North star:** the LLM should be able to explain why a proposed graph implements the requested behavior, and the evaluator should be able to prove which declared cases it actually satisfies.
