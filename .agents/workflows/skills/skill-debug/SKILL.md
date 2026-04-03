---
name: skill-debug
description: 5-phase systematic debugging process for finding and fixing bugs in code. Use this skill whenever the user reports a bug, error, crash, unexpected behavior, test failure, CI failure, regression, or needs help troubleshooting any issue. Also use when the user says something "doesn't work", "broke", "fails", mentions stack traces, error messages, or asks to investigate why something behaves differently than expected — even if they don't explicitly say "debug".
---

# Systematic Debugging

A structured 5-phase process for finding and fixing bugs. The phases exist because jumping straight to a fix without understanding the problem is the #1 cause of wasted debugging time and introduced regressions. Each phase narrows the search space before you touch any code.

## The 5 Phases

```
Phase 1: Understand  →  What exactly is broken?
Phase 2: Localize    →  Where in the codebase does it break?
Phase 3: Isolate     →  What is the minimal trigger?
Phase 4: Fix         →  Apply the smallest correct change
Phase 5: Verify      →  Prove it's fixed and nothing else broke
```

Never skip a phase. If you're tempted to jump to Phase 4 because the fix "seems obvious" — that's exactly when subtle bugs hide. Spend 2 minutes on Phases 1–3 and save 2 hours of wrong-fix churn.

---

## Phase 1: Understand

Goal: build a precise mental model of the failure before looking at any code.

Gather these facts (ask the user if any are missing):

1. **Expected behavior** — what should happen?
2. **Actual behavior** — what happens instead? (exact error message, screenshot, wrong output)
3. **Reproduction steps** — how to trigger it reliably
4. **When did it last work?** — was there a recent change, deploy, dependency update?
5. **Environment** — OS, runtime version, browser, CI runner, config differences
6. **Frequency** — always, intermittent, only on certain data?

Write a one-sentence **bug hypothesis** before proceeding:
> "The crash happens because X in Y when Z."

This forces clarity. If you can't write the hypothesis, you don't understand the bug yet — keep gathering info.

---

## Phase 2: Localize

Goal: narrow down the failure to a specific file, function, or line.

Techniques (use in this order — cheapest first):

### 2a. Read the error output carefully
Stack traces tell you the call chain. Start at the bottom (the throw site), not the top. For async code, check if the real error is buried under a generic wrapper.

### 2b. Search for the error message in the codebase
```bash
# Find where the error string originates
rg "exact error text" --type py   # or --type ts, etc.
```
If the error comes from a dependency, search for the call site that triggers it.

### 2c. Trace the data flow
Start from the input that causes the failure and follow it through the code:
- What function receives it first?
- How is it transformed?
- Where does the transformation diverge from expectation?

### 2d. Use git history when the bug is a regression
```bash
# Find the commit that introduced the bug
git log --oneline --since="2 weeks ago" -- path/to/suspect/file.py

# If you know a "last known good" state, use bisect
git bisect start
git bisect bad                    # current state is broken
git bisect good <commit-or-tag>   # this one worked
# git will check out a middle commit — test it, then:
git bisect good   # or
git bisect bad
# repeat until git identifies the first bad commit
git bisect reset  # when done
```

Git bisect is especially powerful for "it worked last week" scenarios — it binary-searches through history and finds the exact breaking commit in O(log n) steps.

### 2e. Add targeted diagnostics
If tracing isn't enough, add temporary print/log statements at suspected boundaries. Keep them minimal and remove them before committing.

**Output of this phase:** you should know the specific function and approximate line range where the bug lives.

---

## Phase 3: Isolate

Goal: find the **minimal reproduction** — the smallest input/state that triggers the bug.

Why this matters: a minimal repro strips away coincidental complexity. If the bug only happens with a 500-row CSV, try to find the one row that triggers it. If it only happens after a sequence of API calls, find the single call that breaks.

Techniques:

- **Simplify the input**: remove fields, rows, characters until the bug disappears, then add the last removed piece back — that's your trigger.
- **Simplify the environment**: does it reproduce with a fresh database? Without the cache? With default config?
- **Write a failing test**: this is the gold standard. A test that fails now and will pass after your fix. It also serves as a regression guard forever.

```
# Pattern for a failing test
def test_bug_123_null_user_crashes_export():
    """Reproduces: export crashes when user.email is None."""
    user = User(name="Test", email=None)
    result = export_report(user)  # should not raise
    assert result.status == "success"
```

### The "Works locally, fails in CI" pattern

This is one of the most common and frustrating debugging scenarios. When something passes on your machine but fails in CI, the difference is almost always in one of these:

