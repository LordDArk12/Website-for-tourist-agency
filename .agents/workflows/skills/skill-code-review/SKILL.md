---
name: skill-code-review
description: Structured code review checklist with correct priority ordering and ready-to-use comment templates. Use this skill whenever the user asks to review code, a PR, a diff, a merge request, or says "look at my code", "check this", "review this PR", "is this code OK", or wants feedback on code quality, correctness, or security — even if they don't explicitly say "code review".
---

# Code Review

A structured review process that checks things in the right order. Reviewing style before correctness is like proofreading a letter addressed to the wrong person — technically clean, fundamentally wrong. This skill enforces priority order so important issues surface first.

## Review Order

```
Priority 1: Correctness & Security   — Does it work? Is it safe?
Priority 2: Performance              — Does it work efficiently?
Priority 3: Maintainability          — Can someone else understand and change it?
Priority 4: Style & Conventions      — Does it follow the team's standards?
```

Review in this exact order. Finish each priority level before moving to the next. If Priority 1 has blockers, there's no point nitpicking variable names yet — the code needs fundamental fixes first.

---

## Priority 1: Correctness & Security

This is the most important pass. A stylistically perfect function that produces wrong results or opens a security hole is worse than ugly code that's correct and safe.

### Correctness checklist

- [ ] **Logic**: does the code do what the PR description / ticket says it should?
- [ ] **Edge cases**: null/undefined inputs, empty collections, boundary values (0, -1, MAX_INT), single-element arrays
- [ ] **Error handling**: are errors caught at the right level? Are error messages actionable? Are failures propagated, not swallowed?
- [ ] **Off-by-one**: loop bounds, slice indices, pagination offsets
- [ ] **Async correctness**: missing `await`, unhandled promise rejections, race conditions in shared state
- [ ] **State mutations**: does the code mutate shared state or function arguments? Is that intentional?
- [ ] **Type safety**: are types correct and specific? No `any`, no untyped parameters, no unsafe casts?
- [ ] **Return values**: does every code path return the expected type? Are there implicit `undefined` returns?

### Security checklist

- [ ] **Injection**: SQL built with string concatenation? HTML rendered from user input without sanitization? Command injection via `exec()`/`eval()`?
- [ ] **Authentication/Authorization**: does the endpoint verify the user is who they claim and has permission for this action?
- [ ] **Secrets**: any hardcoded tokens, passwords, API keys? Should be in environment variables.
- [ ] **Data exposure**: are sensitive fields (passwords, tokens, PII) excluded from API responses and logs?
- [ ] **Input validation**: is user input validated at the boundary? Size limits, type checks, allowed characters?
- [ ] **Dependencies**: does the PR add new dependencies? Are they well-maintained and trustworthy?

---

## Priority 2: Performance

Only review this after correctness is confirmed. An incorrectly optimized function is still incorrect.

### Performance checklist

- [ ] **N+1 queries**: loading related data inside a loop instead of batch-fetching?
- [ ] **Unnecessary work**: recomputing values inside loops that could be hoisted out? Fetching data that's never used?
- [ ] **Algorithmic complexity**: nested loops over large collections, `Array.find()` inside `Array.map()` (use a Map/Set for lookups)
- [ ] **I/O in hot paths**: synchronous file reads, blocking the event loop, unbuffered writes in loops
- [ ] **Memory**: loading entire files into memory when streaming is possible? Accumulating data without bounds?
- [ ] **Caching**: is there an opportunity for memoization or caching that would meaningfully reduce load?
- [ ] **Database**: missing indexes on queried columns? Full table scans? Selecting all columns when only a few are needed?

Important: don't flag theoretical performance issues. If it processes 10 items, an O(n²) loop is fine. Focus on performance problems that matter at the actual scale of the data.

---

## Priority 3: Maintainability

Code is read far more often than it's written. This pass is about making the code understandable to the next person (who might be the same author in 6 months).

### Maintainability checklist

- [ ] **Naming**: do variable/function names describe what they hold/do? Can you understand the code without reading the implementation?
- [ ] **Function size**: is any function doing too many things? Can it be split into smaller, focused functions?
- [ ] **Nesting depth**: more than 3 levels of nesting? Extract into helper functions or use early returns.
- [ ] **DRY**: is logic duplicated? Should it be extracted into a shared function?
- [ ] **Comments**: are non-obvious decisions explained with a "why" comment? Are there stale/misleading comments?
- [ ] **Testability**: is the code structured to be testable? Are dependencies injectable? Are side effects isolated?
- [ ] **Tests**: does the PR include tests for new behavior? Do the tests cover edge cases, not just the happy path?

---

## Priority 4: Style & Conventions

This should be the last thing you check. Ideally, most style issues are caught by linters and formatters, so this pass should be quick.

### Style checklist

