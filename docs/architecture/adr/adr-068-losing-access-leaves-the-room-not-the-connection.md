# ADR-068: Losing Access Leaves the Room, Not the Connection

- **Status:** Accepted (2026-12-25), not built yet. Settled with the user while planning the backend items; built by steps 3 and 9 of [`handoff-backend-items.md`](../../handoff/handoff-backend-items.md).
- **Date:** 2026-12-25
- **Scope:** what the server does to a person's WebSocket connection when they lose access to a board, and whom it tells. It changes part of two older decisions:
  - [ADR-009](adr-009-websocket-realtime-layer.md): *evicting* someone no longer closes their connection (§1), leaving by choice is no longer silent (§2), and joining a board checks access twice (§3). Its dropping of slow connections stays, but no longer makes anyone wait (§4)
  - [ADR-030](adr-030-toast.md) §5's row *voluntary leave: no frame, so no toast*: there is now a frame, and still no toast
- **Upstream edits:** SRS UC-06, UC-06c, UC-10, UC-18, UC-19b, §5.2, §5.3, §9 and §10. Done.

## Context

The app keeps **one connection per tab** for the whole visit, and opens and leaves boards over it (`frontend-architecture.md` › *WebSocket lifecycle*). A board's **room** is the list of connections that get its updates.

Today, when someone loses access to a board, the server queues `ACCESS_REVOKED` for them and then closes their connection. Tested on real connections on 2026-12-25:

- **The message almost never arrives.** The close overtakes it: 5 of 900 were delivered. The person sees a dropped connection, not *You were removed from “X”.*
- **The close is far too wide.** It cuts the person off from everything, not only from the board they lost.
- **The same code can crash the server.** Closing also closes the queue that messages are written to. If a tab closes while its board is still opening, the server writes to a closed queue and stops.
- **A frozen browser makes someone else wait.** Closing waits up to 5 seconds for the browser to answer, inside the request of whoever pressed *Remove*.
- **Someone can slip through.** If you are removed in the moment between the server's access check and your entering the room, the removal doesn't find you there. You stay, and keep getting updates.

And one gap is by design: when you leave a board by choice nothing is sent, so **your other tabs** keep showing a board that no longer updates.

## Decision

1. **Losing access takes your connections out of the board's room. The connection stays open.** `ACCESS_REVOKED` then has time to arrive: 300 of 300 in the same test. No update for that board reaches you afterwards, because updates only go to the room.
2. **Leaving by choice sends `ACCESS_REVOKED` too**, with two new reasons: `left_board` and `left_workspace`. It goes to all your tabs on that board. The app leaves the board view as for the other reasons, to the workspace or, for `left_workspace`, to `/workspaces`, and shows **no toast**: you did it yourself. There is no silent eviction any more, so `EvictReasonSilent` goes.
3. **Opening a board checks access twice:** before entering the room, and right after. Whoever was removed in between fails the second check and is taken out, silently, like any refused join. Both orders are then safe: removed *before* you enter, the second check catches it; removed *after*, you are in the room and the eviction finds you.
4. **A connection that can't keep up is still closed, but in the background.** Its queue is full, so nothing more can be delivered; the app reconnects and reloads the board. This covers the one case where `ACCESS_REVOKED` can't be queued. Nobody's request waits for it.
5. **Nothing ever closes the message queue.** The part that writes to the socket stops on a separate *done* signal, so a late message is ignored instead of crashing the server.

## Options considered

- **Keep closing, but wait until the message is sent.** Smaller on paper. The app would still lose its only connection for one board, then reconnect, and the server would have to guess how long to wait for a slow browser.
- **A separate connection per board.** Then closing one would be exact. It multiplies connections and sign-in checks to solve something the room already solves.
- **Lock the join against removals, instead of a second check.** It would close the same gap by making removals wait for joins. The second check costs one more read when a board opens, and makes nobody wait.
- **Let your other tabs use `MEMBER_REMOVED` when you leave.** They would have to work out that the removed person is you, and whether you can still see the board. ADR-009 turned that guessing down for removals, for the same reason.

## Consequences

- One extra access check each time a board is opened.
- **Someone who may still see the board** (an admin, or a workspace member of a workspace-visible board) is also taken out of the room when they leave it, as before. They can open it again.
- **Phase 2's *log out all devices* can't lean on this.** Losing access used to close the connection, and now it doesn't, so ending a session will need its own way to close a user's connections. Recorded in SRS §10.
- A deleted workspace is **not** a loss of access and evicts nobody. It has its own message, `WORKSPACE_DELETED` (SRS UC-06d, [ADR-038](adr-038-board-states-group-d.md) §11).

## Downstream edits this ADR requires

1. **ADR-009 and ADR-030:** a note on each *Status* line. Done.
2. **The ADR index and `frontend-architecture.md`:** the new reasons, where each one takes you, and no toast for the two leaves. Done.
3. **The code:** steps 3 and 9 of the plan. **Not done.**
