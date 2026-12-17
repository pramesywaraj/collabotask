# ADR-061: The App-Zone Scaffold — Router Mode, Versions, Tokens, Digits, Density and the CSP

- **Status:** Accepted (2026-12-11). Settled in a planning session before any frontend code was written. **§7's WebSocket address corrected on 2026-12-15:** the backend serves it at `/ws`, outside `/api/v1`; see the note in §7. **§1's `routes/` folder superseded by [ADR-063](adr-063-the-app-zone-folder-structure.md) §2** (2026-12-17): route modules become `app/` and `pages/`.
- **Date:** 2026-12-11
- **Scope:** how the app zone (`collabotask-frontend/`, a React + Vite SPA, [ADR-011](adr-011-frontend-framework.md)) is set up. It **supersedes or narrows** these, and nothing else in them:
  - [ADR-011](adr-011-frontend-framework.md)'s *Supporting decisions*, the router line: `clientLoader` becomes `loader`, in React Router's data mode (§1)
  - [ADR-017](adr-017-ui-foundations.md) §6, *`tabular-nums` on dates and counts*, and [ADR-026](adr-026-count-chip.md)'s chip `tabular-nums`: no Poppins build has the feature, so the live counts use a component instead (§4)
  - [ADR-019](adr-019-responsive-touch-scope.md) §7's *how*, not its values: the coarse scale is switched by an attribute set from `pointer: coarse`, not by the media query in CSS (§5)
  - [ADR-051](adr-051-design-review-outcome.md) §8 rule 2's wording, *not repeated hex values*: the values are the file's exact hex, each naming its Tailwind step (§3)
- **Upstream edits:** none. The PRD, the stories and the SRS say nothing about how the frontend is built.

## Context

The design file is finished (ADR-052 to ADR-060) and its 301 tokens are exported to
`docs/architecture/tokens/collabotask-tokens.json`. Before scaffolding the app, the user asked for every
open question about step 4 of `handoff-after-design.md` to be settled. Reading the code-facing parts of
the design ADRs and checking the tools turned up four facts that the earlier ADRs didn't know:

- **React Router's framework mode writes inline scripts.** Its `<Scripts>` component renders
  `window.__reactRouterContext = …` and the route-module import as inline `<script>`s (checked in
  `react-router` 7.18.7). Framework mode is what `clientLoader` and file-named routes belong to, and
  ADR-011 relies on a strict `script-src 'self'` CSP. React Router documents only a per-request `nonce`,
  which a static SPA has no server to make.
- **No Poppins build carries `tnum`.** Checked on 2026-12-11: Fontsource's `@fontsource/poppins` 5.3.1
  has no OpenType features at all; Google Fonts' `Poppins-Regular.ttf` has Devanagari features and
  `ss01`–`ss04`; Indian Type Foundry's own Latin 5.001 release has only `ss01`–`ss04`. So
  `tabular-nums` does nothing, the case ADR-026's *Scaffold check* warned about.
- **Tailwind v4's palette is OKLCH.** `stone-200` in v4 is very close to `#E7E5E4` but not the same bytes,
  and every contrast ratio in the design ADRs was measured on the hex values.
- **A desktop browser never matches `pointer: coarse`.** A gallery page that shows the parts at both
  densities can't flip a media query.

## Decision

### 1. React Router in data mode

- **`createBrowserRouter` with route objects**, in one `router.tsx`, on Vite's own `index.html`, which
  loads one external script. The route modules stay one per route under `routes/`, with the names
  `frontend-architecture.md` uses (`_authenticated.tsx`, `workspaces.$wsId.tsx`, …). The names are a
  map for people, not a convention a tool reads.
- **The guard's data function is `loader`**, not `clientLoader`. It does what ADR-011 says:
  `queryClient.ensureQueryData(['profile'])`, and `throw redirect('/login')` on a 401.
- **Each route is `lazy`**, so it is its own chunk.
- **Why:** framework mode's inline scripts would break the strict CSP, or need a step after every build
  that hashes them into the policy. Everything `frontend-architecture.md` needs (nested layouts, the
  guard, the `/` redirect, the URL card drawer, error elements, the 404) works the same in data mode. The
  cost is about 15 lines of route wiring and typing `useParams` and `useLoaderData` by hand.

