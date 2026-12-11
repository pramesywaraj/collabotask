# ADR-056: The Card Composer

- **Status:** Accepted (2026-12-06). **Not drawn yet**: step 8 draws it on 2.5 and 2.15.
- **Date:** 2026-12-06
- **Scope:** what *Add card* turns into when you press it, the critique's U1 and its one P1 finding. Settled at triage on a rendered page ([u1-card-composer.html](../design-review-ux-and-look/u1-card-composer.html)), with two rules left for this step. It **supersedes** one line of [ADR-041](adr-041-the-card-drawers-pickers.md)'s *Out of scope*, *"Add card takes a title; US-14's optional fields are set in the drawer afterwards"*, and **extends** [ADR-037](adr-037-board-at-rest.md) §4, which drew *Add card* as a row and stopped there.
- **Upstream edits:** none. SRS UC-14 already takes `title`, `assigned_to` and `due_date` in one request, and US-14 already asks for them.

## Context

Adding a card is the second most frequent action on a board, and journey 1 ends on it. ADR-037 §4 drew *Add card* as a quiet row at the bottom of each column. ADR-041 said it *takes a title*. No board showed what happens next: where the field opens, what Enter and Escape do, whether it stays open, what an empty title does, or the 500-character limit. Without a drawing, the build would improvise it.

At triage the user took the recommended rules with one exception: after a card is added, the composer closes, where I had recommended it stay open for the next card. Later in the same session the user added an optional due date and assignee to the composer, option a of two.

## Decision

### 1. The composer

- **Pressing *Add card* turns the row into a card-shaped box** at the bottom of the column, with focus on the title. Under the box sit ***Add card*** (Primary) and ***Cancel*** (Ghost, [ADR-053](adr-053-the-board-in-its-colour.md) §8), `spacing.inline-gap` apart.
- **The box is a card being written**: `color.card`, a `color.input` edge, `radius.surface`, the card's padding, the title in `type.card-title`, at least two lines tall (40). It wears `shadow.focus-ring` while focused. No new token.
- **Its lower row holds two slots**, where those values show on a finished card: **a calendar on the left** (*Due date*) and **a person on the right** (*Assignee*). Each is an icon button, `size.icon` in a `size.target-min` box (24 at Fine, 44 at Coarse), in `color.muted-foreground`, with no fill at rest. That was the user's call (option a). Option b, two fields shown at all times, made every quick add longer.
- **The slots are inside the box** because a row of *Add card*, *Cancel* and two 44 buttons needs about 324, and a phone column's inside is 294.

### 2. The rules

| When | What happens | Decided by |
|---|---|---|
| A slot is pressed | Its picker opens: the drawer's own (ADR-041), the six-week calendar, and *Unassigned*, you, then the board's members A–Z, with a filter above eight. **From 640 up a popover under the box, below 640 a bottom sheet.** The calendar (284) is wider than a column's inside (264), so it can't open in place as in the drawer: the popover hangs 10 past the column on each side | the user (option a) |
| A value is picked | The picker closes and focus returns to the title. The slot shows the value as the card will: the date in words (*Due tomorrow*, *Overdue · Nov 30*, *Dec 4*, [ADR-037](adr-037-board-at-rest.md) §5) or the person's avatar. Pressing it again reopens the picker, which offers *Remove due date* or *Unassigned* | the user (option a) |
| Enter, with a title | The card is added at the bottom of the column with whatever was picked, dimmed until the server answers ([ADR-018](adr-018-state-vocabulary.md) state 1). One request | recommendation |
| After the card is added | **The composer closes**, and its picks go with it. The *Add card* row is back, with focus on it | **the user's call**, over staying open |
| Escape | Closes an open picker first. A second Escape closes the composer and drops what is in it | follows from option a |
| Enter with an empty title | Closes the composer if nothing is picked. If a date or a person is picked, nothing happens: a card needs a title | follows from option a |
| Pressing elsewhere | Closes the composer if it is empty. With a title or a pick, it stays open, so nothing is lost | recommendation |
| The save fails | The dimmed card goes. The composer opens again with the title, the date and the person still in it. A toast says *Couldn’t add “…”.* and the reason ([ADR-044](adr-044-the-sidebar-sliding-over-and-the-toast.md)) | recommendation |
| Who can be assigned | Only the board's members (SRS UC-14: assignment is participation). Someone who hasn't joined isn't in the list | already in the spec |
| A long title | Wraps, and the box grows. **From 450 characters a count shows**, *463 / 500*, in `type.meta` and `color.muted-foreground` with equal-width digits, at the end of the button row. **At 500 the box takes no more**: the field's `maxlength` stops it, and the server refuses more anyway | this ADR |
| A second column's composer opens | **The first closes.** If it held a title or a pick, that is kept as the first column's draft and comes back when its composer opens again, until the page changes. An empty one leaves nothing | this ADR |

**Why the count starts at 450.** Most titles are a few words, and a count shown from the first letter is noise. 450 leaves fifty characters of warning, about a line and a half, before typing stops.

**Why one at a time.** Two open composers means two places Enter might go, and `N` (ADR-057) has to know which column it means. Keeping the first's draft means switching columns loses nothing, which is the same promise as *pressing elsewhere* above.

### 3. What teammates see

A teammate's new card arrives as [ADR-054](adr-054-the-move-and-the-name-tag.md) §2 says: tilted and straightening, with the moving-plum ring and *Maya added this*.

### 4. Keyboard

- **`N`** opens the composer in the focused column (ADR-057 §5).
- **Tab** order inside the box: the title, the date slot, the person slot, *Add card*, *Cancel*.
- **Enter** in the title adds. **Shift + Enter** does nothing, because a title has no line breaks: it wraps on its own.
- Each slot is named by its value when it has one: *Due date: Due tomorrow*, *Assignee: Maya Kim*.

### 5. On a phone (2.15, Coarse)

- The box, the slots at 44, and the two buttons, as from 640 up.
- **The keyboard pushes the column up** so the box stays in view. The browser's own scrolling into view does this, and nothing more is built.
- The pickers open as bottom sheets, over the keyboard, which closes while one is open.

### 6. The code

- **One `CardComposer` component** per column, rendered in place of *Add card*. Which column's composer is open, and each column's draft, sit in the board's Zustand store, not in the URL.
- **The new card** uses the existing optimistic create path ([frontend-architecture.md](../frontend-architecture.md) › *Data flow for every board mutation*), with the pending look. Its position is after the column's last card.
- **The pickers** are the drawer's own components, in a shadcn `Popover` from 640 up and a `Sheet` below.
- `maxlength="500"` on the field, trimmed before sending (ADR-042 §15).

## Options considered

- **The composer stays open after adding**, for several cards in a row. I recommended it. The user chose to close it.
- **Option b: a date field and a person field shown at all times.** Every quick add gets taller.
- **Title only**, the rest in the drawer afterwards (ADR-041's old line). The user added the two slots.
- **A count from the first character.** Noise on a three-word title.
- **Several composers open at once.** Two places for Enter, and `N` can't know which.

## Out of scope (deferred, recorded)

- **A description in the composer.** It stays in the drawer. A card's title is what the board shows.

## Downstream edits this ADR requires

1. **Annotate the Status lines** of ADR-037 and ADR-041.
2. **frontend-architecture.md**: the composer's state in the board store, and its keys.
3. **Penpot, step 8**: a `Composer` part (`State` = Empty · Typing · Picked · Near limit). Draw 2.5 with a composer open, and 2.15 with the keyboard up and with the calendar as a bottom sheet, from the triage page.
