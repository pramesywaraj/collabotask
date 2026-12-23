# ADR-066: Curly Apostrophes, the Sign-In Placeholders, and Focus After a Form Message

- **Status:** Accepted (2026-12-21). Decided by the user in the review of step 8 (the Login page) of [`handoff-sign-in-screens.md`](../../handoff/handoff-sign-in-screens.md), and built in that step.
- **Date:** 2026-12-21
- **Scope:** three things on the sign-in screens, 2.1 Login and 2.2 Register. It **narrows or extends** these, and changes nothing else in them:
  - [ADR-032](adr-032-auth-form-errors-and-password-rules.md) §7's wording table, written with straight apostrophes: the screen shows curly ones (§1)
  - The design file's 2.1 Login, drawn with an email placeholder only (the inventory's Account page row), and ADR-032 §7, which gives no placeholder wordings: both screens get a placeholder in every field, in the wordings below (§2)
  - ADR-032 §8 rule 3, which says where focus goes after a field error but not after a form message: it stays where it is (§3)
- **Upstream edits:** none. The PRD, the stories and SRS UC-01 give no placeholders, no punctuation rule and no focus rule.

## Context

Reviewing step 8 turned up three things the docs left open or contradicted:

- **Two kinds of apostrophe on one screen.** ADR-032 §7's table writes *Don't*, *Can't* and *don't*
  with straight apostrophes. ADR-050 §2, the design file and the screens already built (`shell.tsx`,
  `not-found.tsx`) use curly ones. Step 8 copied the page's copy from ADR-050 (*Don’t*, *team’s*) and
  step 6 copied the error wordings from ADR-032 (*Can't reach CollaboTask…*), so Login showed both.
- **Placeholders.** The design-file inventory says 2.1 Login is drawn with *the email placeholder only*.
  No ADR gives its text, and step 8 built none.
- **Focus after a failed sign-in.** ADR-032 §8 rule 3 moves focus to the first field with an error, and
  to the email field after a 409. A 401, no answer, or any other failure shows the form message instead,
  and no rule says where focus goes then.

## Decision

### 1. On-screen text uses curly apostrophes

- **Every apostrophe the app shows is curly (’, U+2019)**: labels, errors, form messages, toasts and
  copy. The two in ADR-032 §7 become *Can’t reach CollaboTask. Check your connection and try again.* and
  *Passwords don’t match.*, and the tests check the same characters.
- **Docs may keep plain apostrophes.** ADR-032 §7, the user stories, the handoffs and `review.md` are not
  rewritten for one character. When a doc and the screen differ only in the apostrophe, the screen's
  curly one is right.
- **Not on screen, not affected:** code comments, test names, and data such as the test email
  `o'brien@example.com`, which needs the straight one.

### 2. Every sign-in field has a placeholder

| Screen | Field | Placeholder |
|---|---|---|
| Login | Email | Enter your email address |
| Login | Password | Enter password |
| Register | Name | Enter your name |
| Register | Email | Enter your email address |
| Register | Password | Enter password |
| Register | Confirm password | Enter password again |

- **No full stop**, so a placeholder reads as a hint, not as an error.
- **A placeholder is only a hint.** Every field keeps its visible label, and the error wordings of
  ADR-032 §7 are unchanged. An empty email field's error, *Enter your email address.*, repeats its
  placeholder: the user's call.
- **The Input's own placeholder look** is used: `placeholder:text-muted-foreground` in
  `components/ui/input.tsx`, and the Input part's `Rest` look in the design file. Nothing new is styled.
- Login's wordings are the user's. Register's follow them so the two screens match, as recommended in the
  same review and accepted.

### 3. After a form message, focus stays where it is

After a 401, no answer, or any other failure shown as the form message, **focus stays on the button**.
The message sits just above the button and is announced as an alert (ADR-032 §8 rule 5). Moving focus to
it would make a screen reader read it twice. ADR-032 §8 rule 3 still decides focus for field errors and
the 409.

## Options considered

- **Straight apostrophes everywhere, as ADR-032 §7 writes them.** It matches that table to the
  character, but not the design file, ADR-050 or the screens already built. Turned down.
- **Rewriting every doc to curly.** Consistent, but it edits an accepted ADR for one character, and it
  touches four docs that nobody reads as screen text. Turned down.
- **No placeholders, or the email one only, as the design file draws 2.1.** It follows the drawing, but
  the user wanted a hint in each field. Turned down.
- **Moving focus to the form message.** Turned down for the double reading described in §3.

## Downstream edits this ADR requires

1. **ADR-032:** a note on its Status line. Done.
2. **The ADR index:** a line for this ADR, and *the last one is 066*. Done.
3. **`handoff-sign-in-screens.md`:** a dated note under step 8, step 9 told to follow §1–§3, and step 12.4
   told to record this ADR in the build log. Done.
4. **Penpot `Collabotask App`, boards 2.1 Login and 2.2 Register:** the placeholders of §2. **Not done**;
   it waits for one Penpot session after Register is built (read ADR-046's *Operational note* first).
   Until then, the drawing lacks them and the code is right.
5. **[`design-file-inventory.md`](../design-file-inventory.md) §7, the Account page row:** *the email
   placeholder only* becomes *every field's placeholder (ADR-066 §2)*, in the same session as edit 4.
6. **`frontend-architecture.md`, `CONTEXT.md`, the SRS:** no change. They name the routes and the rules,
   not the copy.
