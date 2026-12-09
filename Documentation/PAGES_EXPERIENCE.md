# Neural Computation Lab — Pages Experience

**Status:** Implemented as a static, interactive teaching and inspection surface  
**Owner:** FSM_NeuralNetworks  
**Coordination:** [StoryBuilder issue #25](https://github.com/TrentBest/StoryBuilder/issues/25) · [Cinematic Pages Experience Contract](https://github.com/TrentBest/StoryBuilder/blob/development/docs/CINEMATIC_PAGES_EXPERIENCE_CONTRACT.md) · [Repository Cinematic and Navigation Contract](https://github.com/TrentBest/StoryBuilder/blob/development/docs/REPOSITORY_CINEMATIC_AND_NAVIGATION_CONTRACT.md)  
**Deployment:** Actions artifact build; CiAi reusable deployment requires explicit manual approval

## Visitor promise

Owner-reviewed coordination details are maintained in the [Repository Experience Brief](Experience/EXPERIENCE_BRIEF.md).

The Neural Computation Lab is a specialist Workshop instrument for inspecting the smallest useful neural computation. It is not a fictional institution, a second learning platform, or a claim that all neural capabilities are complete.

The experience uses a compact lab-console layout:
1. **Identity and status:** identify the domain and immediately distinguish implemented CPU inference from the unselected GPU backend.
2. **Input console:** adjust the two inputs of the documented Dense + ReLU fixture.
3. **Computation chamber:** inspect the graph and resulting values.
4. **Lab notebook:** switch between architecture, evidence, and implementation boundaries.
5. **Departure:** navigate to source, architecture records, the Workshop front door, and the StoryBuilder coordination request.
6. **Shared handshake:** the visible `👐 JAZZ HANDS` signature links to the StoryBuilder Pages experience and is validated in the assembled Pages artifact.

## Evidence contract

The browser module is teaching code for the documented two-input fixture. It is not the .NET evaluator and does not invoke a GPU backend or Hermit.

The .NET CPU reference evaluator is implemented. It supports Input, Dense, ReLU, Sigmoid, Tanh, Softmax, and the additive multi-input `AddNode` operation. Add merges equal-width `left` and `right` tensors element-wise. Sigmoid uses a sign-split logistic formula for large finite inputs; Tanh uses binary64 hyperbolic tangent; Softmax uses max-shifted exponentiation and a three-pass, budgeted vector normalization. Exact Softmax code checkpoint `de30a272111ba6c1ea95f0ebcd6cd48b5efc8fb0` passed [23/23 .NET tests](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/actions/runs/47941888019), with zero build warnings and errors. The browser teaching fixture remains an interactive Dense + ReLU calculator and now includes a separate activation lens that compares ReLU, Sigmoid, and Tanh, plus a max-shifted Softmax probability distribution, on the calculated pre-activation values. Its JavaScript implementation has independent Node tests, including extreme finite inputs; it does not execute the .NET nodes. The notebook includes a static, source-backed Add merge example, but the browser does not execute the .NET Add implementation. The exact evaluator commit `efb2b9557c624484ab04e9e4c977e0b2a89c3956` has a successful .NET workflow run with 14 tests. The joint-target proposal fixture, graph fan-out, Add merge/validation, Sigmoid/Tanh activation tests, and Softmax normalization/stability tests are covered by the exact-head 23/23 result at code checkpoint `de30a272111ba6c1ea95f0ebcd6cd48b5efc8fb0` ([run #23](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/actions/runs/47941888019)); build completed with zero warnings and errors. The page links to the exact evaluator and latest verified code checkpoints; each result is a specific revision-bound record, not a claim that every subsequent commit has been tested. The activation-lens Pages artifact for the earlier browser revision passed [run #102](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/actions/runs/47737503142); the new Softmax browser lens and its Node tests passed [Pages run #121](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/actions/runs/47942449823) for source revision `f4dca74c035d8f69f1b4260504f25dc66fd3c708`; the artifact was assembled and uploaded, and deployment was skipped.

The Pages workflow assembles `build.json` with repository, ref, exact source SHA, workflow run number, and run URL. The five-beat experience artifact passed for source revision `f17423715f6ac6cd43fbfc672556d976dc52a858` in [Pages run #47690866150](https://github.com/TrentBest/TheSingularityWorkshop.FSM_NeuralNetworks/actions/runs/47690866150); the deployment job was skipped. The page reads this artifact metadata and displays its source identity. A successful Pages build proves only that the static experience and its checks were assembled successfully.

The Sith Policy workflow is tracked separately. A Pages artifact passing does not imply repository branch policy is passing.

## Technical boundaries

- NeuralNetworks owns neural model semantics, bounded inference, and execution traces.
- Hermit owns goals, permissions, planning, and action authority.
- Gestures and Physics are possible future experiment interfaces, not current dependencies.
- No GPU backend is selected or claimed.
- Sigmoid and Tanh are additive inference operations with stable finite-value behavior; Softmax is a whole-vector normalization operation with max-shifted exponentiation, not an axis/batch abstraction. These operations do not add gradient or training support. Training and recurrent/stateful execution remain outside the accepted MVP.
- A navigation link does not prove a runtime integration.

## Accessibility and operation

The experience supports keyboard-operated tabs, visible focus, semantic status announcements, responsive layouts, and reduced-motion preferences. No audio or animation is required to understand the demonstration.

## Deployment safety

Pushes and pull requests build and validate the artifact. They do not deploy. Deployment is available only through `workflow_dispatch` on `development` with the explicit `deploy=true` input, and then uses the CiAi reusable deployment workflow. This repository does not publish NuGet packages or releases as part of Pages work.

## Opening cinematic — signal to computation

The destination now begins with a repository-specific arrival scene: two input values enter the documented Dense operation, intermediate values resolve, and the ReLU output is revealed before the visitor enters the interactive lab. The displayed values correspond to the fixed browser teaching fixture; the scene is an explanatory presentation, not a claim of a live .NET or GPU execution.

Visitors can enter immediately, skip the intro, or replay it from the lab navigation. The source/evidence link and implementation-status rail are available in the opening scene. Motion is decorative, has a reduced-motion fallback, and no sound is required. The underlying workbench remains directly usable by keyboard and on narrow screens.

**Sound direction:** a future optional original score/SFX cue may be authored through the Workshop sound toolchain. No sound asset or CreatorNetwork publication is claimed by this implementation. CreatorNetwork would be an optional downstream publication/discovery path for creator-approved finished assets, never a runtime dependency or rights validator.

The Pages workflow validates the opening-scene marker and entry/skip/replay controls in both source and assembled artifact.


## Shared cinematic contract alignment

The arrival now expresses StoryBuilder's five shared beats in a repository-specific instrument-panel / node-graph mode:

1. **Arrival:** identify the Neural Computation Lab and its Workshop role.
2. **Purpose:** explain bounded, inspectable neural computation.
3. **Composition:** distinguish NeuralNetworks' computation authority from FSM_COS composition, FSM_Execution lifecycle, and Hermit's goals/permissions. These are intended architectural neighbors; no end-to-end runtime integration is claimed.
4. **Proof:** show the documented Dense + ReLU fixture and link to the exact .NET evaluator evidence.
5. **Handoff:** invite the visitor into the editable browser fixture and evidence notebook.

This destination deliberately does not use the shared FPS or point-and-click RPG controls. A neural model is best introduced through a domain-specific instrument panel and inspectable graph. The opening is immediately skippable and replayable; all essential information is visible without sound. It does not force a 20–45 second wait or autoplay media.

StoryBuilder owns the shared destination register and is still validating the minimum versioned destination/beat declaration. NeuralNetworks does not invent a competing local schema or assign itself a canonical destination ID. The current roster does not yet list NeuralNetworks; the owner has requested that StoryBuilder review this destination for a roster entry.

## Audio and media boundary

No audio asset, sound-authoring engine, or browser playback integration is currently part of this destination. CreatorNetwork's current role is optional creator-selected publication, provenance, and delivery of finalized media; its source does not implement music composition, audio editing, encoding, or playback. The proposed SingularitySFX implementation home is not yet an established repository/engine. Experiences owns authored instrument and cue intent; a future audio engine would own DSP/sample generation; the browser or application host owns user-initiated playback. Any later sound must preserve mute, volume, silent, reduced-motion, attribution, and rights boundaries. No CreatorNetwork runtime dependency is planned.


## Neural Computation Observatory — 3D inspection

The site now includes a dedicated [Neural Computation Observatory](../neural-observatory.html). Visitors can drag to orbit a perspective 3D rendering of the documented two-input / two-output Dense → ReLU fixture, zoom, pause or resume propagation, adjust flow speed, step between input / Dense / activation stages, and inspect the stage values. The fixture is the same hand-checkable `[2, 1] → [4, 3] → [4, 3]` example used by the .NET evaluator acceptance test.

The browser module owns presentation and a small independently tested fixture calculation. It does not invoke the .NET assembly, capture a live .NET trace, or claim GPU execution. The Pages build explicitly copies the root-level Joint Proposal Bench and Observatory HTML plus their JavaScript assets into `_site`; source and artifact existence checks protect the routes from another packaging omission.

NeuralNetworks now exports the versioned fsm-neuralnetworks.execution-trace.v1 JSON interchange from actual CPU evaluator results, including stable model/node/port identity, sequence, float64 type, rank-1 shape, captured values, evaluator identity, and truncation metadata. The Observatory remains a separate browser teaching fixture: it does not yet load an exported trace file. The next visualization milestone is to make the Observatory consume a selected, provenance-checked trace document and render those actual evaluator records without duplicating the numerical calculation.
