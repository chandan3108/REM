# What REM adds

A visible delay can come from a shared default or an independent exception. REM tests the difference by changing the default once. The correct destination actions must then diverge while both return actions change together.

## Closest comparisons in the targeted literature check of 22 December 2026

| Work | What it tests or represents | Distinction in REM |
| --- | --- | --- |
| [PairPref](https://arxiv.org/abs/2609.34526) | A change of situation alters whether a preference should guide a reply. | The initial actions agree. We vary the instruction about future dependence and edit the same field in both records. |
| [DC-Bench](https://arxiv.org/abs/2612.01503) | Different histories require different next decisions under a shared current observation. | The first decisions must agree. Divergence is delayed until a shared edit. We also require agreement on return. |
| [MemPABench](https://arxiv.org/abs/2610.30485) | Interaction preferences change over simulated sessions. Selection and behavior are evaluated separately. | A single structured write and deterministic replay isolate a specific storage failure. This gives up end-to-end realism. |
| [GAPMem](https://arxiv.org/abs/2612.05422) | Boundaries, exclusions and update relations control activation. | The contribution is a behavioral test for one dependency, independent of a particular graph representation. |

The search covered paired preference evaluation, scope, default overrides, interaction-preference updates and counterfactual agent memory. The comparison uses public paper descriptions and selected methods. It is a targeted review, not an exhaustive priority search. The paper also cites PrefEval, LongMemEval and BenchPreS.

## The follow-up on retrieval

Permutation-invariant attention is established prior work, including [Set Transformer](https://proceedings.mlr.press/v97/lee19d.html). The follow-up isolates three changes to a memory store. Moving rows and renaming identifiers consistently should preserve selection. Changing which instruction is newest should change selection. The additional result is a finite analysis of why time and row position are confounded in chronological training, with a sufficient condition for correct retrieval on all six-row layouts. The readers operate on supplied records. The extraction and retrieval results are separate experiments.
