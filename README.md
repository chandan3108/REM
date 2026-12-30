# REM

**[Play Until the Last Train](https://chandan3108.github.io/REM/)** · [Read the paper (PDF)](REM-Preference-Memory.pdf) · [Reproduce the experiments](research/README.md)

I wanted REM to let me try a puzzle before offering a hint. Then I ran into a question. If I later ask for faster hints, should that apply to *every* puzzle?

In the café, you look for a cup and mix a drink. You can ask REM to always wait when you make drinks, or to follow your usual hint setting. At first, she waits either way. You only find out which promise she kept when you change your usual setting.

[![REM and the player in the café after closing](paper/preview.png)](https://chandan3108.github.io/REM/)

Choose **Play the story** to try it yourself. Click the gold button to walk to the next scene, or use WASD and press E to interact. Choose **See the experiment** to go straight to the recorded model responses. Both paths work in a desktop browser without an account.

## What I tested

**Saving a preference.** I gave Qwen 16 pairs of scripted conversations. In each pair, one person wanted an exception and the other wanted both activities to follow the default. I changed the default in the saved records and checked both activities again.

| Prompt | Before the change | After the change | Complete pairs |
| --- | ---: | ---: | ---: |
| Original | 32/32 | 4/32 | 0/16 |
| Revised | 31/32 | 19/32 | 5/16 |

A pair passes only if both activities work for both people before and after the change. In all 28 failures with the original prompt, the model had copied the default into both activities. Those copies stayed fixed when the default changed.

**Finding a preference.** What if the saved notes were correct? I trained three small attention models to find the newest relevant instruction. All three succeeded when the notes were in time order. Across 270 tasks and 720 possible orders per task, one model chose incorrectly or tied in 60,480 of 194,400 cases. The other two always picked the newest relevant note.

Try **Retrieval → Shuffle rows** to see the mistake. Then **Swap times** to change which instruction really is newer.

The story follows the rule you confirm. The journal replays saved Qwen predictions and runs the three retrieval models in your browser. The results come from controlled tests. No player data is collected.

## Repository guide

| Path | Contents |
| --- | --- |
| [REM-Preference-Memory.pdf](REM-Preference-Memory.pdf) | Five-page report with the method, findings and limitations |
| [index.html](index.html) | Demo entry point. To play offline, download the repository, extract it and open this file. |
| [app/](app/) | Browser code, styles, dialogue and four rendered paper pages |
| [art/](art/) | Café backgrounds, portraits and character sprites |
| [paper/](paper/) | LaTeX source, [related work](paper/Research-position.md) and screenshots used in the paper and README |
| [research/](research/) | [Reproduction instructions](research/README.md) and [offline verifier](research/verify.py) |
| [research/evaluation/](research/evaluation/) | [Conversation pairs and predictions](research/evaluation/twins/), [retrieval results and controls](research/evaluation/probes/), pilot data and scoring tables |
| [research/scripts/](research/scripts/) | Python experiments, game source, build scripts and checks |
| [research/backend/](research/backend/) | Original extraction prompts and rule logic |
| [research/frontend/](research/frontend/) | Character rig loader and renderer |

To verify the archived results, run `python3 research/verify.py` from the repository root. The main check uses the Python standard library and requires no API key.

Chandan N.  
Department of Computer Science and Engineering (Artificial Intelligence and Machine Learning)  
PES University, Bengaluru, India