| Area | What to check |
|---|---|
| **Environment variables** | Missing or different `.env` values in CI. Check the CI config for secrets/vars. |
| **File system** | CI runners start clean. No leftover build artifacts, no cached files, no temp dirs from previous runs. Paths may be case-sensitive (Linux CI, Windows/macOS local). |
| **Dependencies** | Lock file out of sync (`package-lock.json`, `poetry.lock`). CI installs from lockfile; local might have extra or newer packages. Run `npm ci` (not `npm install`) locally to match CI. |
| **Timing & concurrency** | Tests that depend on execution order or timing may pass locally (fast machine) and fail in CI (shared runner, slower I/O). Look for race conditions, missing `await`, test isolation issues. |
| **OS differences** | Path separators (`/` vs `\`), line endings, locale, available system tools. |
| **Database / services** | Local DB has state from manual testing. CI has a fresh DB. Missing migrations, missing seed data. |
| **Node/Python version** | CI may run a different minor version. Check `.node-version`, `.python-version`, or CI config. |

**Debugging strategy:**
1. First, reproduce the CI failure log exactly — read the full output, not just "FAILED".
2. Check if the CI config differs from local setup (env vars, versions, install commands).
3. Try running locally with a clean state: fresh clone, clean install, empty database.
4. If still can't reproduce, add diagnostics to CI (print env vars, file listings, versions) and push a debug commit.

---

## Phase 4: Fix

Goal: apply the smallest correct change that resolves the root cause.

Rules:

1. **Fix the root cause, not the symptom.** If a null check prevents the crash but the value should never be null, fix why it's null — don't just add `if (x != null)`.

2. **One fix per commit.** Don't bundle the bugfix with a refactor or a feature. The bugfix commit should be easy to cherry-pick or revert.

3. **Keep the diff minimal.** Change only the lines necessary to fix the bug. Resist the urge to "clean up while you're in there" — that goes in a separate commit.

4. **If the fix is non-obvious, add a comment explaining why.** Future readers (including you in 3 months) will want to know why this particular approach was chosen.

### Bugfix commit template

Use this format for commit messages on bugfixes:

```
fix(<scope>): <what was fixed>

<blank line>
Root cause: <why the bug happened>
Reproduction: <how to trigger it>
Fix: <what this commit changes and why>

Closes #<issue-number>
```

**Example:**
```
fix(export): handle null email in CSV export

Root cause: User.email was nullable in DB but export_csv()
assumed it was always a string, calling .lower() on None.
Reproduction: create user without email, run export.
Fix: coalesce null email to empty string before formatting.
Falls back gracefully instead of crashing the entire export.

Closes #247
```

This format makes bug investigations much faster when someone reads `git log` later — they can understand the "what", "why", and "how" without reading the diff.

---

## Phase 5: Verify

Goal: prove the fix works and doesn't break anything else.

Checklist:

- [ ] The failing test from Phase 3 now passes
- [ ] All existing tests still pass
- [ ] Manual reproduction steps from Phase 1 no longer trigger the bug
- [ ] Edge cases are covered (null, empty, boundary values)
- [ ] If the bug was environment-specific, test in that environment (CI, staging, specific browser)
- [ ] No debug logs, print statements, or commented-out code left behind

```bash
# Run the specific test
python -m pytest tests/test_export.py::test_bug_123 -v

# Run the broader test suite for the affected module
python -m pytest tests/test_export.py -v

# Type check the changed files
python -m mypy src/export.py --ignore-missing-imports
```

If the bug was a regression, verify the fix also passes on the branch where it was introduced (cherry-pick test).

---

## Quick Reference: When to Use Which Tool

| Situation | Best approach |
|---|---|
| "It was working last week" | `git bisect` (Phase 2d) |
| Stack trace available | Read bottom-up, search for throw site (Phase 2a) |
| No error, just wrong output | Trace data flow with targeted logging (Phase 2c + 2e) |
| Works locally, fails in CI | Use the CI checklist (Phase 3) |
| Intermittent failure | Suspect timing/concurrency. Run test in a loop: `for i in {1..50}; do pytest test_file.py; done` |
| Performance regression | Use profiler first, don't guess. `py-spy`, `perf`, Chrome DevTools. |

---

## Anti-patterns — What NOT to Do

These waste time and introduce new bugs:

- **Shotgun debugging**: changing multiple things at once hoping something sticks. You won't know which change fixed it, and the others may break something else.
- **Fix + refactor in one commit**: makes it impossible to revert just the fix if the refactor causes issues.
- **Skipping the failing test**: if you fix a bug without a regression test, the same bug will come back. It always does.
- **Blaming the framework/library before checking your code**: 99% of the time, the bug is in your code, not in React/Django/Express.
- **Debugging in production**: add the diagnostics to a test or staging environment. Never add debug logging to production as a first step.
