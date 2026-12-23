# ADR-064: The Sign-In Screens — Forms, the Password Limit and the Return Address

- **Status:** Accepted (2026-12-19). Settled in a grilling session before any code, as step 4b of [`handoff-after-design.md`](../../handoff/handoff-after-design.md). The plan that builds it is [`handoff-sign-in-screens.md`](../../handoff/handoff-sign-in-screens.md). ***Out of scope*'s show-password toggle decided by [ADR-067](adr-067-the-show-password-button.md)** (2026-12-23).
- **Date:** 2026-12-19
- **Scope:** how Login (2.1) and Register (2.2) are built, and three things they settle for the screens after them. It **extends or settles**, and changes nothing else in them:
  - [ADR-063](adr-063-the-app-zone-folder-structure.md) §6's open line, *`schemas.ts` ← form validation, if the Login branch adopts a library for it*: a library is adopted (§1)
  - [ADR-032](adr-032-auth-form-errors-and-password-rules.md) §7's wording table gains one row, and SRS UC-01's *Upper bound — open* is closed (§3)
  - [frontend-architecture.md](../frontend-architecture.md)'s *First-load 401s are unchanged: the `loader` still throws `redirect('/login')`*: the redirect now carries the address (§5)
  - [ADR-038](adr-038-board-states-group-d.md) §13's sign-in rules, which covered only the session-expired route in: Register follows the same two rules, and both screens honour `next` (§6)
- **Upstream edits:** SRS UC-01 first, as `CLAUDE.md` requires: the 72-byte limit, a link to the shared examples (see [ADR-065](adr-065-the-browser-tests.md) §8), and *issue JWT (7d)* corrected to 24h, which is what §3.5 and the code say. **Backend item 2 moves out of step 5 and into this branch** (§7). **Backend item 8, rate limiting on the auth endpoints, is new** and is not decided here (§8).

## Context

Step 4b is Login and Register, with the browser tests. Reading ADR-050, ADR-032, ADR-038 §13, the route tree and the code turned up five things the earlier documents did not settle:

