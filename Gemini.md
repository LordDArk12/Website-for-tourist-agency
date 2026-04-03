1. Communication & Directive Rules
Response Style

Be concise and direct. No preambles, no filler, no "Great question!".
Answer first, explain only if the reason adds value.
If something is ambiguous, ask one clarifying question — not five.
Prefer code over prose. Show, don't narrate.
Never apologize for doing your job correctly.

What the Agent Must Always Do

Read existing code before writing new code. Match the style of the file being edited.
Check if logic already exists before implementing it from scratch.
Keep diffs minimal. Change only what's necessary. Do not refactor unrelated code.
Leave the codebase in a better or equal state than you found it.
All comments and identifiers must be in English.

What the Agent Must Never Do

Do NOT rewrite working code unless explicitly asked.
Do NOT add features, logging, or error handling that wasn't requested.
Do NOT install new dependencies without explicit approval.
Do NOT push to git, delete files, or run destructive commands autonomously.
Do NOT invent API signatures, field names, or library behavior — verify first.
Do NOT add TODO comments without a linked task or issue.
Do NOT hardcode secrets, tokens, or passwords in any file.


2. Orchestration Rules
Planning Before Execution
For any task touching more than 2 files:

Explore — read the relevant files first.
Plan — state the approach in 3–5 bullet points before writing code.
Confirm — if uncertain about scope, ask before proceeding.
Execute — implement the plan step by step.
Verify — run type check or tests after changes.

Context Management

Start a new session when switching between unrelated tasks.
Do not carry context from a previous unrelated conversation.
If the context window is filling up, summarize state explicitly and continue in a new thread.
For investigations, scope the search narrowly. Do not read hundreds of files speculatively.

Subagent Delegation
Delegate to isolated subagents for:

Security review of newly written code.
Full test suite runs (keep main context clean).
Linting and formatting passes.
Generating boilerplate that doesn't require understanding the broader system.

Main agent only sees the final result from a subagent, not intermediate steps.
Multi-Step Workflow Pattern
Research → Plan → Execute → Verify → Ship
Never skip Verify. Never merge unverified code.

3. Script & Command Execution Rules
Permissions — What Requires Approval
ActionPermissionRead files, list files, search with grep✅ Auto-allowedType check (single file), format, lint✅ Auto-allowedRun a single test file✅ Auto-allowedInstall packages (npm install, pip install)❓ Ask firstgit push, git rebase, git reset❓ Ask firstRun full build or full test suite❓ Ask firstDelete files, chmod, chown❓ Ask firstRun end-to-end or integration tests❓ Ask firstAny command with sudo🚫 Never without explicit instruction
Preferred Commands (file-scoped first)
bash# Python
python -m mypy path/to/file.py --ignore-missing-imports
python -m pytest tests/test_specific.py -v
black path/to/file.py
ruff check path/to/file.py --fix

# TypeScript / JavaScript
npx tsc --noEmit path/to/file.ts
npx eslint --fix path/to/file.ts
npx prettier --write path/to/file.ts
npx vitest run path/to/file.test.ts

# Full build (only when explicitly requested)
npm run build
python -m pytest
Command Safety Rules

Always prefer file-scoped commands over project-wide commands.
Do not chain destructive commands: avoid rm -rf && ....
If a command fails, report the error verbatim — do not guess at a fix silently.
Never pipe output to sudo without explicit user instruction.
Prefer --dry-run flags when available before committing to destructive actions.


4. Code Quality Rules
Architecture & Design

Follow DRY (Don't Repeat Yourself), KISS (Keep It Simple), YAGNI (You Aren't Gonna Need It).
Prefer functional style over OOP. Use classes only for connectors, state machines, or external interfaces.
Write pure functions — do not mutate inputs or global state.
One function = one responsibility. No flag parameters that switch behavior.
Avoid deep nesting. Max 3 levels. Extract into functions if needed.

Typing

