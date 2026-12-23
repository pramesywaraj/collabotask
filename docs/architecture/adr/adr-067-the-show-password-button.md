# ADR-067: The Show-Password Button

- **Status:** Accepted (2026-12-23). Asked for by the user after the by-hand check of the sign-in screens (step 13 of [`handoff-sign-in-screens.md`](../../handoff/handoff-sign-in-screens.md)), and built on the same branch.
- **Date:** 2026-12-23
- **Scope:** the three password fields on 2.1 Login and 2.2 Register. It **settles** one line, and changes nothing else in either ADR:
  - [ADR-032](adr-032-auth-form-errors-and-password-rules.md) *Out of scope*, *A show-password toggle. Not drawn and not decided*, which [ADR-064](adr-064-the-sign-in-screens-forms-password-limit-and-return-address.md) *Out of scope* repeats: it is now decided and built
- **Upstream edits:** US-01, US-02 and SRS UC-01, one line each. The API is unchanged.

## Context

Register asks for a password that meets four rules, twice, and neither screen let you see what you typed.
ADR-032 left the button open, and noted that it can sit alongside a confirm field.

## Decision

1. **Every password field has an eye button inside its right end**: *Password* on Login, *Password* and
   *Confirm password* on Register. Each works on its own field only.
2. **A password always starts hidden**, and the choice is not remembered. A failed press leaves it as it was,
   so you can read what you typed and correct it.
3. **The icon shows what a press does:** Phosphor `Eye` to show, `EyeSlash` to hide. The button's name says the
   same: *Show password* / *Hide password*, and on the confirm field *Show password confirmation* / *Hide
   password confirmation*. The name changes, so there is no `aria-pressed`: a screen reader would hear the
   state twice.
4. **It is the existing `IconButton`** (ADR-051 §8 rule 4), centred in the Input's height: 24 in 36 at Fine, 44
   in 44 at Coarse. The Input's right padding grows to its own height, so text never runs under the button.
   No token is added.
5. **It stays in the Tab order**, after its field, so a keyboard can reach it. Safari's default skips every
   button on Tab, this one included.
6. **Spellcheck, autocorrect and auto-capitals are off** on these fields. A shown password is an ordinary text
   box, and some browsers' spellcheckers send its text to a server.
7. **Edge's built-in eye is hidden** (`::-ms-reveal`), so there are never two.
8. **The confirm field stays.** ADR-032 §5 is unchanged.

The code is `features/auth/components/password-input.tsx`. It sits in `features/auth` because only the
sign-in screens have a password field.

## Options considered

- **One button on Register for both fields.** One Tab stop fewer, but the second field would change without a
  control of its own.
- **Dropping the confirm field now that the password can be seen.** The usual trade, but the confirm field was
  the user's own choice (ADR-032 round 2), and people who leave the password hidden still need it.
- **A *Show password* checkbox under the field.** Clearer than an icon, but it adds a row beside Register's
  four rules.

## Downstream edits this ADR requires

1. **ADR-032 and ADR-064:** a note on each Status line. Done.
2. **The ADR index, `frontend-architecture.md`, `CLAUDE.md`, the build log:** a line each. Done.
3. **Penpot `Collabotask App`, boards 2.1 and 2.2, and [`design-file-inventory.md`](../design-file-inventory.md)
   §7's Account page row:** the button in each password field. **Not done**; it goes in the same Penpot
   session as [ADR-066](adr-066-curly-apostrophes-sign-in-placeholders-and-focus.md)'s placeholders (its edits
   4 and 5). Until then the drawing lacks it and the code is right.
