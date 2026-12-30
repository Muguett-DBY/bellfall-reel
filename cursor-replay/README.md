# Two paths, one repair

**Release handoff · Cursor, Windows · 30 December 2026**  
Decision for the reviewer: the six local cases below passed. I'd keep the two-file case as a repeatable release check. A reviewer on a clean runner still needs to reproduce it before signing off.

The Cursor installation puts the same 9,145-byte file in two places. If one copy goes missing and the other changes by a single byte, `doctor` lists two paths. A successful `repair` reports **one** repaired installation. To find out what happened to each file, I compared the result with the bytes on disk after the first install.

* **A** = `.cursor/skills/frontend-slides/STYLE_PRESETS.md`
* **B** = `.cursor/.agents/skills/frontend-slides/STYLE_PRESETS.md`

| Case | A | B | Expected diagnosis | Observed | Changed copies after repair |
|---|---|---|---|---|---:|
| Clean | — | — | Healthy | OK, no issues | 0 |
| Append | Add a line | — | Drift at A | Warning, A | 0 |
| Same length | Flip case of one letter | — | Drift at A | Warning, A | 0 |
| Missing | — | Remove | Missing B | Error, B | 0 |
| Both | Flip one letter | Remove | Drift A, missing B | Both paths matched | 0 |
| Swapped | Remove | Flip one letter | Missing A, drift B | Both paths matched | 0 |

[Run records](checks.json) include the expected and observed path maps, process exit codes, post-repair checks and uninstall results. [Replay script](replay.py) uses the Python standard library and a local copy of [ecc-universal 2.2.3](https://www.npmjs.com/package/ecc-universal/v/2.2.3).

## What counts as a pass

1. Install the core profile twice, with hooks off. The set of 494 managed copies and their bytes must stay the same. Baseline against the first installation so intentional transformations during install are preserved.
2. Introduce the edit. Require the right diagnostic **at the right path** and a nonzero diagnostic exit on the five changed cases. Check the clean control too.
3. Repair. Compare all 494 files byte for byte. Check health again. Uninstall must remove the tracked copies and state file. A user note with CRLF and a non-ASCII character must survive every step.

All six runs met those checks. The merged settings file is outside the byte comparison. This covers the shipped Node scripts in disposable directories. It doesn't test shell launchers, enabled hooks, the latest source checkout, other operating systems or the Cursor application.

## Reproduce the decision

In a fresh folder, save `replay.py`, inspect it and install the pinned test subject. Running the script executes code from that package. Use a disposable environment. Tested on Windows with Node 26.15.1 and Python 3.12.

```sh
npm init -y
npm install --ignore-scripts --no-audit --no-fund --save-exact ecc-universal@2.2.3
python replay.py ./node_modules/ecc-universal
```

## If this goes into CI

The release engineer pins the artifact. The test owner attaches the run record. A second reviewer reruns the swapped case and checks the two paths before accepting. On a mismatch, stop at that stage. Give the owner the package version, case, path and observed bytes or missing-file result. A clean summary alone can't close the task.

For a test engineer, I'd ask “How would you catch a same-length edit?” and “What should a reviewer see when one of two files is restored?” Score one point each for checking bytes, tracking paths separately, keeping a clean control and protecting the user's file. Shortlist at three out of four with both path tracking and user-file preservation required.

Independent portfolio exercise by [Muguett-DBY](https://github.com/Muguett-DBY) with Codex for implementation, local runs and editing. No customer data or upstream sign-off.