- [ ] **Formatting**: consistent indentation, spacing, line length (delegate to Prettier/Black/rustfmt when possible)
- [ ] **Import order**: standard library → third-party → internal (match the project's convention)
- [ ] **Naming conventions**: camelCase vs snake_case per language norms, consistent with the rest of the codebase
- [ ] **File organization**: is the code in the right file/module? Does the file structure match project conventions?
- [ ] **Dead code**: unused imports, commented-out code, unreachable branches
- [ ] **Conventional commits**: does the PR title / commit message follow the project's commit convention?

---

## Comment Templates

Use these templates to write clear, actionable review comments. Every comment should have a **severity** tag so the author knows what needs a fix vs what's just a suggestion.

### Severity levels

| Tag | Meaning | Author action |
|---|---|---|
| `🔴 blocker` | Bug, security hole, data loss risk, or incorrect behavior. | Must fix before merge. |
| `🟡 warning` | Performance issue, missing error handling, missing test, or code that will cause problems soon. | Should fix, but discuss if you disagree. |
| `💬 nitpick` | Style preference, naming suggestion, minor readability improvement. | Fix if easy, skip if not. Won't block merge. |
| `💡 suggestion` | Alternative approach worth considering. Not necessarily better — just food for thought. | Consider, no action required. |
| `❓ question` | Something you don't understand. May surface a hidden bug or may just be a learning opportunity. | Please explain (could reveal an issue). |

### Comment format

```
[severity] Brief summary of the issue

Why it matters: <1-2 sentences explaining the impact>
Suggestion: <concrete fix or alternative, with code if possible>
```

### Examples

**Blocker — SQL injection:**
```
🔴 blocker: SQL query built with string concatenation

Why it matters: user input flows directly into the query string,
enabling SQL injection. An attacker could read/modify/delete data.
Suggestion: use parameterized queries:

- query = f"SELECT * FROM users WHERE id = '{user_id}'"
+ query = "SELECT * FROM users WHERE id = %s"
+ cursor.execute(query, (user_id,))
```

**Warning — missing error handling:**
```
🟡 warning: API call result not checked for errors

Why it matters: if the external service returns a 500 or timeout,
this will pass `undefined` to the next function and crash there,
making the root cause harder to trace.
Suggestion: check response.ok before using the data,
or wrap in try/catch with a descriptive error message.
```

**Warning — missing test:**
```
🟡 warning: no test for the new null-email edge case

Why it matters: the fix handles null emails correctly,
but without a test, the next refactor might reintroduce the bug.
Suggestion: add a test case with email=None to test_export.py.
```

**Nitpick — naming:**
```
💬 nitpick: `d` is unclear as a variable name

Suggestion: rename to `duration_seconds` or `elapsed` —
reads better 3 functions down when someone greps for it.
```

**Suggestion — alternative approach:**
```
💡 suggestion: consider using a dict comprehension here

Current code works fine. This is just a readability alternative:
- result = {}
- for item in items:
-     result[item.id] = item.name
+ result = {item.id: item.name for item in items}
```

**Question — unclear intent:**
```
❓ question: why is the timeout set to 30s here?

The default is 5s everywhere else in the codebase.
Is this intentional for this specific endpoint, or a leftover
from debugging? If intentional, a comment explaining why
would help future readers.
```

---

## Review Workflow

1. **Read the PR description and linked ticket first.** Understand the intent before reading code. If there's no description, ask for one — you can't review what you don't understand.

2. **Get the big picture.** Skim the file list and diff stats. Understand the shape of the change: is it a new feature, a bugfix, a refactor?

3. **Run through Priority 1–4 in order.** Write comments as you go, tagged by severity.

4. **Summarize your review** with a clear verdict:

```
## Review Summary

**Verdict**: 🔴 Changes Requested / 🟡 Approve with Comments / ✅ Approved

### Blockers (must fix)
- [list, or "none"]

### Warnings (should fix)
- [list, or "none"]

### Nitpicks (optional)
- [list, or "none"]

### What's good
- [call out things done well — positive feedback matters]
```

The summary goes at the top of your review so the author immediately knows the overall status. Detailed comments stay inline in the code.

---

## Anti-patterns in Code Review

Things that make reviews less effective:

- **Reviewing only style**: catching typos while missing a null pointer dereference. Follow the priority order.
- **"Why not use X?" without explanation**: if you suggest an alternative, explain why it's better. "Use reduce" isn't helpful without context.
- **Rubber-stamping**: approving without reading. If you don't have time to review properly, say so — don't pretend.
- **Blocking on nitpicks**: a variable name preference should never hold up a critical bugfix.
- **Reviewing 2000-line PRs in one pass**: ask the author to split it. Large PRs get worse reviews because reviewer fatigue is real.
- **Being adversarial**: the goal is to ship better code together, not to prove you're smarter. Use "we" and "consider" more than "you should" and "wrong".