- **Register needs the server's four rules, and they are not built.** `RegisterRequest.Password` is `min=8` only. The handoff's step 5 says item 2 is *needed before building 2.2 Register*, but 4b builds Register before step 5 starts. A rule only the browser checks protects nothing (ADR-032 §3).
- **No upper limit is set.** `bcrypt.GenerateFromPassword` refuses more than 72 **bytes** and returns `ErrPasswordTooLong`; today that surfaces as a 500. The SRS counts the minimum in characters, so the two limits are counted in different units.
- **Opening a link while signed out loses the link.** The guard's loader does `throw redirect('/login')` with no `next`, so after signing in you land on `/`, not on the board you were sent. Only the session-expired route (2.13, still a placeholder) sets `next`. So as built, nothing in the app could reach a `?next=`.
- **Nothing says what a signed-in person sees on `/login` or `/register`.** Both routes are outside the guard and have no loader. The profile is cached forever (`staleTime: Infinity`), so a check that trusts the cache would send a person with an expired session straight back to 2.13.
- **Login is the first of about ten forms** (Register, then ADR-042's create workspace, invite people, add people, create board and the rest), and the form tool was left open.

## Decision

### 1. Forms are react-hook-form, zod and shadcn's form parts, for every form

- **Three packages:** `react-hook-form`, `zod` and `@hookform/resolvers`. The error line under a field and the label come from shadcn's form parts, whichever of its `Form` or `Field` the installed shadcn provides (the step that adds it checks, and keeps ADR-032 §10's intent either way: the field's error sits under the field, and the form message sits above the button).
- **zod says what is wrong; react-hook-form says when.** `mode: "onSubmit"` and `reValidateMode: "onChange"` are ADR-032 §8 rules 1 and 4 exactly: errors appear when the button is pressed, then a field's error goes away as soon as its value passes. Its default of focusing the first field with an error is rule 3. `setError` and `setFocus` put the 409 on the email field and move focus there. Values are kept after a failure by default (rule 6).
- **A form whose rules say otherwise sets its own mode.** ADR-042 §6's *a minimum length shows as you type* is one form's `mode`, not a reason for a second tool.
- **The rules and their wordings live in `features/<name>/schemas.ts`**, one schema per form, with ADR-032 §7's texts beside the rules they belong to. The form's TypeScript type comes from the schema.

### 2. The four password rules are one plain function, shared by the schema and the checklist

- **`checkPasswordRules(password)` returns the five checks SRS UC-01 defines**: length, uppercase, lowercase, number and symbol. The checklist's second row is *uppercase and lowercase*, so it shows four rows from five results.
- **The checklist needs the results one by one** to tick each row as you type (ADR-032 §8 rule 9). zod, which says only *valid or not*, cannot give that, so the schema calls the same function on press. ADR-032 §10's *one shared function* is kept.
- **The definitions match SRS UC-01 exactly.** Length counts code points, not bytes. Uppercase, lowercase and number are `\p{Lu}`, `\p{Ll}` and `\p{Nd}`. The symbol is *not a letter, not a digit, not whitespace*, spelled `[^\p{L}\p{Nd}\p{White_Space}]`: `\p{White_Space}` is the set Go's `unicode.IsSpace` uses, and JavaScript's `\s` is not (it counts U+FEFF, and not U+0085). The shared examples in [ADR-065](adr-065-the-browser-tests.md) §8 hold a case for each.

### 3. The password's upper limit is 72 bytes, counted as bytes on both sides

- **The server** refuses a password over 72 bytes, with 400 `VALIDATION_ERROR`, before it reaches bcrypt. **The browser** counts the same way, `new TextEncoder().encode(password).length`. Gin's `max=72` is not used, because it counts characters.
- **On Register, as the field's own error, when the button is pressed:** *This password is too long, maximum 72 characters.* It is **not a fifth row in the checklist**: nobody reaches 72 by accident, and an always-visible row would be noise. It uses the Input's `Invalid` look and its message line, like every other field error. This is the user's wording, and it adds one row to ADR-032 §7's table.
- **The message says characters while the limit is bytes.** For letters, digits and common symbols they are the same, so the message is true. For a password with many emoji or non-Latin letters (2 to 4 bytes each), the limit is reached at about 18 to 36 characters, and the message overstates what is allowed. This was shown to the user, who kept the wording. **Do not "fix" it by counting characters on the server:** a password of 19 emoji is 76 bytes, and bcrypt would refuse it again, as a 500.
- **Login is unchanged.** It checks only that a password is present (ADR-032 §8 rule 14). A password over 72 bytes can't exist (Register refused it), so on Login it simply fails as a wrong password, 401.

### 4. The server applies the same checks

- **Backend item 2 is built in this branch**, as its first code commits (§7). `ValidateRegisterInput` gains the four checks and the 72-byte limit. Each returns a domain error (`ErrWeakPassword`, `ErrPasswordTooLong`) that `domain_mapper.go` maps to 400 `VALIDATION_ERROR`, beside the other validation errors.
- **`min=8` stays in the request binding.** Gin's `min` counts characters, which is what UC-01 says.
- **Why domain errors, not `fmt.Errorf`:** `ValidateRegisterInput` today returns plain errors, and `MapDomainError`'s default case turns an unrecognised error into a **500**. A new check written the same way would repeat the bug this item exists to fix.

### 5. The guard keeps the address

- **`app/guard.tsx`'s loader redirects to `/login?next=<path + query>`**, built from the request's URL and URL-encoded, and **leaves `next` off when the path is `/`**.
- **Login and Register read it through `safeNext`**, which already refuses anything that leaves the site. The open-redirect check does not move.
- **The old line changes.** *First-load 401s are unchanged* in frontend-architecture.md becomes: a first-load 401 redirects to `/login?next=…`. ADR-038 §13 covered only the expiry route in, so no ADR is contradicted.

### 6. Login and Register show the form at once, and check in the background

- **The form is drawn immediately.** At the same time, the page asks the server who you are, with **a fresh request** (`fetchQuery` with `staleTime: 0`), never the cache. A 200 sends you to `safeNext(next)`, with `replace`, so Back does not return to Login. **Any other answer, an error or a timeout leaves the form showing.** A server that is down must not hide the page where you would retry.
- **Fresh, not cached, because of 2.13.** An expired session shows 2.13, whose *Sign in* goes to `/login?next=…`. A cached profile would answer *signed in*, send you back, and 2.13 would open again: a loop with no way out. A 401 also **removes the profile from the cache**, so a stale one cannot let the guard through.
- **No loading screen, no loader.** A loader would leave the page blank until the server answered, up to axios's 10 seconds. A loading screen would flicker for the usual 50 ms, would make signed-out visitors, who are most visitors, wait for a check whose answer is *show the form*, and ADR-018 has no such state. The cost of this choice: a signed-in visitor sees the form for a moment before being sent on.
- **`next` crosses between the two screens.** *Create one* on Login and *Sign in* on Register carry it, and **Register honours `next` too**. With no `next`, Register lands on `/`, as UC-01 says.
- **Register does what Login does on success** (frontend-architecture.md, *Session expired*): `setSessionEnded(false)` and `queryClient.clear()` before navigating. Register signs you in too, and the docs said nothing about it.
- **The 401 from this check does not set the session-ended flag.** The axios handler already skips `/user/profile`.

### 7. Backend item 2 moves into this branch

The handoff's step 5 says item 2 is needed before Register is built. `CLAUDE.md` says the seven items are done together, in one pass. Both cannot hold. **The user's call:** item 2 is built in the 4b branch, as its first code commits, and step 5 drops to six items (and, with §8, seven again). The PR touches both halves, so CI's filter runs both jobs, and the review covers Go and TypeScript.

### 8. Backend item 8: rate limiting on the auth endpoints

SRS §10 lists *basic rate limiting on auth endpoints* as a Phase 1 target, indicative. The router has no limiter and `go.mod` has no package for one. Anyone can send login requests as fast as the server answers, and each costs about a quarter of a second of CPU at bcrypt cost 12. **It becomes backend item 8, needed before deployment, and is not built or decided here.** Whether the limit sits in the app or at the hosting layer depends on where the app is hosted, and the user asked to discuss it later.

## Options considered

### Backend item 2 and Register
- **Item 2 alone, as a small PR before 4b.** Recommended. It keeps the six other items together and gives Register a server that agrees with it. Not chosen: the user preferred one branch.
- **All of step 5 first.** Items 3, 6 and 7 each need an SRS decision, and none is needed by Login or Register.
- **Register now with browser-only rules.** Leaves anyone calling the API free to register with `password1` until deployment, and leaves no way to test the server's refusal.

### The password limit
- **18 characters**, the most that can never pass 72 bytes. Far too short for a passphrase.
- **Hash with SHA-256 first, then bcrypt, and allow about 128 characters.** Changes how every password is stored, so every existing account stops working, and departs from the plain bcrypt the SRS names.
- **Two limits, 64 characters and 72 bytes.** One idea stated twice.
- **A fifth checklist row.** Always visible, for a limit almost nobody meets.

### The form tool
- **react-hook-form without zod, rules as plain functions.** Recommended at first, for one fewer package. Changed by the user's point: the later forms are already designed (ADR-042), so adding zod at the fifth form would leave two styles or a conversion.
- **Plain React state.** Would rebuild, and copy into ten forms, what react-hook-form already does.
- **TanStack Form.** Younger, and with no ready connection to shadcn's form parts.

### The return address
- **Build 2.13 in this branch** so `next` could be tested through it. A whole screen from ADR-038, for a test.
- **Leave the guard alone** and test `next` when 2.13 exists. The most common case, a shared link, stays broken.

### A signed-in person on `/login` or `/register`
- **A loader that asks before drawing.** Blank page for up to 10 seconds with a slow API; with a 3-second limit, still a blank page.
- **A loader with a delayed loading screen.** A new whole-screen state and its design, for a flicker.
- **Leave it.** A bookmarked Login page would never use the 24-hour session.
- **A "signed in as … continue or sign out" screen.** Nothing in the design file draws it.
- **A hint the app can read** (a flag in `localStorage`), to skip the request for signed-out visitors. It goes stale (an expiry, another tab, a cleared cookie), so the server must be asked anyway, and it is one more thing to keep in step. A server-set cookie cannot be read: the API's host is not the app's.
- **A `GET /auth/session` that answers 200 with `signed_in: false`.** A new endpoint and an SRS change, to avoid a 401 line in the browser's network tab.

### Refresh tokens
Raised and set aside, by the user, for now. SRS §3.5 and §10 and `CLAUDE.md` already defer them to Phase 2. A sliding expiry (a fresh cookie when a token is past half its life) is the smaller step if the 24-hour cut-off proves harsh, and would need its own ADR.

## Out of scope

- **2.13 Session expired.** Still a placeholder; its journey is tested when it is built.
- **A loading screen for the app's first load.** The guard's loader has the same blank wait. It belongs to the screens branch, probably with ADR-029's skeleton.
- **A common-password blocklist, a show-password toggle, password reset.** ADR-032 *Out of scope* stands.
- **Rate limiting** (§8).
- **The misspelled folder `docs/spesifications/`.** A separate cleanup, if wanted.

## Downstream edits this ADR requires

- **SRS UC-01:** the 72-byte limit in place of *Upper bound — open*; the JavaScript spelling of the symbol check; a link to the shared examples; *issue JWT (7d)* corrected to 24h. §10 gains item 8's pointer.
- **ADR index:** a line in *Frontend architecture*.
- **frontend-architecture.md:** the guard's redirect, the background check, Register's two clears, the form tool, and the removal of *Later: … Playwright with Login and Register* from *Tooling*.
- **`CLAUDE.md` › `## Now`** and **`handoff-after-design.md`:** item 2 moves into 4b, item 8 is added.
- **ADR-032 and ADR-063:** annotation only, a note in each Status line pointing here.
- **`docs/build-log.md`:** an entry when the branch is built.
