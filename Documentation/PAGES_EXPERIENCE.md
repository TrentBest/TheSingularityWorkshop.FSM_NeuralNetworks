# Neural Computation Lab — Pages Experience

**Status:** Implemented as a static, interactive teaching and inspection surface  
**Owner:** FSM_NeuralNetworks  
**Coordination:** [StoryBuilder issue #25](https://github.com/TrentBest/StoryBuilder/issues/25)  
**Deployment:** Actions artifact build; CiAi reusable deployment requires explicit manual approval

## Visitor promise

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

The .NET CPU reference evaluator is implemented. The exact evaluator commit `efb2b9557c624484ab04e9e4c977e0b2a89c3956` has a successful .NET workflow run with 14 tests. The page links to that exact source commit and run. This is a specific verification record, not a claim that every current commit has been tested by that run.

The Pages workflow assembles `build.json` with repository, ref, exact source SHA, workflow run number, and run URL. The page reads this artifact metadata and displays its source identity. A successful Pages build proves only that the static experience and its checks were assembled successfully.

The Sith Policy workflow is tracked separately. A Pages artifact passing does not imply repository branch policy is passing.

## Technical boundaries

- NeuralNetworks owns neural model semantics, bounded inference, and execution traces.
- Hermit owns goals, permissions, planning, and action authority.
- Gestures and Physics are possible future experiment interfaces, not current dependencies.
- No GPU backend is selected or claimed.
- Training and recurrent/stateful execution remain outside the accepted MVP.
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