### 2. React 19, Tailwind v4 and React Router 8

- **React 19.** `frontend-architecture.md` said 18 because it was written before 19 was settled.
  shadcn's current components are written for 19, and nothing in the stack holds it back.
- **Tailwind v4**, CSS-first (`@theme` in CSS, no `tailwind.config.js`), which is the format ADR-017 §9 is
  already written in. Its warning about v3's bare HSL triplets no longer applies.
- **React Router 8**, not the v7 the earlier docs name. v8 came out on 2026-06-17, and v7 now gets
  security fixes only. Data mode is unchanged in v8 (`createBrowserRouter`, `loader`, `lazy`,
  `redirect()`); `react-router-dom` is gone, so everything imports from `react-router`, and
  `RouterProvider` from `react-router/dom`. It needs Node 22.22+ and React 19.2.7+, which §2's other
  choices and Node 24 meet. Chosen by the user on 2026-12-11, after the plan was written.

### 3. The file's exact hex, each naming its Tailwind step

- **Every colour is written as the export stores it**, with the Tailwind step it equals in a comment:
  `--border: #E7E5E4; /* stone-200 */`. Plum and the identity hues have no step and say so.
- **Why:** ADR-051 §8 rule 2 wanted no unexplained repeated hex. Naming the step does that. Pointing at
  v4's OKLCH steps instead would move every colour slightly away from the file and every measured
  contrast ratio by hundredths.

### 4. `TabularNumber` for the two live counts

- **A small component that puts each digit in its own fixed-width box**, 8px (Poppins's widest digit at
  12px), centred, so a number never changes width as it changes.
- **Two places use it:** the column header's count chip and the card composer's character count
  (ADR-056). Both change while you look at them.
- **Everything else stays plain text:** tile counts (ADR-053 §6), the invite summary, dates. None of them
  change in place. ADR-017 §6's *a column of dates* doesn't occur: no screen lists dates in a column.
- **`tabular-nums` is not written anywhere**, since it does nothing with Poppins.
- **Why:** ADR-018 gives movement a meaning, *something changed*. A chip's neighbours twitching by 1 to
  4px means nothing.

### 5. Density through `data-density`

- **The coarse values sit under `:root[data-density="coarse"]`**, written once.
- **A few lines in `main.tsx` set the attribute** from `matchMedia('(pointer: coarse)')` before the app
  renders, and update it when the pointer changes (a tablet's keyboard attached or removed). With no
  attribute, the Fine values in `:root` apply.
- **The gallery page's switch sets the attribute by hand.**
- **The result on a device is ADR-019 §7's:** Coarse on a coarse pointer, Fine otherwise.

### 6. A build-only `<meta>` CSP

- **A small Vite plugin writes a `<meta http-equiv="Content-Security-Policy">` into the production
  build only.** Vite's dev server needs an inline script for its live reload, so development runs
  without it.
- **The policy:** `default-src 'self'`; `script-src 'self'`; `style-src 'self' 'unsafe-inline'`;
  `font-src 'self'`; `img-src 'self' data:`; `connect-src 'self'` plus `VITE_API_URL`'s and
  `VITE_WS_URL`'s origins; `base-uri 'self'`; `form-action 'self'`.
- **Styles allow inline; scripts don't.** Decided by the user on 2026-12-11, after the plan found that
  two libraries write their own `<style>` tag at runtime: Sonner injects its whole stylesheet when it
  loads (checked in `sonner` 2.0.8), and Radix's scroll lock (`react-remove-scroll`, under Dialog,
  Sheet and the menus) injects one whose content depends on the scrollbar's width, so it can't be
  hashed, and a static site has no server to stamp a nonce. A strict `style-src` would leave toasts
  unstyled and the page scrolling under dialogs.
  - **What it gives up:** content injected through some other bug could be *styled*, to make a fake
    message or link look convincing. It still can't run (`script-src`), load from or send to another
    site (`img-src`, `font-src`, `connect-src`), or post a form elsewhere (`form-action`), and the
    sign-in cookie is `httpOnly`. So CSS-based data theft is blocked as well.
  - **The real defence is not having that bug:** React escapes text by default, and an ESLint rule
    makes every `dangerouslySetInnerHTML` an error that needs a written reason to switch off.
