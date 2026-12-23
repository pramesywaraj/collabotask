# Handoff — step 4a: the CI workflow

**Written:** 2026-12-17 · **Updated:** 2026-12-18 · **Status:** **done.** Steps 1–6 built; steps 7–9 done
by the user: PR #20 merged into `main` (`db06c64`), the ruleset on `main` requires `backend` and
`frontend`, and the first run on `main` is green. Decision 4 revisited on `ci/path-filter`: each part runs only when
its files change (see *Decision 4 revisited*).
**Branch:** `ci/github-actions`, off `main` (first commit `859251b`, *docs: mark step 4′ merged, step 4a next*)
**Where it comes from:** [`handoff-after-design.md`](handoff-after-design.md) › step 4a, decided on
2026-12-11: one GitHub Actions workflow for both halves, two jobs, no monorepo tool. Playwright joins it
in 4b.

## How to use this plan

- **The steps run in order.** Each ends in a **Check** that says what "done" looks like.
- **Each code step is one commit.** The changes are left staged for review; the commit is made only when
  the user asks (no `Co-Authored-By` line). The suggested message is under each step.
- **Pushing, opening the PR and the ruleset are the user's** (steps 7–9): they happen on GitHub, outside
  this machine.

## What CI is, in one paragraph

Each time you push to a pull request, GitHub starts a fresh Linux computer, downloads the code, installs
Go and Node, and runs the same checks you run on your Mac. The PR then shows a ✓ or ✗ beside each check.
`.github/workflows/ci.yml` tells GitHub what to run. A **ruleset** (in the repo's settings, not in the
file) can make GitHub refuse to merge while a check is red.

## Facts checked on `main`, 2026-12-17

