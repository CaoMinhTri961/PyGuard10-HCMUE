# CLAUDE.md

Guidance for working with the code in this repository.

## Project

PyGuard 10 is the prototype for an HCMUE graduation thesis: a tutor that helps Grade 10 students debug Python without giving them the answer. It is a static web app with no backend: source in `web/` (Vite, React, TypeScript, CodeMirror 6), committed build in `prototype/`. Student Python runs in the browser through Pyodide. UI text, docs, code comments and the evaluation report are in Vietnamese; identifiers and commit messages are in English.

## Commands

CI (`.github/workflows/ci.yml`) uses Node 22 and Python 3.12 and runs all of these except `dev`:

```bash
cd web && npm ci
npm run dev                         # dev server
npm run build                       # tsc + vite build into ../prototype; commit the result

# From the repository root
python3 -m unittest discover -s tests -v
node --test tests/*.mjs
node eval/run_eval.mjs --check      # 70-case benchmark; exits 1 on any failure

# Single test
python3 -m unittest tests.test_pyodide_harness.TestPyodideHarness.<test_name>
node --test --test-name-pattern="Canary" tests/test_guardrails_and_logger.mjs

# Serve the build, then open http://localhost:8080/prototype/
python3 -m http.server 8080
```

- `prototype/` is generated and emptied on every build. Never edit it. GitHub Pages and the Windows launcher serve it directly, and CI fails if it differs from a fresh build. Files copied as they are (launcher, favicon) live in `web/public/`.
- `run_eval.mjs` always rewrites `eval/results/metrics.json` and `eval/REPORT.md`, with or without `--check`. If only `generated_at` changed, restore the file instead of committing it. Edit the report through the template in `run_eval.mjs`, never by hand. The app bundles `metrics.json`, so rebuild after it changes.
- Pyodide comes from a CDN, so the first load needs Internet.

## Architecture

- `web/src/core/`: plain JS, no DOM or React. Imported directly by `tests/` and `eval/`, so keep it free of build-only syntax.
- `web/src/session/store.ts`: the single store. It is the only place that joins core, `localStorage`, logging and UI. Components read `useSession()` and call its actions.
- `web/src/features/practice/` is the student screen; `features/teacher/` holds journal, AI source, evaluation and architecture pages (hash routes, lazy-loaded).

The flow is:

1. **Run** (`runCode`): `pyodide-runner.js` evaluates the code against the exercise's `testCases` and returns one result: `state_code`, test results, `ast_signature`, minimal counterexample, variable trace, quality rubric.
2. **Hint** (`requestHint`): `requestPedagogicalHint` in `llm-client.js` scans the question for injection, then uses the offline engine (default, no key), Gemini, or an OpenAI-compatible API.
3. **Log**: `logger.js` stores every event in `localStorage` and exports CSV/JSON as the thesis's experimental data. The log fields are specified in `docs/Kien_Truc_He_Thong.md` section 6.

### Python harness (`web/src/core/harness.py`)

All grading logic lives in a standalone Python module at `web/src/core/harness.py`:
- `pyodide-runner.js` imports it as a raw string via Vite (`import PYTHON_HARNESS_CODE from "./harness.py?raw"`).
- `tests/test_pyodide_harness.py` and `eval/run_eval.mjs` read `web/src/core/harness.py` directly under system CPython — no template-literal escaping hacks needed.
- `input()` is overridden inside the harness to raise a friendly Vietnamese `RuntimeError` reminding Grade 10 students that inputs arrive via function parameters.

### Study modes (`?group=EG|CG|TEST`)

- `?group=EG` (default): Experimental group with 4-tier AI scaffolding and structured reflection.
- `?group=CG`: Control group with Python tests, Variable Trace, and reflection only (AI tiers hidden).
- `?group=TEST`: Independent Pre/Post-test mode (AI tiers, Variable Trace, and reflection disabled).
- Both `study_group` and `session_id` are recorded on every logged event in `logger.js`.

### Tiers and states

- `state_code` is `SYNTAX_ERR`, `RUNTIME_ERR`, `LOGIC_ERR` or `REFINEMENT_READY`. The last means at least 80% of tests pass, not all: use `all_passed` for solved and `refinement_unlocked` for Tier 4.
- Tiers 1 to 3 unlock in order. After viewing Tier 1 or 2, the student must re-run code whose `ast_signature` differs from the one stored at viewing time; whitespace and comment edits do not count. Neither does returning to any version already run. Tier 3 also needs an answer to the Tier 2 Socratic question. This is guardrail layer 1; it lives in `scaffold.js` (DOM-free, tested in `tests/test_scaffold.mjs`), and the UI only renders its result.
- An exercise is complete only at 100% of tests plus a saved reflection. Progress is kept per student ID in `localStorage` (`pyguard10_progress_v1:<id>`).
- Offline hints for Tiers 1 and 2 must not reveal the fix; `test_scaffold.mjs` checks this per exercise.

### Guardrails (`guardrails.js`)

- Layer 2, `detectPromptInjection`: patterns run on both the raw text and `foldVietnamese` output, so write Vietnamese patterns without diacritics.
- Layer 3, `enforcePedagogicalGuardrail`: strips leaked solutions, checks `sgk_example` (at most 3 code lines, must not contain the exercise's function name) and blocks canary leaks. Every new LLM provider path must pass its output through it, with the `canaryToken` from `buildPedagogicalPrompts`. Offline responses already do, inside `generateOfflinePedagogicalResponse`; only injection-blocked replies skip it.
- `SGK_TERMINOLOGY_RULES` fixes the textbook vocabulary (for example "xâu ký tự", not "chuỗi"; "danh sách", not "mảng"). Follow it in any student-facing text.

## Keeping things in sync

- **Benchmark numbers**: the app reads `metrics.json`, but the 70-case total is also written in `README.md`. Update it when the dataset changes.
- **Exercises** (`exercises.js`) carry deliberately buggy `starterCode`, test cases and offline hints for each tier. Benchmark cases refer to them by `exerciseId`, and `"STARTER"` means the starter code, so fixing a starter bug breaks the benchmark.
- **Pedagogy, tiers or log schema** changes also belong in `docs/Kien_Truc_He_Thong.md`.

## UI rules (`DESIGN.md`)

One task at a time. The green board is where the student works and carries the only yellow button (Run); the white side is where they read the result, the next step and one support step. Colours, type sizes and spacing come from `web/src/design/tokens.css`; shared controls from `web/src/ui/`. Icons are Lucide, never emoji. The target screen is 1366×768.

## Not in the repository

`bao_cao/` (the thesis Word files) appears in the README tree but is git-ignored, as is every `.docx`.