- **`pnpm build && pnpm preview` shows any violation** in the console, so a library that breaks the
  policy is found the day it's added.
- **At deployment the same policy moves to a response header**, which can also set what a `<meta>` tag
  can't (`frame-ancestors`, reporting). The tag can then stay or go.

### 7. Development is cross-origin, as production is

- **Vite runs on port 3000** with `strictPort`, which is the backend's default dev origin
  (`CORS_ALLOWED_ORIGINS=http://localhost:3000`), so the backend's defaults need no change.
- **The app calls the API directly**: `VITE_API_URL=http://localhost:8080/api/v1` and
  `VITE_WS_URL=ws://localhost:8080/api/v1/ws`. No Vite proxy.

  > *2026-12-15:* **the WebSocket address is `ws://localhost:8080/ws`.** The backend registers it outside
  > `/api/v1` (`collabotask-backend/internal/delivery/http/router/router.go`), as it was built in ④. The SRS
  > (UC-18), `frontend-architecture.md` and the scaffold handoff are corrected; this section is annotated, not edited.
- **The backend runs with** `COOKIE_SECURE=false` and `COOKIE_NAME=token`, as its `.env.example` says
  for local http.
- **Why:** CORS, the credentialed cookie and the WebSocket's origin check are exercised every day, so a
  mistake in them shows on a laptop, not after deploy.

### Also settled, not ADR material

Recorded in `frontend-architecture.md` › *Tooling*: Node 24 LTS and pnpm, both pinned; Poppins from
Fontsource (400, 500, 600); Vitest, Testing Library and jsdom; ESLint (`typescript-eslint`,
`react-hooks`, `jsx-a11y`) and Prettier; `pnpm check`; the token files written by hand and checked by
`pnpm check:tokens`; every component the ADRs restyle brought in and restyled in the scaffold; a
dev-only gallery at `/dev/components`. In the handoff: CI right after the scaffold (step 4a) and
Playwright with Login and Register (step 4b). In `.gitignore`: `.impeccable/` kept, local only.

## Options considered

- **Framework mode with `ssr: false`.** Generated route types and automatic splitting. Rejected for the
  inline scripts (§1).
- **Tailwind v4's OKLCH steps as the values** (`var(--color-stone-200)`). Rule 2's wording, but the
  values drift from the file (§3).
- **Accept the jitter.** Zero code. The chip's minimum width keeps a single digit square (ADR-026), but
  the composer's count would shift on every keystroke.
- **A custom Poppins with a `tnum` feature.** The right fix in type terms, but a font file to engineer
  and maintain.
- **The media query in CSS, as ADR-019 §7 reads.** The gallery couldn't show Coarse on a desktop.
- **The CSP only at deployment.** Less work now, and every library added before then is a suspect at
  once.
- **A strict `style-src 'self'`**, working around both libraries: patching Sonner's injection out on
  every update, and replacing Radix's scroll lock. Two pieces of maintenance against a minor attack.
- **A Vite proxy in development.** No CORS while developing, which hides exactly the class of mistake
  ADR-008 worked to avoid.

## Downstream edits this ADR requires

1. **`frontend-architecture.md`:** React 19; the route tree and the guard for data mode; the two env
   variables and the WebSocket URL; the density attribute; `TabularNumber`; the CSP; a *Tooling* section.
   Done.
2. **The ADR index:** a line for this ADR. Done.
3. **ADR-011, ADR-017, ADR-019, ADR-026 and ADR-051:** a note on each *Status* line. Done.
4. **`handoff-after-design.md`:** step 4's settled list, and steps 4a and 4b. Done.
5. **`CONTEXT.md`:** no change. Nothing here is a domain term.