| Fact | Finding | What it means for CI |
|---|---|---|
| Repo visibility | **Public** (GitHub's API answers without logging in) | Actions minutes are free and unlimited; rulesets are free. |
| Go | `go.mod`: `go 1.25.4` (the Mac has 1.26.3) | CI reads the version from `go.mod`. |
| Node / pnpm | `.nvmrc`: `24`; `packageManager`: `pnpm@12.29.0` | CI reads both files; no version is written twice. |
| `gofmt` | **Clean.** The five files were fixed in `8e14ff0 chore: gofmt` | Step 6 of the after-design handoff is already done. CI checks formatting from day one. |
| `go vet` | Clean | — |
| `golangci-lint` v2.12.2 | **64 `errcheck` findings, all deliberate ignores** (below). The ADR-016 `forbidigo` rule passes. | Must reach 0 before CI is green: decision 3. |
| Unit tests | Pass, about 8s. No env variables needed (the config tests set their own). | — |
| Integration tests | Pass, about 10s. `testcontainers-go` starts `postgres:16-alpine` in Docker itself. | **`go test ./...` already includes them**; no build tag separates them. GitHub's Linux machines have Docker. |
| `go test -race -count=1 ./...` | Pass, about 47s, no race found | — |
| `pnpm check` | **Fails at Prettier on `README.md` line 109**, `*Folder structure*`, from PR #19. Everything else passes: types, ESLint, tokens, names, 117 tests; about 12s. | One-character fix (step 3). |
| `pnpm check` without `.env.local` | Passes (checked on a copy with the README fix) | CI needs no env variables. |
| Committed secrets | None: only the two `.env.example` files are tracked | Matters because the repo is public. |
| Branch protection on `main` | **Not checked**: `gh` isn't installed here | Assumed: none yet. |

### The 64 `errcheck` findings

golangci-lint silently prints at most 3 copies of the same message and at most 50 findings per linter,
which first made this look like 12. To see them all, run this in `collabotask-backend/`:
`golangci-lint run --max-same-issues=0 --max-issues-per-linter=0 ./...` (`0` means no limit).

| File | Count | What is ignored |
|---|---|---|
| `internal/config/config_test.go` | 58 | `os.Setenv` / `os.Unsetenv` while setting up each test's environment |
| `internal/realtime/ws_socket_test.go` | 4 | `CloseNow()` on test sockets in `t.Cleanup` (lines 34, 37, 78, 103) |
| `tests/integration/testutil/harness.go` | 1 | `defer m.Close()` after the migrations (line 137) |
| `internal/delivery/http/handler/ws_handler.go` | 1 | `defer wsConn.CloseNow()`, a documented safety net (line 72) |

None is a real bug. No production code calls `os.Setenv` or `os.Unsetenv`, and the config tests don't
use `t.Parallel`.

## Decisions (put to the user one at a time, 2026-12-17)

| # | Question | Answer | Why |
|---|---|---|---|
| 1 | Run the integration tests in CI? | **Yes** | About 30s with the image download; Docker is already on GitHub's machines; `go test ./...` runs them anyway; they're the only tests that catch a broken SQL query. |
| 2 | Run the backend tests with `-race`? | **Yes** | The WebSocket hub (ADR-009) runs many things at once; the integrity pass relied on `-race` runs; it passes today. Costs about 1–2 minutes of waiting. |
| 3 | What to do about the `errcheck` findings? | **Rewrite `config_test.go` with `t.Setenv`, and configure the linter: the `std-error-handling` preset, `CloseNow` excluded, `usetesting` on.** All in this branch. (First answered "`_ =` on all of them" when the count looked like 12; reopened at 64.) | See below. |
| 4 | When does CI run? | **Pull requests into `main` and pushes to `main`.** No path filters. Stale PR runs are cancelled. No `workflow_dispatch`. | The run on `main` catches two PRs that break each other. Path filters and required checks clash: a skipped required check leaves the PR stuck on *Expected — waiting for status*. "Re-run jobs" already covers what `workflow_dispatch` would add. |
| 5 | Should a red check block merging? | **Yes.** A ruleset on `main` requires `backend` and `frontend`. No bypass. "Require branches to be up to date" off. | A check you can merge past gets merged past. No bypass keeps the merge-anyway checkbox out of sight. "Up to date" is busywork for one person with one PR open; the `push` run covers the gap. |

### Decision 3, how it was settled (2026-12-18)

At 64 findings, the user asked how most projects handle this. What the sources say:

- **golangci-lint v1 hid these by default.** `exclude-use-default: true` was on unless turned off. In
  v2 it became the opt-in `linters.exclusions.presets`; the
  [migration guide](https://golangci-lint.run/product/migration-guide) maps the old default to
  `comments`, `common-false-positives`, `legacy`, `std-error-handling`. This config was written fresh
  for v2, so it never had them.
- **`std-error-handling`** ([false positives](https://golangci-lint.run/docs/linters/false-positives/))
  stops `errcheck` reporting an unchecked `Close`, `Flush`, `os.Remove(All)`, print call, stdout/stderr
  write and **`os.(Un)Setenv`**: the calls where ignoring the error is normal Go. Its pattern matches
  names *ending* in `Close`, so the WebSocket library's `CloseNow` is not covered.
- **In tests, `t.Setenv` is the standard Go practice** (Go 1.17+): it sets the variable, puts the old
  value back on its own when the test ends, and fails the test if setting fails. golangci-lint's
  `usetesting` linter reports `os.Setenv` in tests: 32 places here.

A second session's review proposed the combined answer below. Its claims were checked on the code:
with the config below minus `usetesting`, `errcheck` reports **0**; `usetesting` reports **32**, all
`os.Setenv`; `config.go` reads every variable as `os.Getenv(key) != ""` (no `LookupEnv`), so
`t.Setenv(k, "")` behaves exactly like `os.Unsetenv(k)` for it; `config_test.go` has no `t.Parallel`
(`t.Setenv` refuses to run in a parallel test).

**Chosen: all of it, in this branch** (the user, 2026-12-18: "might as well do it all at once"):
1. Rewrite `config_test.go` with `t.Setenv` (step 1).
2. In `.golangci.yml` (step 2): the `std-error-handling` preset; `CloseNow` excluded by name, because it
   is the library's best-effort close by design; `usetesting` on, so `os.Setenv` can't come back into
   tests.

**Avoided:** `if err := os.Setenv(...); err != nil { t.Fatal(err) }` 58 times (noise); `_ =` on every
call (noise); turning `errcheck` off (it catches unchecked `tx.Commit()`, `rows.Err()`, and the like);
`//nolint` comments line by line.

**The one thing the preset gives up:** an unchecked `Close` on a file you *wrote to* can hide a disk
error. The backend writes no files; Postgres commits go through pgx, whose errors are still checked.

## The steps

### Step 0 — The branch ✅

`ci/github-actions` exists, off `main`, with the docs commit `859251b`.

### Step 1 — `t.Setenv` in the config tests

`internal/config/config_test.go` (559 lines, 14 tests):
- `os.Setenv(k, v)` becomes `t.Setenv(k, v)`; `os.Unsetenv(k)` becomes `t.Setenv(k, "")`.
- `setRequiredEnvVars()` takes `t *testing.T` and uses `t.Setenv`.
- Deleted: the `original…` variables that save each value, the deferred `restoreEnv(...)` blocks, and
  the `restoreEnv` helper (line 553). `t.Setenv` restores every value itself.
- A `t.Setenv` inside a `t.Run` subtest is undone when that subtest ends; one in the parent test lasts
  for all its subtests. Each test keeps what it sets today, at the same level.

**Check:** `go test -race ./internal/config/...` passes, with the same tests as before (none removed);
`grep -n "os\.\(Un\)\?[sS]etenv\|restoreEnv" internal/config/config_test.go` finds nothing.
**Commit:** `refactor(backend): t.Setenv in the config tests`

### Step 2 — The linter config

`collabotask-backend/.golangci.yml` becomes:

```yaml
version: "2"

linters:
  enable:
    - forbidigo
    - usetesting
  settings:
    errcheck:
      exclude-functions:
        # coder/websocket's best-effort close; its error is never actionable.
        - (*github.com/coder/websocket.Conn).CloseNow
    forbidigo:
      forbid:
        - pattern: '\.pool\.(Query|QueryRow|Exec|Begin)'
          msg: "access pool directly only via base.exec(ctx) or base.tx(ctx, fn); see ADR-016"
  exclusions:
    presets:
      - std-error-handling
    rules:
      - path: internal/repository/postgres/base\.go
        linters:
          - forbidigo
      - path: internal/repository/postgres/transactor\.go
        linters:
          - forbidigo
```

What's new: `usetesting` under `enable`; the `errcheck` block under `settings`; `presets` under
`exclusions`. The `forbidigo` rule and its two exclusions are unchanged. No Go file other than
`config_test.go` changes.

**Check:** in `collabotask-backend/`,
`golangci-lint run --max-same-issues=0 --max-issues-per-linter=0 ./...` gives **0 issues**.
**Commit:** `chore(backend): lint config: std-error-handling preset, CloseNow, usetesting`

### Step 3 — Prettier on the app's README

`collabotask-frontend/README.md` line 109: `*Folder structure*` becomes `_Folder structure_`.

**Check:** `pnpm check` passes in `collabotask-frontend/`.
**Commit:** `style(app): prettier on README`

### Step 4 — The workflow file

`.github/workflows/ci.yml`:

```yaml
name: CI

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}

permissions:
  contents: read

jobs:
  # The ruleset on main requires these two job names: rename one and update the ruleset too.
  backend:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: collabotask-backend
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-go@v7
        with:
          go-version-file: collabotask-backend/go.mod
          cache-dependency-path: collabotask-backend/go.sum
      - name: gofmt
        run: test -z "$(gofmt -l .)" || { gofmt -l .; exit 1; }
      - name: go vet
        run: go vet ./...
      - uses: golangci/golangci-lint-action@v9
        with:
          version: v2.12.2
          working-directory: collabotask-backend
      - name: go test (unit + integration, race detector on)
        run: go test -race ./...

  frontend:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: collabotask-frontend
    steps:
      - uses: actions/checkout@v7
      - uses: pnpm/action-setup@v6
        with:
          package_json_file: collabotask-frontend/package.json
      - uses: actions/setup-node@v7
        with:
          node-version-file: collabotask-frontend/.nvmrc
          cache: pnpm
          cache-dependency-path: collabotask-frontend/pnpm-lock.yaml
      - run: pnpm install --frozen-lockfile
      - run: pnpm check
```

The action versions are each one's latest release on 2026-12-17 (checkout v7.0.1, setup-go v7.1.0,
setup-node v7.2.0, pnpm/action-setup v6.1.1, golangci-lint-action v9.3.0). Their inputs were read from
each release's `action.yml`.

**Check:** the YAML parses. GitHub itself can't run locally, so the real check is step 7.
**Commit:** `ci: add the GitHub Actions workflow`

#### The file, line by line

**The header**
- `name: CI`: the name in the Actions tab and on the PR ("CI / backend", "CI / frontend").

**`on:`, when it runs (decision 4)**
- `pull_request: branches: [main]`: run when a PR *into* `main` is opened or gets a new push. GitHub tests
  the PR **as if it were already merged** into `main`, not the branch on its own.
- `push: branches: [main]`: run again once a merge lands on `main`.

**`concurrency:`, cancelling stale runs**
- `group: ci-${{ github.ref }}`: runs in the same group take turns. `${{ … }}` is GitHub filling in a
  value. `github.ref` is the PR or branch (`refs/pull/20/merge`, `refs/heads/main`), so each PR, and
  `main`, has its own group.
- `cancel-in-progress: ${{ github.event_name == 'pull_request' }}`: on a PR, a new push stops the older
  run. On `main` this is `false`, so every merge finishes its run.

**`permissions: contents: read`**
- Each run gets a temporary GitHub token. This limits it to reading the code: it can't push, comment or
  change settings. On a public repo, a workflow that only checks code shouldn't be able to write
  anything.

**`jobs:`**
- A *job* is one fresh machine doing one list of steps. The two jobs run **at the same time** on two
  machines, so the wait is the slower of the two, not both added together.
- The comment above `backend:` is decision 5's warning: the ruleset matches job names exactly.

**The `backend` job**
- `runs-on: ubuntu-latest`: GitHub's standard Linux machine. Docker is installed, which is why the
  integration tests need no setup (decision 1).
- `defaults: run: working-directory: collabotask-backend`: every `run:` step starts in the backend folder,
  like `cd collabotask-backend`. It doesn't apply to `uses:` steps, which is why those name their paths in
  full.
- `uses: actions/checkout@v7`: `uses:` runs a ready-made *action*, a small program someone published for
  reuse. This one downloads the repo onto the machine. `@v7` pins the major version: bug fixes yes,
  breaking changes no.
- `uses: actions/setup-go@v7`: installs Go.
  - `go-version-file`: the version comes from `go.mod` (1.25.4).
  - `cache-dependency-path`: keeps downloaded modules and the compile cache between runs, keyed on
    `go.sum`. The first run is slower; later runs reuse it.
- `gofmt`: `gofmt -l .` lists unformatted files. `test -z "…"` passes only if that list is empty;
  otherwise the part after `||` prints the list and `exit 1` fails the step. **A step fails when its
  command exits with a non-zero code.** That's the whole rule.
- `go vet ./...`: Go's built-in checks for suspicious code.
- `golangci/golangci-lint-action@v9`: downloads golangci-lint and runs it with `.golangci.yml`
  (`forbidigo` and `usetesting` on top of the default set, `errcheck` included, with the `std-error-handling` preset and the `CloseNow` exclusion from step 2).
  - `version: v2.12.2`: the version used locally. Pinned, so a new golangci-lint release can't turn CI
    red on code nobody touched.
  - `working-directory`: needed again because this is a `uses:` step. Findings appear as notes **on the
    exact line in the PR's "Files changed" tab**.
- `go test -race ./...`: every test, unit and integration, with the race detector (decisions 1, 2). When
  nothing a test depends on has changed since a cached run, Go prints `(cached)` and skips it. That's Go
  *proving* the result can't differ, not skipping work.

**The `frontend` job**
- Same machine and checkout. The working directory is `collabotask-frontend`.
- `pnpm/action-setup@v6` with `package_json_file`: installs pnpm at the `packageManager` version
  (12.29.0), read from the frontend's `package.json` because there's none at the repo root. It **comes
  before setup-node**, because setup-node's cache needs pnpm to already exist.
- `actions/setup-node@v7`:
  - `node-version-file: .nvmrc`: Node 24, the same file the shell uses.
  - `cache: pnpm` and `cache-dependency-path`: keep pnpm's package store between runs, keyed on the
    lockfile.
- `pnpm install --frozen-lockfile`: installs exactly what `pnpm-lock.yaml` says, and **fails** if
  `package.json` and the lockfile disagree. That catches a package added without its lockfile change.
- `pnpm check`: the local command: types, ESLint, Prettier, the token check, the names check, the tests.
  It passes without `.env.local`, as CI will run it.

### Step 5 — Record it

- `docs/build-log.md`: an entry for step 4a.
- `handoff-after-design.md`: 4a marked done, **step 6 marked done** (`8e14ff0`), 4b next.
- `CLAUDE.md` › `## Now`: points at 4b. The line about the five `gofmt` files is removed.
- This handoff: status set to done.

No ADR: CI settings are easy to change later, so they don't meet the bar (hard to reverse, surprising,
a real trade-off). No `CONTEXT.md` change: none of this is a domain term.

**Commit:** `docs: record step 4a, the CI workflow`

### Step 6 — Run every check locally, as CI will

In `collabotask-backend/`: `test -z "$(gofmt -l .)"`, `go vet ./...`,
`golangci-lint run --max-same-issues=0 --max-issues-per-linter=0 ./...`, `go test -race ./...`.
In `collabotask-frontend/`: `pnpm install --frozen-lockfile`, `pnpm check`.

**Check:** every command passes. Nothing to commit.

### Step 7 — Push and open the PR (the user)

Push `ci/github-actions` and open a PR into `main`. On the PR, the **Checks** tab shows `CI / backend`
and `CI / frontend` running. Both should go green. If one goes red, click it: the log reads like the
terminal, step by step.

### Step 8 — The ruleset (the user, after step 7's checks have run once)

GitHub only lists checks it has already seen run, hence the order.
**Settings → Rules → Rulesets → New ruleset → New branch ruleset**:
- Name: `main`. Enforcement status: **Active**. Bypass list: **leave empty**.
- Target branches → **Add target → Include default branch**.
- Tick **Require status checks to pass**. Leave **Require branches to be up to date before merging**
  unticked. **Add checks** → `backend` and `frontend`.
- **Create**.

This also refuses direct pushes to `main`, because a pushed commit hasn't passed the checks.

### Step 9 — Merge

Merge the CI PR. It's the first PR the rule applies to.

## Found on the first CI run (2026-12-18)

The PR's first run: `frontend` green; `backend` red at `go vet`:
`cmd/api/main.go:22:2: package collabotask/docs is not in std`. **A fresh clone of the backend didn't
build.** `cmd/api/main.go` imports the Swagger package that swaggo generates (`docs/docs.go`,
`swagger.json`, `swagger.yaml`), and `collabotask-backend/.gitignore` ignored `docs/`, so it existed only
on the Mac. The local checks above all ran in that folder, which is why they missed it. The local copy
was also stale: it lacked the `/ws` endpoint.

**Decided (the user, option A+):** commit the generated files, and have CI fail when they're stale.
Go's guidance is that `go generate` output is checked in, and the repo already commits
`internal/injection/wire_gen.go`.
- `docs/` regenerated with `go run github.com/swaggo/swag/cmd/swag@v1.16.6 init -g cmd/api/main.go`
  (the version in `go.mod`; the Mac's installed `swag` is v1.16.4), and un-ignored. The output is the
  same on a second run.
- A `backend` step, *Swagger docs are up to date*, after `gofmt`: regenerate, then fail if
  `git status --porcelain -- docs/` shows any change, with the command to run.
  `go run …/cmd/swag` without `@v1.16.6` fails (the CLI's own dependencies aren't in `go.sum`), so the
  version is pinned in the workflow and the README, with a comment to keep it in step with `go.mod`.
- The backend README's *Development* block gains the `swag init` line.

**Checked** on a throwaway clone with everything committed: the step passes; `go vet` and `go build`
pass from git alone; after a `@Summary` edit the step fails, lists the three files and prints the fix.

## Decision 4 revisited: each part runs only when its files change (2026-12-18)

Built on `ci/path-filter`, after PR #21. Docs-only PRs were waiting about 3 minutes for Go tests on code
they didn't touch. Decision 4 had ruled out path filters because a required check that never starts
leaves the PR stuck on *Expected — waiting for status*. The way around it: the check does start, finds
nothing to do and reports **Skipped**, which GitHub counts as passing
([troubleshooting required status checks](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks)).

**Decided (the user, one question at a time):**

| # | Question | Answer | Why |
|---|---|---|---|
| 4.1 | How to filter? | **A first job, `changes`, using `dorny/paths-filter@v4`; `changes` is a third required check.** | What most projects use; on a PR it reads the file list from GitHub, with no checkout and no git history. Required, because if `changes` fails, both jobs that wait on it are *skipped*, and skipped counts as passing. |
| 4.2 | And on pushes to `main`? | **Both jobs always run; the filter is for PRs only.** | The run on `main` is the safety net, for two PRs that break each other and for a path the filter misses. Nobody waits for it, and it's free on a public repo. |
| 4.3 | Which paths start each job? | **`backend`:** `collabotask-backend/**`, `.github/workflows/**`. **`frontend`:** `collabotask-frontend/**`, `docs/architecture/tokens/**`, `.github/workflows/**`. | Each job's own folder; `pnpm check:tokens` reads the tokens JSON (`scripts/check-tokens.ts`), the only file either side reads from outside its folder; a CI change must prove both jobs still work. |

**What the new lines do:**

- `changes:` — the new first job. It builds and tests nothing; it answers two yes/no questions:
  did the backend change, did the frontend change.
- `permissions: pull-requests: read` — the one thing `changes` may do: read the PR's list of changed
  files. Set on the job, so it replaces the workflow's `contents: read` for this job only (it checks out
  no code).
- `outputs:` — hands the filter's two answers (`'true'` or `'false'`) to the other jobs.
- `if: github.event_name == 'pull_request'` on the filter step — on a push to `main` the step is skipped,
  so `changes` passes with empty answers.
- `filters:` — the two path lists of 4.3. `**` means "anything below this folder". The comment on the
  tokens line is the upkeep: when the frontend comes to read another file from outside its folder, add
  that path here.
- `needs: changes` on `backend` and `frontend` — wait for the answers before starting.
- `if: github.event_name == 'push' || needs.changes.outputs.backend == 'true'` — run after a merge to
  `main`, or when this part changed; otherwise **Skipped**. If `changes` failed, the job is skipped too,
  and the red `changes` blocks the merge.

**The user's steps:** open the PR (it edits `ci.yml`, so all three jobs run); once `changes` has run
once, add it to the ruleset's required checks beside `backend` and `frontend`; merge. The next docs-only
PR is the real test: both jobs **Skipped**, mergeable in about 10 seconds.

## Left out on purpose

`workflow_dispatch` (decision 4), path filters at the workflow level (decision 4; see *Decision 4
revisited* for the job-level ones), Dependabot, a status badge in the README, a
`go mod tidy` drift check.
Playwright joined this workflow in 4b, as a fourth job, `e2e`: see
[ADR-065](../architecture/adr/adr-065-the-browser-tests.md) §7.
