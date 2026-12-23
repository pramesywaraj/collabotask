# Handoff — step 4b: Login, Register and the browser tests

**Written:** 2026-12-19 · **Status:** **done, all 13 steps, 2026-12-20 to 2026-12-23; merged into `main` as PR #23.** Approved by the user on 2026-12-19. The record is the [build log](../build-log.md)'s step 4b entry.
**Branch:** `feat/sign-in-screens`, made from `main` at `d1c57d3` (the merge of PR #22).
**Where it comes from:** [`handoff-after-design.md`](handoff-after-design.md) › step 4b. The decisions, with their reasons and the options turned down, are in two ADRs written in the planning session:
- [ADR-064](../architecture/adr/adr-064-the-sign-in-screens-forms-password-limit-and-return-address.md): forms, the password limit, the return address, the background check
- [ADR-065](../architecture/adr/adr-065-the-browser-tests.md): what Playwright tests, how it runs, the CI job

This file is the *how*: the steps, their order, what you should see after each, and how to check the whole.

## How to use this plan

- **Each step ends in an *Expect* and a *Check*.** *Expect* says what is true afterwards, in words you can look at. *Check* is the command or click that shows it.
- **Each code step is one commit.** The changes are left **staged** for your review; the commit is made only when you ask, with **no `Co-Authored-By` line**. The suggested message is under each step.
- **Pushing, opening the PR and the GitHub ruleset are yours.** Nothing here touches GitHub.
- **The plan is approved; each step still starts only when you say so.**

## What gets built, in one paragraph

Backend item 2 (the server refuses a weak or too-long password) is built first. Then the Login and Register screens, as ADR-050 draws them and ADR-032 specifies them, with a shared password-rules function, forms on react-hook-form + zod, a guard that keeps the page you wanted, and a background "already signed in?" check. Then Playwright: the API and the app started by the test run, seven journeys in Chromium and WebKit, and a new required `e2e` CI job.

---

## Order of execution

```
0  Start point ─┐
                ▼
1  Docs and the shared examples file ──────────────┬───────────────────────────┬──────────────┐
                                                   ▼                           ▼              ▼
   TRACK B (Go)                         TRACK F1 (TypeScript)        TRACK F2           TRACK F3
   2  Backend item 2                    3  Form foundation           5  The guard      7  The split layout
                                        4  Password rules + schemas     keeps the
                                        6  Sign-in plumbing             address
                                                   └─────────────┬─────────────┴──────────────┘
                                                                 ▼
                                        8  Login page  →  9  Register page + checklist
                                                                 ▼
                                        10  Playwright setup and the seven journeys
                                                                 ▼
                                        11  The `e2e` CI job
                                                                 ▼
                                        12  Closing docs  →  13  Whole-branch check (you), then push / PR / ruleset (you)
```

**What can run in parallel** (no shared files, so a different order never conflicts):
- After **step 1**, four tracks are independent: **2** (Go), **3 → 4 → 6** (the form foundation, rules, plumbing), **5** (the guard) and **7** (the layout).
- **8 waits for 3, 4, 6 and 7**; **9 follows 8** (it reuses Login's shape).
- **10 waits for 5, 8 and 9.** It does not wait for 2: the journeys register with a valid password, and the server's refusals are proven in Go and by `curl`.
- **11 can be written beside 10** but is only proven once 10's config exists.
- **12's doc edits** can be drafted any time after 9; they are finished last, so they describe what was built.

**Suggested single-person order:** 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13. Step 2 first keeps the backend half small and closed before the frontend starts.

**Size:** 2, 9 and 10 are the big ones; 5 is the smallest.

---

## Facts checked on `main`, 2026-12-19

| Fact | Finding | What it means |
|---|---|---|
| PR #22 | Merged (`d1c57d3`). The `changes` job and path filters are on `main`. | The `e2e` job reuses `changes`' two answers. |
| Login and Register | Placeholders (*Coming next*). | Built from nothing. |
| `ValidateRegisterInput` | Returns plain `fmt.Errorf` errors, and `MapDomainError`'s default case maps an unknown error to **500**. | New checks must be domain errors mapped to 400, or item 2 repeats the bug it fixes (ADR-064 §4). Also: a **whitespace-only name** (`"   "`) passes Gin's `min=1`, then fails *name is required* as a 500. From reading the code; step 2 confirms it. See *Open points*. |
| Register's test password | `register_test.go` uses `secret123` as its *valid* password, which the new rules refuse. | Step 2 changes that fixture. `login_test.go` also uses it, and Login never checks composition: it stays. |
| Your backend `.env` | `DB_PORT=5433`, `COOKIE_SECURE=false`, `COOKIE_NAME=token`. The API loads `.env` itself (`godotenv`). | A Playwright-started API run from `collabotask-backend/` picks up your port. No extra config locally. |
| `docker-compose.yml` | The Postgres service `collabotask-db`. | Locally you keep running `docker compose up -d postgres`. |
| `tsconfig.app.json` | `types: ["vite/client"]`, `include: ["src"]`. No Node types. | A test cannot `import 'node:fs'`; the shared examples are imported through a path alias (step 4). |
| `--auth-column`, `--scene-width`, `--list-gap` | **Not in `tokens.css`.** The scaffold follows ADR-051 §8 rule 3: only values that change with theme or density become variables, and the rest use Tailwind's steps. ADR-050 §9 asked for `--auth-column` and `--scene-width`; ADR-051 is the later rule. | The layout uses Tailwind values (`lg:grid-cols-[560px_1fr]`, `max-w-[720px]`, `gap-1`). `frontend-architecture.md` still names the variables, so step 12 corrects it. The `--scene-*` colours **are** variables, and `public/illustrations/{login,register}.svg` already exist. |
| shadcn `form` / `field` | Neither is installed. Whether the current CLI offers `form` or `field` was **not checked** (no network from here). | Step 3 finds out and keeps ADR-032 §10's intent either way. |
| Vitest | Its default `include` would pick up `e2e/*.spec.ts`. | Step 10 excludes `e2e/`. |
| ESLint, Prettier | Both would scan `playwright-report/` and `test-results/`. | Step 10 ignores both. |
| `gh` | Not installed in this shell. | Everything on GitHub is yours. |
| `CLAUDE.md` | Tracked in git, although the root `.gitignore` names it. | Step 1's `## Now` edit shows in `git diff`. |

---

## Step 0 — The starting point

**Why:** so that every later failure is the branch's, not inherited.

**How:**
1. The branch is made (`feat/sign-in-screens`, off `d1c57d3`).
2. Start your database: `cd collabotask-backend && docker compose up -d postgres`.
3. Run the baselines, before any change:
   ```sh
   cd collabotask-frontend && pnpm install && pnpm check
   cd ../collabotask-backend && go build ./... && go test ./...
   ```

**Expect:** `pnpm check` passes with **117 tests**; Go builds and its tests pass (about a minute, Docker must be running for the integration tests). Nothing is changed in git.

**Check:** both commands exit 0. **Commit:** none.

---

## Step 1 — Docs first, and the shared examples file

**Why:** `CLAUDE.md`'s rule: the spec and the docs change before the code. The shared examples file is read by steps 2 and 4, so it comes first.

**How:**
1. **SRS UC-01** (`docs/spesifications/001-software-specifications.md`):
   - replace **Upper bound — open** with the limit: *at most 72 bytes (UTF-8), counted as bytes; over it is 400 `VALIDATION_ERROR`; bcrypt's own limit, ADR-064 §3*;
   - give the **JavaScript spelling of all five checks**, which today names JavaScript for only three: symbol is `[^\p{L}\p{Nd}\p{White_Space}]`, with a line saying why (`\s` in JavaScript is not Go's `unicode.IsSpace`: it counts U+FEFF and not U+0085);
   - link `001-password-rule-cases.json` as *examples both implementations are tested against*;
   - correct **issue JWT (7d)** to **24h**, as §3.5 and the code say;
   - keep *not yet built*; step 2 removes it.
2. **SRS §10:** a line for **backend item 8**, rate limiting on the auth endpoints, before deployment.
3. **`docs/spesifications/001-password-rule-cases.json`**, new. Its shape and cases are below.
4. **`CLAUDE.md` › `## Now`:** item 2 now reads *built in the 4b branch (ADR-064 §7)*; **item 8** is added; the *Now* paragraph points at this plan. The count stays **seven open** (six old plus item 8).
5. **`handoff-after-design.md`:** 4b's row reads *In progress*; step 5's table gets item 2 *moved into 4b* and item 8 added.
6. **ADR-032 and ADR-063:** a note in each *Status* line pointing at ADR-064 (the new wording row; the closed line). Annotation only, as the ADR index says.

**The examples file.** Invisible characters are written as `\u` escapes so the file is readable.
```json
{
  "rules": [
    { "password": "Password1!", "length": true, "upper": true, "lower": true, "number": true, "symbol": true }
  ],
  "limit": [
    { "unit": "a", "times": 72, "tooLong": false }
  ]
}
```
The cases to put in it (the check for each is `length / upper / lower / number / symbol`):

| Password | Result | What it proves |
|---|---|---|
| `Password1!` | T T T T T | the baseline |
| `password1!` · `PASSWORD1!` · `Password!!` · `Password12` | one F each: upper · lower · number · symbol | each rule on its own |
| `Aa1!aaa` (7) · `Aa1!aaaa` (8) | length F · length T | the minimum, exactly |
| `Aa1!😀😀` | length **F** | length counts code points: it is 6, though JavaScript's `.length` says 8 and Go's `len` says 12 |
| `Ünïcödé1!` | T T T T T | non-ASCII letters count |
| `Abcdefg٣!` | number T | `٣` is a digit (`Nd`) |
| `密码密码密码密码1!` | upper F, lower F, the rest T | letters with no case are neither |
| `ǅaaaaaa1!` | upper F, lower T | a titlecase letter is not `Lu` |
| `Password 1` · `Password1\u00A0` · `Password1\u0085` | symbol **F** | spaces never count as a symbol; U+0085 is the case JavaScript's `\s` gets wrong |
| `Password1\uFEFF` | symbol **T** | U+FEFF is not whitespace to Go; JavaScript's `\s` says it is |
| `Passw0rd\u0301` · `Password1😀` | symbol T | a combining mark and an emoji both count |
| *(empty)* | F F F F F | the empty case |

Limit cases (`tooLong`): 72 × `a` **F**, 73 × `a` **T**; 18 × `😀` (72 bytes) **F**, 19 × `😀` **T**; 36 × `é` (72 bytes) **F**, 37 × `é` **T**.

**Expect:** the docs say the same thing in every place; the JSON is valid; no code has changed.

**Check:**
- `python3 -m json.tool docs/spesifications/001-password-rule-cases.json > /dev/null` prints nothing.
- `git diff --stat` lists only `docs/`, `CLAUDE.md` and the new JSON.
- `grep -n "7d" docs/spesifications/001-software-specifications.md` no longer matches UC-01.
- **You read the case table** and say whether any case is wrong or missing. The cases are *derived from the SRS's definitions*, and steps 2 and 4 are where they get proven.

**Commit:** `docs: spec the password limit, add the shared examples, move item 2 into 4b, add item 8`

---

## Step 2 — Backend item 2: the server refuses weak and too-long passwords *(Track B)*

**Why:** a rule only the browser checks protects nothing (ADR-032 §3), and 4b builds Register.

**How:** in `collabotask-backend/`:
1. **`internal/domain/sentinel_errors.go`:** add `ErrWeakPassword` and `ErrPasswordTooLong`.
2. **`internal/delivery/http/errors/domain_mapper.go`:** map both to **400 `ErrCodeValidation`**, in the existing 400 case. (The 500 default is what an unmapped error gets.)
3. **`internal/usecase/auth/`:** a function that checks the five UC-01 rules and returns which hold (`unicode.IsUpper`, `IsLower`, `IsDigit`; symbol = `!IsLetter && !IsDigit && !IsSpace`; length by `utf8.RuneCountInString`), and `len(password) > 72` for the limit. `ValidateRegisterInput` calls them after its existing checks. `min=8` stays in `request/auth_request.go`.
4. **Tests**, table-driven like the existing ones:
   - `password_rules_test.go` reads `../../../../docs/spesifications/001-password-rule-cases.json` and checks every case, and builds the limit cases from `unit × times`;
   - `register_test.go`: a weak password and a too-long one each return their error and **never reach the hasher** (the mock fails the test if called); the fixture `secret123` becomes `Secret123!`;
   - the mapper: both errors give 400.
5. **UC-01 and SRS §9:** remove *not yet built* and the open P1 line, since it is now true.
6. **Swagger:** regenerate and confirm `docs/` has no diff (the handler comments don't change): `go run github.com/swaggo/swag/cmd/swag@v1.16.6 init -g cmd/api/main.go`.

**Expect:**
- `POST /auth/register` with a weak password answers **400**, with `error.code` `VALIDATION_ERROR`, not 201 and not 500.
- A password of 73 letters, or 19 emoji, answers **400**, not 500.
- A strong password still answers **201** and sets the cookie. Login is untouched.

**Check:**
```sh
cd collabotask-backend
gofmt -l . && go vet ./... && golangci-lint run && go test -race ./...    # all clean; gofmt prints nothing
# with the API running (go run ./cmd/api) and Postgres up:
curl -s -o /dev/null -w "%{http_code}\n" -X POST localhost:8080/api/v1/auth/register \
  -H 'Content-Type: application/json' -H 'X-CSRF-Protection: 1' \
  -d '{"email":"a1@example.test","name":"A","password":"password1!"}'          # 400  (no uppercase)
# repeat with "Password1!" and a fresh email -> 201; with 73 x "A" + "a1!" -> 400
```
Also try `"name":"   "` with a valid password and note the status (**see *Open points***).

**Commit:** `feat(api): check the four password rules and the 72-byte limit on register`

---

## Step 3 — The form foundation *(Track F1)*

**Why:** every form after this one copies it, so it is settled once (ADR-064 §1).

**How:** in `collabotask-frontend/`:
1. `pnpm add react-hook-form zod @hookform/resolvers`.
2. Add shadcn's form parts with its CLI. Find out which exists (`pnpm dlx shadcn@latest add form`, or `field` if `form` is no longer offered). **Decline any prompt to overwrite `button.tsx`, `input.tsx` or `label.tsx`:** they are restyled. Afterwards `git diff` must show only the new file(s).
3. **Restyle the new parts to ADR-032 §4 and ADR-024:** a field's error is `type.meta` in `color.destructive-text`, `spacing.field-inner-gap` (8) under the field's box, and linked with `aria-describedby`.
4. **`components/forms/form-message.tsx`** (new): ADR-032 §1's `Form message`, one line of `type.body` in `color.destructive-text`, `role="alert"`, which sits between the last field and the button.
5. Add the form message to the gallery (`/dev/components`) beside the other parts, to compare with the Penpot board *Form message — states*.

**Expect:** the packages are in `package.json`; the app builds; nothing visible changes in the running app; the gallery shows the form message in Light and Dark.

**Check:** `pnpm check` and `pnpm build` pass; open `http://localhost:3000/dev/components` and find *Form message*.

**Commit:** `feat(app): add react-hook-form, zod, the form parts and the form message`

---

## Step 4 — The password rules and the schemas *(Track F1)*

**Why:** the one function that both the checklist and the schema use, proven against the same examples as the server (ADR-064 §2, ADR-065 §8).

**How:**
1. **`vite.config.ts` and `tsconfig.app.json`:** an alias `@docs` for `../docs`, so a test can import the JSON through it (the ESLint rule bans `../`, and the app has no Node types). Add `resolveJsonModule` if `tsc` asks.
2. **`features/auth/password-rules.ts`:**
   - `checkPasswordRules(password)` returns `{ length, upper, lower, number, symbol }` with `[...password].length >= 8`, `\p{Lu}`, `\p{Ll}`, `\p{Nd}` and `[^\p{L}\p{Nd}\p{White_Space}]`, all with the `u` flag;
   - `passwordBytes(password)` and `MAX_PASSWORD_BYTES = 72`.
3. **`features/auth/schemas.ts`:** `loginSchema` and `registerSchema`, with ADR-032 §7's wordings. Fields are trimmed before they are checked, as ADR-042 §15 does. The confirm field is compared with the password. The four rules fail the password with a message that is **never shown** (the checklist rows are the message); the 72-byte limit fails it with the visible wording *This password is too long, maximum 72 characters.* **The limit is checked first, and when it fails it is the only error reported for the password.** Otherwise 80 lowercase letters, which also fail the four rules, would carry the hidden message and show nothing (react-hook-form shows a field's first error). **Keep the wording as it is:** it says *characters* while the limit counts bytes, which ADR-064 §3 weighed and the user kept. Do not change it to *bytes*, and do not count characters on the server.
4. **Tests:** `password-rules.test.ts` runs every case in the shared JSON; `schemas.test.ts` checks each wording and the order of errors, including that **80 lowercase letters give *This password is too long, maximum 72 characters.*** (the limit wins over the four rules) and that a short weak password gives no visible password message.

**Expect:** the same 5 results, case for case, that the Go test gets from the same file.

**Check:** `pnpm test` is green, with the shared cases listed. **The cross-check:** if a case fails in TypeScript but passes in Go (or the reverse), that is the drift the file exists to catch: fix the code that disagrees with the SRS, not the case.

**Commit:** `feat(app): add the password rules and the sign-in schemas, tested on the shared examples`

---

## Step 5 — The guard keeps the address *(Track F2)*

**Why:** opening a shared link while signed out should end on that link, not on `/` (ADR-064 §5). Nothing else can reach a `?next=` yet.

**How:**
1. **`app/guard.tsx`:** the loader takes `{ request }`, and on a 401 throws `redirect("/login?next=" + encodeURIComponent(path + search))`, with the path and query taken from `new URL(request.url)`. For `/` it redirects to plain `/login`.
2. **`app/guard.test.ts`:** the existing test expects `Location: /login`; it now passes a `Request` and expects the `next` form. New cases: a path with a query, and `/`.

**Expect:** a signed-out visit to `/workspaces/abc?view=archived` ends on `/login?next=%2Fworkspaces%2Fabc%3Fview%3Darchived`. A signed-out visit to `/` ends on plain `/login`.

**Check:** `pnpm test` green. By hand, signed out: open `http://localhost:3000/workspaces` and read the address bar: `/login?next=%2Fworkspaces`.

**Commit:** `feat(app): keep the requested address when the guard sends you to sign in`

---

## Step 6 — The sign-in plumbing *(Track F1)*

**Why:** the screens should only draw and call; the behaviour is testable without them (ADR-064 §6).

**How:** in `features/auth/`:
1. **`api.ts`:** `login`, `register` and `logout` through the shared `api`.
2. **`sign-in-error.ts`:** one function from an axios error to what the screen shows, by ADR-032 §7: **409** → *An account with this email already exists.* on the email field; **401** → *Wrong email or password.*; no response or a timeout → *Can't reach CollaboTask. Check your connection and try again.*; anything else → *Something went wrong on our side. Try again.*
3. **`hooks/use-login.ts`, `use-register.ts`:** a mutation each. On success: `setSessionEnded(false)`, `queryClient.clear()`, then `navigate(safeNext(next))`. **Register does the same two clears as Login** (ADR-064 §6).
4. **`hooks/use-redirect-if-signed-in.ts`:** on mount, `fetchQuery({ ...profileQuery, staleTime: 0 })`; a 200 → `navigate(safeNext(next), { replace: true })`; a 401 → **remove the profile from the cache** and do nothing; anything else → nothing. Ignore the result if the page has unmounted.
5. **Tests**, with the existing `answer` adapter: each mapping; success clears the flag and the cache before navigating; **a cached profile plus a 401 leaves the form showing** (the 2.13 loop); a 200 redirects with `replace`.

**Expect:** the behaviour exists and is proven; no screen uses it yet.

**Check:** `pnpm check` passes; the new tests name the 2.13 loop case.

**Commit:** `feat(app): add the sign-in calls, the error wordings and the signed-in check`

---

## Step 7 — The split layout *(Track F3)*

**Why:** ADR-050's two-column screen, shared by both pages.

**How:** `features/auth/components/auth-layout.tsx`:
1. From `lg` (1024) up a grid, `lg:grid-cols-[560px_1fr]`; below it, the form alone, centred. Tailwind values, not variables (*Facts*).
2. The form column: `bg-background`, the form 400 wide, centred, with the logo, a heading and the children.
3. The `<aside>` **after** the form in the DOM, `hidden lg:block`, filled `bg-scene-side`, padding 24, holding a block of at most 720 wide: the headline (`<p>`, 20/28, 600, `text-scene-heading`), the line (`<p>`, 16/24, `text-scene-text`, 8 below) and the drawing `<img src="/illustrations/login.svg" alt="" width="1536" height="1024" loading="lazy" class="h-auto w-full">`, 24 below.
4. Props: the heading, the headline, the line, and which drawing. A Vitest test checks the DOM order (form before aside), `alt=""` and that the aside carries `hidden`.

*Corrected 2026-12-21, after the step 5–7 review:* this step first said `hidden lg:flex` and a 28/36 headline at 500. The later ADRs win: the headline is `type.title`, 20/28 (ADR-051 §1), titles and headings are 600 (ADR-053 §4), and both sides start 136 from the top instead of being centred (ADR-051 §1), so the aside is a plain block. The form's 28/36 heading is 600 too.

**Expect:** a component, not yet routed.

**Check:** `pnpm check`. (The look is checked in step 8, where the page exists.)

**Commit:** `feat(app): add the split sign-in layout`

---

## Step 8 — The Login page *(after 3, 4, 6, 7)*

**Why:** the first screen, and the pattern Register copies.

**How:** `pages/auth/login.tsx` becomes `Component`, with the form in `features/auth/components/login-form.tsx`:
1. `useForm` with the zod resolver, `mode: "onSubmit"`, `reValidateMode: "onChange"`; `autocomplete` `email` and `current-password` (ADR-032 §8 rule 8); the button *Sign in* / *Signing in…* (Busy).
2. The form message above the button for 401, no response and other failures; it clears on the next press or when any field changes.
3. The line under the form: *Don't have an account yet?* **Create one**, a link to `/register` carrying `next`.
4. `useRedirectIfSignedIn` runs from the first render; the form is drawn at once.
5. Copy: heading *Sign in*; headline *Plan your team's work on one board.*; line *Everyone sees each change the moment it happens.*; drawing `login.svg`.
6. Vitest on the form for ADR-032 §8: errors only on press; after a press a field's error clears as its value passes; focus goes to the first field with an error; values are kept after a failure; the form message is `role="alert"`; a 401 shows *Wrong email or password.* and does **not** set `sessionEnded`.

*Added 2026-12-21, after the step 8 review ([ADR-066](../architecture/adr/adr-066-curly-apostrophes-sign-in-placeholders-and-focus.md)):* the fields have placeholders, *Enter your email address* and *Enter password*; every on-screen apostrophe is curly, so step 6's *Can’t reach CollaboTask…* and step 4's *Passwords don’t match.* changed with this step; after a form message, focus stays on the button. Typing clears the form message only while one shows: clearing it mid-request also dropped Busy and lost the answer, a bug the review found. The Penpot board 2.1 does not have the placeholders yet (ADR-066, downstream edit 4), so leave them out of the comparison.

**Expect:** at `http://localhost:3000/login` you see the split screen at 1440 wide, the form alone below 1024, and signing in with a real account lands you on the workspace list.

**Check:**
- `pnpm check`.
- **By hand**, with the API and Postgres running: sign in (a real account from Swagger or step 2's curl); a wrong password; an empty form; press Tab through the page; narrow the window below 1024; switch the system to dark mode and note that the page **stays light** (*corrected 2026-12-23:* this said only the picture side does, but Phase 1 has no theme switch and nothing follows the system's, ADR-017).
- Compare with the Penpot board *2.1 Login*.

**Commit:** `feat(app): build the Login screen`

---

## Step 9 — The Register page and the password checklist *(after 8)*

**Why:** the second screen, with ADR-032's checklist and confirm field.

**How:**
1. `features/auth/components/password-checklist.tsx`: a `<ul>` of four rows, each a 16px Phosphor glyph (`Circle` unmet, `Check` met, `X` missed) and the rule in `type.meta`, `spacing.list-gap` (4, `gap-1`) apart; **always shown**; the password input points at it with `aria-describedby`; each row ends with visually hidden *met* or *not met yet*. Ticks as you type, from `checkPasswordRules`; row 2 is *uppercase and lowercase*. After a failed press, a missed row turns to a rose cross and the box turns rose, with no separate error line; it returns as rows are met.
2. `register-form.tsx`: name, email, password with the checklist, **confirm password**; `autocomplete` `name`, `email`, `new-password` ×2; the name field stops at 255; the 409 goes on the email field and moves focus there; the 72-byte error uses the Input's message line.
3. `pages/auth/register.tsx`: heading *Create an account*, button *Create account* / *Creating account…*; line under it *Already have an account?* **Sign in**, carrying `next`; headline *Bring your team onto one board.*; line *Create an account, make a workspace, and invite the people you work with.*; drawing `register.svg`. Register honours `next`, and lands on `/` without one.
4. Add the checklist row to the gallery, to compare with the board *Password rule — states*.
5. Vitest: the checklist ticking, each missed row after a press, confirm *Confirm your password.* and *Passwords don’t match.*, the too-long message, focus order, the 409 case, and that Register clears the flag and the cache.

6. **Follow [ADR-066](../architecture/adr/adr-066-curly-apostrophes-sign-in-placeholders-and-focus.md)** (added 2026-12-21): the placeholders *Enter your name*, *Enter your email address*, *Enter password*, *Enter password again*; curly apostrophes in all copy; focus stays on the button after a form message. Clear the form message on a field change only while one shows, as Login does.

**Expect:** a new account can be made through the page and ends signed in on the workspace list; the checklist ticks as you type.

**Check:**
- `pnpm check`.
- **By hand:** type `abc` and watch the rows; press *Create account* with it and see the rose rows; make a valid account; register the **same email again** and see the message on the email field with focus there; paste 80 letters into the password and press the button.
- Compare with *2.2 Register* and *Password rule — states*.

**Commit:** `feat(app): build the Register screen and the password checklist`

---

## Step 10 — Playwright, and the seven journeys *(after 5, 8, 9)*

**Why:** the first tests that prove the real pieces connect (ADR-065).

**How:** in `collabotask-frontend/`:
1. `pnpm add -D @playwright/test`, then `pnpm exec playwright install chromium webkit` (once per machine). Script `"test:e2e": "playwright test"`. It is **not** part of `pnpm check`, which stays fast and needs no servers.
2. **`playwright.config.ts`:** `testDir: "e2e"`; two projects, `chromium` and `webkit`; `forbidOnly: CI`, so a leftover `test.only` fails the run; `retries: CI ? 1 : 0`; `trace: "on-first-retry"`; reporter `list`, plus `html` (never auto-open) in CI. **`webServer`**, two entries:
   - the API: `go run ./cmd/api`, `cwd: "../collabotask-backend"`, `env: { COOKIE_SECURE: "false", COOKIE_NAME: "token", AUTH_BCRYPT_COST: "4" }`, a generous `timeout` (the first compile is slow), a readiness `url` on port 8080 that answers without a session (`/api/v1/user/profile` answers 401, which Playwright accepts as *up*; confirm);
   - the app: `CI ? "pnpm build && pnpm preview" : "pnpm dev"` on port 3000, with `VITE_API_URL` and `VITE_WS_URL` in `env`;
   - `reuseExistingServer: !process.env.CI` on both.
3. **`e2e/fixtures.ts`:** `test` extended with (a) the **console-error guard**: any `console.error` or `pageerror` fails the test, **except** a `Failed to load resource … 4xx` line (ADR-065 §5); (b) `newAccount()`, which calls `POST /auth/register` through Playwright's `request` with `X-CSRF-Protection: 1` and a unique `e2e-<time>-<random>@example.test`.
4. **The seven journeys**, in `e2e/auth.spec.ts` and `e2e/layout.spec.ts`, found by role and visible name only:
   1. **Register:** fill the form, press *Create account* → URL `/workspaces`, the signed-in page shows.
   2. **Sign in:** an account made by `newAccount()` → *Sign in* → `/workspaces`.
   3. **Wrong password:** *Wrong email or password.* shows, the URL stays `/login`.
   4. **Taken email:** register with an existing email → *An account with this email already exists.* under the email field, and that field has focus.
   5. **Signed-out link:** open `/workspaces?from=link` → `/login?next=%2Fworkspaces%3Ffrom%3Dlink` → sign in → `/workspaces?from=link`. The query is only there to tell this address from `/workspaces`, where a new account lands even when `next` is ignored.
   6. **Already signed in:** sign in, then open `/login` → you are sent on, and Back does not return to it.
   7. **Layout:** at 1440 the complementary region (the picture side) is visible; at 390 it is hidden.
5. **Housekeeping:** the config and `e2e/` are covered by a TypeScript project (the one that already covers `vite.config.ts`); **Vitest excludes `e2e/`** (`test.exclude` keeping the defaults); `.gitignore`, `.prettierignore` and ESLint's `globalIgnores` gain `playwright-report/` and `test-results/`.

**Expect:** 7 journeys × 2 browsers = **14 passing tests** in well under a minute against the dev server, and the same 14 against the production build.

**Check:**
```sh
docker compose -f ../collabotask-backend/docker-compose.yml up -d postgres   # if not running
pnpm test:e2e                       # 14 passed (starts the API and the app; reuses them if running)
pnpm check                          # still green: Vitest did not pick up e2e/
# the production build, as CI runs it (stop your dev server and your API first: it starts its own on ports 3000 and 8080):
CI=1 pnpm test:e2e                  # 14 passed, with the CSP; any retry is reported as flaky
```

**Prove the tests can fail** (do each with `CI=1`, then undo it; without it a running API is reused and keeps its own cookie name):
- in `vite/csp.ts`, remove the API origin from `connect-src`; `CI=1 pnpm test:e2e` must fail with a CSP console error;
- in the Playwright config set `COOKIE_NAME` to `__Host-token`; journey 1 must fail, because plain http rejects that cookie.

*Corrected 2026-12-22, after the step 10 review:* journey 5 first opened plain `/workspaces`, and passed even with `next` ignored; `forbidOnly` was added; and `CI=1` needs your API stopped too, not only the dev server.

**Commit:** `test(e2e): add Playwright with the sign-in journeys in Chromium and WebKit`

---

## Step 11 — The `e2e` CI job *(after 10)*

**Why:** so the journeys run on every PR, against the production build, and block a merge.

**How:** in `.github/workflows/ci.yml`:
1. **A fourth job, `e2e`:** `needs: changes`; `if: github.event_name == 'push' || needs.changes.outputs.backend == 'true' || needs.changes.outputs.frontend == 'true'`.
2. **`services: postgres`:** `postgres:16-alpine`, `POSTGRES_USER` / `PASSWORD` / `DB` set, port `5432:5432`, and a `pg_isready` health check.
3. **Job `env`:** `DB_HOST=localhost`, `DB_PORT=5432`, the user, password and name, `AUTH_JWT_SECRET` (a throwaway string), `VITE_API_URL=http://localhost:8080/api/v1`, `VITE_WS_URL=ws://localhost:8080/ws`. **A comment: this job never gets a real secret** (the report is downloadable).
4. **Steps:** checkout; `setup-go` from `go.mod`; `pnpm/action-setup`; `setup-node` from `.nvmrc`; `pnpm install --frozen-lockfile`; `pnpm exec playwright install --with-deps chromium webkit`; `pnpm test:e2e`; then, **only on failure**, `actions/upload-artifact` of `playwright-report/`, `retention-days: 7`. Use the current major version of each action, as the other jobs do.
5. **Filters:** add `docs/spesifications/001-password-rule-cases.json` to both the `backend` and `frontend` filters. Add a comment that the ruleset must require `e2e`, as for the other three.

**Expect:** a PR that changes either folder shows four checks (`changes`, `backend`, `frontend`, `e2e`); a docs-only PR shows `e2e` as skipped.

**Check:** validate the file before you push (`python3 -c "import yaml,sys; yaml.safe_load(open('.github/workflows/ci.yml'))"`, or any YAML check); the real proof is the first run on GitHub (step 13).

**Commit:** `ci: run the browser tests in a required e2e job`

---

## Step 12 — Closing docs *(after 9; finished last)*

**How:**
1. **`frontend-architecture.md`:** the layout line (Tailwind values, not `var(--auth-column)`); the scene's headline at 20/28 and 600, not 28/36 and 500 (ADR-051 §1, ADR-053 §4), and the `<aside>` as `hidden lg:block`, both sides starting 136 from the top, not centred both ways (ADR-051 §1); the guard's redirect and `next` (replacing *First-load 401s are unchanged*); the background check and Register's two clears under *Session expired*; the form tool in *Tooling*; the browser tests in *Tooling* in place of the *Later:* line.
2. **`collabotask-frontend/README.md`:** `pnpm test:e2e`, the one-time `playwright install`, the `CI=1` production-build command (stop your dev server and your API first), and that Postgres must be up. Remove *There is no sign-in screen yet*.
3. **`handoff-ci-workflow.md`:** a pointer from *Playwright joins this workflow in 4b* to ADR-065 §7.
4. **`docs/build-log.md`:** an entry *Login, Register and the browser tests (step 4b)*, with the commits, and what was left open (below). Say that the signed-in check runs with `retry: false` on purpose: the form is already showing, so a second try would only delay the answer. Name [ADR-066](../architecture/adr/adr-066-curly-apostrophes-sign-in-placeholders-and-focus.md) (curly apostrophes, the placeholders, focus after a form message), and list under what was left open that the Penpot boards 2.1 and 2.2 and the inventory's Account page row still lack the placeholders (ADR-066, downstream edits 4 and 5).
5. **`CLAUDE.md` › `## Now`:** back to *step 5, the backend items*, with the **seven** left (items 1, 3, 4, 5, 6, 7 and 8); **`handoff-after-design.md`:** 4b *Done*.
6. **The scaffold's *Left open* list:** note that the CSP's `ws://` origin is **still unproven** (the WebSocket is not built); the production-build journeys prove the HTTP origin only.

**Expect:** no document says *Playwright later* or *Login coming next*.

**Check:** `grep -rn "Coming next\|Playwright with Login" docs collabotask-frontend/README.md` returns nothing; `pnpm check` still passes (Prettier reads the Markdown in the app folder).

*Corrected 2026-12-22, while doing this step:* the `grep` cannot return nothing. ADR-061, ADR-064, ADR-065 and this plan quote those words, and accepted ADRs are not edited; what must be clean is `frontend-architecture.md`, the README and the build log. In item 5, the backend items left are **eight**: the user added item 9 (Register's input checks). And 4b is marked *Built*, not *Done*, with `## Now` on step 13, because the PR is not open yet.

**Commit:** `docs: record step 4b (Login, Register and the browser tests)`

---

## Step 13 — The whole branch: what *you* check, then push

### A. Automated, on your machine
```sh
cd collabotask-backend
gofmt -l . && go vet ./... && golangci-lint run && go test -race ./...       # clean; all pass
cd ../collabotask-frontend
pnpm check                                                                    # clean; more than 117 tests
pnpm test:e2e                                                                 # 14 passed
CI=1 pnpm test:e2e                                                            # 14 passed on the production build
```

### B. By hand, in a browser (Chrome, and Safari if you have it)
| Do this | You should see |
|---|---|
| Signed out, open `/workspaces` | `/login?next=%2Fworkspaces`; after signing in you are on `/workspaces` |
| Open `/login` at 1440 wide | the form on the left (560), the pale plum side with the headline and drawing on the right |
| Narrow the window below 1024 | the picture side disappears; the form stays centred |
| Switch the system to dark mode | nothing changes: the whole page **stays light** (*corrected 2026-12-23*, as in step 8) |
| Press *Sign in* with nothing typed | *Enter your email address.* and *Enter your password.*; focus on Email |
| Wrong password | *Wrong email or password.* above the button; the fields keep their values |
| `/register`: type a password | four rows tick as you type; nothing is rose |
| Press *Create account* with a weak password | the missed rows turn to rose crosses; the box turns rose |
| Confirm differs | *Passwords don't match.* |
| Register an email that exists | *An account with this email already exists.* on the Email field, with focus |
| 80 letters as a password | *This password is too long, maximum 72 characters.* |
| While signed in, open `/login` | you are sent on to `/` within a moment (the form flashes briefly) |
| Press Back after that | you do **not** return to Login |
| Tab through both screens | every control is reached in order; the picture side is skipped; focus rings show |

### C. The server, by `curl` (step 2's commands): 400, 400, 201.

### D. Prove the tests can fail: the two undo-able breaks in step 10. If either does not fail, the test is not testing what it claims.

### E. On GitHub — yours
1. **Push the branch and open the PR.** Expect four checks, all green: `changes`, `backend`, `frontend`, `e2e` (about 3 minutes).
2. **Make a docs-only change in a throwaway PR** and see `e2e` reported *skipped*, not red. *Corrected 2026-12-23:* only after the merge, because `main` has no `e2e` job before it; the PR that marks 4b done is that test.
3. **Add `e2e` to the ruleset on `main`** (Settings › Rules). It is not enforced until you do.
4. **If `e2e` fails:** open the run, *Summary*, *Artifacts*, download the report, and unzip it. Open the HTML with `pnpm exec playwright show-report <folder>`, or drop a trace on `trace.playwright.dev`.

---

## Open points at approval, and what was decided

1. **A whitespace-only name returns 500** (found by reading `ValidateRegisterInput`: Gin's `min=1` lets `"   "` through, the use case rejects it with a plain `fmt.Errorf`, and `MapDomainError`'s default maps that to 500; step 2 confirms it with a request). The form trims first, so only a direct API call reaches it. **Decided 2026-12-19 (the user, taking the recommendation): do not fix it in 4b.** Step 2 only confirms the status and writes it in the build log as a finding. The five plain `fmt.Errorf` validation errors are fixed together later, as one wrapped `ErrInvalidInput` mapped to 400, because fixing them now changes messages the existing tests check and widens step 2 beyond the password rules.
2. **Fixed sizes as Tailwind values, not CSS variables** (the *Facts* table). This follows ADR-051 §8 rule 3 and what the scaffold did; ADR-050 §9's wording is older. **Decided 2026-12-20 (the user, taking the recommendation): Tailwind values, no new variables.**
3. **The gallery gains the form message and the checklist row** (steps 3 and 9), so you can compare them with Penpot, including the Missed look that is awkward to reach by hand. **Decided 2026-12-19 (the user, taking the recommendation): add both.**
4. **One PR, about twelve commits.** You chose one branch, so the review covers Go, TypeScript and CI together. The commits are one per step, so each can be read alone.

## Risks to know

- **WebKit may log the blocked-request line differently from Chromium.** The console guard's 4xx exemption is the most likely thing to need adjusting in step 10.
- **`localhost` resolves to IPv6 (`::1`) on some machines**, and a server bound to IPv4 then looks "down" to Playwright's readiness check. If it hangs in CI, point the readiness URLs at `127.0.0.1` and keep the app itself on `localhost` (CORS allows only that origin).
- **Playwright's first run downloads two browsers** (a few hundred MB). CI downloads them every run, about 30–60 seconds.
- **A reused API keeps its own settings**, including bcrypt cost 12, so a local run against your running API is slower than CI, never wrong.
- **The WebSocket origin in the CSP stays unproven**, because nothing connects one yet.

## Not in this branch

2.13 *Session expired*; a loading screen for the app's first load; the other backend items (1, 3, 4, 5, 6, 7) and **item 8, rate limiting**; refresh tokens; Firefox; a separate test database; skipping Markdown-only PRs. Each is named, with its reason, in ADR-064 and ADR-065.