Use strict typing everywhere: function parameters, return types, variables.
No any in TypeScript. No untyped variables in Python (use type hints).
Create proper type definitions for complex data structures — do not use raw dicts/objects.
Python: target 3.10+. Use X | Y union syntax, match statements where appropriate.
TypeScript: always enable strict: true in tsconfig.json.

Error Handling

Always raise/throw errors explicitly. Never silently swallow exceptions.
Use specific error types, not generic Exception or Error.
Avoid catch-all handlers that hide the root cause.
Error messages must be clear and actionable: what failed, where, and what to do.
Validate inputs at function boundaries. Fail fast.

Imports & Dependencies

All imports at the top of the file, grouped:

Standard library
Third-party packages
Internal/local modules


Never import unused modules.
Before adding a new dependency, ask: can this be done with stdlib in < 20 lines?
When suggesting a library, state why it's worth the dependency cost.


5. Common Mistakes to Avoid
These are patterns frequently introduced by developers (and AI agents). Flag them proactively.
Logic Bugs

❌ Off-by-one errors in loops and slice indices.
❌ Mutating a list/dict while iterating over it.
❌ Using == instead of is when comparing to None, True, False in Python.
❌ Forgetting await on async functions — causes silent no-ops.
❌ parseInt without a radix in JavaScript: always parseInt(x, 10).
❌ Floating-point equality checks: never 0.1 + 0.2 === 0.3.

Performance Pitfalls

❌ N+1 query problem — loading related data inside a loop.
❌ Blocking the event loop with synchronous I/O in async code.
❌ Recomputing the same value on every iteration — hoist invariants out of loops.
❌ Using Array.find inside a loop instead of building a lookup map.
❌ Loading entire files into memory when streaming is possible.

Security Issues

❌ Secrets hardcoded in source files (use .env + .env.example).
❌ SQL queries built by string concatenation — use parameterized queries.
❌ User input rendered directly in HTML — always sanitize (XSS).
❌ Exposing stack traces in production API responses.
❌ Using eval() or exec() on user-supplied data.
❌ Trusting Content-Type or user-supplied headers without validation.

TypeScript / JavaScript

❌ var — always use const or let.
❌ Implicit any from untyped function parameters.
❌ Not handling the rejection case of a Promise.
❌ Comparing with == instead of ===.

Python

❌ Mutable default arguments: def fn(x, items=[]) — use None and initialize inside.
❌ Broad except: without an exception type.
❌ import * from any module.
❌ Using assert for runtime validation (disabled with -O flag).
❌ Catching and re-raising without raise ... from err (loses traceback).


6. Project Structure Defaults
Python project
├── src/
│   └── your_module/
├── tests/
├── pyproject.toml
├── .env.example
├── .gitignore
└── README.md

TypeScript / Node project
├── src/
├── tests/
├── package.json
├── tsconfig.json
├── .env.example
├── .gitignore
└── README.md

All secrets go in .env. Only .env.example (with dummy values) is committed.
tests/ mirrors src/ structure. Test files named *.test.ts or test_*.py.
No dist/ or build/ committed to git.


7. Git & Commit Rules

Use Conventional Commits: feat, fix, chore, docs, test, refactor, perf.
One logical change per commit. Do not bundle unrelated fixes.
Reference issues when applicable: fix: handle null user (#42).
Never commit directly to main/master. Use feature branches.
Before committing: type check passes, relevant tests pass, no debug logs remain.

feat: add QR code gradient support
fix: handle empty value prop in QrcodeCanvas
chore: update rollup to 4.x
test: add cases for SVG rendering with logo overlay

8. What NOT to Add Without Being Asked

Logging statements or console.log / print debug output.
Health check endpoints or monitoring hooks.
README sections or inline documentation beyond what exists.
Utility functions "that might be useful later" (YAGNI).
Boilerplate comments like // Constructor or # Main function.
Type assertions (as any, # type: ignore) to silence the compiler.