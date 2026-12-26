# Handoff — step 5: the backend items

**Written:** 2026-12-25 · **Status:** **approved by the user on 2026-12-25.** The documents are updated (step 1). Track B (steps 5, 6 and 11) is built; next is step 2.
**Branch:** `feat/backend-items`, made from `main` at `acc9788` (the merge of PR #24).
**Where it comes from:** [`handoff-after-design.md`](handoff-after-design.md) › step 5. The decisions were made with the user on 2026-12-25. The contract is in the [SRS](../spesifications/001-software-specifications.md) (§9 lists what isn't built); why the connection stays open is [ADR-068](../architecture/adr/adr-068-losing-access-leaves-the-room-not-the-connection.md).

This file is the *how*: the steps, their order, the code, and how to check each one.

## How to use this plan

- **You can follow it by hand.** Each step has *Why*, *How*, *Expect*, *Check* and a commit message. In the code blocks, `-` lines are removed, `+` lines are added, and the rest is there to help you find the place.
- **The code has been run.** Every step was built in a throwaway copy outside the repo, in this order, and the tests passed after each one. See *What was tested* at the end.
- **Each step is one commit.** Commit messages have no `Co-Authored-By` line. Pushing and the PR are yours.
- **Run commands from `collabotask-backend/`** unless a step says otherwise. Paths in the code blocks start at the repo root.
- **Tests are folded** under *Test code*. You can write them first: they describe what the step must do.

## What gets built, in one paragraph

First the live connection itself, which doesn't work on the real server today (item 13), then what happens to it when you lose access (item 10), then one shape for every live message (14). Then errors that say the right thing (11, 9) and a card move that can't half-fail (12). Then the live messages: who did it (6), leaving and joining (5), a deleted workspace (3). Then the owner's protection (4), and the two lists: archived boards (1) and workspaces with their boards (7). Item 2 is already built. Item 8, rate limiting, is **not** in this pass and must be done before the app is open to the public (SRS §10).

## Two things found while testing this plan

Both were found on 2026-12-25, after the other decisions were made.

**1. Item 13: no browser can hold a live connection to the server today.** It is dropped right after it opens. Gin 1.11.0 refuses to hand over a connection once the *101 Switching Protocols* reply is written, and `coder/websocket` writes it first. Gin 1.12.0 fixed exactly this. No test caught it, because they all call the code behind the connection, never the real address. Items 3, 5, 6, 10 and 14 can't work without it, so it is step 2.

**2. Item 14: five live messages don't have the shape the SRS gives them.** SRS §5 says every message is `{type, payload}`. The board changes are. But `ACTIVE_USERS`, `USER_JOINED`, `USER_LEFT`, `JOIN_BOARD` and `LEAVE_BOARD` are flat (`{type, board_id, …}`), and a `JOIN_BOARD` sent the SRS way is silently ignored. **Decided with the user on 2026-12-25: the code changes to match the SRS**, now, while no app code uses these messages. It is step 4.

---

## Order of execution

```
0  Start point  →  1  Documents (done)
                          │
      ┌───────────────────┼─────────────────────────┐
      ▼                   ▼                         ▼
 TRACK A: live       TRACK B: errors           TRACK C: lists
 2  item 13          5  item 11                12  item 1
 3  item 10          6  item 9                 13  item 7
 4  item 14          11 item 4
 7  item 12               │                         │
 8  item 6                │                         │
 9  item 5                │                         │
10  item 3                │                         │
      └───────────────────┼─────────────────────────┘
                          ▼
        14  Closing documents  →  15  Whole-branch check, then push and PR (you)
```

### What can run in parallel

**The three tracks can be built at the same time**, each on its own branch from this one. **Inside a track, the order is fixed.** This was tried: the tracks were built apart and merged with no conflicts, and the result was the same, line for line.

| Track | Steps, in order | Why this order |
|---|---|---|
| **A, live messages** | 2 → 3 → 4 → 7 → 8 → 9 → 10 | Nothing live works before 2. Steps 3 and 4 edit the same files. Step 9 relies on 3 (the message arrives) and 8 (`Broadcast` takes the person's id). Step 10 needs 8. Step 7 comes before 8 because both edit `move_card.go` |
| **B, errors** | 5 → 6 → 11 | All three edit `domain_mapper.go` |
| **C, lists** | 12 → 13 | Both edit the board queries and the board repository |

**Two files are edited by both A and B**, in different places: `workspace/remove_member.go` and `workspace/workspace_broadcast_test.go`. Git merged them by itself. If it ever asks, keep both sides.

**To build in parallel**, give each track its own folder, after step 1 is committed:

```sh
git worktree add ../collabotask-b -b backend-errors feat/backend-items
git worktree add ../collabotask-c -b backend-lists  feat/backend-items
# track A stays here. When B and C are done:
git merge backend-errors && git merge backend-lists
cd collabotask-backend && mockery && go vet ./... && go test ./internal/...
git worktree remove ../collabotask-b && git worktree remove ../collabotask-c
```

**Working alone, go in number order**, 0 to 15. Parallel only pays off with two or three people or sessions: B and C are small, and A is most of the work.

**Size:** 3 and 9 are the big ones. 8 touches the most files, but almost every edit is the same one. 2, 4, 6, 7, 11 and 12 are small.

---

## Step 0 — The starting point

**Why:** so that any later failure belongs to this branch.

**How:** start Docker, then:
```sh
cd collabotask-backend
go build ./... && go vet ./... && go test ./...
which mockery golangci-lint
```

**Expect:** everything passes. The integration tests need Docker. Both tools are found; `mockery` rewrites the test doubles in `internal/mocks/` in steps 8, 12 and 13.

**Commit:** none.

---

## Step 1 — Documents (done)

**Why:** the contract changes before the code.

**Done on 2026-12-25:** the SRS (UC-01, 02, 03, 05's table in §6, 06, 06c, 06d, 08, 09, 10, 12d, 18, 19b, §5, §9, §10), one line in US-06d, ADR-068 with notes on ADR-009 and ADR-030, the ADR index, `frontend-architecture.md`, `CLAUDE.md`, `handoff-after-design.md`, and this plan.

**Commit:** `docs: plan the backend items (ADR-068)`

---

## Step 2 — Item 13: the live connection works on the real server

**Why:** see *Two things found while testing this plan*.

**How:**
1. Upgrade Gin:
   ```sh
   go get github.com/gin-gonic/gin@v1.12.0 && go mod tidy
   ```
   It also moves a few packages Gin uses, the validator among them. `go mod tidy` lists `testcontainers-go` as a direct dependency too, which it is.
2. Add the test: a real client, through Gin, to the real handler.

<details><summary>Test code</summary>

```diff
--- /dev/null
+++ b/collabotask-backend/internal/delivery/http/handler/ws_upgrade_test.go
@@ -0,0 +1,52 @@
+package handler
+
+import (
+	"context"
+	"encoding/json"
+	"net/http/httptest"
+	"strings"
+	"testing"
+	"time"
+
+	"github.com/coder/websocket"
+	"github.com/gin-gonic/gin"
+	"github.com/google/uuid"
+	"github.com/stretchr/testify/mock"
+	"github.com/stretchr/testify/require"
+
+	"collabotask/internal/delivery/http/middleware"
+	"collabotask/internal/domain/entity"
+	"collabotask/internal/realtime"
+	"collabotask/internal/usecase/common"
+)
+
+// A real client, through Gin, to the real handler. Gin 1.11 refused the upgrade after the
+// 101 was written, so every connection dropped at once while the tests above stayed green.
+func TestServeWS_RealClient_JoinsABoard(t *testing.T) {
+	h, _, access, userRepo := newTestWSHandler(t)
+	userID, boardID := uuid.New(), uuid.New()
+	access.EXPECT().CheckViewAccess(mock.Anything, boardID, userID).Return(&common.BoardAccess{}, nil)
+	userRepo.EXPECT().GetByIds(mock.Anything, mock.Anything).Return(map[uuid.UUID]*entity.User{}, nil)
+
+	router := gin.New()
+	router.GET("/ws", func(c *gin.Context) { c.Set(middleware.ContextUserIDKey, userID) }, h.ServeWS)
+	srv := httptest.NewServer(router)
+	defer srv.Close()
+
+	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
+	defer cancel()
+	client, _, err := websocket.Dial(ctx, "ws"+strings.TrimPrefix(srv.URL, "http")+"/ws", nil)
+	require.NoError(t, err)
+	defer client.CloseNow()
+
+	join, err := json.Marshal(realtime.IncomingMessage{Type: realtime.MsgTypeJoinBoard, BoardID: boardID})
+	require.NoError(t, err)
+	require.NoError(t, client.Write(ctx, websocket.MessageText, join))
+	for {
+		_, msg, err := client.Read(ctx)
+		require.NoError(t, err, "the server dropped the connection")
+		if strings.Contains(string(msg), string(realtime.FrameTypeActiveUsers)) {
+			return
+		}
+	}
+}
```
</details>

**Expect:** no product code changes, only `go.mod`, `go.sum` and the new test.

**Check:** `go test ./internal/delivery/http/handler/` passes. To see the bug, write the test and run it before upgrading: *the server dropped the connection*.

**Commit:** `fix(realtime): upgrade gin so websocket connections stay open`

---

## Step 3 — Item 10: losing access leaves the room, not the connection

**Why:** ADR-068. Today `ACCESS_REVOKED` almost never arrives, the close cuts you off from everything, a closing tab can crash the server, a frozen browser makes someone else wait 5 seconds, and someone removed while opening a board stays in its room.

**How:**
1. **`conn.go`.** `Send` now says whether the message fitted. Nothing closes the `send` queue any more: the writer stops on `done`. A new `closed` flag remembers that a connection is finished.
2. **`hub.go`.**
   - `Join` refuses a closed connection. Without this, a tab that closed during the join would sit in the room for ever.
   - `EvictUser` and `EvictExcept` share one `evict`, which only takes connections out of the room.
   - `dropSlow` closes connections that can't keep up, in the background.
   - `removeConnFromRoom` does nothing when the connection isn't in that room, so nobody is told someone left who wasn't there.
3. **`ws_handler.go`.** The second access check, right after `Join` and before `ACTIVE_USERS`.
4. **`broadcaster.go`.** The hub no longer takes a reason; the message carries it.

```diff
--- a/collabotask-backend/internal/delivery/http/handler/ws_handler.go
+++ b/collabotask-backend/internal/delivery/http/handler/ws_handler.go
@@ -111,6 +111,12 @@ func (h *WSHandler) handleJoin(ctx context.Context, conn *realtime.Conn, boardID
 		return // denied or timed out — silently ignore
 	}
 	snapshot := h.hub.Join(boardID, conn)
+	// Check again now that the conn is in the room: someone removed between the first check
+	// and Join was not there for the eviction to find, and would keep getting updates.
+	if _, err := h.access.CheckViewAccess(ctx, boardID, conn.UserID()); err != nil {
+		h.hub.Leave(boardID, conn)
+		return
+	}
 	// Enrich the snapshot with profiles; piggybacks the CheckViewAccess round-trip
 	// already in this bounded context window (ADR-014).
 	users := h.enrichUsers(ctx, snapshot)
--- a/collabotask-backend/internal/realtime/broadcast/broadcaster.go
+++ b/collabotask-backend/internal/realtime/broadcast/broadcaster.go
@@ -40,7 +40,7 @@ func (b *HubBroadcaster) EvictUser(boardID, userID uuid.UUID, reason common.Evic
 	if reason != common.EvictReasonSilent {
 		b.sendAccessRevoked(boardID, userID, reason)
 	}
-	b.hub.EvictUser(boardID, userID, string(reason))
+	b.hub.EvictUser(boardID, userID)
 }
 
 // EvictExcept evicts every user in boardID not in allowed. A non-silent reason
@@ -57,7 +57,7 @@ func (b *HubBroadcaster) EvictExcept(boardID uuid.UUID, allowed []uuid.UUID, rea
 			}
 		}
 	}
-	b.hub.EvictExcept(boardID, allowed, string(reason))
+	b.hub.EvictExcept(boardID, allowed)
 }
 
 // EvictUserFromRooms evicts userID from every listed board. A non-silent reason
@@ -69,7 +69,7 @@ func (b *HubBroadcaster) EvictUserFromRooms(userID uuid.UUID, boardIDs []uuid.UU
 			b.sendAccessRevoked(boardID, userID, reason)
 		}
 	}
-	b.hub.EvictUserFromRooms(userID, boardIDs, string(reason))
+	b.hub.EvictUserFromRooms(userID, boardIDs)
 }
 
 // sendAccessRevoked marshals and enqueues an ACCESS_REVOKED frame to a specific
--- a/collabotask-backend/internal/realtime/conn.go
+++ b/collabotask-backend/internal/realtime/conn.go
@@ -26,8 +26,10 @@ type Conn struct {
 	done chan struct{} // closed by teardown
 	once sync.Once
 
-	// rooms this conn has joined; guarded by the hub's Lock (never modified alone).
-	rooms map[uuid.UUID]struct{}
+	// rooms this conn has joined, and whether it has been unregistered (a closed conn
+	// can never join a room). Both guarded by the hub's Lock (never modified alone).
+	rooms  map[uuid.UUID]struct{}
+	closed bool
 }
 
 func newConn(userID uuid.UUID, s socket) *Conn {
@@ -47,12 +49,15 @@ func (c *Conn) UserID() uuid.UUID { return c.userID }
 // Done returns a channel that is closed when the connection is torn down.
 func (c *Conn) Done() <-chan struct{} { return c.done }
 
-// Send queues msg on the send channel (non-blocking; drops if buffer full).
+// Send queues msg on the send channel without blocking, and reports whether it fit.
+// The channel is never closed, so sending to a closed conn is harmless.
 // The writePump is the sole goroutine that actually writes to the socket.
-func (c *Conn) Send(msg []byte) {
+func (c *Conn) Send(msg []byte) bool {
 	select {
 	case c.send <- msg:
-	default: // treat same as slow-consumer; hub will drop the conn if Broadcast fills it
+		return true
+	default:
+		return false
 	}
 }
 
@@ -70,12 +75,9 @@ func (c *Conn) writePump(ctx context.Context, onClose func(reason string)) {
 	defer ticker.Stop()
 	for {
 		select {
-		case msg, ok := <-c.send:
-			if !ok {
-				// channel closed by teardown
-				onClose("")
-				return
-			}
+		case <-c.done:
+			return
+		case msg := <-c.send:
 			if err := c.s.Write(ctx, msg); err != nil {
 				onClose("")
 				return
@@ -113,11 +115,11 @@ func (c *Conn) readPump(ctx context.Context, onMsg MessageHandler, onClose func(
 	onClose("")
 }
 
-// teardown is idempotent: once closes send, closes the socket, closes done.
+// teardown is idempotent: it closes the socket, then done (which stops the writePump).
+// It never closes send: a sender that still holds the conn would panic.
 // hub must have already unregistered the conn before calling this.
 func (c *Conn) teardown(reason string) {
 	c.once.Do(func() {
-		close(c.send)
 		_ = c.s.Close(reason)
 		close(c.done)
 	})
--- a/collabotask-backend/internal/realtime/hub.go
+++ b/collabotask-backend/internal/realtime/hub.go
@@ -2,6 +2,7 @@ package realtime
 
 import (
 	"context"
+	"slices"
 	"sync"
 
 	"github.com/google/uuid"
@@ -49,8 +50,13 @@ func (h *Hub) Register(ctx context.Context, userID uuid.UUID, s socket, onMsg Me
 
 // Join adds c to the boardID room and returns a snapshot of distinct connected
 // user IDs in the room (including the joiner). Fires onPresence on the 0→1 edge.
+// A conn that has already closed joins nothing.
 func (h *Hub) Join(boardID uuid.UUID, c *Conn) []uuid.UUID {
 	h.mu.Lock()
+	if c.closed {
+		h.mu.Unlock()
+		return nil
+	}
 	if h.rooms[boardID] == nil {
 		h.rooms[boardID] = make(map[uuid.UUID]map[uuid.UUID]*Conn)
 	}
@@ -92,12 +98,14 @@ func (h *Hub) ActiveUsers(boardID uuid.UUID) []uuid.UUID {
 // Used to deliver ACCESS_REVOKED to a specific user before evicting them.
 func (h *Hub) BroadcastToUser(boardID, userID uuid.UUID, msg []byte) {
 	h.mu.RLock()
-	defer h.mu.RUnlock()
-	if room := h.rooms[boardID]; room != nil {
-		for _, c := range room[userID] {
-			c.Send(msg)
+	var slow []*Conn
+	for _, c := range h.rooms[boardID][userID] {
+		if !c.Send(msg) {
+			slow = append(slow, c)
 		}
 	}
+	h.mu.RUnlock()
+	h.dropSlow(slow)
 }
 
 // Broadcast sends msg to every Conn in boardID's room.
@@ -105,68 +113,63 @@ func (h *Hub) BroadcastToUser(boardID, userID uuid.UUID, msg []byte) {
 // released before any socket write; non-blocking sends only under RLock.
 func (h *Hub) Broadcast(boardID uuid.UUID, msg []byte) {
 	h.mu.RLock()
-	room := h.rooms[boardID]
-	var toDrop []*Conn
-	for _, conns := range room {
+	var slow []*Conn
+	for _, conns := range h.rooms[boardID] {
 		for _, c := range conns {
-			select {
-			case c.send <- msg:
-			default:
-				toDrop = append(toDrop, c)
+			if !c.Send(msg) {
+				slow = append(slow, c)
 			}
 		}
 	}
 	h.mu.RUnlock()
+	h.dropSlow(slow)
+}
 
-	for _, c := range toDrop {
-		h.unregisterConn(c, "slow consumer")
+// dropSlow closes conns that can't keep up; the app reconnects and reloads. In the
+// background, because closing a frozen socket waits up to 5 s for the browser's answer
+// and the caller is someone else's request.
+func (h *Hub) dropSlow(conns []*Conn) {
+	for _, c := range conns {
+		go h.unregisterConn(c, "slow consumer")
 	}
 }
 
-// EvictUser tears down all conns for userID in boardID.
-func (h *Hub) EvictUser(boardID, userID uuid.UUID, reason string) {
-	h.mu.Lock()
-	var victims []*Conn
-	if room := h.rooms[boardID]; room != nil {
-		for _, c := range room[userID] {
-			victims = append(victims, c)
-		}
-	}
-	h.mu.Unlock()
+// EvictUser takes userID out of boardID's room. The connection stays open: it is the
+// app's only one, and it still has to deliver ACCESS_REVOKED (ADR-068).
+func (h *Hub) EvictUser(boardID, userID uuid.UUID) {
+	h.evict(boardID, func(id uuid.UUID) bool { return id == userID })
+}
 
-	// tear down outside the lock (unregisterConn re-locks per conn)
-	for _, c := range victims {
-		h.unregisterConn(c, reason)
-	}
+// EvictExcept takes every user not in allowed out of boardID's room.
+func (h *Hub) EvictExcept(boardID uuid.UUID, allowed []uuid.UUID) {
+	h.evict(boardID, func(id uuid.UUID) bool { return !slices.Contains(allowed, id) })
 }
 
-// EvictExcept tears down every conn in boardID whose user is not in allowed.
-func (h *Hub) EvictExcept(boardID uuid.UUID, allowed []uuid.UUID, reason string) {
-	allowSet := make(map[uuid.UUID]struct{}, len(allowed))
-	for _, id := range allowed {
-		allowSet[id] = struct{}{}
+// EvictUserFromRooms takes userID out of each of the given boards' rooms.
+func (h *Hub) EvictUserFromRooms(userID uuid.UUID, boardIDs []uuid.UUID) {
+	for _, boardID := range boardIDs {
+		h.EvictUser(boardID, userID)
 	}
+}
 
-	h.mu.RLock()
-	var victims []*Conn
+func (h *Hub) evict(boardID uuid.UUID, lostAccess func(userID uuid.UUID) bool) {
+	h.mu.Lock()
+	var gone []uuid.UUID
 	for userID, conns := range h.rooms[boardID] {
-		if _, ok := allowSet[userID]; !ok {
-			for _, c := range conns {
-				victims = append(victims, c)
-			}
+		if !lostAccess(userID) {
+			continue
 		}
+		for _, c := range conns {
+			h.removeConnFromRoom(boardID, c)
+		}
+		gone = append(gone, userID)
 	}
-	h.mu.RUnlock()
-
-	for _, c := range victims {
-		h.unregisterConn(c, reason)
-	}
-}
+	h.mu.Unlock()
 
-// EvictUserFromRooms tears down all conns for userID in each of the given boards.
-func (h *Hub) EvictUserFromRooms(userID uuid.UUID, boardIDs []uuid.UUID, reason string) {
-	for _, boardID := range boardIDs {
-		h.EvictUser(boardID, userID, reason)
+	if h.onPresence != nil {
+		for _, userID := range gone {
+			h.onPresence(boardID, userID, PresenceLeft)
+		}
 	}
 }
 
@@ -179,6 +182,7 @@ type presenceEdge struct {
 
 func (h *Hub) unregisterConn(c *Conn, reason string) {
 	h.mu.Lock()
+	c.closed = true
 	var edges []presenceEdge
 	for boardID := range c.rooms {
 		if fired, kind := h.removeConnFromRoom(boardID, c); fired {
@@ -199,10 +203,10 @@ func (h *Hub) unregisterConn(c *Conn, reason string) {
 // removeConnFromRoom removes c from a single room. Caller must hold h.mu (Lock).
 // Returns (true, PresenceLeft) if this was the user's last conn (1→0 edge).
 func (h *Hub) removeConnFromRoom(boardID uuid.UUID, c *Conn) (edgeFired bool, kind PresenceKind) {
-	room := h.rooms[boardID]
-	if room == nil {
+	if _, joined := c.rooms[boardID]; !joined {
 		return false, 0
 	}
+	room := h.rooms[boardID]
 	delete(room[c.userID], c.connID)
 	delete(c.rooms, boardID)
 	if len(room[c.userID]) == 0 {
```

**Tests:** `ws_live_test.go` uses real connections, one test per problem. Eight tests in `ws_handler_test.go` now expect two access checks. `hub_test.go` expects the connection to stay open.

<details><summary>Test code</summary>

```diff
--- a/collabotask-backend/internal/delivery/http/handler/ws_handler_test.go
+++ b/collabotask-backend/internal/delivery/http/handler/ws_handler_test.go
@@ -222,7 +222,7 @@ func TestHandleJoin_AccessGranted_SendsRichActiveUsers(t *testing.T) {
 	defer ss.disconnect()
 
 	access.EXPECT().CheckViewAccess(mock.Anything, boardID, userID).
-		Return(&common.BoardAccess{}, nil).Once()
+		Return(&common.BoardAccess{}, nil).Times(2) // before and after Join
 
 	// hub.Join fires onPresence → enrichSingleUser → GetByIds (call #1, USER_JOINED).
 	// enrichUsers after hub.Join → GetByIds (call #2, ACTIVE_USERS).
@@ -287,7 +287,7 @@ func TestHandleJoin_MultiUserRoom_RichActiveUsers(t *testing.T) {
 	defer aliceSock.disconnect()
 
 	access.EXPECT().CheckViewAccess(mock.Anything, boardID, aliceID).
-		Return(&common.BoardAccess{}, nil).Once()
+		Return(&common.BoardAccess{}, nil).Times(2) // before and after Join
 
 	h.handleJoin(ctx, aliceConn, boardID)
 
@@ -353,7 +353,7 @@ func TestHandleLeave_RemovesFromRoom(t *testing.T) {
 	defer ss.disconnect()
 
 	access.EXPECT().CheckViewAccess(mock.Anything, boardID, userID).
-		Return(&common.BoardAccess{}, nil).Once()
+		Return(&common.BoardAccess{}, nil).Times(2) // before and after Join
 	// GetByIds is called twice: once for USER_JOINED enrichment, once for ACTIVE_USERS.
 	userRepo.On("GetByIds", mock.Anything, []uuid.UUID{userID}).
 		Return(map[uuid.UUID]*entity.User{userID: {ID: userID, Name: "Alice"}}, nil).Times(2)
@@ -459,7 +459,7 @@ func TestHandleJoin_WatcherNotInRoster_GetsEnrichedFrame(t *testing.T) {
 
 	// Access is granted via workspace-visible / break-glass path (not board membership).
 	access.EXPECT().CheckViewAccess(mock.Anything, boardID, watcherID).
-		Return(&common.BoardAccess{}, nil).Once()
+		Return(&common.BoardAccess{}, nil).Times(2) // before and after Join
 
 	// GetByIds called twice: USER_JOINED enrichment + ACTIVE_USERS enrichment.
 	userRepo.On("GetByIds", mock.Anything, []uuid.UUID{watcherID}).
@@ -498,7 +498,7 @@ func TestEnrichUsers_GetByIdsError_FrameStillSent(t *testing.T) {
 	defer ss.disconnect()
 
 	access.EXPECT().CheckViewAccess(mock.Anything, boardID, userID).
-		Return(&common.BoardAccess{}, nil).Once()
+		Return(&common.BoardAccess{}, nil).Times(2) // before and after Join
 
 	// hub.Join fires onPresence → enrichSingleUser → GetByIds (call #1, USER_JOINED).
 	// handleJoin then calls enrichUsers → GetByIds (call #2, ACTIVE_USERS).
@@ -580,7 +580,7 @@ func TestEnrichUsers_PartialMap_MissingEntrySkipped(t *testing.T) {
 	defer aliceSock.disconnect()
 
 	access.EXPECT().CheckViewAccess(mock.Anything, boardID, aliceID).
-		Return(&common.BoardAccess{}, nil).Once()
+		Return(&common.BoardAccess{}, nil).Times(2) // before and after Join
 
 	// Alice's USER_JOINED enrichment (inside handleJoin → hub.Join → onPresence).
 	userRepo.On("GetByIds", mock.Anything, []uuid.UUID{aliceID}).
@@ -623,9 +623,9 @@ func TestServeWS_DisconnectEOF_RemovesConnAndBroadcastsUserLeft(t *testing.T) {
 	leaver, watcher := uuid.New(), uuid.New()
 
 	access.EXPECT().CheckViewAccess(mock.Anything, boardID, leaver).
-		Return(&common.BoardAccess{}, nil).Once()
+		Return(&common.BoardAccess{}, nil).Times(2) // before and after Join
 	access.EXPECT().CheckViewAccess(mock.Anything, boardID, watcher).
-		Return(&common.BoardAccess{}, nil).Once()
+		Return(&common.BoardAccess{}, nil).Times(2) // before and after Join
 
 	// Four GetByIds calls during the two joins (don't care about content):
 	// 1. Leaver's USER_JOINED enrichment (hub.Join → onPresence → enrichSingleUser)
--- /dev/null
+++ b/collabotask-backend/internal/delivery/http/handler/ws_live_test.go
@@ -0,0 +1,133 @@
+package handler
+
+import (
+	"context"
+	"net/http"
+	"net/http/httptest"
+	"strings"
+	"testing"
+	"time"
+
+	"github.com/coder/websocket"
+	"github.com/google/uuid"
+	"github.com/stretchr/testify/assert"
+	"github.com/stretchr/testify/mock"
+	"github.com/stretchr/testify/require"
+
+	"collabotask/internal/domain"
+	"collabotask/internal/domain/entity"
+	"collabotask/internal/realtime"
+	"collabotask/internal/realtime/broadcast"
+	"collabotask/internal/usecase/common"
+)
+
+// These run over a real WebSocket: the stub sockets accept writes after Close, so they
+// cannot see a frame lost to an early close (ADR-068).
+
+// liveConn dials a real socket for userID and returns both ends.
+func liveConn(t *testing.T, hub *realtime.Hub, userID uuid.UUID, onMsg realtime.MessageHandler) (*websocket.Conn, *realtime.Conn) {
+	t.Helper()
+	conns := make(chan *realtime.Conn, 1)
+	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
+		ws, err := websocket.Accept(w, r, nil)
+		if err != nil {
+			return
+		}
+		defer func() { _ = ws.CloseNow() }()
+		c := hub.Register(r.Context(), userID, realtime.NewWSSocket(ws), onMsg)
+		conns <- c
+		<-c.Done()
+	}))
+	t.Cleanup(srv.Close)
+	browser, _, err := websocket.Dial(context.Background(), "ws"+strings.TrimPrefix(srv.URL, "http"), nil)
+	require.NoError(t, err)
+	t.Cleanup(func() { _ = browser.CloseNow() })
+	return browser, <-conns
+}
+
+// readUntil reads frames until one contains want, or fails after two seconds.
+func readUntil(t *testing.T, browser *websocket.Conn, want string) {
+	t.Helper()
+	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
+	defer cancel()
+	for {
+		_, msg, err := browser.Read(ctx)
+		require.NoError(t, err, "waiting for %s", want)
+		if strings.Contains(string(msg), want) {
+			return
+		}
+	}
+}
+
+func TestLive_Evicted_GetsAccessRevoked_AndConnStaysUsable(t *testing.T) {
+	for range 50 { // the lost frame was a race: once is not enough
+		hub := realtime.NewHub()
+		b := broadcast.NewHubBroadcaster(hub)
+		board, other, user := uuid.New(), uuid.New(), uuid.New()
+		browser, conn := liveConn(t, hub, user, nil)
+		hub.Join(board, conn)
+		hub.Join(other, conn)
+
+		b.EvictUser(board, user, common.EvictReasonRemoved)
+		hub.Broadcast(other, []byte(`{"type":"OTHER_BOARD"}`))
+
+		readUntil(t, browser, "ACCESS_REVOKED")
+		readUntil(t, browser, "OTHER_BOARD")
+	}
+}
+
+func TestLive_FrozenBrowser_DoesNotDelayTheSender(t *testing.T) {
+	hub := realtime.NewHub()
+	board, user := uuid.New(), uuid.New()
+	_, conn := liveConn(t, hub, user, nil) // never reads
+	hub.Join(board, conn)
+
+	big := []byte(strings.Repeat("x", 1<<20)) // fills the network buffers, then the send buffer
+	start := time.Now()
+	for range 60 {
+		hub.Broadcast(board, big)
+	}
+	assert.Less(t, time.Since(start), time.Second)
+	assert.Eventually(t, func() bool { return len(hub.ActiveUsers(board)) == 0 }, 8*time.Second, 10*time.Millisecond)
+}
+
+func TestLive_TabClosesDuringJoin_ServerSurvives(t *testing.T) {
+	h, hub, access, userRepo := newTestWSHandler(t)
+	board := uuid.New()
+	access.EXPECT().CheckViewAccess(mock.Anything, board, mock.Anything).Return(&common.BoardAccess{}, nil)
+	userRepo.EXPECT().GetByIds(mock.Anything, mock.Anything).
+		RunAndReturn(func(context.Context, []uuid.UUID) (map[uuid.UUID]*entity.User, error) {
+			time.Sleep(50 * time.Millisecond) // the tab closes during this lookup
+			return map[uuid.UUID]*entity.User{}, nil
+		})
+	browser, conn := liveConn(t, hub, uuid.New(), h.handleMessage)
+
+	join := []byte(`{"type":"JOIN_BOARD","board_id":"` + board.String() + `"}`)
+	require.NoError(t, browser.Write(context.Background(), websocket.MessageText, join))
+	require.Eventually(t, func() bool { return len(hub.ActiveUsers(board)) == 1 }, 2*time.Second, time.Millisecond)
+	_ = browser.CloseNow()
+	for range 20 {
+		hub.Broadcast(board, []byte(`{}`)) // the first write to the dead socket starts the teardown
+		time.Sleep(5 * time.Millisecond)
+	}
+	<-conn.Done()
+	assert.Empty(t, hub.ActiveUsers(board))
+}
+
+func TestLive_RemovedBetweenCheckAndJoin_IsTakenOut(t *testing.T) {
+	h, hub, access, userRepo := newTestWSHandler(t)
+	b := broadcast.NewHubBroadcaster(hub)
+	board, user := uuid.New(), uuid.New()
+	access.EXPECT().CheckViewAccess(mock.Anything, board, user).
+		RunAndReturn(func(context.Context, uuid.UUID, uuid.UUID) (*common.BoardAccess, error) {
+			b.EvictUser(board, user, common.EvictReasonRemoved) // finds nobody: not in the room yet
+			return &common.BoardAccess{}, nil
+		}).Once()
+	access.EXPECT().CheckViewAccess(mock.Anything, board, user).Return(nil, domain.ErrBoardNotFound).Once()
+	allowAnyGetByIds(userRepo) // USER_JOINED
+	_, conn := liveConn(t, hub, user, nil)
+
+	h.handleJoin(context.Background(), conn, board)
+
+	assert.Empty(t, hub.ActiveUsers(board))
+}
--- a/collabotask-backend/internal/realtime/broadcast/broadcaster_evict_test.go
+++ b/collabotask-backend/internal/realtime/broadcast/broadcaster_evict_test.go
@@ -71,7 +71,7 @@ func (s *stubSocket) frameTypes(t *testing.T) []string {
 }
 
 // A non-silent reason sends one targeted ACCESS_REVOKED per board the user is in,
-// before the hub tears the connection down.
+// before the hub takes them out of the rooms.
 func TestEvictUserFromRooms_NonSilent_SendsAccessRevokedPerBoard(t *testing.T) {
 	ctx := context.Background()
 	h := realtime.NewHub()
@@ -114,11 +114,6 @@ func TestEvictUserFromRooms_Silent_NoAccessRevoked(t *testing.T) {
 
 	b.EvictUserFromRooms(userID, []uuid.UUID{board1, board2}, common.EvictReasonSilent)
 
-	// Wait for teardown; a silent eviction still closes the connection.
-	select {
-	case <-c.Done():
-	case <-time.After(2 * time.Second):
-		t.Fatal("timed out waiting for connection teardown")
-	}
+	assert.Empty(t, h.ActiveUsers(board1))
 	assert.Equal(t, 0, s.writtenCount(), "silent eviction must not send ACCESS_REVOKED")
 }
--- a/collabotask-backend/internal/realtime/hub_test.go
+++ b/collabotask-backend/internal/realtime/hub_test.go
@@ -438,9 +438,11 @@ func TestTeardown_DoubleTeardown_IsNoop(t *testing.T) {
 	fs, c := registerConn(ctx, h, userID)
 	h.Join(boardID, c)
 
-	// Trigger two teardown paths concurrently: disconnect (readPump) + EvictUser.
+	// Trigger two teardown paths concurrently: disconnect (readPump) + the slow-consumer drop.
+	for i := 0; i < 40; i++ {
+		h.Broadcast(boardID, []byte(`x`))
+	}
 	fs.disconnect()
-	h.EvictUser(boardID, userID, "test")
 	fs.waitClosed(t)
 
 	// sync.Once must guarantee Close is called exactly once.
@@ -452,47 +454,31 @@ func TestTeardown_DoubleTeardown_IsNoop(t *testing.T) {
 // Slice 5 — Eviction primitives
 // ---------------------------------------------------------------------------
 
-func TestEvictUser_TearsDownUserConns_InBoard(t *testing.T) {
+func TestEvictUser_LeavesTheRoom_ConnStaysOpen(t *testing.T) {
 	ctx := context.Background()
-	h, _ := newHub(t)
-	boardID := uuid.New()
+	h, rec := newHub(t)
+	board, other := uuid.New(), uuid.New()
 	victim, bystander := uuid.New(), uuid.New()
 
 	fsV, cV := registerConn(ctx, h, victim)
 	fsB, cB := registerConn(ctx, h, bystander)
-	defer fsV.disconnect() // unblock readPump after eviction teardown
+	defer fsV.disconnect()
 	defer fsB.disconnect()
 
-	h.Join(boardID, cV)
-	h.Join(boardID, cB)
-
-	h.EvictUser(boardID, victim, "access revoked")
-	fsV.waitClosed(t)
-
-	assert.ElementsMatch(t, []uuid.UUID{bystander}, h.ActiveUsers(boardID))
-	assert.Equal(t, []string{"access revoked"}, fsV.closedReasons())
-	assert.Empty(t, fsB.closedReasons(), "bystander must not be closed")
-}
-
-func TestEvictUser_OtherBoardsUnaffected(t *testing.T) {
-	ctx := context.Background()
-	h, _ := newHub(t)
-	board1, board2 := uuid.New(), uuid.New()
-	userID := uuid.New()
-
-	fs1, c1 := registerConn(ctx, h, userID)
-	fs2, c2 := registerConn(ctx, h, userID)
-	defer fs1.disconnect()
-	defer fs2.disconnect()
+	h.Join(board, cV)
+	h.Join(other, cV)
+	h.Join(board, cB)
+	rec.reset()
 
-	h.Join(board1, c1)
-	h.Join(board2, c2)
+	h.EvictUser(board, victim)
 
-	h.EvictUser(board1, userID, "removed")
-	fs1.waitClosed(t)
+	assert.ElementsMatch(t, []uuid.UUID{bystander}, h.ActiveUsers(board))
+	assert.Equal(t, []presenceEvent{{board, victim, realtime.PresenceLeft}}, rec.snapshot())
 
-	assert.ElementsMatch(t, []uuid.UUID{userID}, h.ActiveUsers(board2))
-	assert.Empty(t, fs2.closedReasons(), "board2 conn must not be closed")
+	// The same connection still serves the other board.
+	h.Broadcast(other, []byte(`x`))
+	require.Eventually(t, func() bool { return len(fsV.writtenMsgs()) == 1 }, 2*time.Second, 5*time.Millisecond)
+	assert.Empty(t, fsV.closedReasons())
 }
 
 func TestEvictExcept_EvictsOnlyNonAllowed(t *testing.T) {
@@ -509,37 +495,56 @@ func TestEvictExcept_EvictsOnlyNonAllowed(t *testing.T) {
 	h.Join(boardID, cA)
 	h.Join(boardID, cE)
 
-	h.EvictExcept(boardID, []uuid.UUID{allowed}, "board went private")
-	fsE.waitClosed(t)
+	h.EvictExcept(boardID, []uuid.UUID{allowed})
 
 	assert.ElementsMatch(t, []uuid.UUID{allowed}, h.ActiveUsers(boardID))
-	assert.Empty(t, fsA.closedReasons(), "allowed conn must not be closed")
 }
 
 func TestEvictUserFromRooms_EvictsAcrossBoards(t *testing.T) {
 	ctx := context.Background()
 	h, _ := newHub(t)
 	board1, board2, board3 := uuid.New(), uuid.New(), uuid.New()
-	victim, bystander := uuid.New(), uuid.New()
-
-	fsV1, cV1 := registerConn(ctx, h, victim)
-	fsV2, cV2 := registerConn(ctx, h, victim)
-	fsB, cB := registerConn(ctx, h, bystander)
-	defer fsV1.disconnect()
-	defer fsV2.disconnect()
-	defer fsB.disconnect()
+	victim := uuid.New()
 
-	h.Join(board1, cV1)
-	h.Join(board2, cV2)
-	h.Join(board3, cB)
+	fs, c := registerConn(ctx, h, victim)
+	defer fs.disconnect()
+	for _, b := range []uuid.UUID{board1, board2, board3} {
+		h.Join(b, c)
+	}
 
-	h.EvictUserFromRooms(victim, []uuid.UUID{board1, board2}, "workspace removed")
-	fsV1.waitClosed(t)
-	fsV2.waitClosed(t)
+	h.EvictUserFromRooms(victim, []uuid.UUID{board1, board2})
 
 	assert.Empty(t, h.ActiveUsers(board1))
 	assert.Empty(t, h.ActiveUsers(board2))
-	assert.ElementsMatch(t, []uuid.UUID{bystander}, h.ActiveUsers(board3))
+	assert.ElementsMatch(t, []uuid.UUID{victim}, h.ActiveUsers(board3))
+}
+
+func TestJoin_ClosedConn_JoinsNothing(t *testing.T) {
+	h, _ := newHub(t)
+	boardID := uuid.New()
+	fs, c := registerConn(context.Background(), h, uuid.New())
+	fs.disconnect()
+	<-c.Done()
+
+	assert.Nil(t, h.Join(boardID, c))
+	assert.Empty(t, h.ActiveUsers(boardID))
+	c.Send([]byte(`x`)) // must not panic
+}
+
+func TestLeave_NotInRoom_FiresNoPresence(t *testing.T) {
+	ctx := context.Background()
+	h, rec := newHub(t)
+	boardID := uuid.New()
+	fsIn, cIn := registerConn(ctx, h, uuid.New())
+	fsOut, cOut := registerConn(ctx, h, uuid.New())
+	defer fsIn.disconnect()
+	defer fsOut.disconnect()
+	h.Join(boardID, cIn)
+	rec.reset()
+
+	h.Leave(boardID, cOut)
+
+	assert.Empty(t, rec.snapshot())
 }
 
 // ---------------------------------------------------------------------------
```
</details>

**Expect:** someone removed from a board gets `ACCESS_REVOKED` and can open another board on the same connection.

**Check:**
```sh
go test -race -count=3 ./internal/realtime/... ./internal/delivery/http/handler/
```

**Commit:** `fix(realtime): keep the connection open when access is lost`

---

## Step 4 — Item 14: every live message is `{type, payload}`

**Why:** see *Two things found while testing this plan*. With one shape, the app reads every message the same way, and a `JOIN_BOARD` written from the SRS works.

**How:**
1. **`message.go`:** the data of the five messages moves into a `Payload`. The fields themselves don't change.
2. **`ws_handler.go`:** read and fill `Payload`.

```diff
--- a/collabotask-backend/internal/delivery/http/handler/ws_handler.go
+++ b/collabotask-backend/internal/delivery/http/handler/ws_handler.go
@@ -90,9 +90,9 @@ func (h *WSHandler) handleMessage(ctx context.Context, conn *realtime.Conn, data
 	}
 	switch msg.Type {
 	case realtime.MsgTypeJoinBoard:
-		h.handleJoin(ctx, conn, msg.BoardID)
+		h.handleJoin(ctx, conn, msg.Payload.BoardID)
 	case realtime.MsgTypeLeaveBoard:
-		h.handleLeave(conn, msg.BoardID)
+		h.handleLeave(conn, msg.Payload.BoardID)
 	}
 }
 
@@ -122,8 +122,7 @@ func (h *WSHandler) handleJoin(ctx context.Context, conn *realtime.Conn, boardID
 	users := h.enrichUsers(ctx, snapshot)
 	frame, _ := json.Marshal(realtime.ActiveUsersFrame{
 		Type:    realtime.FrameTypeActiveUsers,
-		BoardID: boardID,
-		Users:   users,
+		Payload: realtime.ActiveUsersPayload{BoardID: boardID, Users: users},
 	})
 	conn.Send(frame) // send ACTIVE_USERS to the joining conn only
 }
@@ -152,8 +151,7 @@ func (h *WSHandler) onPresence(boardID, userID uuid.UUID, kind realtime.Presence
 		user := h.enrichSingleUser(ctx, userID)
 		frame, _ := json.Marshal(realtime.UserJoinedFrame{
 			Type:    realtime.FrameTypeUserJoined,
-			BoardID: boardID,
-			User:    user,
+			Payload: realtime.UserJoinedPayload{BoardID: boardID, User: user},
 		})
 		h.hub.Broadcast(boardID, frame)
 
@@ -161,8 +159,7 @@ func (h *WSHandler) onPresence(boardID, userID uuid.UUID, kind realtime.Presence
 		// USER_LEFT stays thin — removal keys on user_id; no profile needed (ADR-014).
 		frame, _ := json.Marshal(realtime.UserLeftFrame{
 			Type:    realtime.FrameTypeUserLeft,
-			BoardID: boardID,
-			UserID:  userID,
+			Payload: realtime.UserLeftPayload{BoardID: boardID, UserID: userID},
 		})
 		h.hub.Broadcast(boardID, frame)
 	}
--- a/collabotask-backend/internal/realtime/message.go
+++ b/collabotask-backend/internal/realtime/message.go
@@ -31,25 +31,39 @@ type PresenceUser struct {
 	AvatarURL *string   `json:"avatar_url"`
 }
 
-// IncomingMessage is the minimal envelope for client → server frames.
-// Unmarshal only; validate BoardID before acting.
+// Every frame, in and out, is {type, payload} (SRS §5).
+
+// IncomingMessage is the envelope for client → server frames.
+// Unmarshal only; validate Payload.BoardID before acting.
 type IncomingMessage struct {
-	Type    MsgType   `json:"type"`
+	Type    MsgType         `json:"type"`
+	Payload IncomingPayload `json:"payload"`
+}
+
+type IncomingPayload struct {
 	BoardID uuid.UUID `json:"board_id"`
 }
 
 // ActiveUsersFrame is sent to the joining conn only on JOIN_BOARD success.
-// Users carries the enriched profiles of every connected user in the room.
 type ActiveUsersFrame struct {
-	Type    FrameType      `json:"type"`
+	Type    FrameType          `json:"type"`
+	Payload ActiveUsersPayload `json:"payload"`
+}
+
+// ActiveUsersPayload carries the enriched profiles of every connected user in the room.
+type ActiveUsersPayload struct {
 	BoardID uuid.UUID      `json:"board_id"`
 	Users   []PresenceUser `json:"users"`
 }
 
 // UserJoinedFrame is broadcast to the room on a 0→1 presence edge.
-// User carries the enriched profile of the joining user (ADR-014).
 type UserJoinedFrame struct {
-	Type    FrameType    `json:"type"`
+	Type    FrameType         `json:"type"`
+	Payload UserJoinedPayload `json:"payload"`
+}
+
+// UserJoinedPayload carries the enriched profile of the joining user (ADR-014).
+type UserJoinedPayload struct {
 	BoardID uuid.UUID    `json:"board_id"`
 	User    PresenceUser `json:"user"`
 }
@@ -57,7 +71,11 @@ type UserJoinedFrame struct {
 // UserLeftFrame is broadcast to the room on a 1→0 presence edge.
 // Stays thin — removal keys on user_id; no profile needed to drop an avatar.
 type UserLeftFrame struct {
-	Type    FrameType `json:"type"`
+	Type    FrameType       `json:"type"`
+	Payload UserLeftPayload `json:"payload"`
+}
+
+type UserLeftPayload struct {
 	BoardID uuid.UUID `json:"board_id"`
 	UserID  uuid.UUID `json:"user_id"`
 }
```

**Tests:** the new `message_test.go` compares the exact JSON. The other tests read the messages through the same Go types, so they can't notice a wrong shape. In `ws_handler_test.go`, the edits are all the same: `frame.Users` becomes `frame.Payload.Users`, and so on.

<details><summary>Test code</summary>

```diff
--- a/collabotask-backend/internal/delivery/http/handler/ws_handler_test.go
+++ b/collabotask-backend/internal/delivery/http/handler/ws_handler_test.go
@@ -133,7 +133,7 @@ func findFrameByType(msgs [][]byte, wantType realtime.FrameType) []byte {
 func findUserLeftFrameByUserID(msgs [][]byte, want uuid.UUID) *realtime.UserLeftFrame {
 	for _, raw := range msgs {
 		var f realtime.UserLeftFrame
-		if json.Unmarshal(raw, &f) == nil && f.UserID == want {
+		if json.Unmarshal(raw, &f) == nil && f.Payload.UserID == want {
 			return &f
 		}
 	}
@@ -144,7 +144,7 @@ func findUserLeftFrameByUserID(msgs [][]byte, want uuid.UUID) *realtime.UserLeft
 func findUserJoinedFrameByUserID(msgs [][]byte, want uuid.UUID) *realtime.UserJoinedFrame {
 	for _, raw := range msgs {
 		var f realtime.UserJoinedFrame
-		if json.Unmarshal(raw, &f) == nil && f.Type == realtime.FrameTypeUserJoined && f.User.ID == want {
+		if json.Unmarshal(raw, &f) == nil && f.Type == realtime.FrameTypeUserJoined && f.Payload.User.ID == want {
 			return &f
 		}
 	}
@@ -175,8 +175,8 @@ func TestHandleMessage_UnknownType_Discards(t *testing.T) {
 	defer ss.disconnect()
 
 	msg, _ := json.Marshal(map[string]any{
-		"type":     "UNKNOWN_OP",
-		"board_id": uuid.New().String(),
+		"type":    "UNKNOWN_OP",
+		"payload": map[string]any{"board_id": uuid.New().String()},
 	})
 	// Unknown type falls through the switch with no enqueue — synchronous discard.
 	h.handleMessage(ctx, conn, msg)
@@ -243,12 +243,12 @@ func TestHandleJoin_AccessGranted_SendsRichActiveUsers(t *testing.T) {
 
 	var frame realtime.ActiveUsersFrame
 	require.NoError(t, json.Unmarshal(raw, &frame))
-	assert.Equal(t, boardID, frame.BoardID)
-	require.Len(t, frame.Users, 1)
-	assert.Equal(t, userID, frame.Users[0].ID)
-	assert.Equal(t, "Alice", frame.Users[0].Name)
-	require.NotNil(t, frame.Users[0].AvatarURL)
-	assert.Equal(t, avatarURL, *frame.Users[0].AvatarURL)
+	assert.Equal(t, boardID, frame.Payload.BoardID)
+	require.Len(t, frame.Payload.Users, 1)
+	assert.Equal(t, userID, frame.Payload.Users[0].ID)
+	assert.Equal(t, "Alice", frame.Payload.Users[0].Name)
+	require.NotNil(t, frame.Payload.Users[0].AvatarURL)
+	assert.Equal(t, avatarURL, *frame.Payload.Users[0].AvatarURL)
 }
 
 // TestHandleJoin_MultiUserRoom_RichActiveUsers verifies that ACTIVE_USERS carries
@@ -298,11 +298,11 @@ func TestHandleJoin_MultiUserRoom_RichActiveUsers(t *testing.T) {
 
 	var frame realtime.ActiveUsersFrame
 	require.NoError(t, json.Unmarshal(raw, &frame))
-	assert.Equal(t, boardID, frame.BoardID)
-	assert.Len(t, frame.Users, 2, "ACTIVE_USERS must include all connected users")
+	assert.Equal(t, boardID, frame.Payload.BoardID)
+	assert.Len(t, frame.Payload.Users, 2, "ACTIVE_USERS must include all connected users")
 
 	byID := make(map[uuid.UUID]realtime.PresenceUser)
-	for _, u := range frame.Users {
+	for _, u := range frame.Payload.Users {
 		byID[u.ID] = u
 	}
 	assert.Equal(t, "Alice", byID[aliceID].Name)
@@ -403,15 +403,15 @@ func TestOnPresence_Joined_BroadcastsRichUserJoined(t *testing.T) {
 	f := findUserJoinedFrameByUserID(lss.msgs(), userID)
 	require.NotNil(t, f, "USER_JOINED frame for userID not found")
 	assert.Equal(t, realtime.FrameTypeUserJoined, f.Type)
-	assert.Equal(t, boardID, f.BoardID)
-	assert.Equal(t, userID, f.User.ID)
-	assert.Equal(t, "Bob", f.User.Name)
-	require.NotNil(t, f.User.AvatarURL)
-	assert.Equal(t, avatarURL, *f.User.AvatarURL)
+	assert.Equal(t, boardID, f.Payload.BoardID)
+	assert.Equal(t, userID, f.Payload.User.ID)
+	assert.Equal(t, "Bob", f.Payload.User.Name)
+	require.NotNil(t, f.Payload.User.AvatarURL)
+	assert.Equal(t, avatarURL, *f.Payload.User.AvatarURL)
 }
 
 // TestOnPresence_Left_BroadcastsThinUserLeft verifies that a 1→0 presence edge
-// emits a USER_LEFT frame carrying only {type, board_id, user_id} — no profile lookup.
+// emits a USER_LEFT frame carrying only board_id and user_id — no profile lookup.
 // Any unexpected GetByIds call would cause testify/mock to panic, acting as the
 // regression guard that USER_LEFT stays thin.
 func TestOnPresence_Left_BroadcastsThinUserLeft(t *testing.T) {
@@ -436,8 +436,8 @@ func TestOnPresence_Left_BroadcastsThinUserLeft(t *testing.T) {
 	f := findUserLeftFrameByUserID(lss.msgs(), userID)
 	require.NotNil(t, f, "USER_LEFT frame for userID not found")
 	assert.Equal(t, realtime.FrameTypeUserLeft, f.Type)
-	assert.Equal(t, boardID, f.BoardID)
-	assert.Equal(t, userID, f.UserID, "USER_LEFT must carry only user_id (thin frame)")
+	assert.Equal(t, boardID, f.Payload.BoardID)
+	assert.Equal(t, userID, f.Payload.UserID, "USER_LEFT must carry only user_id (thin frame)")
 }
 
 // ---------------------------------------------------------------------------
@@ -476,9 +476,9 @@ func TestHandleJoin_WatcherNotInRoster_GetsEnrichedFrame(t *testing.T) {
 
 	var frame realtime.ActiveUsersFrame
 	require.NoError(t, json.Unmarshal(raw, &frame))
-	require.Len(t, frame.Users, 1)
-	assert.Equal(t, watcherID, frame.Users[0].ID)
-	assert.Equal(t, "Watcher", frame.Users[0].Name)
+	require.Len(t, frame.Payload.Users, 1)
+	assert.Equal(t, watcherID, frame.Payload.Users[0].ID)
+	assert.Equal(t, "Watcher", frame.Payload.Users[0].Name)
 }
 
 // ---------------------------------------------------------------------------
@@ -518,10 +518,10 @@ func TestEnrichUsers_GetByIdsError_FrameStillSent(t *testing.T) {
 
 	var frame realtime.ActiveUsersFrame
 	require.NoError(t, json.Unmarshal(raw, &frame))
-	assert.Equal(t, boardID, frame.BoardID)
+	assert.Equal(t, boardID, frame.Payload.BoardID)
 	// Degraded: frame still contains the user, with ID only (name="" avatar=nil).
-	require.Len(t, frame.Users, 1)
-	assert.Equal(t, userID, frame.Users[0].ID)
+	require.Len(t, frame.Payload.Users, 1)
+	assert.Equal(t, userID, frame.Payload.Users[0].ID)
 }
 
 // TestEnrichSingleUser_GetByIdsError_JoinFrameStillSent verifies that when GetByIds
@@ -551,9 +551,9 @@ func TestEnrichSingleUser_GetByIdsError_JoinFrameStillSent(t *testing.T) {
 
 	f := findUserJoinedFrameByUserID(lss.msgs(), userID)
 	require.NotNil(t, f, "USER_JOINED frame must be sent even when enrichment fails")
-	assert.Equal(t, userID, f.User.ID)
-	assert.Equal(t, "", f.User.Name, "degraded frame has empty name")
-	assert.Nil(t, f.User.AvatarURL, "degraded frame has nil avatar")
+	assert.Equal(t, userID, f.Payload.User.ID)
+	assert.Equal(t, "", f.Payload.User.Name, "degraded frame has empty name")
+	assert.Nil(t, f.Payload.User.AvatarURL, "degraded frame has nil avatar")
 }
 
 // TestEnrichUsers_PartialMap_MissingEntrySkipped verifies that when GetByIds returns
@@ -603,8 +603,8 @@ func TestEnrichUsers_PartialMap_MissingEntrySkipped(t *testing.T) {
 	var frame realtime.ActiveUsersFrame
 	require.NoError(t, json.Unmarshal(raw, &frame))
 	// Bob's entry is skipped (missing from map) — only Alice is returned.
-	assert.Len(t, frame.Users, 1)
-	assert.Equal(t, aliceID, frame.Users[0].ID)
+	assert.Len(t, frame.Payload.Users, 1)
+	assert.Equal(t, aliceID, frame.Payload.Users[0].ID)
 }
 
 // ---------------------------------------------------------------------------
@@ -666,7 +666,7 @@ func TestServeWS_DisconnectEOF_RemovesConnAndBroadcastsUserLeft(t *testing.T) {
 	f := findUserLeftFrameByUserID(watcherSock.msgs(), leaver)
 	require.NotNil(t, f)
 	assert.Equal(t, realtime.FrameTypeUserLeft, f.Type, "leaver's presence frame must be USER_LEFT")
-	assert.Equal(t, boardID, f.BoardID)
+	assert.Equal(t, boardID, f.Payload.BoardID)
 
 	// 3. Leaver's Done() is closed — the contract that unblocks ServeWS.
 	select {
--- a/collabotask-backend/internal/delivery/http/handler/ws_live_test.go
+++ b/collabotask-backend/internal/delivery/http/handler/ws_live_test.go
@@ -102,7 +102,7 @@ func TestLive_TabClosesDuringJoin_ServerSurvives(t *testing.T) {
 		})
 	browser, conn := liveConn(t, hub, uuid.New(), h.handleMessage)
 
-	join := []byte(`{"type":"JOIN_BOARD","board_id":"` + board.String() + `"}`)
+	join := []byte(`{"type":"JOIN_BOARD","payload":{"board_id":"` + board.String() + `"}}`)
 	require.NoError(t, browser.Write(context.Background(), websocket.MessageText, join))
 	require.Eventually(t, func() bool { return len(hub.ActiveUsers(board)) == 1 }, 2*time.Second, time.Millisecond)
 	_ = browser.CloseNow()
--- a/collabotask-backend/internal/delivery/http/handler/ws_upgrade_test.go
+++ b/collabotask-backend/internal/delivery/http/handler/ws_upgrade_test.go
@@ -39,7 +39,10 @@ func TestServeWS_RealClient_JoinsABoard(t *testing.T) {
 	require.NoError(t, err)
 	defer client.CloseNow()
 
-	join, err := json.Marshal(realtime.IncomingMessage{Type: realtime.MsgTypeJoinBoard, BoardID: boardID})
+	join, err := json.Marshal(realtime.IncomingMessage{
+		Type:    realtime.MsgTypeJoinBoard,
+		Payload: realtime.IncomingPayload{BoardID: boardID},
+	})
 	require.NoError(t, err)
 	require.NoError(t, client.Write(ctx, websocket.MessageText, join))
 	for {
--- /dev/null
+++ b/collabotask-backend/internal/realtime/message_test.go
@@ -0,0 +1,42 @@
+package realtime
+
+import (
+	"encoding/json"
+	"testing"
+
+	"github.com/google/uuid"
+	"github.com/stretchr/testify/assert"
+	"github.com/stretchr/testify/require"
+)
+
+// The exact JSON the app sends and reads (SRS §5). The other tests go through these same
+// structs, so they would not notice a wrong shape.
+func TestFrames_AreTypeAndPayload(t *testing.T) {
+	board := uuid.MustParse("11111111-1111-1111-1111-111111111111")
+	user := uuid.MustParse("22222222-2222-2222-2222-222222222222")
+	budi := PresenceUser{ID: user, Name: "Budi"}
+	const boardJSON = `"board_id":"11111111-1111-1111-1111-111111111111"`
+	const budiJSON = `{"id":"22222222-2222-2222-2222-222222222222","name":"Budi","avatar_url":null}`
+
+	for want, frame := range map[string]any{
+		`{"type":"ACTIVE_USERS","payload":{` + boardJSON + `,"users":[` + budiJSON + `]}}`: ActiveUsersFrame{
+			Type: FrameTypeActiveUsers, Payload: ActiveUsersPayload{BoardID: board, Users: []PresenceUser{budi}},
+		},
+		`{"type":"USER_JOINED","payload":{` + boardJSON + `,"user":` + budiJSON + `}}`: UserJoinedFrame{
+			Type: FrameTypeUserJoined, Payload: UserJoinedPayload{BoardID: board, User: budi},
+		},
+		`{"type":"USER_LEFT","payload":{` + boardJSON + `,"user_id":"22222222-2222-2222-2222-222222222222"}}`: UserLeftFrame{
+			Type: FrameTypeUserLeft, Payload: UserLeftPayload{BoardID: board, UserID: user},
+		},
+	} {
+		got, err := json.Marshal(frame)
+		require.NoError(t, err)
+		assert.JSONEq(t, want, string(got))
+	}
+
+	for _, msgType := range []MsgType{MsgTypeJoinBoard, MsgTypeLeaveBoard} {
+		var in IncomingMessage
+		require.NoError(t, json.Unmarshal([]byte(`{"type":"`+string(msgType)+`","payload":{`+boardJSON+`}}`), &in))
+		assert.Equal(t, IncomingMessage{Type: msgType, Payload: IncomingPayload{BoardID: board}}, in)
+	}
+}
```
</details>

**Expect:** `{"type":"USER_LEFT","payload":{"board_id":"…","user_id":"…"}}`, and the same pattern for the others. The old flat `JOIN_BOARD` no longer works; nothing sends it.

**Check:** `go test -race ./internal/realtime/... ./internal/delivery/http/handler/`

**Commit:** `fix(realtime): put every message's data in payload`

---

## Step 5 — Item 11: honest errors

**Why:** a 500 sends the raw error to the browser, which can name the database's host and user, while the server's log has only the status. And Login says *invalid credentials* when the database is down.

**How:**
1. **`domain_mapper.go`, `http_response.go`:** an unknown error answers *Internal server error*.
2. **`usecase_error.go`:** the real error is logged with the method and path. All 31 usecase calls in the handlers go through this function, so this is the only place.
3. **`recover.go`:** a crash is logged with the method, the path and where it happened.
4. **`login.go`:** only `ErrUserNotFound` means *invalid credentials*.

```diff
--- a/collabotask-backend/internal/delivery/http/errors/domain_mapper.go
+++ b/collabotask-backend/internal/delivery/http/errors/domain_mapper.go
@@ -54,6 +54,6 @@ func MapDomainError(err error) *AppError {
 		errors.Is(err, domain.ErrLastAdminCannotLeave):
 		return NewAppError(http.StatusConflict, ErrCodeConflict, err.Error())
 	default:
-		return NewAppError(http.StatusInternalServerError, ErrCodeInternal, err.Error())
+		return NewAppError(http.StatusInternalServerError, ErrCodeInternal, "Internal server error")
 	}
 }
--- a/collabotask-backend/internal/delivery/http/helper/usecase_error.go
+++ b/collabotask-backend/internal/delivery/http/helper/usecase_error.go
@@ -4,9 +4,11 @@ import (
 	apperrors "collabotask/internal/delivery/http/errors"
 	"collabotask/internal/delivery/http/response"
 	"errors"
+	"net/http"
 
 	"github.com/gin-gonic/gin"
 	"github.com/go-playground/validator/v10"
+	"github.com/rs/zerolog/log"
 )
 
 func HandleUseCaseError(ctx *gin.Context, err error) {
@@ -16,5 +18,13 @@ func HandleUseCaseError(ctx *gin.Context, err error) {
 		return
 	}
 
-	response.GenerateErrorResponse(ctx, apperrors.MapDomainError(err))
+	appErr := apperrors.MapDomainError(err)
+	if appErr.StatusCode == http.StatusInternalServerError {
+		// The client gets no detail, so the log is the only place it is kept.
+		log.Error().Err(err).
+			Str("method", ctx.Request.Method).
+			Str("path", ctx.Request.URL.Path).
+			Msg("request failed")
+	}
+	response.GenerateErrorResponse(ctx, appErr)
 }
--- a/collabotask-backend/internal/delivery/http/middleware/recover.go
+++ b/collabotask-backend/internal/delivery/http/middleware/recover.go
@@ -3,6 +3,7 @@ package middleware
 import (
 	"fmt"
 	"net/http"
+	"runtime/debug"
 
 	apperrors "collabotask/internal/delivery/http/errors"
 	"collabotask/internal/delivery/http/response"
@@ -15,7 +16,11 @@ func Recover(log *logger.Logger) gin.HandlerFunc {
 	return func(c *gin.Context) {
 		defer func() {
 			if r := recover(); r != nil {
-				log.ErrorWithErr("panic recovered", fmt.Errorf("%v", r))
+				log.WithFields(map[string]any{
+					"method": c.Request.Method,
+					"path":   c.Request.URL.Path,
+					"stack":  string(debug.Stack()),
+				}).ErrorWithErr("panic recovered", fmt.Errorf("%v", r))
 				response.GenerateErrorResponse(c, apperrors.NewAppError(http.StatusInternalServerError, apperrors.ErrCodeInternal, "Internal server error"))
 				c.Abort()
 			}
--- a/collabotask-backend/internal/delivery/http/response/http_response.go
+++ b/collabotask-backend/internal/delivery/http/response/http_response.go
@@ -56,7 +56,7 @@ func GenerateErrorResponse(c *gin.Context, err error) {
 		Message:    "Internal server error",
 		Error: &APIError{
 			Code:    errors.ErrCodeInternal,
-			Message: err.Error(),
+			Message: "Internal server error",
 		},
 	})
 }
--- a/collabotask-backend/internal/usecase/auth/login.go
+++ b/collabotask-backend/internal/usecase/auth/login.go
@@ -3,6 +3,7 @@ package auth
 import (
 	"collabotask/internal/domain"
 	"context"
+	"errors"
 	"fmt"
 )
 
@@ -12,9 +13,12 @@ func (u *AuthUseCase) Login(ctx context.Context, input LoginInput) (*LoginOutput
 	}
 
 	user, err := u.userRepo.GetByEmail(ctx, normalizeEmail(input.Email))
-	if err != nil {
+	if errors.Is(err, domain.ErrUserNotFound) {
 		return nil, domain.ErrInvalidCredentials
 	}
+	if err != nil {
+		return nil, fmt.Errorf("failed to get user: %w", err)
+	}
 	if user == nil {
 		return nil, domain.ErrInvalidCredentials
 	}
```

<details><summary>Test code</summary>

```diff
--- /dev/null
+++ b/collabotask-backend/internal/delivery/http/helper/usecase_error_test.go
@@ -0,0 +1,47 @@
+package helper_test
+
+import (
+	"bytes"
+	"errors"
+	"fmt"
+	"net/http"
+	"net/http/httptest"
+	"testing"
+
+	"github.com/gin-gonic/gin"
+	"github.com/rs/zerolog"
+	"github.com/rs/zerolog/log"
+	"github.com/stretchr/testify/assert"
+
+	"collabotask/internal/delivery/http/helper"
+	"collabotask/internal/domain"
+)
+
+// Not parallel: it swaps the global logger.
+func TestHandleUseCaseError_500_HidesTheDetailAndLogsIt(t *testing.T) {
+	var logged bytes.Buffer
+	old := log.Logger
+	log.Logger = zerolog.New(&logged)
+	defer func() { log.Logger = old }()
+
+	respond := func(err error) *httptest.ResponseRecorder {
+		w := httptest.NewRecorder()
+		c, _ := gin.CreateTestContext(w)
+		c.Request = httptest.NewRequest(http.MethodPost, "/api/v1/auth/register", nil)
+		helper.HandleUseCaseError(c, err)
+		return w
+	}
+
+	w := respond(fmt.Errorf("failed to check email: %w", errors.New("dial host=db")))
+	assert.Equal(t, http.StatusInternalServerError, w.Code)
+	assert.Contains(t, w.Body.String(), "Internal server error")
+	assert.NotContains(t, w.Body.String(), "host=db")
+	assert.Contains(t, logged.String(), "host=db")
+	assert.Contains(t, logged.String(), "/api/v1/auth/register")
+
+	logged.Reset()
+	w = respond(domain.ErrEmailAlreadyExists)
+	assert.Equal(t, http.StatusConflict, w.Code)
+	assert.Contains(t, w.Body.String(), "email already exists")
+	assert.Empty(t, logged.String(), "an expected error is not logged")
+}
--- a/collabotask-backend/internal/usecase/auth/login_test.go
+++ b/collabotask-backend/internal/usecase/auth/login_test.go
@@ -54,13 +54,21 @@ func TestLogin(t *testing.T) {
 			wantErrMsg: "password is required",
 		},
 		{
-			name:  "GetByEmail returns error → ErrInvalidCredentials",
+			name:  "no such account → ErrInvalidCredentials",
 			input: auth.LoginInput{Email: email, Password: password},
 			setupMocks: func(u *mocks.MockUserRepository, h *mocks.MockPasswordHasher, tk *mocks.MockTokenGenerator) {
-				u.EXPECT().GetByEmail(mock.Anything, email).Return(nil, errors.New("not found"))
+				u.EXPECT().GetByEmail(mock.Anything, email).Return(nil, domain.ErrUserNotFound)
 			},
 			wantErr: domain.ErrInvalidCredentials,
 		},
+		{
+			name:  "database down → wrapped error, not \"wrong password\"",
+			input: auth.LoginInput{Email: email, Password: password},
+			setupMocks: func(u *mocks.MockUserRepository, h *mocks.MockPasswordHasher, tk *mocks.MockTokenGenerator) {
+				u.EXPECT().GetByEmail(mock.Anything, email).Return(nil, errors.New("connection refused"))
+			},
+			wantErrMsg: "failed to get user",
+		},
 		{
 			name:  "GetByEmail returns nil user → ErrInvalidCredentials",
 			input: auth.LoginInput{Email: email, Password: password},
```
</details>

**Expect:** 4xx messages don't change. The Login page already shows *Something went wrong on our side. Try again.* for a 500.

**Check:** `go test ./internal/delivery/... ./internal/usecase/auth/`. By hand: stop the database (`docker compose stop postgres`) and log in. The answer is *Internal server error*, and the log has a `request failed` line with the real cause.

**Commit:** `fix(api): hide the detail of a 500 and log it`

---

## Step 6 — Item 9: Register's input checks answer 400

**Why:** they answer 500 today. The Register form can reach one: a name of 200 `é` is 400 bytes, so the 255 limit refuses it. An email over 255 characters gets as far as the database.

**How:**
1. **`sentinel_errors.go`, `domain_mapper.go`:** one new error, `ErrInvalidInput`, answers 400 `VALIDATION_ERROR`.
2. **`auth/util.go`:** every plain check wraps it. The name is counted in characters. The email gets a limit. The separate password-length check goes: the password rules below it already say it.

```diff
--- a/collabotask-backend/internal/delivery/http/errors/domain_mapper.go
+++ b/collabotask-backend/internal/delivery/http/errors/domain_mapper.go
@@ -36,7 +36,8 @@ func MapDomainError(err error) *AppError {
 		errors.Is(err, domain.ErrCardNotFound),
 		errors.Is(err, domain.ErrCardNotInColumn):
 		return NewAppError(http.StatusNotFound, ErrCodeNotFound, err.Error())
-	case errors.Is(err, domain.ErrConstraintViolation),
+	case errors.Is(err, domain.ErrInvalidInput),
+		errors.Is(err, domain.ErrConstraintViolation),
 		errors.Is(err, domain.ErrAtLeastOneProvided),
 		errors.Is(err, domain.ErrCannotRemoveYourself),
 		errors.Is(err, domain.ErrBoardNoMembersToInvite),
--- a/collabotask-backend/internal/domain/sentinel_errors.go
+++ b/collabotask-backend/internal/domain/sentinel_errors.go
@@ -46,6 +46,7 @@ var (
 	ErrInvalidAssigneeID = errors.New("invalid assignee id")
 
 	// Validation
+	ErrInvalidInput        = errors.New("invalid input")
 	ErrConstraintViolation = errors.New("constraint violation")
 	ErrAtLeastOneProvided  = errors.New("at least provide one of the fields")
 
--- a/collabotask-backend/internal/usecase/auth/auth_usecase.go
+++ b/collabotask-backend/internal/usecase/auth/auth_usecase.go
@@ -10,6 +10,8 @@ import (
 
 const (
 	minPasswordLen = 8
+	maxNameLen     = 255 // users.name and users.email are varchar(255)
+	maxEmailLen    = 255
 	// bcrypt's own limit, counted in bytes (SRS UC-01, ADR-064 §3).
 	maxPasswordBytes = 72
 )
--- a/collabotask-backend/internal/usecase/auth/util.go
+++ b/collabotask-backend/internal/usecase/auth/util.go
@@ -4,6 +4,7 @@ import (
 	"collabotask/internal/domain"
 	"fmt"
 	"strings"
+	"unicode/utf8"
 )
 
 func normalizeEmail(email string) string {
@@ -12,30 +13,30 @@ func normalizeEmail(email string) string {
 
 func ValidateLoginInput(input LoginInput) error {
 	if input.Email == "" {
-		return fmt.Errorf("email is required")
+		return fmt.Errorf("%w: email is required", domain.ErrInvalidInput)
 	}
 	if input.Password == "" {
-		return fmt.Errorf("password is required")
+		return fmt.Errorf("%w: password is required", domain.ErrInvalidInput)
 	}
 	return nil
 }
 
 func ValidateRegisterInput(input RegisterInput) error {
 	if input.Email == "" {
-		return fmt.Errorf("email is required")
+		return fmt.Errorf("%w: email is required", domain.ErrInvalidInput)
 	}
 	if !emailRegex.MatchString(input.Email) {
-		return fmt.Errorf("invalid email format")
+		return fmt.Errorf("%w: invalid email format", domain.ErrInvalidInput)
+	}
+	if len(input.Email) > maxEmailLen { // the regex allows ASCII only: bytes are characters
+		return fmt.Errorf("%w: email must be at most %d characters", domain.ErrInvalidInput, maxEmailLen)
 	}
 	name := strings.TrimSpace(input.Name)
 	if name == "" {
-		return fmt.Errorf("name is required")
-	}
-	if len(name) > 255 {
-		return fmt.Errorf("name must be at most 255 characters")
+		return fmt.Errorf("%w: name is required", domain.ErrInvalidInput)
 	}
-	if len(input.Password) < minPasswordLen {
-		return fmt.Errorf("password must be at least %d characters", minPasswordLen)
+	if utf8.RuneCountInString(name) > maxNameLen {
+		return fmt.Errorf("%w: name must be at most %d characters", domain.ErrInvalidInput, maxNameLen)
 	}
 	// Before the rules, so a too-long password always gets this error (bcrypt refuses it anyway).
 	if len(input.Password) > maxPasswordBytes {
```

<details><summary>Test code</summary>

```diff
--- a/collabotask-backend/internal/delivery/http/errors/domain_mapper_test.go
+++ b/collabotask-backend/internal/delivery/http/errors/domain_mapper_test.go
@@ -10,8 +10,8 @@ import (
 	"collabotask/internal/domain"
 )
 
-func TestMapDomainError_PasswordErrorsAre400(t *testing.T) {
-	for _, err := range []error{domain.ErrWeakPassword, domain.ErrPasswordTooLong} {
+func TestMapDomainError_InputErrorsAre400(t *testing.T) {
+	for _, err := range []error{domain.ErrInvalidInput, domain.ErrWeakPassword, domain.ErrPasswordTooLong} {
 		t.Run(err.Error(), func(t *testing.T) {
 			got := apperrors.MapDomainError(err)
 			assert.Equal(t, http.StatusBadRequest, got.StatusCode)
--- a/collabotask-backend/internal/usecase/auth/register_test.go
+++ b/collabotask-backend/internal/usecase/auth/register_test.go
@@ -214,3 +214,30 @@ func TestRegister(t *testing.T) {
 		})
 	}
 }
+
+func TestValidateRegisterInput_BadInputIsErrInvalidInput(t *testing.T) {
+	const password = "Password1!"
+	email := func(n int) string { return strings.Repeat("a", n-len("@example.com")) + "@example.com" }
+	tests := []struct {
+		name, email, userName, want string // want "" = accepted
+	}{
+		{"no email", "", "Budi", "email is required"},
+		{"not an email", "nope", "Budi", "invalid email format"},
+		{"email of 255", email(255), "Budi", ""},
+		{"email of 256", email(256), "Budi", "email must be at most 255 characters"},
+		{"name of spaces", "a@example.com", "   ", "name is required"},
+		{"name of 255 two-byte letters", "a@example.com", strings.Repeat("é", 255), ""},
+		{"name of 256", "a@example.com", strings.Repeat("é", 256), "name must be at most 255 characters"},
+	}
+	for _, tt := range tests {
+		t.Run(tt.name, func(t *testing.T) {
+			err := auth.ValidateRegisterInput(auth.RegisterInput{Email: tt.email, Name: tt.userName, Password: password})
+			if tt.want == "" {
+				require.NoError(t, err)
+				return
+			}
+			require.ErrorIs(t, err, domain.ErrInvalidInput)
+			require.ErrorContains(t, err, tt.want)
+		})
+	}
+}
```
</details>

**Expect:** these messages now start with `invalid input: `. The app doesn't show them: for a 400 it shows its own sentence.

**Check:** `go test ./internal/usecase/auth/ ./internal/delivery/http/errors/`

**Commit:** `fix(auth): answer 400 for bad register input`

---

## Step 7 — Item 12: a card move reads the assignee before saving

**Why:** today the card is saved, then the assignee's name is read. If that read fails, you are told the move failed and nobody else hears about it, though the card did move.

**How:** move the block above the save in `move_card.go`, reading from `card` instead of `movedCard`. Create and update already do it in this order.

```diff
--- a/collabotask-backend/internal/usecase/card/move_card.go
+++ b/collabotask-backend/internal/usecase/card/move_card.go
@@ -54,6 +54,19 @@ func (cru *CardUseCase) MoveCard(ctx context.Context, input MoveCardInput) (*Mov
 		return nil, err
 	}
 
+	// Read before the save, as create and update do: a failure here must leave nothing moved.
+	var assignee *entity.User
+	if card.AssignedTo != nil {
+		user, err := cru.userRepo.GetById(ctx, *card.AssignedTo)
+		if err != nil {
+			return nil, fmt.Errorf("failed to fetch assignee: %w", err)
+		}
+		if user == nil || user.IsEmpty() {
+			return nil, fmt.Errorf("failed to fetch assignee: %w", domain.ErrUserNotFound)
+		}
+		assignee = user
+	}
+
 	oldColumnID := card.ColumnID
 	oldPosition := card.Position
 
@@ -84,19 +97,6 @@ func (cru *CardUseCase) MoveCard(ctx context.Context, input MoveCardInput) (*Mov
 		return nil, err
 	}
 
-	var assignee *entity.User
-	if movedCard.AssignedTo != nil {
-		user, err := cru.userRepo.GetById(ctx, *movedCard.AssignedTo)
-		if err != nil {
-			return nil, fmt.Errorf("failed to fetch assignee: %w", err)
-		}
-		if user == nil || user.IsEmpty() {
-			return nil, fmt.Errorf("failed to fetch assignee: %w", domain.ErrUserNotFound)
-		}
-
-		assignee = user
-	}
-
 	if movedCard.ColumnID != oldColumnID || movedCard.Position != oldPosition {
 		cru.broadcaster.Broadcast(fromColumn.BoardID, common.CardMoved{
 			CardID:       input.CardID,
```

<details><summary>Test code</summary>

```diff
--- a/collabotask-backend/internal/usecase/card/move_card_test.go
+++ b/collabotask-backend/internal/usecase/card/move_card_test.go
@@ -26,6 +26,7 @@ func TestMoveCard(t *testing.T) {
 
 	board := &entity.Board{ID: boardID}
 	existingCard := &entity.Card{ID: cardID, ColumnID: fromColumnID}
+	assignedCard := &entity.Card{ID: cardID, ColumnID: fromColumnID, AssignedTo: ptr(assigneeID)}
 	fromColumn := &entity.Column{ID: fromColumnID, BoardID: boardID}
 	toColumn := &entity.Column{ID: toColumnID, BoardID: boardID}
 
@@ -44,13 +45,15 @@ func TestMoveCard(t *testing.T) {
 	}
 
 	// happy-path mocks up to (but not including) the Move call.
-	setupUntilMove := func(d cardTestDeps) {
-		d.cardRepo.EXPECT().GetByID(mock.Anything, cardID).Return(existingCard, nil)
+	setupUntilMoveOf := func(d cardTestDeps, c *entity.Card) {
+		d.cardRepo.EXPECT().GetByID(mock.Anything, cardID).Return(c, nil)
 		d.columnRepo.EXPECT().GetByID(mock.Anything, fromColumnID).Return(fromColumn, nil)
 		d.columnRepo.EXPECT().GetByID(mock.Anything, toColumnID).Return(toColumn, nil)
 		d.checker.EXPECT().CheckMutateAccess(mock.Anything, boardID, requesterID).Return(&common.BoardAccess{Board: board}, nil)
 	}
 
+	setupUntilMove := func(d cardTestDeps) { setupUntilMoveOf(d, existingCard) }
+
 	tests := []struct {
 		name       string
 		input      card.MoveCardInput
@@ -173,25 +176,19 @@ func TestMoveCard(t *testing.T) {
 			wantErrMsg: "db error",
 		},
 		{
-			name:  "assignee fetch fails after move → wrapped error",
+			name:  "assignee fetch fails → wrapped error, card never moved",
 			input: validInput,
 			setupMocks: func(d cardTestDeps) {
-				setupUntilMove(d)
-				d.cardRepo.EXPECT().Move(mock.Anything, cardID, fromColumnID, toColumnID, float64(1500)).Return(
-					&entity.Card{ID: cardID, ColumnID: toColumnID, AssignedTo: ptr(assigneeID)}, nil,
-				)
+				setupUntilMoveOf(d, assignedCard)
 				d.userRepo.EXPECT().GetById(mock.Anything, assigneeID).Return(nil, errors.New("db error"))
 			},
 			wantErrMsg: "failed to fetch assignee",
 		},
 		{
-			name:  "assignee nil/empty after move → ErrUserNotFound",
+			name:  "assignee nil/empty → ErrUserNotFound, card never moved",
 			input: validInput,
 			setupMocks: func(d cardTestDeps) {
-				setupUntilMove(d)
-				d.cardRepo.EXPECT().Move(mock.Anything, cardID, fromColumnID, toColumnID, float64(1500)).Return(
-					&entity.Card{ID: cardID, ColumnID: toColumnID, AssignedTo: ptr(assigneeID)}, nil,
-				)
+				setupUntilMoveOf(d, assignedCard)
 				d.userRepo.EXPECT().GetById(mock.Anything, assigneeID).Return(&entity.User{}, nil)
 			},
 			wantErr: domain.ErrUserNotFound,
@@ -243,7 +240,7 @@ func TestMoveCard(t *testing.T) {
 			name:  "success — with assignee",
 			input: validInput,
 			setupMocks: func(d cardTestDeps) {
-				setupUntilMove(d)
+				setupUntilMoveOf(d, assignedCard)
 				d.cardRepo.EXPECT().Move(mock.Anything, cardID, fromColumnID, toColumnID, float64(1500)).Return(
 					&entity.Card{ID: cardID, ColumnID: toColumnID, Position: 1500, AssignedTo: ptr(assigneeID)}, nil,
 				)
```
</details>

**Expect:** a failed read answers an error and nothing has moved. One accepted side effect: if someone reassigns the card during the move, that one message may show the previous person until the next update.

**Check:** `go test ./internal/usecase/card/`

**Commit:** `fix(card): read the assignee before moving a card`

---

## Step 8 — Item 6: `actor_id` on every change

**Why:** the board says which teammate moved a card (SRS §5.2 *Actor*).

**How:**
1. **The port and its adapter.** `Broadcast` gets a required last parameter, so a forgotten call doesn't compile:

```diff
--- a/collabotask-backend/internal/realtime/broadcast/broadcaster.go
+++ b/collabotask-backend/internal/realtime/broadcast/broadcaster.go
@@ -21,8 +21,8 @@ func NewHubBroadcaster(hub *realtime.Hub) *HubBroadcaster {
 	return &HubBroadcaster{hub: hub}
 }
 
-func (b *HubBroadcaster) Broadcast(boardID uuid.UUID, e common.Event) {
-	msg, err := marshal(e)
+func (b *HubBroadcaster) Broadcast(boardID uuid.UUID, e common.Event, actorID uuid.UUID) {
+	msg, err := marshal(e, actorID)
 	if err != nil {
 		log.Error().Err(err).
 			Str("board_id", boardID.String()).
@@ -96,14 +96,16 @@ func buildAccessRevoked(boardID uuid.UUID, reason common.EvictReason) ([]byte, e
 }
 
 type envelope struct {
-	Type    common.FrameType `json:"type"`
-	Payload any              `json:"payload"`
+	Type common.FrameType `json:"type"`
+	// ActorID is who caused a mutation frame. ACCESS_REVOKED has none.
+	ActorID *uuid.UUID `json:"actor_id,omitempty"`
+	Payload any        `json:"payload"`
 }
 
 // marshal type-switches the concrete event to build the payload (reusing the REST
-// response mappers), then wraps the {type,payload} envelope. Unknown type → error
+// response mappers), then wraps the {type,actor_id,payload} envelope. Unknown type → error
 // (swallowed by Broadcast). All transport/DTO knowledge is confined to this file.
-func marshal(e common.Event) ([]byte, error) {
+func marshal(e common.Event, actorID uuid.UUID) ([]byte, error) {
 	var payload any
 	switch ev := e.(type) {
 	case common.CardCreated:
@@ -175,7 +177,7 @@ func marshal(e common.Event) ([]byte, error) {
 		return nil, fmt.Errorf("realtime: unknown event %T", e)
 	}
 
-	return json.Marshal(envelope{Type: e.FrameType(), Payload: payload})
+	return json.Marshal(envelope{Type: e.FrameType(), ActorID: &actorID, Payload: payload})
 }
 
 // projectCardFields builds the changed-subset map from a CardUpdated event.
--- a/collabotask-backend/internal/usecase/common/broadcast_cascade.go
+++ b/collabotask-backend/internal/usecase/common/broadcast_cascade.go
@@ -3,6 +3,8 @@ package common
 import (
 	"collabotask/internal/domain/entity"
 	"collabotask/internal/domain/repository"
+
+	"github.com/google/uuid"
 )
 
 // BroadcastClearedCards emits CARD_UPDATED{assigned_to:null} for every card whose
@@ -10,11 +12,11 @@ import (
 // via AffectedCard.BoardID. Call it after eviction so the departing user is already
 // out of the room. Shared by the board-scoped (UC-10/UC-12d) and workspace-scoped
 // (UC-06/UC-06c) cascades — both populate BoardID, so routing is uniform.
-func BroadcastClearedCards(b Broadcaster, cards []repository.AffectedCard) {
+func BroadcastClearedCards(b Broadcaster, cards []repository.AffectedCard, actorID uuid.UUID) {
 	for _, card := range cards {
 		b.Broadcast(card.BoardID, CardUpdated{
 			Card:          &entity.Card{ID: card.CardID},
 			ChangedFields: []string{"assigned_to"},
-		})
+		}, actorID)
 	}
 }
--- a/collabotask-backend/internal/usecase/common/broadcaster.go
+++ b/collabotask-backend/internal/usecase/common/broadcaster.go
@@ -58,7 +58,9 @@ type Event interface {
 // are declared here now so Parts D/E add call sites without re-touching the port
 // or the adapter. See Decision C4.
 type Broadcaster interface {
-	Broadcast(boardID uuid.UUID, event Event)
+	// Broadcast tells boardID's room about event. actorID is the user whose request caused
+	// it (§5.2 Actor): for a cascade, the remover or the leaver, never the person removed.
+	Broadcast(boardID uuid.UUID, event Event, actorID uuid.UUID)
 	EvictUser(boardID, userID uuid.UUID, reason EvictReason)
 	EvictExcept(boardID uuid.UUID, allowed []uuid.UUID, reason EvictReason)
 	EvictUserFromRooms(userID uuid.UUID, boardIDs []uuid.UUID, reason EvictReason)
--- a/collabotask-backend/internal/usecase/workspace/leave_workspace.go
+++ b/collabotask-backend/internal/usecase/workspace/leave_workspace.go
@@ -67,7 +67,7 @@ func (wu *WorkspaceUseCase) LeaveWorkspace(ctx context.Context, input LeaveWorks
 	}
 
 	// Voluntary leave → silent eviction (UC-06c); rooms learn via USER_LEFT.
-	wu.fanOutParticipationCascade(ctx, input.WorkspaceID, input.RequesterID, result, common.EvictReasonSilent)
+	wu.fanOutParticipationCascade(ctx, input.WorkspaceID, input.RequesterID, result, common.EvictReasonSilent, input.RequesterID)
 
 	return nil
 }
--- a/collabotask-backend/internal/usecase/workspace/remove_member.go
+++ b/collabotask-backend/internal/usecase/workspace/remove_member.go
@@ -57,7 +57,7 @@ func (wu *WorkspaceUseCase) RemoveMember(ctx context.Context, input RemoveMember
 	}
 
 	// Involuntary removal → ACCESS_REVOKED per board (UC-06, §4.5 UC-19b).
-	wu.fanOutParticipationCascade(ctx, input.WorkspaceID, input.UserID, result, common.EvictReasonRemovedFromWorkspace)
+	wu.fanOutParticipationCascade(ctx, input.WorkspaceID, input.UserID, result, common.EvictReasonRemovedFromWorkspace, input.RequesterID)
 
 	return nil
 }
--- a/collabotask-backend/internal/usecase/workspace/util.go
+++ b/collabotask-backend/internal/usecase/workspace/util.go
@@ -39,6 +39,7 @@ func (wu *WorkspaceUseCase) fanOutParticipationCascade(
 	workspaceID, userID uuid.UUID,
 	result repository.WorkspaceCascadeResult,
 	reason common.EvictReason,
+	actorID uuid.UUID,
 ) {
 	boardIDs, err := wu.boardRepo.GetBoardIDsByWorkspace(ctx, workspaceID)
 	if err != nil {
@@ -57,7 +58,7 @@ func (wu *WorkspaceUseCase) fanOutParticipationCascade(
 		wu.broadcaster.Broadcast(boardID, common.MemberRemoved{
 			BoardID: boardID,
 			UserID:  userID,
-		})
+		}, actorID)
 	}
-	common.BroadcastClearedCards(wu.broadcaster, result.AffectedCards)
+	common.BroadcastClearedCards(wu.broadcaster, result.AffectedCards, actorID)
 }
```

2. **The other callers.** `go build ./...` lists them. In each of these, add `, input.RequesterID` before the last `)` of the `Broadcast` or `BroadcastClearedCards` call:
   - `usecase/board/`: `invite_member.go`, `leave_board.go`, `remove_member.go` (two calls), `set_archived.go`, `transfer_ownership.go`, `update_board.go`
   - `usecase/card/`: `create_card.go`, `delete_card.go`, `move_card.go`, `update_card.go`
   - `usecase/column/`: `create_column.go`, `delete_column.go`, `update_column.go`, `update_column_position.go`

   When someone is removed, the actor is the **remover** (`input.RequesterID`), never the person removed (`input.UserID`).
3. **The test doubles:** run `mockery`.
4. **The existing tests** all change in the same way, so let a search-and-replace do it:
   ```sh
   perl -0pi -e 's/(\.Broadcast\(\w+, mock\.MatchedBy\(.*?\n\t+\}\))\)/$1, requesterID)/gs' internal/usecase/*/*_broadcast_test.go
   perl -pi -e 's/Broadcast\(mock\.Anything, mock\.Anything\)/Broadcast(mock.Anything, mock.Anything, mock.Anything)/; s/Broadcast\(boardID, mock\.Anything\)/Broadcast(boardID, mock.Anything, requesterID)/' internal/usecase/*/*_test.go
   perl -pi -e 's/marshal\(ev\)/marshal(ev, uuid.New())/; s/marshal\(dummyUnknownEvent\{\}\)/marshal(dummyUnknownEvent{}, uuid.New())/' internal/realtime/broadcast/broadcaster_test.go
   ```
5. **One new test:**

<details><summary>Test code</summary>

At the end of `internal/realtime/broadcast/broadcaster_test.go`:

```go
// §5.2 Actor: every mutation frame names who caused it, in the envelope; ACCESS_REVOKED never does.
func TestEnvelope_ActorID(t *testing.T) {
	actorID := uuid.New()
	var env map[string]any

	raw, err := marshal(common.CardDeleted{CardID: uuid.New(), ColumnID: uuid.New()}, actorID)
	require.NoError(t, err)
	require.NoError(t, json.Unmarshal(raw, &env))
	assert.Equal(t, actorID.String(), env["actor_id"])

	env = nil
	raw, err = buildAccessRevoked(uuid.New(), common.EvictReasonRemoved)
	require.NoError(t, err)
	require.NoError(t, json.Unmarshal(raw, &env))
	assert.NotContains(t, env, "actor_id")
}
```
</details>

**Expect:** every board change carries `"actor_id"` beside `"type"`. `ACCESS_REVOKED` and the presence messages don't.

**Check:** `go vet ./... && go test ./internal/...`

**Commit:** `feat(realtime): say who made each change (actor_id)`

---

## Step 9 — Item 5: leaving and joining are told live

**Why:** when someone leaves a board, other people's member lists still show them, and their own other tabs keep showing a board that no longer updates. When someone joins by themselves, nobody is told.

**How:**
1. **`usecase/common/broadcaster.go`:** two new reasons, `left_board` and `left_workspace`. `EvictReasonSilent` goes: every eviction now sends a message.
2. **`realtime/broadcast/broadcaster.go`, `hub.go`:** the *silent* branches go, and the hub's `EvictUserFromRooms` with them.
3. **`leave_board.go`:** the leaver's tabs first, then `MEMBER_REMOVED`, then their unassigned cards. **`leave_workspace.go`:** the new reason.
4. **`board_member*.go`:** `CreateIfAbsent` returns the join time, which `MEMBER_ADDED` carries.
5. **`self_join_board.go`:** `MEMBER_ADDED`, only when the person was really added. If their name can't be read, it is logged and the join still succeeds.

```diff
--- a/collabotask-backend/internal/domain/repository/board_member_repository.go
+++ b/collabotask-backend/internal/domain/repository/board_member_repository.go
@@ -9,7 +9,8 @@ import (
 
 type BoardMemberRepository interface {
 	// CreateIfAbsent idempotently adds a board member. It returns true when a
-	// new row was inserted and false when the user was already a member.
+	// new row was inserted (setting boardMember.JoinedAt) and false when the user
+	// was already a member.
 	CreateIfAbsent(ctx context.Context, boardMember *entity.BoardMember) (bool, error)
 	CreateMany(ctx context.Context, boardMembers []*entity.BoardMember) error
 	Delete(ctx context.Context, boardID, userID uuid.UUID) error
--- a/collabotask-backend/internal/realtime/broadcast/broadcaster.go
+++ b/collabotask-backend/internal/realtime/broadcast/broadcaster.go
@@ -3,6 +3,7 @@ package broadcast
 import (
 	"encoding/json"
 	"fmt"
+	"slices"
 
 	"github.com/google/uuid"
 	"github.com/rs/zerolog/log"
@@ -33,43 +34,28 @@ func (b *HubBroadcaster) Broadcast(boardID uuid.UUID, e common.Event, actorID uu
 	b.hub.Broadcast(boardID, msg)
 }
 
-// EvictUser evicts all connections of userID from boardID. A non-silent reason
-// triggers an ACCESS_REVOKED frame to the target before teardown (involuntary).
-// EvictReasonSilent is a voluntary eviction (e.g. leave_board).
+// EvictUser sends userID ACCESS_REVOKED, then takes them out of boardID's room.
 func (b *HubBroadcaster) EvictUser(boardID, userID uuid.UUID, reason common.EvictReason) {
-	if reason != common.EvictReasonSilent {
-		b.sendAccessRevoked(boardID, userID, reason)
-	}
+	b.sendAccessRevoked(boardID, userID, reason)
 	b.hub.EvictUser(boardID, userID)
 }
 
-// EvictExcept evicts every user in boardID not in allowed. A non-silent reason
-// triggers ACCESS_REVOKED to each evicted user before teardown.
+// EvictExcept does the same for every user in boardID's room who is not in allowed.
 func (b *HubBroadcaster) EvictExcept(boardID uuid.UUID, allowed []uuid.UUID, reason common.EvictReason) {
-	if reason != common.EvictReasonSilent {
-		allowSet := make(map[uuid.UUID]struct{}, len(allowed))
-		for _, id := range allowed {
-			allowSet[id] = struct{}{}
-		}
-		for _, userID := range b.hub.ActiveUsers(boardID) {
-			if _, ok := allowSet[userID]; !ok {
-				b.sendAccessRevoked(boardID, userID, reason)
-			}
+	for _, userID := range b.hub.ActiveUsers(boardID) {
+		if !slices.Contains(allowed, userID) {
+			b.sendAccessRevoked(boardID, userID, reason)
 		}
 	}
 	b.hub.EvictExcept(boardID, allowed)
 }
 
-// EvictUserFromRooms evicts userID from every listed board. A non-silent reason
-// triggers a targeted ACCESS_REVOKED per board before teardown (each carrying its
-// own board_id). Sending to a board the user is not in is a harmless no-op.
+// EvictUserFromRooms does the same for userID in every listed board, one frame per board
+// (each carrying its own board_id). A board the user is not in is a harmless no-op.
 func (b *HubBroadcaster) EvictUserFromRooms(userID uuid.UUID, boardIDs []uuid.UUID, reason common.EvictReason) {
-	if reason != common.EvictReasonSilent {
-		for _, boardID := range boardIDs {
-			b.sendAccessRevoked(boardID, userID, reason)
-		}
+	for _, boardID := range boardIDs {
+		b.EvictUser(boardID, userID, reason)
 	}
-	b.hub.EvictUserFromRooms(userID, boardIDs)
 }
 
 // sendAccessRevoked marshals and enqueues an ACCESS_REVOKED frame to a specific
--- a/collabotask-backend/internal/realtime/hub.go
+++ b/collabotask-backend/internal/realtime/hub.go
@@ -145,13 +145,6 @@ func (h *Hub) EvictExcept(boardID uuid.UUID, allowed []uuid.UUID) {
 	h.evict(boardID, func(id uuid.UUID) bool { return !slices.Contains(allowed, id) })
 }
 
-// EvictUserFromRooms takes userID out of each of the given boards' rooms.
-func (h *Hub) EvictUserFromRooms(userID uuid.UUID, boardIDs []uuid.UUID) {
-	for _, boardID := range boardIDs {
-		h.EvictUser(boardID, userID)
-	}
-}
-
 func (h *Hub) evict(boardID uuid.UUID, lostAccess func(userID uuid.UUID) bool) {
 	h.mu.Lock()
 	var gone []uuid.UUID
--- a/collabotask-backend/internal/repository/postgres/board_member.go
+++ b/collabotask-backend/internal/repository/postgres/board_member.go
@@ -25,14 +25,13 @@ func NewBoardMemberRepository(pool *pgxpool.Pool) repository.BoardMemberReposito
 }
 
 func (bmr *boardMemberRepository) CreateIfAbsent(ctx context.Context, boardMember *entity.BoardMember) (bool, error) {
-	var boardID uuid.UUID
 	err := bmr.exec(ctx).QueryRow(
 		ctx,
 		createBoardMemberIfAbsentQuery,
 		boardMember.BoardID,
 		boardMember.UserID,
 		boardMember.Role,
-	).Scan(&boardID)
+	).Scan(&boardMember.JoinedAt)
 	if err != nil {
 		if errors.Is(err, pgx.ErrNoRows) {
 			// ON CONFLICT DO NOTHING returned no row: already a member.
--- a/collabotask-backend/internal/repository/postgres/board_member_queries.go
+++ b/collabotask-backend/internal/repository/postgres/board_member_queries.go
@@ -13,7 +13,7 @@ const (
 		INSERT INTO board_members (board_id, user_id, role, joined_at)
 		VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
 		ON CONFLICT (board_id, user_id) DO NOTHING
-		RETURNING board_id
+		RETURNING joined_at
 	`
 	deleteBoardMemberQuery = `
 		DELETE FROM board_members WHERE board_id = $1 AND user_id = $2
--- a/collabotask-backend/internal/usecase/board/leave_board.go
+++ b/collabotask-backend/internal/usecase/board/leave_board.go
@@ -63,9 +63,13 @@ func (bu *BoardUseCase) LeaveBoard(ctx context.Context, input LeaveBoardInput) e
 		return err
 	}
 
-	// Voluntary leave: evict silently (EvictReasonSilent → no ACCESS_REVOKED).
-	// USER_LEFT presence event covers the room via the hub's onPresence callback.
-	bu.broadcaster.EvictUser(input.BoardID, input.RequesterID, common.EvictReasonSilent)
+	// Evict-first ordering, as remove_member (§4.5 UC-19b). ACCESS_REVOKED{left_board} takes
+	// the leaver's other tabs off the board; MEMBER_REMOVED updates everyone else's roster.
+	bu.broadcaster.EvictUser(input.BoardID, input.RequesterID, common.EvictReasonLeftBoard)
+	bu.broadcaster.Broadcast(input.BoardID, common.MemberRemoved{
+		BoardID: input.BoardID,
+		UserID:  input.RequesterID,
+	}, input.RequesterID)
 	common.BroadcastClearedCards(bu.broadcaster, affectedCards, input.RequesterID)
 
 	return nil
--- a/collabotask-backend/internal/usecase/board/remove_member.go
+++ b/collabotask-backend/internal/usecase/board/remove_member.go
@@ -68,7 +68,7 @@ func (bu *BoardUseCase) RemoveMember(ctx context.Context, input RemoveMemberInpu
 	}
 
 	// Evict-first ordering (§4.5 UC-19b): evict → MEMBER_REMOVED → CARD_UPDATED per cleared card.
-	// Non-silent reason → adapter sends ACCESS_REVOKED to the evicted user before teardown.
+	// The adapter sends ACCESS_REVOKED to the removed user first.
 	bu.broadcaster.EvictUser(input.BoardID, input.UserID, common.EvictReasonRemoved)
 	bu.broadcaster.Broadcast(input.BoardID, common.MemberRemoved{
 		BoardID: input.BoardID,
--- a/collabotask-backend/internal/usecase/board/self_join_board.go
+++ b/collabotask-backend/internal/usecase/board/self_join_board.go
@@ -8,6 +8,8 @@ import (
 	"context"
 	"errors"
 	"fmt"
+
+	"github.com/rs/zerolog/log"
 )
 
 func (bu *BoardUseCase) SelfJoinBoard(ctx context.Context, input SelfJoinBoardInput) (*SelfJoinBoardOutput, error) {
@@ -92,5 +94,22 @@ func (bu *BoardUseCase) SelfJoinBoard(ctx context.Context, input SelfJoinBoardIn
 		return nil, err
 	}
 
+	if inserted {
+		// The join is saved: failing to load the name only costs the live update.
+		user, err := bu.userRepo.GetById(ctx, input.RequesterID)
+		if err != nil || user == nil {
+			log.Error().Err(err).
+				Str("board_id", input.BoardID.String()).
+				Msg("realtime: joiner lookup failed; MEMBER_ADDED not sent (swallowed)")
+		} else {
+			bu.broadcaster.Broadcast(input.BoardID, common.MemberAdded{
+				BoardID:  input.BoardID,
+				User:     user,
+				Role:     newBoardMember.Role,
+				JoinedAt: newBoardMember.JoinedAt,
+			}, input.RequesterID)
+		}
+	}
+
 	return &SelfJoinBoardOutput{Joined: inserted}, nil
 }
--- a/collabotask-backend/internal/usecase/common/broadcaster.go
+++ b/collabotask-backend/internal/usecase/common/broadcaster.go
@@ -23,21 +23,20 @@ const (
 	FrameBoardArchived        FrameType = "BOARD_ARCHIVED"
 	FrameBoardUnarchived      FrameType = "BOARD_UNARCHIVED"
 	// FrameAccessRevoked is sent only to the evicted connection (not broadcast to the room).
-	// EvictReasonSilent skips this; any other EvictReason triggers it.
 	FrameAccessRevoked FrameType = "ACCESS_REVOKED"
 )
 
 // EvictReason is the reason carried by EvictUser/EvictExcept/EvictUserFromRooms.
-// EvictReasonSilent ("") = voluntary leave — no ACCESS_REVOKED frame is sent.
-// Any other value = involuntary — the adapter sends ACCESS_REVOKED before teardown.
-// New workspace-removal reasons (Part E) add constants here.
+// The adapter sends it to the evicted user in ACCESS_REVOKED, then takes them out of the
+// room. The client leaves the board on every reason, and shows no toast for the two leaves.
 type EvictReason string
 
 const (
-	EvictReasonSilent               EvictReason = ""                       // voluntary leave (UC-10, UC-06c)
 	EvictReasonRemoved              EvictReason = "removed_from_board"     // UC-12d remove_member
 	EvictReasonBoardPrivate         EvictReason = "board_made_private"     // UC-12b →PRIVATE flip
 	EvictReasonRemovedFromWorkspace EvictReason = "removed_from_workspace" // UC-06 workspace remove_member
+	EvictReasonLeftBoard            EvictReason = "left_board"             // UC-10 leave_board
+	EvictReasonLeftWorkspace        EvictReason = "left_workspace"         // UC-06c leave_workspace
 )
 
 // Event is a typed realtime mutation event. Concrete structs live in
--- a/collabotask-backend/internal/usecase/workspace/leave_workspace.go
+++ b/collabotask-backend/internal/usecase/workspace/leave_workspace.go
@@ -66,8 +66,8 @@ func (wu *WorkspaceUseCase) LeaveWorkspace(ctx context.Context, input LeaveWorks
 		return err
 	}
 
-	// Voluntary leave → silent eviction (UC-06c); rooms learn via USER_LEFT.
-	wu.fanOutParticipationCascade(ctx, input.WorkspaceID, input.RequesterID, result, common.EvictReasonSilent, input.RequesterID)
+	// ACCESS_REVOKED{left_workspace} takes the leaver's other tabs off each board (UC-06c).
+	wu.fanOutParticipationCascade(ctx, input.WorkspaceID, input.RequesterID, result, common.EvictReasonLeftWorkspace, input.RequesterID)
 
 	return nil
 }
--- a/collabotask-backend/internal/usecase/workspace/util.go
+++ b/collabotask-backend/internal/usecase/workspace/util.go
@@ -31,8 +31,7 @@ func (wu *WorkspaceUseCase) isLastAdmin(ctx context.Context, workspaceID uuid.UU
 // leak, index §5) — then each affected board sees MEMBER_REMOVED, then each
 // cleared card fires CARD_UPDATED{assigned_to:null} routed by its own board.
 //
-// A non-silent reason sends a targeted ACCESS_REVOKED per evicted board (removal);
-// EvictReasonSilent stays quiet (voluntary leave — the room learns via USER_LEFT).
+// The evicted user gets one ACCESS_REVOKED{reason} per board they had open.
 // Best-effort throughout: called after commit, never fails the mutation.
 func (wu *WorkspaceUseCase) fanOutParticipationCascade(
 	ctx context.Context,
```

<details><summary>Test code</summary>

```diff
--- a/collabotask-backend/internal/realtime/broadcast/broadcaster_evict_test.go
+++ b/collabotask-backend/internal/realtime/broadcast/broadcaster_evict_test.go
@@ -70,9 +70,9 @@ func (s *stubSocket) frameTypes(t *testing.T) []string {
 	return types
 }
 
-// A non-silent reason sends one targeted ACCESS_REVOKED per board the user is in,
+// Every reason sends one targeted ACCESS_REVOKED per board the user is in,
 // before the hub takes them out of the rooms.
-func TestEvictUserFromRooms_NonSilent_SendsAccessRevokedPerBoard(t *testing.T) {
+func TestEvictUserFromRooms_SendsAccessRevokedPerBoard(t *testing.T) {
 	ctx := context.Background()
 	h := realtime.NewHub()
 	b := NewHubBroadcaster(h)
@@ -96,24 +96,3 @@ func TestEvictUserFromRooms_NonSilent_SendsAccessRevokedPerBoard(t *testing.T) {
 		assert.Equal(t, "ACCESS_REVOKED", ft)
 	}
 }
-
-// EvictReasonSilent (voluntary leave) evicts without any ACCESS_REVOKED frame.
-func TestEvictUserFromRooms_Silent_NoAccessRevoked(t *testing.T) {
-	ctx := context.Background()
-	h := realtime.NewHub()
-	b := NewHubBroadcaster(h)
-
-	board1, board2 := uuid.New(), uuid.New()
-	userID := uuid.New()
-
-	s := newStubSocket()
-	defer s.disconnect()
-	c := h.Register(ctx, userID, s, nil)
-	h.Join(board1, c)
-	h.Join(board2, c)
-
-	b.EvictUserFromRooms(userID, []uuid.UUID{board1, board2}, common.EvictReasonSilent)
-
-	assert.Empty(t, h.ActiveUsers(board1))
-	assert.Equal(t, 0, s.writtenCount(), "silent eviction must not send ACCESS_REVOKED")
-}
--- a/collabotask-backend/internal/realtime/hub_test.go
+++ b/collabotask-backend/internal/realtime/hub_test.go
@@ -500,25 +500,6 @@ func TestEvictExcept_EvictsOnlyNonAllowed(t *testing.T) {
 	assert.ElementsMatch(t, []uuid.UUID{allowed}, h.ActiveUsers(boardID))
 }
 
-func TestEvictUserFromRooms_EvictsAcrossBoards(t *testing.T) {
-	ctx := context.Background()
-	h, _ := newHub(t)
-	board1, board2, board3 := uuid.New(), uuid.New(), uuid.New()
-	victim := uuid.New()
-
-	fs, c := registerConn(ctx, h, victim)
-	defer fs.disconnect()
-	for _, b := range []uuid.UUID{board1, board2, board3} {
-		h.Join(b, c)
-	}
-
-	h.EvictUserFromRooms(victim, []uuid.UUID{board1, board2})
-
-	assert.Empty(t, h.ActiveUsers(board1))
-	assert.Empty(t, h.ActiveUsers(board2))
-	assert.ElementsMatch(t, []uuid.UUID{victim}, h.ActiveUsers(board3))
-}
-
 func TestJoin_ClosedConn_JoinsNothing(t *testing.T) {
 	h, _ := newHub(t)
 	boardID := uuid.New()
--- a/collabotask-backend/internal/usecase/board/board_activity_test.go
+++ b/collabotask-backend/internal/usecase/board/board_activity_test.go
@@ -343,6 +343,8 @@ func TestSelfJoinBoardActivityLog(t *testing.T) {
 		d.boardMbrRepo.EXPECT().GetMemberByBoardAndUser(mock.Anything, boardID, requesterID).Return(nil, nil)
 		newMember := &entity.BoardMember{BoardID: boardID, UserID: requesterID, Role: entity.BoardRoleMember}
 		d.boardMbrRepo.EXPECT().CreateIfAbsent(mock.Anything, newMember).Return(true, nil)
+		d.userRepo.EXPECT().GetById(mock.Anything, requesterID).Return(&entity.User{ID: requesterID}, nil)
+		d.broadcaster.EXPECT().Broadcast(mock.Anything, mock.Anything, mock.Anything)
 
 		d.activityRepo.EXPECT().Log(mock.Anything, mock.MatchedBy(func(a *entity.Activity) bool {
 			breakGlass, _ := a.Metadata[entity.ActivityMetaBreakGlass].(bool)
@@ -370,6 +372,8 @@ func TestSelfJoinBoardActivityLog(t *testing.T) {
 		d.boardMbrRepo.EXPECT().GetMemberByBoardAndUser(mock.Anything, boardID, requesterID).Return(nil, nil)
 		newMember := &entity.BoardMember{BoardID: boardID, UserID: requesterID, Role: entity.BoardRoleMember}
 		d.boardMbrRepo.EXPECT().CreateIfAbsent(mock.Anything, newMember).Return(true, nil)
+		d.userRepo.EXPECT().GetById(mock.Anything, requesterID).Return(&entity.User{ID: requesterID}, nil)
+		d.broadcaster.EXPECT().Broadcast(mock.Anything, mock.Anything, mock.Anything)
 
 		d.activityRepo.EXPECT().Log(mock.Anything, mock.MatchedBy(func(a *entity.Activity) bool {
 			breakGlass, _ := a.Metadata[entity.ActivityMetaBreakGlass].(bool)
@@ -554,6 +558,7 @@ func TestLeaveBoardActivityLog(t *testing.T) {
 		d.boardMbrRepo.EXPECT().GetMemberByBoardAndUser(mock.Anything, boardID, requesterID).Return(regularMember, nil)
 		d.boardMbrRepo.EXPECT().RemoveWithParticipationCascade(mock.Anything, boardID, requesterID).Return([]repository.AffectedCard{}, nil)
 		d.broadcaster.EXPECT().EvictUser(mock.Anything, mock.Anything, mock.Anything).Maybe()
+		d.broadcaster.EXPECT().Broadcast(mock.Anything, mock.Anything, mock.Anything).Maybe()
 	}
 
 	input := board.LeaveBoardInput{
--- a/collabotask-backend/internal/usecase/board/board_broadcast_test.go
+++ b/collabotask-backend/internal/usecase/board/board_broadcast_test.go
@@ -278,10 +278,8 @@ func TestRemoveMemberBroadcast(t *testing.T) {
 				d.boardMbrRepo.EXPECT().RemoveWithParticipationCascade(mock.Anything, boardID, targetID).
 					Return([]repository.AffectedCard{{CardID: cardID, ColumnID: colID, BoardID: boardID}}, nil)
 
-				// 1. Evict target with non-empty reason (involuntary → ACCESS_REVOKED sent by adapter)
-				d.broadcaster.EXPECT().EvictUser(boardID, targetID, mock.MatchedBy(func(r common.EvictReason) bool {
-					return r != common.EvictReasonSilent
-				}))
+				// 1. Evict target with its reason (the adapter sends it in ACCESS_REVOKED)
+				d.broadcaster.EXPECT().EvictUser(boardID, targetID, common.EvictReasonRemoved)
 				// 2. MEMBER_REMOVED broadcast to room
 				d.broadcaster.EXPECT().Broadcast(boardID, mock.MatchedBy(func(e common.Event) bool {
 					ev, ok := e.(common.MemberRemoved)
@@ -303,9 +301,7 @@ func TestRemoveMemberBroadcast(t *testing.T) {
 				d.boardMbrRepo.EXPECT().RemoveWithParticipationCascade(mock.Anything, boardID, targetID).
 					Return(nil, nil)
 
-				d.broadcaster.EXPECT().EvictUser(boardID, targetID, mock.MatchedBy(func(r common.EvictReason) bool {
-					return r != common.EvictReasonSilent
-				}))
+				d.broadcaster.EXPECT().EvictUser(boardID, targetID, common.EvictReasonRemoved)
 				d.broadcaster.EXPECT().Broadcast(boardID, mock.MatchedBy(func(e common.Event) bool {
 					_, ok := e.(common.MemberRemoved)
 					return ok
@@ -389,21 +385,22 @@ func TestLeaveBoardBroadcast(t *testing.T) {
 		setupMocks func(d boardTestDeps)
 	}{
 		{
-			name: "voluntary leave — silent EvictUser (empty reason, no ACCESS_REVOKED)",
+			name: "no cleared cards — evict + MEMBER_REMOVED, no CARD_UPDATED",
 			setupMocks: func(d boardTestDeps) {
 				wireBase(d)
 				d.boardMbrRepo.EXPECT().RemoveWithParticipationCascade(mock.Anything, boardID, requesterID).Return(nil, nil)
-				d.broadcaster.EXPECT().EvictUser(boardID, requesterID, common.EvictReasonSilent)
-				// no MEMBER_REMOVED (voluntary); no CARD_UPDATED (no cleared cards)
+				d.broadcaster.EXPECT().EvictUser(boardID, requesterID, common.EvictReasonLeftBoard)
+				d.broadcaster.EXPECT().Broadcast(boardID, common.MemberRemoved{BoardID: boardID, UserID: requesterID}, requesterID)
 			},
 		},
 		{
-			name: "voluntary leave with cleared cards — CARD_UPDATED per cleared card",
+			name: "cleared cards — evict + MEMBER_REMOVED + CARD_UPDATED per card",
 			setupMocks: func(d boardTestDeps) {
 				wireBase(d)
 				d.boardMbrRepo.EXPECT().RemoveWithParticipationCascade(mock.Anything, boardID, requesterID).
 					Return([]repository.AffectedCard{{CardID: cardID, BoardID: boardID}}, nil)
-				d.broadcaster.EXPECT().EvictUser(boardID, requesterID, common.EvictReasonSilent)
+				d.broadcaster.EXPECT().EvictUser(boardID, requesterID, common.EvictReasonLeftBoard)
+				d.broadcaster.EXPECT().Broadcast(boardID, common.MemberRemoved{BoardID: boardID, UserID: requesterID}, requesterID)
 				d.broadcaster.EXPECT().Broadcast(boardID, mock.MatchedBy(func(e common.Event) bool {
 					ev, ok := e.(common.CardUpdated)
 					return ok && ev.Card.ID == cardID &&
@@ -469,7 +466,7 @@ func TestUpdateBoardPrivateEviction(t *testing.T) {
 		input      board.UpdateBoardInput
 	}{
 		{
-			name: "WORKSPACE→PRIVATE flip — BOARD_UPDATED + EvictExcept with non-empty reason",
+			name: "WORKSPACE→PRIVATE flip — BOARD_UPDATED + EvictExcept with its reason",
 			setupMocks: func(d boardTestDeps) {
 				wireAccess(d, &entity.Board{ID: boardID, WorkspaceID: workspaceID, Title: "Board",
 					Visibility: entity.BoardVisibilityWorkspace})
@@ -500,7 +497,7 @@ func TestUpdateBoardPrivateEviction(t *testing.T) {
 					_, hasAdmin := set[adminID]
 					_, hasNonMember := set[nonMemberID]
 					return hasMember && hasRequester && hasAdmin && !hasNonMember
-				}), mock.MatchedBy(func(r common.EvictReason) bool { return r != common.EvictReasonSilent }))
+				}), common.EvictReasonBoardPrivate)
 			},
 			input: board.UpdateBoardInput{
 				RequesterID: requesterID,
@@ -675,3 +672,50 @@ func TestInviteMemberBroadcast(t *testing.T) {
 		})
 	}
 }
+
+func TestSelfJoinBoardBroadcast(t *testing.T) {
+	boardID, workspaceID, requesterID := uuid.New(), uuid.New(), uuid.New()
+	joiner := &entity.User{ID: requesterID, Name: "Budi"}
+	joinedAt := time.Now()
+
+	tests := []struct {
+		name     string
+		inserted bool
+		setup    func(d boardTestDeps)
+	}{
+		{"joined → MEMBER_ADDED with the joiner's profile and join time", true, func(d boardTestDeps) {
+			d.userRepo.EXPECT().GetById(mock.Anything, requesterID).Return(joiner, nil)
+			d.broadcaster.EXPECT().Broadcast(boardID, common.MemberAdded{
+				BoardID: boardID, User: joiner, Role: entity.BoardRoleMember, JoinedAt: joinedAt,
+			}, requesterID)
+		}},
+		{"profile lookup fails → still joined, no broadcast", true, func(d boardTestDeps) {
+			d.userRepo.EXPECT().GetById(mock.Anything, requesterID).Return(nil, errors.New("db down"))
+		}},
+		{"already a member → no lookup, no broadcast", false, func(boardTestDeps) {}},
+	}
+	for _, tt := range tests {
+		t.Run(tt.name, func(t *testing.T) {
+			d := newDeps(t)
+			passthroughTx(d)
+			d.activityRepo.EXPECT().Log(mock.Anything, mock.Anything).Maybe().Return(nil)
+			d.boardRepo.EXPECT().GetByID(mock.Anything, boardID).
+				Return(&entity.Board{ID: boardID, WorkspaceID: workspaceID, Visibility: entity.BoardVisibilityWorkspace}, nil)
+			d.wsMbrRepo.EXPECT().GetByWorkspaceAndUser(mock.Anything, workspaceID, requesterID).
+				Return(&entity.WorkspaceMember{WorkspaceID: workspaceID, UserID: requesterID, Role: entity.WorkspaceRoleMember}, nil)
+			d.boardMbrRepo.EXPECT().GetMemberByBoardAndUser(mock.Anything, boardID, requesterID).Return(nil, domain.ErrBoardMemberNotFound)
+			d.boardMbrRepo.EXPECT().CreateIfAbsent(mock.Anything, mock.Anything).
+				RunAndReturn(func(_ context.Context, m *entity.BoardMember) (bool, error) {
+					m.JoinedAt = joinedAt
+					return tt.inserted, nil
+				})
+			tt.setup(d)
+
+			out, err := d.uc.SelfJoinBoard(context.Background(), board.SelfJoinBoardInput{
+				RequesterID: requesterID, BoardID: boardID, WorkspaceID: workspaceID,
+			})
+			require.NoError(t, err)
+			require.Equal(t, tt.inserted, out.Joined)
+		})
+	}
+}
--- a/collabotask-backend/internal/usecase/board/self_join_board_test.go
+++ b/collabotask-backend/internal/usecase/board/self_join_board_test.go
@@ -177,6 +177,8 @@ func TestSelfJoinBoard(t *testing.T) {
 			d := newDeps(t)
 			passthroughTx(d)
 			d.activityRepo.EXPECT().Log(mock.Anything, mock.Anything).Maybe().Return(nil)
+			d.userRepo.EXPECT().GetById(mock.Anything, requesterID).Maybe().Return(&entity.User{ID: requesterID}, nil)
+			d.broadcaster.EXPECT().Broadcast(mock.Anything, mock.Anything, mock.Anything).Maybe()
 			tt.setupMocks(d)
 
 			out, err := d.uc.SelfJoinBoard(context.Background(), tt.input)
--- a/collabotask-backend/internal/usecase/workspace/workspace_broadcast_test.go
+++ b/collabotask-backend/internal/usecase/workspace/workspace_broadcast_test.go
@@ -91,7 +91,7 @@ func TestRemoveMemberBroadcast(t *testing.T) {
 		d.boardRepo.EXPECT().GetBoardIDsByWorkspace(mock.Anything, workspaceID).
 			Return([]uuid.UUID{boardA, boardB, boardC}, nil)
 
-		// 1. Evict from ALL workspace boards, non-silent reason (→ ACCESS_REVOKED per board).
+		// 1. Evict from ALL workspace boards, one ACCESS_REVOKED per board.
 		d.broadcaster.EXPECT().EvictUserFromRooms(targetID, []uuid.UUID{boardA, boardB, boardC}, common.EvictReasonRemovedFromWorkspace)
 		// 2. MEMBER_REMOVED per affected board.
 		d.broadcaster.EXPECT().Broadcast(boardA, mock.MatchedBy(func(e common.Event) bool {
@@ -151,7 +151,7 @@ func TestRemoveMemberBroadcast_CascadeError(t *testing.T) {
 	require.Error(t, d.uc.RemoveMember(context.Background(), input))
 }
 
-// --- LeaveWorkspace (UC-06c, voluntary → silent) ---
+// --- LeaveWorkspace (UC-06c → ACCESS_REVOKED{left_workspace}) ---
 
 func TestLeaveWorkspaceBroadcast(t *testing.T) {
 	requesterID := uuid.New()
@@ -163,7 +163,7 @@ func TestLeaveWorkspaceBroadcast(t *testing.T) {
 	ws := &entity.Workspace{ID: workspaceID, OwnerID: uuid.New()}
 	input := workspace.LeaveWorkspaceInput{RequesterID: requesterID, WorkspaceID: workspaceID}
 
-	t.Run("happy path — silent eviction, MEMBER_REMOVED + CARD_UPDATED per affected", func(t *testing.T) {
+	t.Run("happy path — evict all workspace boards, MEMBER_REMOVED + CARD_UPDATED per affected", func(t *testing.T) {
 		d := newWSBroadcastDeps(t)
 		d.wsMemberRepo.EXPECT().GetByWorkspaceAndUser(mock.Anything, workspaceID, requesterID).Return(regularMember, nil)
 		d.wsRepo.EXPECT().GetByID(mock.Anything, workspaceID).Return(ws, nil)
@@ -176,8 +176,7 @@ func TestLeaveWorkspaceBroadcast(t *testing.T) {
 		d.boardRepo.EXPECT().GetBoardIDsByWorkspace(mock.Anything, workspaceID).
 			Return([]uuid.UUID{boardA, boardB}, nil)
 
-		// Voluntary leave → silent (no ACCESS_REVOKED).
-		d.broadcaster.EXPECT().EvictUserFromRooms(requesterID, []uuid.UUID{boardA, boardB}, common.EvictReasonSilent)
+		d.broadcaster.EXPECT().EvictUserFromRooms(requesterID, []uuid.UUID{boardA, boardB}, common.EvictReasonLeftWorkspace)
 		d.broadcaster.EXPECT().Broadcast(boardA, mock.MatchedBy(func(e common.Event) bool {
 			ev, ok := e.(common.MemberRemoved)
 			return ok && ev.BoardID == boardA && ev.UserID == requesterID
--- a/collabotask-backend/tests/integration/board_member_repo_test.go
+++ b/collabotask-backend/tests/integration/board_member_repo_test.go
@@ -70,3 +70,23 @@ func TestBoardMemberRepository_TransferToNonMemberReturnsSentinel(t *testing.T)
 	require.NoError(t, getErr)
 	assert.Equal(t, entity.BoardRoleOwner, ownerBM.Role, "the board must still have its owner")
 }
+
+// CreateIfAbsent hands back the database's join time: MEMBER_ADDED carries it.
+func TestBoardMemberRepository_CreateIfAbsentSetsJoinedAt(t *testing.T) {
+	t.Cleanup(func() { testutil.TruncateAll(t, testPool) })
+
+	owner, joiner := fx.CreateTestUser(t), fx.CreateTestUser(t)
+	ws := fx.CreateTestWorkspace(t, owner.ID)
+	board := fx.CreateTestBoard(t, ws.ID, owner.ID)
+	repo := pgRepos.NewBoardMemberRepository(testPool)
+
+	m := &entity.BoardMember{BoardID: board.ID, UserID: joiner.ID, Role: entity.BoardRoleMember}
+	inserted, err := repo.CreateIfAbsent(context.Background(), m)
+	require.NoError(t, err)
+	assert.True(t, inserted)
+	assert.False(t, m.JoinedAt.IsZero())
+
+	inserted, err = repo.CreateIfAbsent(context.Background(), m)
+	require.NoError(t, err)
+	assert.False(t, inserted)
+}
```
</details>

**Expect:** leaving sends, in order, `ACCESS_REVOKED` to you, then `USER_LEFT` and `MEMBER_REMOVED` to the others. Joining twice sends one `MEMBER_ADDED`.

**Check:** `go test ./internal/...`, then with Docker `go test ./tests/integration/... -run CreateIfAbsent`

**Commit:** `feat(realtime): tell everyone when someone leaves or joins a board`

---

## Step 10 — Item 3: a deleted workspace tells its open boards

**Why:** anyone with one of its boards open learns it only at their next request.

**How:**
1. **`usecase/common/`, `realtime/broadcast/`:** the new `WORKSPACE_DELETED`.
2. **`delete_workspace.go`:** read the board ids **before** the delete, which takes the boards with it. Send after it. If the read fails, log it and delete anyway.

```diff
--- a/collabotask-backend/internal/realtime/broadcast/broadcaster.go
+++ b/collabotask-backend/internal/realtime/broadcast/broadcaster.go
@@ -159,6 +159,10 @@ func marshal(e common.Event, actorID uuid.UUID) ([]byte, error) {
 		payload = map[string]any{
 			"board_id": ev.BoardID,
 		}
+	case common.WorkspaceDeleted:
+		payload = map[string]any{
+			"board_id": ev.BoardID,
+		}
 	default:
 		return nil, fmt.Errorf("realtime: unknown event %T", e)
 	}
--- a/collabotask-backend/internal/usecase/common/broadcast_events.go
+++ b/collabotask-backend/internal/usecase/common/broadcast_events.go
@@ -84,6 +84,11 @@ type BoardArchivedSet struct {
 	Archived bool
 }
 
+// WorkspaceDeleted tells a board's room that the board went with its workspace (UC-06d).
+type WorkspaceDeleted struct {
+	BoardID uuid.UUID
+}
+
 func (CardCreated) FrameType() FrameType          { return FrameCardCreated }
 func (CardMoved) FrameType() FrameType            { return FrameCardMoved }
 func (CardUpdated) FrameType() FrameType          { return FrameCardUpdated }
@@ -96,6 +101,7 @@ func (MemberAdded) FrameType() FrameType          { return FrameMemberAdded }
 func (MemberRemoved) FrameType() FrameType        { return FrameMemberRemoved }
 func (OwnershipTransferred) FrameType() FrameType { return FrameOwnershipTransferred }
 func (BoardUpdated) FrameType() FrameType         { return FrameBoardUpdated }
+func (WorkspaceDeleted) FrameType() FrameType     { return FrameWorkspaceDeleted }
 func (e BoardArchivedSet) FrameType() FrameType {
 	if e.Archived {
 		return FrameBoardArchived
--- a/collabotask-backend/internal/usecase/common/broadcaster.go
+++ b/collabotask-backend/internal/usecase/common/broadcaster.go
@@ -22,6 +22,7 @@ const (
 	FrameBoardUpdated         FrameType = "BOARD_UPDATED"
 	FrameBoardArchived        FrameType = "BOARD_ARCHIVED"
 	FrameBoardUnarchived      FrameType = "BOARD_UNARCHIVED"
+	FrameWorkspaceDeleted     FrameType = "WORKSPACE_DELETED"
 	// FrameAccessRevoked is sent only to the evicted connection (not broadcast to the room).
 	FrameAccessRevoked FrameType = "ACCESS_REVOKED"
 )
--- a/collabotask-backend/internal/usecase/workspace/delete_workspace.go
+++ b/collabotask-backend/internal/usecase/workspace/delete_workspace.go
@@ -2,10 +2,13 @@ package workspace
 
 import (
 	"collabotask/internal/domain"
+	"collabotask/internal/usecase/common"
 	"collabotask/pkg/validator"
 	"context"
 	"errors"
 	"fmt"
+
+	"github.com/rs/zerolog/log"
 )
 
 func (wu *WorkspaceUseCase) DeleteWorkspace(ctx context.Context, input DeleteWorkspaceInput) error {
@@ -25,9 +28,23 @@ func (wu *WorkspaceUseCase) DeleteWorkspace(ctx context.Context, input DeleteWor
 		return domain.ErrNotWorkspaceOwner
 	}
 
+	// Before the delete: it takes the boards with it. A failed lookup must not stop the
+	// owner deleting; open boards then find out at their next request.
+	boardIDs, err := wu.boardRepo.GetBoardIDsByWorkspace(ctx, input.WorkspaceID)
+	if err != nil {
+		log.Error().Err(err).
+			Str("workspace_id", input.WorkspaceID.String()).
+			Msg("realtime: workspace board-id lookup failed; WORKSPACE_DELETED not sent (swallowed)")
+	}
+
 	if err := wu.workspaceRepo.Delete(ctx, input.WorkspaceID); err != nil {
 		return fmt.Errorf("failed to delete workspace: %w", err)
 	}
 
+	// Nobody is evicted: each tab shows "gone" and leaves the room when it navigates away.
+	for _, boardID := range boardIDs {
+		wu.broadcaster.Broadcast(boardID, common.WorkspaceDeleted{BoardID: boardID}, input.RequesterID)
+	}
+
 	return nil
 }
```

<details><summary>Test code</summary>

```diff
--- a/collabotask-backend/internal/realtime/broadcast/broadcaster_test.go
+++ b/collabotask-backend/internal/realtime/broadcast/broadcaster_test.go
@@ -351,6 +351,17 @@ func TestMarshal_BoardArchivedSet_Unarchived(t *testing.T) {
 
 // --- Error cases ---
 
+func TestMarshal_WorkspaceDeleted(t *testing.T) {
+	boardID := uuid.New()
+
+	raw, err := marshal(common.WorkspaceDeleted{BoardID: boardID}, uuid.New())
+	require.NoError(t, err)
+
+	ft, payload := unmarshalEnvelope(t, raw)
+	assert.Equal(t, "WORKSPACE_DELETED", ft)
+	assert.Equal(t, map[string]any{"board_id": boardID.String()}, payload)
+}
+
 func TestMarshal_UnknownEvent_ReturnsError(t *testing.T) {
 	// dummyUnknownEvent implements Event but has no marshal arm → default branch.
 	_, err := marshal(dummyUnknownEvent{}, uuid.New())
--- a/collabotask-backend/internal/usecase/workspace/delete_workspace_test.go
+++ b/collabotask-backend/internal/usecase/workspace/delete_workspace_test.go
@@ -95,7 +95,9 @@ func TestDeleteWorkspace(t *testing.T) {
 
 			tt.setupMocks(wsRepo)
 
-			uc := workspace.NewWorkspaceUseCase(wsRepo, wsMemberRepo, mocks.NewMockBoardRepository(t), userRepo, activityRepo, mocks.NewMockBroadcaster(t), mocks.NewMockTransactor(t))
+			boardRepo := mocks.NewMockBoardRepository(t)
+			boardRepo.EXPECT().GetBoardIDsByWorkspace(mock.Anything, workspaceID).Maybe().Return(nil, nil)
+			uc := workspace.NewWorkspaceUseCase(wsRepo, wsMemberRepo, boardRepo, userRepo, activityRepo, mocks.NewMockBroadcaster(t), mocks.NewMockTransactor(t))
 			err := uc.DeleteWorkspace(context.Background(), tt.input)
 
 			if tt.wantErr != nil {
--- a/collabotask-backend/internal/usecase/workspace/workspace_broadcast_test.go
+++ b/collabotask-backend/internal/usecase/workspace/workspace_broadcast_test.go
@@ -208,3 +208,41 @@ func TestLeaveWorkspaceBroadcast_CascadeError(t *testing.T) {
 
 	require.Error(t, d.uc.LeaveWorkspace(context.Background(), input))
 }
+
+// --- DeleteWorkspace (UC-06d → WORKSPACE_DELETED per board) ---
+
+func TestDeleteWorkspaceBroadcast(t *testing.T) {
+	requesterID, workspaceID := uuid.New(), uuid.New()
+	boardA, boardB := uuid.New(), uuid.New()
+	ws := &entity.Workspace{ID: workspaceID, OwnerID: requesterID}
+	input := workspace.DeleteWorkspaceInput{RequesterID: requesterID, WorkspaceID: workspaceID}
+
+	t.Run("one WORKSPACE_DELETED per board, nobody evicted", func(t *testing.T) {
+		d := newWSBroadcastDeps(t)
+		d.wsRepo.EXPECT().GetByID(mock.Anything, workspaceID).Return(ws, nil)
+		list := d.boardRepo.EXPECT().GetBoardIDsByWorkspace(mock.Anything, workspaceID).Return([]uuid.UUID{boardA, boardB}, nil)
+		d.wsRepo.EXPECT().Delete(mock.Anything, workspaceID).Return(nil).NotBefore(list.Call)
+		d.broadcaster.EXPECT().Broadcast(boardA, common.WorkspaceDeleted{BoardID: boardA}, requesterID)
+		d.broadcaster.EXPECT().Broadcast(boardB, common.WorkspaceDeleted{BoardID: boardB}, requesterID)
+
+		require.NoError(t, d.uc.DeleteWorkspace(context.Background(), input))
+	})
+
+	t.Run("board lookup fails → still deleted, no broadcast", func(t *testing.T) {
+		d := newWSBroadcastDeps(t)
+		d.wsRepo.EXPECT().GetByID(mock.Anything, workspaceID).Return(ws, nil)
+		d.boardRepo.EXPECT().GetBoardIDsByWorkspace(mock.Anything, workspaceID).Return(nil, errors.New("db down"))
+		d.wsRepo.EXPECT().Delete(mock.Anything, workspaceID).Return(nil)
+
+		require.NoError(t, d.uc.DeleteWorkspace(context.Background(), input))
+	})
+
+	t.Run("delete fails → no broadcast", func(t *testing.T) {
+		d := newWSBroadcastDeps(t)
+		d.wsRepo.EXPECT().GetByID(mock.Anything, workspaceID).Return(ws, nil)
+		d.boardRepo.EXPECT().GetBoardIDsByWorkspace(mock.Anything, workspaceID).Return([]uuid.UUID{boardA}, nil)
+		d.wsRepo.EXPECT().Delete(mock.Anything, workspaceID).Return(errors.New("db down"))
+
+		require.Error(t, d.uc.DeleteWorkspace(context.Background(), input))
+	})
+}
```
</details>

**Expect:** one message per board, with the owner as `actor_id`. Nobody is taken out of a room.

**Check:** `go test ./internal/usecase/workspace/ ./internal/realtime/...`

**Commit:** `feat(realtime): tell open boards when their workspace is deleted`

---

## Step 11 — Item 4: nobody can remove the owner

**Why:** an admin can remove the workspace's owner today, and then nobody can delete the workspace.

**How:** a new error beside `ErrCannotDemoteOwner`, answered the same way (403 `FORBIDDEN`), and a check in the workspace's `remove_member.go` after the *not yourself* check. The existing tests that remove someone need the workspace lookup added.

> **Added in review, 2026-12-26 (not in the code blocks below):**
> - **Swagger:** `RemoveMember`'s comments in `workspace_handler.go` name the owner rule (the description and the 403), and `docs/` is regenerated with the `swag` command in step 12.
> - **One more test:** `TestRemoveMember_WorkspaceLookupFails`. If the workspace lookup fails, the request fails too; without the test, an edit that swallowed the error would pass.

```diff
--- a/collabotask-backend/internal/delivery/http/errors/domain_mapper.go
+++ b/collabotask-backend/internal/delivery/http/errors/domain_mapper.go
@@ -22,6 +22,7 @@ func MapDomainError(err error) *AppError {
 		errors.Is(err, domain.ErrNotWorkspaceAdmin),
 		errors.Is(err, domain.ErrNotWorkspaceOwner),
 		errors.Is(err, domain.ErrWorkspaceOwnerCannotLeave),
+		errors.Is(err, domain.ErrCannotRemoveOwner),
 		errors.Is(err, domain.ErrCannotDemoteOwner):
 		// ErrBoardCannotJoin is 403 (not 409): after self-join's idempotency
 		// check it only ever means "ineligible to join", not a conflict.
--- a/collabotask-backend/internal/domain/sentinel_errors.go
+++ b/collabotask-backend/internal/domain/sentinel_errors.go
@@ -20,6 +20,7 @@ var (
 	ErrCannotRemoveYourself      = errors.New("cannot remove yourself")
 	ErrBoardOwnerCannotLeave     = errors.New("board owner cannot leave without transferring ownership")
 	ErrWorkspaceOwnerCannotLeave = errors.New("workspace owner cannot leave; transfer ownership or delete the workspace")
+	ErrCannotRemoveOwner         = errors.New("cannot remove the workspace owner")
 	ErrCannotDemoteOwner         = errors.New("cannot demote workspace owner below admin")
 	ErrCannotDemoteLastAdmin     = errors.New("cannot demote the last admin; promote another member first")
 	ErrLastAdminCannotLeave      = errors.New("last admin cannot leave; promote another member first")
--- a/collabotask-backend/internal/usecase/workspace/remove_member.go
+++ b/collabotask-backend/internal/usecase/workspace/remove_member.go
@@ -30,6 +30,14 @@ func (wu *WorkspaceUseCase) RemoveMember(ctx context.Context, input RemoveMember
 		return domain.ErrCannotRemoveYourself
 	}
 
+	ws, err := wu.workspaceRepo.GetByID(ctx, input.WorkspaceID)
+	if err != nil {
+		return fmt.Errorf("failed to get workspace: %w", err)
+	}
+	if ws.OwnerID == input.UserID {
+		return domain.ErrCannotRemoveOwner
+	}
+
 	var result repository.WorkspaceCascadeResult
 	if err := wu.tx.WithinTransaction(ctx, func(ctx context.Context) error {
 		var txErr error
```

<details><summary>Test code</summary>

```diff
--- a/collabotask-backend/internal/delivery/http/errors/domain_mapper_test.go
+++ b/collabotask-backend/internal/delivery/http/errors/domain_mapper_test.go
@@ -19,3 +19,9 @@ func TestMapDomainError_InputErrorsAre400(t *testing.T) {
 		})
 	}
 }
+
+func TestMapDomainError_CannotRemoveOwnerIs403(t *testing.T) {
+	got := apperrors.MapDomainError(domain.ErrCannotRemoveOwner)
+	assert.Equal(t, http.StatusForbidden, got.StatusCode)
+	assert.Equal(t, apperrors.ErrCodeForbidden, got.Code)
+}
--- a/collabotask-backend/internal/usecase/workspace/remove_member_test.go
+++ b/collabotask-backend/internal/usecase/workspace/remove_member_test.go
@@ -21,6 +21,7 @@ func TestRemoveMember(t *testing.T) {
 	requesterID := uuid.New()
 	workspaceID := uuid.New()
 	targetID := uuid.New()
+	ownerID := uuid.New()
 
 	adminMember := &entity.WorkspaceMember{
 		WorkspaceID: workspaceID,
@@ -80,6 +81,14 @@ func TestRemoveMember(t *testing.T) {
 			},
 			wantErr: domain.ErrCannotRemoveYourself,
 		},
+		{
+			name:  "target is the workspace owner → ErrCannotRemoveOwner, nobody removed",
+			input: workspace.RemoveMemberInput{RequesterID: requesterID, WorkspaceID: workspaceID, UserID: ownerID},
+			setupMocks: func(wsMemberRepo *mocks.MockWorkspaceMemberRepository) {
+				wsMemberRepo.EXPECT().GetByWorkspaceAndUser(mock.Anything, workspaceID, requesterID).Return(adminMember, nil)
+			},
+			wantErr: domain.ErrCannotRemoveOwner,
+		},
 		{
 			name:  "target member not found → ErrMemberNotFound",
 			input: validInput,
@@ -125,6 +134,7 @@ func TestRemoveMember(t *testing.T) {
 			tx.EXPECT().WithinTransaction(mock.Anything, mock.Anything).
 				RunAndReturn(func(ctx context.Context, fn func(context.Context) error) error { return fn(ctx) }).Maybe()
 
+			wsRepo.EXPECT().GetByID(mock.Anything, workspaceID).Maybe().Return(&entity.Workspace{ID: workspaceID, OwnerID: ownerID}, nil)
 			tt.setupMocks(wsMemberRepo)
 
 			uc := workspace.NewWorkspaceUseCase(wsRepo, wsMemberRepo, boardRepo, userRepo, activityRepo, broadcaster, tx)
--- a/collabotask-backend/internal/usecase/workspace/workspace_activity_test.go
+++ b/collabotask-backend/internal/usecase/workspace/workspace_activity_test.go
@@ -166,6 +166,7 @@ func TestWorkspaceRemoveMemberActivityLog(t *testing.T) {
 		broadcaster := mocks.NewMockBroadcaster(t)
 		tx := mocks.NewMockTransactor(t)
 		stubBroadcastMocks(boardRepo, broadcaster)
+		wsRepo.EXPECT().GetByID(mock.Anything, workspaceID).Return(&entity.Workspace{ID: workspaceID, OwnerID: uuid.New()}, nil)
 		tx.EXPECT().WithinTransaction(mock.Anything, mock.Anything).
 			RunAndReturn(func(ctx context.Context, fn func(context.Context) error) error { return fn(ctx) })
 		return wsRepo, wsMemberRepo, boardRepo, userRepo, activityRepo, broadcaster, tx
--- a/collabotask-backend/internal/usecase/workspace/workspace_broadcast_test.go
+++ b/collabotask-backend/internal/usecase/workspace/workspace_broadcast_test.go
@@ -79,6 +79,7 @@ func TestRemoveMemberBroadcast(t *testing.T) {
 	t.Run("happy path — evict all workspace boards, MEMBER_REMOVED + CARD_UPDATED per affected", func(t *testing.T) {
 		d := newWSBroadcastDeps(t)
 		d.wsMemberRepo.EXPECT().GetByWorkspaceAndUser(mock.Anything, workspaceID, requesterID).Return(adminMember, nil)
+		d.wsRepo.EXPECT().GetByID(mock.Anything, workspaceID).Return(&entity.Workspace{ID: workspaceID, OwnerID: uuid.New()}, nil)
 		d.wsMemberRepo.EXPECT().RemoveWithParticipationCascade(mock.Anything, workspaceID, targetID).Return(
 			repository.WorkspaceCascadeResult{
 				AffectedBoardIDs: []uuid.UUID{boardA, boardB},
@@ -116,6 +117,7 @@ func TestRemoveMemberBroadcast(t *testing.T) {
 	t.Run("board-list error → eviction falls back to AffectedBoardIDs, broadcasts still emitted", func(t *testing.T) {
 		d := newWSBroadcastDeps(t)
 		d.wsMemberRepo.EXPECT().GetByWorkspaceAndUser(mock.Anything, workspaceID, requesterID).Return(adminMember, nil)
+		d.wsRepo.EXPECT().GetByID(mock.Anything, workspaceID).Return(&entity.Workspace{ID: workspaceID, OwnerID: uuid.New()}, nil)
 		d.wsMemberRepo.EXPECT().RemoveWithParticipationCascade(mock.Anything, workspaceID, targetID).Return(
 			repository.WorkspaceCascadeResult{AffectedBoardIDs: []uuid.UUID{boardA}}, nil,
 		)
@@ -143,6 +145,7 @@ func TestRemoveMemberBroadcast_CascadeError(t *testing.T) {
 
 	d := newWSBroadcastDeps(t)
 	d.wsMemberRepo.EXPECT().GetByWorkspaceAndUser(mock.Anything, workspaceID, requesterID).Return(adminMember, nil)
+	d.wsRepo.EXPECT().GetByID(mock.Anything, workspaceID).Return(&entity.Workspace{ID: workspaceID, OwnerID: uuid.New()}, nil)
 	d.wsMemberRepo.EXPECT().RemoveWithParticipationCascade(mock.Anything, workspaceID, targetID).Return(
 		repository.WorkspaceCascadeResult{}, errors.New("db error"),
 	)
```
</details>

**Check:** `go test ./internal/usecase/workspace/ ./internal/delivery/http/errors/`

**Commit:** `fix(workspace): refuse removing the workspace owner`

---

## Step 12 — Item 1: the archived boards list

**Why:** an archived board can be brought back, but no list shows it.

**How:**
1. **The query:** `b.is_archived = $3` instead of `FALSE`, and the value passed down from the handler.
2. **`board_handler.go`:** only `true`, `false` or nothing. Go's `ParseBool` would also accept `1` or `T`, so this is a plain `switch`.
3. **Generated files:**
   ```sh
   mockery
   go run github.com/swaggo/swag/cmd/swag@v1.16.6 init -g cmd/api/main.go
   ```

```diff
--- a/collabotask-backend/internal/delivery/http/handler/board_handler.go
+++ b/collabotask-backend/internal/delivery/http/handler/board_handler.go
@@ -156,8 +156,9 @@ func (bh *BoardHandler) GetBoardDetail(ctx *gin.Context) {
 // @Produce json
 // @Security CSRF
 // @Param workspace_id path string true "Workspace UUID"
+// @Param archived query bool false "true lists the archived boards instead of the active ones" default(false)
 // @Success 200 {object} response.BoardListInWorkspaceSuccessDoc "OK"
-// @Failure 400 {object} response.Failure400BadRequestDoc "Invalid workspace id"
+// @Failure 400 {object} response.Failure400BadRequestDoc "Invalid workspace id, or archived is not true or false"
 // @Failure 401 {object} response.Failure401UnauthorizedDoc "Unauthorized"
 // @Failure 403 {object} response.Failure403ForbiddenDoc "Forbidden"
 // @Failure 404 {object} response.Failure404NotFoundDoc "Not found"
@@ -182,9 +183,27 @@ func (bh *BoardHandler) GetBoardsInWorkspace(ctx *gin.Context) {
 		return
 	}
 
+	archived := false
+	switch ctx.DefaultQuery("archived", "false") {
+	case "false":
+	case "true":
+		archived = true
+	default:
+		response.GenerateErrorResponse(
+			ctx,
+			apperrors.NewAppError(
+				http.StatusBadRequest,
+				apperrors.ErrCodeValidation,
+				"archived must be true or false",
+			),
+		)
+		return
+	}
+
 	input := board.GetBoardsInput{
 		WorkspaceID: workspaceID,
 		RequesterID: userID,
+		Archived:    archived,
 	}
 
 	out, err := bh.boardUseCase.GetBoardsInWorkspace(ctx.Request.Context(), input)
--- a/collabotask-backend/internal/domain/repository/board_repository.go
+++ b/collabotask-backend/internal/domain/repository/board_repository.go
@@ -11,7 +11,9 @@ type BoardRepository interface {
 	CreateWithOwner(ctx context.Context, board *entity.Board, requesterID uuid.UUID) error
 	Update(ctx context.Context, board *entity.Board) error
 	GetByID(ctx context.Context, boardID uuid.UUID) (*entity.Board, error)
-	GetUserBoardsInWorkspace(ctx context.Context, workspaceID, userID uuid.UUID) ([]*entity.BoardListItem, error)
+	// GetUserBoardsInWorkspace lists the boards userID can see: the active ones, or the
+	// archived ones, never both (UC-08).
+	GetUserBoardsInWorkspace(ctx context.Context, workspaceID, userID uuid.UUID, archived bool) ([]*entity.BoardListItem, error)
 	// GetBoardIDsByWorkspace returns the IDs of every board in the workspace
 	// (archived included). The participation-cascade fan-out uses it to evict a
 	// removed user from all workspace board rooms — including WORKSPACE-visible
--- a/collabotask-backend/internal/repository/postgres/board.go
+++ b/collabotask-backend/internal/repository/postgres/board.go
@@ -185,12 +185,13 @@ func (br *boardRepository) GetByID(ctx context.Context, boardID uuid.UUID) (*ent
 	return board, nil
 }
 
-func (br *boardRepository) GetUserBoardsInWorkspace(ctx context.Context, workspaceID, userID uuid.UUID) ([]*entity.BoardListItem, error) {
+func (br *boardRepository) GetUserBoardsInWorkspace(ctx context.Context, workspaceID, userID uuid.UUID, archived bool) ([]*entity.BoardListItem, error) {
 	rows, err := br.exec(ctx).Query(
 		ctx,
 		getUserBoardsInWorkspace,
 		workspaceID,
 		userID,
+		archived,
 	)
 	if err != nil {
 		return nil, fmt.Errorf("failed to query user boards in workspace: %w", err)
--- a/collabotask-backend/internal/repository/postgres/board_queries.go
+++ b/collabotask-backend/internal/repository/postgres/board_queries.go
@@ -50,7 +50,7 @@ const (
 		LEFT JOIN columns col ON col.board_id = b.id
 		LEFT JOIN cards c ON c.column_id = col.id
 		WHERE b.workspace_id = $1
-			AND b.is_archived = FALSE
+			AND b.is_archived = $3
 			AND (
 				wm.role = 'ADMIN'
 				OR b.visibility = 'WORKSPACE'
--- a/collabotask-backend/internal/usecase/board/board_io.go
+++ b/collabotask-backend/internal/usecase/board/board_io.go
@@ -80,6 +80,7 @@ type GetBoardDetailOutput struct {
 type GetBoardsInput struct {
 	WorkspaceID uuid.UUID `validate:"required"`
 	RequesterID uuid.UUID `validate:"required"`
+	Archived    bool
 }
 
 type GetBoardsOutput struct {
--- a/collabotask-backend/internal/usecase/board/get_boards_in_workspace.go
+++ b/collabotask-backend/internal/usecase/board/get_boards_in_workspace.go
@@ -21,7 +21,7 @@ func (bu *BoardUseCase) GetBoardsInWorkspace(ctx context.Context, input GetBoard
 		return nil, domain.ErrUserNotInWorkspace
 	}
 
-	boards, err := bu.boardRepo.GetUserBoardsInWorkspace(ctx, input.WorkspaceID, input.RequesterID)
+	boards, err := bu.boardRepo.GetUserBoardsInWorkspace(ctx, input.WorkspaceID, input.RequesterID, input.Archived)
 	if err != nil {
 		return nil, fmt.Errorf("failed to fetch user boards in workspace: %w", err)
 	}
```

<details><summary>Test code</summary>

```diff
--- /dev/null
+++ b/collabotask-backend/internal/delivery/http/handler/board_handler_test.go
@@ -0,0 +1,52 @@
+package handler
+
+import (
+	"net/http"
+	"net/http/httptest"
+	"testing"
+
+	"github.com/gin-gonic/gin"
+	"github.com/google/uuid"
+	"github.com/stretchr/testify/assert"
+	"github.com/stretchr/testify/mock"
+
+	"collabotask/internal/domain/entity"
+	"collabotask/internal/mocks"
+	"collabotask/internal/usecase/board"
+)
+
+func TestGetBoardsInWorkspace_ArchivedParameter(t *testing.T) {
+	workspaceID, userID := uuid.New(), uuid.New()
+	tests := []struct {
+		query    string
+		status   int
+		archived bool
+	}{
+		{"", http.StatusOK, false},
+		{"?archived=false", http.StatusOK, false},
+		{"?archived=true", http.StatusOK, true},
+		{"?archived=banana", http.StatusBadRequest, false},
+		{"?archived=", http.StatusBadRequest, false},
+	}
+	for _, tt := range tests {
+		t.Run(tt.query, func(t *testing.T) {
+			boardRepo := mocks.NewMockBoardRepository(t)
+			wsMemberRepo := mocks.NewMockWorkspaceMemberRepository(t)
+			if tt.status == http.StatusOK {
+				wsMemberRepo.EXPECT().GetByWorkspaceAndUser(mock.Anything, workspaceID, userID).
+					Return(&entity.WorkspaceMember{WorkspaceID: workspaceID, UserID: userID}, nil)
+				boardRepo.EXPECT().GetUserBoardsInWorkspace(mock.Anything, workspaceID, userID, tt.archived).Return(nil, nil)
+			}
+			h := NewBoardHandler(board.NewBoardUseCase(nil, boardRepo, nil, wsMemberRepo, nil, nil, nil, nil, nil, nil))
+
+			w := httptest.NewRecorder()
+			c, _ := gin.CreateTestContext(w)
+			c.Request = httptest.NewRequest(http.MethodGet, "/"+tt.query, nil)
+			c.Params = gin.Params{{Key: "workspace_id", Value: workspaceID.String()}}
+			c.Set("userID", userID)
+			h.GetBoardsInWorkspace(c)
+
+			assert.Equal(t, tt.status, w.Code, w.Body.String())
+		})
+	}
+}
--- a/collabotask-backend/internal/usecase/board/get_boards_in_workspace_test.go
+++ b/collabotask-backend/internal/usecase/board/get_boards_in_workspace_test.go
@@ -62,7 +62,7 @@ func TestGetBoardsInWorkspace(t *testing.T) {
 			input: validInput,
 			setupMocks: func(d boardTestDeps) {
 				d.wsMbrRepo.EXPECT().GetByWorkspaceAndUser(mock.Anything, workspaceID, requesterID).Return(wsMember, nil)
-				d.boardRepo.EXPECT().GetUserBoardsInWorkspace(mock.Anything, workspaceID, requesterID).Return(nil, errors.New("db error"))
+				d.boardRepo.EXPECT().GetUserBoardsInWorkspace(mock.Anything, workspaceID, requesterID, false).Return(nil, errors.New("db error"))
 			},
 			wantErrMsg: "failed to fetch user boards in workspace",
 		},
@@ -71,7 +71,7 @@ func TestGetBoardsInWorkspace(t *testing.T) {
 			input: validInput,
 			setupMocks: func(d boardTestDeps) {
 				d.wsMbrRepo.EXPECT().GetByWorkspaceAndUser(mock.Anything, workspaceID, requesterID).Return(wsMember, nil)
-				d.boardRepo.EXPECT().GetUserBoardsInWorkspace(mock.Anything, workspaceID, requesterID).Return([]*entity.BoardListItem{}, nil)
+				d.boardRepo.EXPECT().GetUserBoardsInWorkspace(mock.Anything, workspaceID, requesterID, false).Return([]*entity.BoardListItem{}, nil)
 			},
 			checkOut: func(t *testing.T, out *board.GetBoardsOutput) {
 				assert.Empty(t, out.Boards)
@@ -82,7 +82,7 @@ func TestGetBoardsInWorkspace(t *testing.T) {
 			input: validInput,
 			setupMocks: func(d boardTestDeps) {
 				d.wsMbrRepo.EXPECT().GetByWorkspaceAndUser(mock.Anything, workspaceID, requesterID).Return(wsMember, nil)
-				d.boardRepo.EXPECT().GetUserBoardsInWorkspace(mock.Anything, workspaceID, requesterID).Return([]*entity.BoardListItem{
+				d.boardRepo.EXPECT().GetUserBoardsInWorkspace(mock.Anything, workspaceID, requesterID, false).Return([]*entity.BoardListItem{
 					{
 						Board:        entity.Board{ID: boardID, WorkspaceID: workspaceID, Title: "Board A"},
 						UserRole:     entity.BoardRoleMember,
--- a/collabotask-backend/tests/integration/board_list_test.go
+++ b/collabotask-backend/tests/integration/board_list_test.go
@@ -46,7 +46,7 @@ func TestGetUserBoardsInWorkspace_AdminSeesUnjoinedPrivateBoard(t *testing.T) {
 	fx.AddWorkspaceMember(t, ws.ID, admin.ID, entity.WorkspaceRoleAdmin)
 
 	boards, err := pgRepos.NewBoardRepository(testPool).
-		GetUserBoardsInWorkspace(context.Background(), ws.ID, admin.ID)
+		GetUserBoardsInWorkspace(context.Background(), ws.ID, admin.ID, false)
 	require.NoError(t, err)
 
 	require.Equal(t, []uuid.UUID{private.ID}, boardIDs(boards), "the admin must see the private board")
@@ -70,14 +70,14 @@ func TestGetUserBoardsInWorkspace_PlainMemberCannotSeePrivateBoard(t *testing.T)
 
 	boardRepo := pgRepos.NewBoardRepository(testPool)
 
-	boards, err := boardRepo.GetUserBoardsInWorkspace(context.Background(), ws.ID, member.ID)
+	boards, err := boardRepo.GetUserBoardsInWorkspace(context.Background(), ws.ID, member.ID, false)
 	require.NoError(t, err)
 	assert.Empty(t, boardIDs(boards), "a plain member must not see an unjoined private board")
 
 	// Joining flips it: board_members, not visibility, is what grants access.
 	fx.AddBoardMember(t, private.ID, member.ID)
 
-	boards, err = boardRepo.GetUserBoardsInWorkspace(context.Background(), ws.ID, member.ID)
+	boards, err = boardRepo.GetUserBoardsInWorkspace(context.Background(), ws.ID, member.ID, false)
 	require.NoError(t, err)
 	require.Equal(t, []uuid.UUID{private.ID}, boardIDs(boards), "a joined private board is listed")
 	assert.Equal(t, entity.BoardJoined, boards[0].AccessStatus)
@@ -99,7 +99,7 @@ func TestGetUserBoardsInWorkspace_PlainMemberSeesWorkspaceBoard(t *testing.T) {
 
 	boardRepo := pgRepos.NewBoardRepository(testPool)
 
-	boards, err := boardRepo.GetUserBoardsInWorkspace(context.Background(), ws.ID, member.ID)
+	boards, err := boardRepo.GetUserBoardsInWorkspace(context.Background(), ws.ID, member.ID, false)
 	require.NoError(t, err)
 	require.Equal(t, []uuid.UUID{board.ID}, boardIDs(boards))
 	assert.Equal(t, entity.BoardCanJoin, boards[0].AccessStatus, "visible but not joined → CAN_JOIN")
@@ -107,7 +107,7 @@ func TestGetUserBoardsInWorkspace_PlainMemberSeesWorkspaceBoard(t *testing.T) {
 
 	fx.AddBoardMember(t, board.ID, member.ID)
 
-	boards, err = boardRepo.GetUserBoardsInWorkspace(context.Background(), ws.ID, member.ID)
+	boards, err = boardRepo.GetUserBoardsInWorkspace(context.Background(), ws.ID, member.ID, false)
 	require.NoError(t, err)
 	require.Len(t, boards, 1, "joining must not duplicate the board row")
 	assert.Equal(t, entity.BoardJoined, boards[0].AccessStatus)
@@ -128,9 +128,32 @@ func TestGetUserBoardsInWorkspace_ExcludesArchivedBoards(t *testing.T) {
 	boardRepo := pgRepos.NewBoardRepository(testPool)
 	require.NoError(t, boardRepo.SetArchived(context.Background(), archived.ID, true))
 
-	boards, err := boardRepo.GetUserBoardsInWorkspace(context.Background(), ws.ID, owner.ID)
+	boards, err := boardRepo.GetUserBoardsInWorkspace(context.Background(), ws.ID, owner.ID, false)
 	require.NoError(t, err)
 	assert.Equal(t, []uuid.UUID{kept.ID}, boardIDs(boards), "an archived board must not be listed")
+
+	boards, err = boardRepo.GetUserBoardsInWorkspace(context.Background(), ws.ID, owner.ID, true)
+	require.NoError(t, err)
+	assert.Equal(t, []uuid.UUID{archived.ID}, boardIDs(boards), "archived=true lists only the archived board")
+}
+
+// TestGetUserBoardsInWorkspace_ArchivedKeepsVisibility — archiving moves a board between
+// two lists; it never shows a PRIVATE board to someone who could not see it before.
+func TestGetUserBoardsInWorkspace_ArchivedKeepsVisibility(t *testing.T) {
+	t.Cleanup(func() { testutil.TruncateAll(t, testPool) })
+
+	owner, member := fx.CreateTestUser(t), fx.CreateTestUser(t)
+	ws := fx.CreateTestWorkspace(t, owner.ID)
+	fx.AddWorkspaceMember(t, ws.ID, owner.ID, entity.WorkspaceRoleAdmin)
+	fx.AddWorkspaceMember(t, ws.ID, member.ID, entity.WorkspaceRoleMember)
+	private := fx.CreateTestBoardWithVisibility(t, ws.ID, owner.ID, entity.BoardVisibilityPrivate)
+
+	boardRepo := pgRepos.NewBoardRepository(testPool)
+	require.NoError(t, boardRepo.SetArchived(context.Background(), private.ID, true))
+
+	boards, err := boardRepo.GetUserBoardsInWorkspace(context.Background(), ws.ID, member.ID, true)
+	require.NoError(t, err)
+	assert.Empty(t, boards)
 }
 
 // TestGetUserBoardsInWorkspace_NonWorkspaceMemberSeesNothing — the INNER JOIN on
@@ -149,7 +172,7 @@ func TestGetUserBoardsInWorkspace_NonWorkspaceMemberSeesNothing(t *testing.T) {
 	outsiderBoard := fx.CreateTestBoard(t, ws.ID, outsider.ID)
 
 	boards, err := pgRepos.NewBoardRepository(testPool).
-		GetUserBoardsInWorkspace(context.Background(), ws.ID, outsider.ID)
+		GetUserBoardsInWorkspace(context.Background(), ws.ID, outsider.ID, false)
 	require.NoError(t, err)
 	assert.Empty(t, boardIDs(boards),
 		"a non-workspace-member sees nothing, including the board they created")
@@ -157,7 +180,7 @@ func TestGetUserBoardsInWorkspace_NonWorkspaceMemberSeesNothing(t *testing.T) {
 	// Sanity: that board does exist and does list for a workspace admin, so the empty
 	// result above is the workspace gate, not a missing fixture.
 	adminView, err := pgRepos.NewBoardRepository(testPool).
-		GetUserBoardsInWorkspace(context.Background(), ws.ID, owner.ID)
+		GetUserBoardsInWorkspace(context.Background(), ws.ID, owner.ID, false)
 	require.NoError(t, err)
 	assert.Contains(t, boardIDs(adminView), outsiderBoard.ID)
 }
@@ -200,7 +223,7 @@ func TestGetUserBoardsInWorkspace_CountsDistinctMembersAndCards(t *testing.T) {
 	fx.CreateTestCard(t, colC2.ID, boardC.ID, owner.ID)
 
 	boards, err := pgRepos.NewBoardRepository(testPool).
-		GetUserBoardsInWorkspace(context.Background(), ws.ID, owner.ID)
+		GetUserBoardsInWorkspace(context.Background(), ws.ID, owner.ID, false)
 	require.NoError(t, err)
 	require.Len(t, boards, 3)
 
```
</details>

**Expect:** without the parameter, nothing changes. With `?archived=true`, only archived boards, under the same visibility rule. Anything else is 400.

**Check:** `go test ./internal/...`, then with Docker `go test ./tests/integration/... -run GetUserBoardsInWorkspace`

**Commit:** `feat(board): list archived boards with ?archived=true`

---

## Step 13 — Item 7: the workspace list carries its boards

**Why:** the Workspaces page shows each workspace's boards, and `board_count` is always 0 today.

**How:**
1. **`board_queries.go`:** the rule for who can see a board moves into one constant, `boardVisibleToUser`, used by both lists so they can't disagree. A second query lists your boards across all your workspaces.
2. **`board.go`, `board_repository.go`:** `GetUserActiveBoards`.
3. **`get_workspaces.go`:** groups them by workspace, keeping the order.
4. **`workspace_response.go`:** `boards`, never `null`, and `board_count` as its length. The old zero goes from the query, the entity and the usecase.
5. **Generated files:** `mockery` and `swag`, as in step 12.

```diff
--- a/collabotask-backend/internal/delivery/http/response/workspace_response.go
+++ b/collabotask-backend/internal/delivery/http/response/workspace_response.go
@@ -26,9 +26,17 @@ type WorkspaceResponse struct {
 type WorkspaceWithMetaResponse struct {
 	WorkspaceResponse
 
-	MemberCount uint                 `json:"member_count"`
-	BoardCount  uint                 `json:"board_count"`
-	Role        entity.WorkspaceRole `json:"role"`
+	MemberCount uint                   `json:"member_count"`
+	BoardCount  uint                   `json:"board_count"` // len(Boards)
+	Boards      []BoardSummaryResponse `json:"boards"`      // [] when there are none, never null
+	Role        entity.WorkspaceRole   `json:"role"`
+}
+
+// BoardSummaryResponse is a board as the workspace list shows it: its mark and its name.
+type BoardSummaryResponse struct {
+	ID              uuid.UUID `json:"id"`
+	Title           string    `json:"title"`
+	BackgroundColor string    `json:"background_color"`
 }
 
 type WorkspaceMemberResponse struct {
@@ -58,10 +66,16 @@ func WorkspaceToResponse(w *entity.Workspace) WorkspaceResponse {
 }
 
 func WorkspaceWithMetaToResponse(w workspace.WorkspaceWithMeta) WorkspaceWithMetaResponse {
+	boards := make([]BoardSummaryResponse, 0, len(w.Boards))
+	for _, b := range w.Boards {
+		boards = append(boards, BoardSummaryResponse{ID: b.ID, Title: b.Title, BackgroundColor: b.BackgroundColor})
+	}
+
 	return WorkspaceWithMetaResponse{
 		WorkspaceResponse: WorkspaceToResponse(w.Workspace),
 		MemberCount:       w.MemberCount,
-		BoardCount:        w.BoardCount,
+		BoardCount:        uint(len(boards)),
+		Boards:            boards,
 		Role:              w.Role,
 	}
 }
--- a/collabotask-backend/internal/domain/entity/workspace.go
+++ b/collabotask-backend/internal/domain/entity/workspace.go
@@ -20,7 +20,6 @@ type WorkspaceListItem struct {
 
 	Role        WorkspaceRole `json:"role"`
 	MemberCount uint          `json:"member_count"`
-	BoardCount  uint          `json:"board_count"`
 }
 
 func (Workspace) TableName() string {
--- a/collabotask-backend/internal/domain/repository/board_repository.go
+++ b/collabotask-backend/internal/domain/repository/board_repository.go
@@ -14,6 +14,10 @@ type BoardRepository interface {
 	// GetUserBoardsInWorkspace lists the boards userID can see: the active ones, or the
 	// archived ones, never both (UC-08).
 	GetUserBoardsInWorkspace(ctx context.Context, workspaceID, userID uuid.UUID, archived bool) ([]*entity.BoardListItem, error)
+	// GetUserActiveBoards lists every active board userID can see, in all their
+	// workspaces, newest first (UC-05). Only ID, WorkspaceID, Title and
+	// BackgroundColor are filled.
+	GetUserActiveBoards(ctx context.Context, userID uuid.UUID) ([]*entity.Board, error)
 	// GetBoardIDsByWorkspace returns the IDs of every board in the workspace
 	// (archived included). The participation-cascade fan-out uses it to evict a
 	// removed user from all workspace board rooms — including WORKSPACE-visible
--- a/collabotask-backend/internal/repository/postgres/board.go
+++ b/collabotask-backend/internal/repository/postgres/board.go
@@ -247,6 +247,28 @@ func (br *boardRepository) GetUserBoardsInWorkspace(ctx context.Context, workspa
 	return boards, nil
 }
 
+func (br *boardRepository) GetUserActiveBoards(ctx context.Context, userID uuid.UUID) ([]*entity.Board, error) {
+	rows, err := br.exec(ctx).Query(ctx, getUserActiveBoardsQuery, userID)
+	if err != nil {
+		return nil, fmt.Errorf("failed to query user's active boards: %w", err)
+	}
+	defer rows.Close()
+
+	boards := make([]*entity.Board, 0, defaultBoardCaps)
+	for rows.Next() {
+		board := &entity.Board{}
+		if err := rows.Scan(&board.ID, &board.WorkspaceID, &board.Title, &board.BackgroundColor); err != nil {
+			return nil, fmt.Errorf("failed to scan board: %w", err)
+		}
+		boards = append(boards, board)
+	}
+	if err := rows.Err(); err != nil {
+		return nil, fmt.Errorf("error iterating user's active boards: %w", err)
+	}
+
+	return boards, nil
+}
+
 func (br *boardRepository) GetBoardIDsByWorkspace(ctx context.Context, workspaceID uuid.UUID) ([]uuid.UUID, error) {
 	rows, err := br.exec(ctx).Query(ctx, getBoardIDsByWorkspaceQuery, workspaceID)
 	if err != nil {
--- a/collabotask-backend/internal/repository/postgres/board_queries.go
+++ b/collabotask-backend/internal/repository/postgres/board_queries.go
@@ -1,6 +1,13 @@
 package postgres
 
 const (
+	// boardVisibleToUser is who may see a board (ADR-005, SRS UC-08). The query must join
+	// boards b, the user's workspace_members wm and, by LEFT JOIN, their board_members bm.
+	boardVisibleToUser = `(
+				wm.role = 'ADMIN'
+				OR b.visibility = 'WORKSPACE'
+				OR bm.user_id IS NOT NULL
+			)`
 	createBoardQuery = `
 		INSERT INTO boards (workspace_id, title, description, created_by, is_archived, background_color, visibility, created_at, updated_at)
 		VALUES ($1, $2, $3, $4, FALSE, $5, $6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
@@ -51,14 +58,20 @@ const (
 		LEFT JOIN cards c ON c.column_id = col.id
 		WHERE b.workspace_id = $1
 			AND b.is_archived = $3
-			AND (
-				wm.role = 'ADMIN'
-				OR b.visibility = 'WORKSPACE'
-				OR bm.user_id IS NOT NULL
-			)
+			AND ` + boardVisibleToUser + `
 		GROUP BY b.id, b.workspace_id, b.title, b.description, b.created_by, b.is_archived, b.background_color, b.visibility, b.created_at, b.updated_at, wm.role, bm.role, bm.user_id
 		ORDER BY b.created_at DESC
 	`
+	// getUserActiveBoardsQuery is the slim summary behind the workspace list (UC-05).
+	getUserActiveBoardsQuery = `
+		SELECT b.id, b.workspace_id, b.title, b.background_color
+		FROM boards b
+		INNER JOIN workspace_members wm ON b.workspace_id = wm.workspace_id AND wm.user_id = $1
+		LEFT JOIN board_members bm ON b.id = bm.board_id AND bm.user_id = $1
+		WHERE b.is_archived = FALSE
+			AND ` + boardVisibleToUser + `
+		ORDER BY b.created_at DESC
+	`
 	setBoardArchivedQuery = `
 		UPDATE boards SET is_archived = $2, updated_at = CURRENT_TIMESTAMP
 		WHERE id = $1
--- a/collabotask-backend/internal/repository/postgres/workspace.go
+++ b/collabotask-backend/internal/repository/postgres/workspace.go
@@ -194,7 +194,7 @@ func (w *workspaceRepository) GetUserWorkspaces(ctx context.Context, userID uuid
 	for rows.Next() {
 		var description *string
 		var role string
-		var memberCount, boardCount int64
+		var memberCount int64
 		workspace := &entity.WorkspaceListItem{}
 
 		err := rows.Scan(
@@ -206,7 +206,6 @@ func (w *workspaceRepository) GetUserWorkspaces(ctx context.Context, userID uuid
 			&workspace.UpdatedAt,
 			&role,
 			&memberCount,
-			&boardCount,
 		)
 		if err != nil {
 			return nil, fmt.Errorf("failed to scan user's workspace: %w", err)
@@ -215,7 +214,6 @@ func (w *workspaceRepository) GetUserWorkspaces(ctx context.Context, userID uuid
 		workspace.Description = description
 		workspace.Role = entity.WorkspaceRole(role)
 		workspace.MemberCount = uint(memberCount)
-		workspace.BoardCount = uint(boardCount)
 
 		workspaces = append(workspaces, workspace)
 	}
--- a/collabotask-backend/internal/repository/postgres/workspace_queries.go
+++ b/collabotask-backend/internal/repository/postgres/workspace_queries.go
@@ -26,8 +26,7 @@ const (
 		SELECT
 			w.id, w.name, w.description, w.owner_id, w.created_at, w.updated_at,
 			wm.role AS role,
-			COUNT(DISTINCT wm2.user_id) AS member_count,
-			0::bigint AS board_count
+			COUNT(DISTINCT wm2.user_id) AS member_count
 		FROM workspaces w
 		INNER JOIN workspace_members wm ON w.id = wm.workspace_id AND wm.user_id = $1
 		LEFT JOIN workspace_members wm2 ON w.id = wm2.workspace_id
--- a/collabotask-backend/internal/usecase/workspace/get_workspaces.go
+++ b/collabotask-backend/internal/usecase/workspace/get_workspaces.go
@@ -1,8 +1,11 @@
 package workspace
 
 import (
+	"collabotask/internal/domain/entity"
 	"context"
 	"fmt"
+
+	"github.com/google/uuid"
 )
 
 func (wu *WorkspaceUseCase) GetWorkspaces(ctx context.Context, input GetWorkspacesInput) (*GetWorkspacesOutput, error) {
@@ -11,13 +14,22 @@ func (wu *WorkspaceUseCase) GetWorkspaces(ctx context.Context, input GetWorkspac
 		return nil, fmt.Errorf("failed to fetch user workspaces: %w", err)
 	}
 
+	boards, err := wu.boardRepo.GetUserActiveBoards(ctx, input.UserID)
+	if err != nil {
+		return nil, fmt.Errorf("failed to fetch user's boards: %w", err)
+	}
+	boardsByWorkspace := make(map[uuid.UUID][]*entity.Board, len(userWorkspaces))
+	for _, b := range boards {
+		boardsByWorkspace[b.WorkspaceID] = append(boardsByWorkspace[b.WorkspaceID], b)
+	}
+
 	workspaces := make([]WorkspaceWithMeta, 0, len(userWorkspaces))
 	for _, item := range userWorkspaces {
 		ws := item.Workspace
 		workspaces = append(workspaces, WorkspaceWithMeta{
 			Workspace:   &ws,
 			MemberCount: item.MemberCount,
-			BoardCount:  item.BoardCount,
+			Boards:      boardsByWorkspace[ws.ID],
 			Role:        item.Role,
 		})
 	}
--- a/collabotask-backend/internal/usecase/workspace/workspace_io.go
+++ b/collabotask-backend/internal/usecase/workspace/workspace_io.go
@@ -14,7 +14,7 @@ import (
 type WorkspaceWithMeta struct {
 	Workspace   *entity.Workspace
 	MemberCount uint
-	BoardCount  uint
+	Boards      []*entity.Board // the active boards the user can see; board_count is its length
 	Role        entity.WorkspaceRole
 }
 
```

<details><summary>Test code</summary>

```diff
--- /dev/null
+++ b/collabotask-backend/internal/delivery/http/response/workspace_response_test.go
@@ -0,0 +1,24 @@
+package response
+
+import (
+	"encoding/json"
+	"testing"
+
+	"github.com/google/uuid"
+	"github.com/stretchr/testify/assert"
+	"github.com/stretchr/testify/require"
+
+	"collabotask/internal/domain/entity"
+	"collabotask/internal/usecase/workspace"
+)
+
+func TestWorkspaceWithMetaToResponse_Boards(t *testing.T) {
+	b := &entity.Board{ID: uuid.New(), Title: "Launch", BackgroundColor: "#3B82F6"}
+	got := WorkspaceWithMetaToResponse(workspace.WorkspaceWithMeta{Workspace: &entity.Workspace{}, Boards: []*entity.Board{b}})
+	assert.Equal(t, []BoardSummaryResponse{{ID: b.ID, Title: "Launch", BackgroundColor: "#3B82F6"}}, got.Boards)
+	assert.Equal(t, uint(1), got.BoardCount)
+
+	raw, err := json.Marshal(WorkspaceWithMetaToResponse(workspace.WorkspaceWithMeta{Workspace: &entity.Workspace{}}))
+	require.NoError(t, err)
+	assert.Contains(t, string(raw), `"boards":[]`, "never null")
+}
--- a/collabotask-backend/internal/usecase/workspace/get_workspaces_test.go
+++ b/collabotask-backend/internal/usecase/workspace/get_workspaces_test.go
@@ -17,25 +17,37 @@ import (
 
 func TestGetWorkspaces(t *testing.T) {
 	userID := uuid.New()
-	wsID := uuid.New()
+	wsID, emptyWsID := uuid.New(), uuid.New()
+	newer := &entity.Board{ID: uuid.New(), WorkspaceID: wsID, Title: "Launch"}
+	older := &entity.Board{ID: uuid.New(), WorkspaceID: wsID, Title: "Roadmap"}
+	elsewhere := &entity.Board{ID: uuid.New(), WorkspaceID: uuid.New()} // joined between the two queries
 
 	tests := []struct {
 		name       string
-		setupMocks func(wsRepo *mocks.MockWorkspaceRepository)
+		setupMocks func(wsRepo *mocks.MockWorkspaceRepository, boardRepo *mocks.MockBoardRepository)
 		wantErrMsg string
 		checkOut   func(t *testing.T, out *workspace.GetWorkspacesOutput)
 	}{
 		{
 			name: "GetUserWorkspaces fails → wrapped error",
-			setupMocks: func(wsRepo *mocks.MockWorkspaceRepository) {
+			setupMocks: func(wsRepo *mocks.MockWorkspaceRepository, boardRepo *mocks.MockBoardRepository) {
 				wsRepo.EXPECT().GetUserWorkspaces(mock.Anything, userID).Return(nil, errors.New("db error"))
 			},
 			wantErrMsg: "failed to fetch user workspaces",
 		},
+		{
+			name: "GetUserActiveBoards fails → the whole list fails",
+			setupMocks: func(wsRepo *mocks.MockWorkspaceRepository, boardRepo *mocks.MockBoardRepository) {
+				wsRepo.EXPECT().GetUserWorkspaces(mock.Anything, userID).Return([]*entity.WorkspaceListItem{}, nil)
+				boardRepo.EXPECT().GetUserActiveBoards(mock.Anything, userID).Return(nil, errors.New("db error"))
+			},
+			wantErrMsg: "failed to fetch user's boards",
+		},
 		{
 			name: "success — empty list",
-			setupMocks: func(wsRepo *mocks.MockWorkspaceRepository) {
+			setupMocks: func(wsRepo *mocks.MockWorkspaceRepository, boardRepo *mocks.MockBoardRepository) {
 				wsRepo.EXPECT().GetUserWorkspaces(mock.Anything, userID).Return([]*entity.WorkspaceListItem{}, nil)
+				boardRepo.EXPECT().GetUserActiveBoards(mock.Anything, userID).Return(nil, nil)
 			},
 			checkOut: func(t *testing.T, out *workspace.GetWorkspacesOutput) {
 				t.Helper()
@@ -44,24 +56,26 @@ func TestGetWorkspaces(t *testing.T) {
 		},
 		{
 			name: "success — with workspaces",
-			setupMocks: func(wsRepo *mocks.MockWorkspaceRepository) {
+			setupMocks: func(wsRepo *mocks.MockWorkspaceRepository, boardRepo *mocks.MockBoardRepository) {
 				wsRepo.EXPECT().GetUserWorkspaces(mock.Anything, userID).Return([]*entity.WorkspaceListItem{
 					{
 						Workspace:   entity.Workspace{ID: wsID, Name: "Dev Team", OwnerID: userID},
 						Role:        entity.WorkspaceRoleAdmin,
 						MemberCount: 3,
-						BoardCount:  2,
 					},
+					{Workspace: entity.Workspace{ID: emptyWsID}},
 				}, nil)
+				boardRepo.EXPECT().GetUserActiveBoards(mock.Anything, userID).Return([]*entity.Board{newer, elsewhere, older}, nil)
 			},
 			checkOut: func(t *testing.T, out *workspace.GetWorkspacesOutput) {
 				t.Helper()
-				require.Len(t, out.Workspaces, 1)
+				require.Len(t, out.Workspaces, 2)
 				assert.Equal(t, wsID, out.Workspaces[0].Workspace.ID)
 				assert.Equal(t, "Dev Team", out.Workspaces[0].Workspace.Name)
 				assert.Equal(t, entity.WorkspaceRoleAdmin, out.Workspaces[0].Role)
 				assert.Equal(t, uint(3), out.Workspaces[0].MemberCount)
-				assert.Equal(t, uint(2), out.Workspaces[0].BoardCount)
+				assert.Equal(t, []*entity.Board{newer, older}, out.Workspaces[0].Boards, "grouped, order kept")
+				assert.Empty(t, out.Workspaces[1].Boards)
 			},
 		},
 	}
@@ -77,9 +91,10 @@ func TestGetWorkspaces(t *testing.T) {
 			activityRepo := mocks.NewMockActivityRepository(t)
 			activityRepo.EXPECT().Log(mock.Anything, mock.Anything).Maybe().Return(nil)
 
-			tt.setupMocks(wsRepo)
+			boardRepo := mocks.NewMockBoardRepository(t)
+			tt.setupMocks(wsRepo, boardRepo)
 
-			uc := workspace.NewWorkspaceUseCase(wsRepo, wsMemberRepo, mocks.NewMockBoardRepository(t), userRepo, activityRepo, mocks.NewMockBroadcaster(t), mocks.NewMockTransactor(t))
+			uc := workspace.NewWorkspaceUseCase(wsRepo, wsMemberRepo, boardRepo, userRepo, activityRepo, mocks.NewMockBroadcaster(t), mocks.NewMockTransactor(t))
 			out, err := uc.GetWorkspaces(context.Background(), workspace.GetWorkspacesInput{UserID: userID})
 
 			if tt.wantErrMsg != "" {
--- a/collabotask-backend/tests/integration/board_list_test.go
+++ b/collabotask-backend/tests/integration/board_list_test.go
@@ -244,3 +244,38 @@ func TestGetUserBoardsInWorkspace_CountsDistinctMembersAndCards(t *testing.T) {
 	assert.Equal(t, uint(1), byID[boardC.ID].MemberCount)
 	assert.Equal(t, uint(3), byID[boardC.ID].CardCount, "cards across several columns are summed once each")
 }
+
+// TestGetUserActiveBoards — the workspace list's boards (UC-05) follow the same visibility
+// rule as one workspace's board list, across every workspace at once.
+func TestGetUserActiveBoards(t *testing.T) {
+	t.Cleanup(func() { testutil.TruncateAll(t, testPool) })
+
+	owner, member, outsider := fx.CreateTestUser(t), fx.CreateTestUser(t), fx.CreateTestUser(t)
+	ws1, ws2 := fx.CreateTestWorkspace(t, owner.ID), fx.CreateTestWorkspace(t, owner.ID)
+	for _, ws := range []*entity.Workspace{ws1, ws2} {
+		fx.AddWorkspaceMember(t, ws.ID, owner.ID, entity.WorkspaceRoleAdmin)
+		fx.AddWorkspaceMember(t, ws.ID, member.ID, entity.WorkspaceRoleMember)
+	}
+	open1 := fx.CreateTestBoardWithVisibility(t, ws1.ID, owner.ID, entity.BoardVisibilityWorkspace)
+	private := fx.CreateTestBoardWithVisibility(t, ws1.ID, owner.ID, entity.BoardVisibilityPrivate)
+	joined := fx.CreateTestBoardWithVisibility(t, ws1.ID, owner.ID, entity.BoardVisibilityPrivate)
+	fx.AddBoardMember(t, joined.ID, member.ID)
+	open2 := fx.CreateTestBoardWithVisibility(t, ws2.ID, owner.ID, entity.BoardVisibilityWorkspace)
+	archived := fx.CreateTestBoardWithVisibility(t, ws2.ID, owner.ID, entity.BoardVisibilityWorkspace)
+
+	repo := pgRepos.NewBoardRepository(testPool)
+	require.NoError(t, repo.SetArchived(context.Background(), archived.ID, true))
+
+	list := func(userID uuid.UUID) []uuid.UUID {
+		boards, err := repo.GetUserActiveBoards(context.Background(), userID)
+		require.NoError(t, err)
+		ids := []uuid.UUID{}
+		for _, b := range boards {
+			ids = append(ids, b.ID)
+		}
+		return ids
+	}
+	assert.ElementsMatch(t, []uuid.UUID{open1.ID, private.ID, joined.ID, open2.ID}, list(owner.ID))
+	assert.ElementsMatch(t, []uuid.UUID{open1.ID, joined.ID, open2.ID}, list(member.ID))
+	assert.Empty(t, list(outsider.ID))
+}
```
</details>

**Expect:** two queries for the whole list, however many workspaces you have. A plain member doesn't see, or count, private boards they aren't on.

**Check:** `go test ./internal/...`, then with Docker `go test ./tests/integration/... -run GetUserActiveBoards`

**Commit:** `feat(workspace): list each workspace's boards and fix board_count`

---

## Step 14 — Closing documents

**How:**
1. **SRS:** remove every *not built yet* and *not built yet, §9* that belongs to these items (`grep -n "not built yet\|Not built yet" docs/spesifications/001-software-specifications.md`), and mark §9's entries ✅ FIXED.
2. **ADR-068:** *Status* and edit 3 say built. **`frontend-architecture.md`:** its *backend item* notes say built.
3. **`docs/build-log.md`:** an entry: what changed, the decisions that matter, what is left.
4. **`CLAUDE.md` › `## Now`:** what comes next. Left open: item 8, and the Penpot wording below.
5. **`handoff-after-design.md`:** step 5 and its table.

**Commit:** `docs: record the backend items`

---

## Step 15 — Whole-branch check

1. **What CI runs**, from `collabotask-backend/` with Docker running:
   ```sh
   test -z "$(gofmt -l .)" && go vet ./... && golangci-lint run && go test -race ./...
   mockery && go run github.com/swaggo/swag/cmd/swag@v1.16.6 init -g cmd/api/main.go && git status --short
   ```
   The last command prints nothing: the generated files are up to date.
2. **The browser tests**, from `collabotask-frontend/`: `pnpm test:e2e`.
3. **The whole thing, for real.** Start the API, save the script below **outside the repo** as `check.mjs`, and run it with Node 22 or later. Use your API's address, and an origin from your `CORS_ALLOWED_ORIGINS`:
   ```sh
   node check.mjs http://localhost:8080 http://localhost:3000
   ```
   It registers four people with `@example.com` addresses in your local database and checks items 1, 3, 4, 5, 6, 7, 9, 10 and 14 over HTTP and real connections. It ends with `all ok`. On the code from before this branch, all 14 lines fail.

<details><summary><code>check.mjs</code></summary>

```js
// End-to-end check of the backend items. Node 22 or later, no packages.
// Usage: node check.mjs [http://localhost:8080] [an origin from CORS_ALLOWED_ORIGINS]
const base = process.argv[2] ?? "http://localhost:8080";
const origin = process.argv[3] ?? "http://localhost:3000";
const run = Date.now();
let failed = 0;
const check = (what, ok, got) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${what}${ok ? "" : `  got: ${JSON.stringify(got)}`}`);
  if (!ok) failed++;
};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

async function call(who, method, path, body) {
  const res = await fetch(`${base}/api/v1${path}`, {
    method,
    headers: { "Content-Type": "application/json", "X-CSRF-Protection": "1", Cookie: who?.cookie ?? "" },
    body: body && JSON.stringify(body),
  });
  const json = await res.json();
  return { status: res.status, data: json.data, text: JSON.stringify(json), cookie: res.headers.get("set-cookie")?.split(";")[0] };
}
async function register(name) {
  const r = await call(null, "POST", "/auth/register", { email: `${name}-${run}@example.com`, name, password: "Password1!" });
  if (r.status !== 201) throw new Error(`register: ${r.text}`);
  return { ...r.data.user, cookie: r.cookie };
}
// A browser tab with a board open. frames collects everything it receives.
async function tab(who, boardId) {
  const ws = new WebSocket(base.replace("http", "ws") + "/ws", { headers: { Cookie: who.cookie, Origin: origin } });
  const t = { ws, frames: [] };
  ws.onmessage = (m) => t.frames.push(JSON.parse(m.data));
  await new Promise((ok, bad) => { ws.onopen = ok; ws.onerror = () => bad(new Error("websocket refused: check the origin")); });
  t.join = async (id) => { ws.send(JSON.stringify({ type: "JOIN_BOARD", payload: { board_id: id } })); await wait(); };
  t.take = async () => { await wait(); return t.frames.splice(0); };
  await t.join(boardId);
  await t.take();
  return t;
}
const wait = () => new Promise((r) => setTimeout(r, 250));
const types = (frames) => frames.map((f) => f.type);

const ana = await register("Ana"), budi = await register("Budi"), citra = await register("Citra");
const ws = (await call(ana, "POST", "/workspace", { name: "Check" })).data;
const W = `/workspace/${ws.id}`;
await call(ana, "POST", `${W}/member/invite`, { emails: [budi.email, citra.email] });
const newBoard = async (title) => (await call(ana, "POST", `${W}/board`, { title, visibility: "WORKSPACE" })).data;
const one = await newBoard("One"), two = await newBoard("Two");

let r = await call(null, "POST", "/auth/register", { email: `n-${run}@example.com`, name: "é".repeat(200), password: "Password1!" });
check("9  a name of 200 é is accepted", r.status === 201, r.text);
r = await call(null, "POST", "/auth/register", { email: `${"a".repeat(260)}@example.com`, name: "Long", password: "Password1!" });
check("9  an email over 255 is 400", r.status === 400, r.text);

r = await call(ana, "GET", "/workspace");
check("7  the list carries both boards, newest first", same(r.data[0].boards?.map((b) => b.title), ["Two", "One"]) && r.data[0].board_count === 2, r.data[0]);

const anaTab = await tab(ana, one.id);
await call(budi, "POST", `${W}/board/${one.id}/join`);
let f = await anaTab.take();
check("5  joining sends MEMBER_ADDED", same(types(f), ["MEMBER_ADDED"]) && !!f[0].payload.user.joined_at, f);
check("6  actor_id is the joiner", f[0]?.actor_id === budi.id, f[0]);

const budiTab = await tab(budi, one.id);
await anaTab.take();
await call(budi, "POST", `${W}/board/${one.id}/leave`);
f = await budiTab.take();
check("5  the leaver's tab gets left_board", f[0]?.type === "ACCESS_REVOKED" && f[0].payload.reason === "left_board", f);
f = await anaTab.take();
check("5  the others get USER_LEFT, then MEMBER_REMOVED", same(types(f), ["USER_LEFT", "MEMBER_REMOVED"]), f);

await budiTab.join(two.id);
f = await budiTab.take();
check("10 the same connection opens another board", types(f).includes("ACTIVE_USERS"), f);
const here = f.find((x) => x.type === "ACTIVE_USERS")?.payload;
check("14 ACTIVE_USERS carries its data in payload", here?.board_id === two.id && here.users[0]?.name === "Budi", f);

await call(ana, "PATCH", `${W}/member/${budi.id}/role`, { role: "ADMIN" });
r = await call(budi, "DELETE", `${W}/member/remove/${ana.id}`);
check("4  an admin can't remove the owner: 403", r.status === 403, r.text);

await call(ana, "POST", `${W}/board/${one.id}/archive`, { is_archived: true });
const titles = async (q) => (await call(ana, "GET", `${W}/board${q}`)).data?.map((b) => b.title);
check("1  no parameter lists the active board", same(await titles(""), ["Two"]), await titles(""));
check("1  archived=true lists the archived one", same(await titles("?archived=true"), ["One"]), await titles("?archived=true"));
r = await call(ana, "GET", `${W}/board?archived=banana`);
check("1  archived=banana is 400", r.status === 400, r.text);

await budiTab.take();
r = await call(ana, "DELETE", W);
f = (await budiTab.take()).filter((x) => x.type === "WORKSPACE_DELETED");
check("3  the open board hears WORKSPACE_DELETED from the owner", f[0]?.payload.board_id === two.id && f[0].actor_id === ana.id, f);

console.log(failed ? `\n${failed} failed` : "\nall ok");
process.exit(failed ? 1 : 0);
```
</details>

4. **You:** push, open the PR, merge when the four checks are green.

---

## After this branch

- **Penpot:** 2.12's third wording, *This board's workspace was deleted.*, in its own session (`CLAUDE.md`, *If the Penpot file is touched again*).
- **The app**, when the board page is built: `frontend-architecture.md` › *WS event routing* says what to do with each new message.
- **Item 8, rate limiting:** before the app is open to the public. SRS §10 says what to decide once a host is chosen.
- **Better logs:** later, also in SRS §10.
- **Register's email field has no length limit in the app.** An email over 255 characters gets the server's 400, and the user sees *Something went wrong on our side. Try again.*, which never helps. Likely fix: add `.max(255, "Enter a valid email address.")` to the email rule in `features/auth/schemas.ts`. Not `maxLength`: it can silently cut a pasted address into a different one.
- **A name containing the character `\u0000` still answers 500,** because PostgreSQL can't store it (confirmed on Register's name, 2026-12-26). Other text fields (workspace, board, column, card) probably do the same, not tested. Fix it once for all of them, not only in Register.

## What was tested

On 2026-12-25, in a throwaway copy of the backend. Nothing was run in this repo.

| What | Result |
|---|---|
| `go vet` and the unit tests after every step, in number order and in a second order | Pass, steps 2 and 4 included |
| The final code: unit tests with `-race`, `golangci-lint`, `gofmt`, generated files | Clean |
| The integration tests | Pass, on a local PostgreSQL 17 because Docker wasn't running. The project uses 16: **run them once with Docker** |
| `check.mjs`, before and after | 14 of 14 fail before (with step 2's fix, so that connections open at all), 14 of 14 pass after. The old code ignores the new `JOIN_BOARD`; with the old shape, the 13 checks written before item 14 failed too |
| Login with the database stopped | 500 *Internal server error*, with the real cause in the log |
| The three tracks built apart, then merged | No conflicts, same code |
| The code blocks in this file, applied in order to a clean copy | Give exactly the tested code |

**Not run:** the browser tests, and CI.
