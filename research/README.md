# Reproducing the findings

From the repository root, run the following with Python 3.13 and assertions enabled. Only the standard library is required for the main checks. The script rescores saved predictions and retrains the small readers in a temporary folder. It checks the results against the data embedded in the demo.

    python3 research/verify.py

## Reading the evidence

- **Storage.** In evaluation/twins, cases.json contains the 32 authored histories. The batch tag pilot means the original extraction prompt and control means the revision. Both use the recorded model ID qwen/qwen3.8-27b. These are normalized parsed predictions and usage, without private transcripts or provider credentials. Inspect 6-wait-0 and 6-wait-1 in trace.csv for the opening example. Each prediction has four fields in order of default, source, destination and one-turn override. Output order is destination then return. The intervention replaces the default in code using the reference polarity and consumes the one-turn override. No hosted request is needed.
- **Pilot.** The earlier 48 histories are in evaluation/transfer and evaluation/control. The matching audit also reads historical browser event timestamps. Those data are software observations only and have no role in the memory scores.
- **Failure analysis.** In evaluation/probes/audit.json, G, S, D and O denote the four fields above. Corrections use reference labels. The fixed-default enumeration gives counts of states and distinct traces initially, after one edit and after restoring the default. True permits a one-turn request. False excludes it.
- **Word-order control.** word_swap.json contains 16 synthetic pairs with equal word counts. The unigram and MiniLM controls test the link label only. No hosted generative model predictions or human-authored validation are claimed for those new pairs.
- **Retrieval.** scripts/order.py trains the three readers from scratch. The query and six timestamped events are structured inputs. Each reader is evaluated on the same finite task space, including examples seen during training. Reordering rows is distinct from changing event time. Renaming means a consistent bijection over identifiers, not semantic alias detection. The stored weights and unrounded counts are in evaluation/probes/order.json.
- **Scope.** [Comparison with prior work](../paper/Research-position.md). The paper is an independent project report. No human evaluation, measured audiovisual latency, publication or institutional endorsement is implied.

## Optional rebuilds

Run the following from research/. The main demo is already built. The unpacker reads the rendered rig from the committed app/cafe.js, so keep that file in place. The first command is only needed on a fresh checkout.

    python3 scripts/unpack_rig.py
    npm install --prefix frontend --no-save react@18.3.1 react-dom@18.3.1 typescript@5.9.3 three@0.184.0
    node scripts/build.cjs

For a single-file copy, use `node scripts/build.cjs ../../REM-Demo.html`. The four reader pages are renderings of the PDF. After changing the PDF on macOS, run `swift scripts/render-paper.swift ../REM-Preference-Memory.pdf` from research/ before rebuilding.

The separate MiniLM baseline uses the locally cached sentence-transformers/all-MiniLM-L6-v2 revision specified in scripts/minilm_probe.py. From research/ run python3 scripts/minilm_probe.py with that revision available offline. Tested with torch 2.12.0, transformers 5.9.0, numpy 2.4.6 and sentence-transformers 5.5.1 on CPU. The optional baseline checks only preference scope. The main verifier checks its archived counts without loading those weights.

The paper was built with IEEEtran and Tectonic on macOS using Times New Roman. The source also has a pdfLaTeX branch for systems with IEEEtran, amsmath, booktabs and url. Typesetting can vary. The original request construction and prompt definitions are preserved as source records. The supported workflow replays captured outputs without a provider.

## Implementation and materials

The browser build combines React, TypeScript-transpiled components and Three.js. The orthographic camera projects movement on a ground plane. The room is a painted background with depth-ordered directional sprites and a counter mask. The separate counter uses procedural WebGL cup geometry with a vector fallback. The application has no runtime network dependency. See scripts/room.tsx for navigation, scripts/dialogue.ts for authored scenes, scripts/counter.tsx for drink interactions, and scripts/notebook.tsx for the decision rule and attention module.

Chandan N. created REM’s original character artwork and rig and authorized their use in the demonstration. The original 2D journal rig is embedded in app/cafe.js. The café illustrations, portraits and directional sprite sheets were generated with AI assistance for this game using the provided character design. The game synthesizes its rain, chimes and optional record-player waltz with Web Audio. This build includes captions and omits synthetic speech. It contains no speech model weights, third-party music or personal chat log. The browser bundle includes the React, ReactDOM and Three.js license notices. No separate license for reuse of the character artwork is given.

## Extra checks

From research/ run `python3 scripts/seeds.py` to retrain the three readers for seeds 0 through 9 and compare counts with evaluation/probes/seeds.json. This checks sensitivity to the training sequence within the same task space. The main tables use seed 7123. Run `node scripts/check_dialogue.cjs` for a separate check of captions and timing choices. The archived provider scripts document how prompts were prepared. They reference private backend modules that are outside the offline reproduction path.

## Source guide

| Files | Purpose |
| --- | --- |
| `twins.py`, `backend/routine_policy.py` | Case construction, archived request format and timing rules |
| `audit.py`, `score_twins.py`, `diagnose_twins.py` | Pilot, pair scores and field-level errors |
| `probe_rem.py`, `minilm_probe.py` | Field corrections, word controls and embedding comparison |
| `order.py`, `seeds.py` | Retrieval training, exhaustive evaluation and repeat runs |
| `story.tsx`, `story.css`, `dialogue.ts` | Story progression, layout and dialogue choices |
| `room.tsx`, `counter.tsx` | Movement, cup selection and drink preparation |
| `audio.ts`, `voice.tsx` | Ambient sound and caption lookup |
| `journal.tsx`, `notebook.tsx`, `reader.tsx` | Journal, interactive tests and report viewer |
| `build.cjs`, `unpack_rig.py`, `render-paper.swift`, `check_dialogue.cjs` | Browser build, character assets, report pages and tests |
| `evaluation/transfer/`, `evaluation/control/` | Batched pilot outputs used by the audit |
| `evaluation/results.json`, `audit.json`, `audit.csv`, `REM-Timing.json` | Pilot summaries, traces and browser timing observations |

AI tools assisted with code, writing and illustrations. The project uses an original character design by Chandan N.
