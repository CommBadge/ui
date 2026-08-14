# AGENT_HISTORY.md

This file logs the work done across sessions so a new agent session can load context quickly.

---

## Session 3 — 2026-07-12

### Phase 3 — Support Tickets (COMPLETE)

Built the full user-facing ticket system:

1. **Ticket types** (`types.ts`) — `Ticket`, `TicketMessage`, `TicketStatus`, `TicketPriority` interfaces

2. **Mock ticket data** (`mockData.ts`) — 6 tickets with varied statuses, 4 with conversation threads (10 messages total)

3. **Ticket mock API handlers** (`apiClient.ts`):
   - `GET /tickets` — user's tickets, sorted by most recently updated
   - `GET /tickets/:id` — ticket with messages
   - `POST /tickets` — create ticket (subject + body + optional community)
   - `POST /tickets/:id/messages` — send reply (auto-reopens resolved tickets)
   - `POST /tickets/:id/close` — close ticket

4. **TicketListPage** — Fetches user's tickets, status filter tabs with counts, sorted by updated_at descending

5. **CreateTicketModal** — Subject input (100 chars), optional community dropdown (from user's communities), body textarea (2000 chars) with CharacterCounter, submit validation

6. **TicketDetailPage** — Full thread view with back link, status badge, community label, close button, message list, reply form (hidden when closed)

7. **TicketMessage** — User vs admin styling (admin messages have purple left border), Staff badge, timestamp

8. **TicketMessageForm** — Textarea with CharacterCounter, send button, auto-clear on success

9. **CharacterCounter** — Shows current/max, turns orange at 80%, red at 100%

10. **Sidebar badge** — Open ticket count displayed next to Tickets nav link (fetched on mount)

11. **CSS additions** — Ticket filters, ticket cards, ticket detail, message bubbles (admin purple border), message form, character counter, sidebar badge, modal-wide variant, form error style

### Files Modified/Created (Session 3)

**Modified:**
- `src/types.ts` — Added Ticket, TicketMessage, TicketStatus, TicketPriority types
- `src/lib/mockData.ts` — Added mockTickets, mockTicketMessages with 6 tickets and 10 messages
- `src/lib/apiClient.ts` — Added ticket mock handlers, mutable mock state, real ticket count for admin
- `src/App.tsx` — Added `/tickets/:ticketId` route with key remount
- `src/components/layout/Sidebar.tsx` — Added open ticket count badge
- `src/index.css` — Ticket styles (filters, cards, detail, messages, form, counter, badge, error)

**Created:**
- `src/pages/TicketDetailPage.tsx` — Full ticket thread view
- `src/components/CreateTicketModal.tsx` — Ticket creation modal
- `src/components/CharacterCounter.tsx` — Char count display
- `src/components/TicketMessage.tsx` — Message bubble component
- `src/components/TicketMessageForm.tsx` — Reply form

### Mock Ticket Data

| Ticket ID | Subject | Status | Priority | Community | Messages |
|-----------|---------|--------|----------|-----------|----------|
| t1 | Logo upload failing | open | high | Speed Demons | 3 |
| t2 | Request: 2FA support | in_progress | medium | Late Night Lo-Fi | 2 |
| t3 | Transfer ownership question | resolved | low | Chill Zone | 1 |
| t4 | Member spamming | closed | high | Chill Zone | 2 |
| t5 | Dark mode not working properly | open | medium | Speed Demons | 0 |
| t6 | Community list not loading | open | high | Century Club | 0 |

---

## Session 2 — 2026-07-12 (continued)

### Changes Made This Session

13. **Remove online status dot** — Removed green dot from member rows and CSS (`.status-dot` / `.status-dot--online`). Re-added later after user request.

14. **Remove auto-join/manual approval badge** — Removed the badge from community detail header meta. Owner settings toggle for join mode still present.

15. **New mock test communities** (in `mockData.ts`):
    - **Century Club** (`c4e5f6a7-b8c9-0123-defa-234567890123`) — 110 members, exactly 100 online. Tests the 100+ boundary.
    - **Mega Stream Squad** (`c5f6a7b8-c9d0-1234-efab-345678901234`) — 200 members, 150 online. Shows 100+.
    - **Pagination Playground** (`c6a7b8c9-d0e1-2345-fabc-456789012345`) — 130 members, 10 online. Multi-page test.

16. **`generateMembers` helper** — Generates member arrays with optional extra members prepended.

17. **100+ online count on cards** — Community cards display "100+" when `online_count >= 100`.

18. **Join code in header** — Community `join_link_id` displayed in the header right section. Click to copy join URL to clipboard with "Copied!" feedback.

19. **Join page** (`/join/:joinLinkId`) — Protected page showing community card with Accept/Reject. Auto-join redirects immediately. Manual approval shows pending state with 3s polling. Pre-flight check redirects if already a member. "Moderator online" badge when mods/owner are online.

20. **Auth redirect preservation** — `ProtectedRoute` passes `state: { from }` to login. `MockLoginPage` reads it and navigates back after login.

21. **Admin user communities** — `mockAdminUser` has empty `communities` array so admin sees "no communities" on landing page.

22. **Mock data consistency** — All 6 communities now correctly include user `12345678` as a member with the proper role (owner/moderator/member). Owners of generated communities (Mega Stream Squad, Pagination Playground) explicitly added with correct role.

23. **Sidebar cleanup** — Removed username/avatar footer from sidebar (already shown in header). Admin nav section remains gated by `isAdmin`.

24. **Non-member redirect** — Community detail page checks membership and redirects to `/` if user is not in the members list.

25. **Demote handler** — Added `action: 'demote'` to mock API moderate endpoint. Demote button for moderators.

26. **Button alignment** — Promote/Demote/Remove buttons all right-aligned with `min-width: 70px`.

27. **Unified paginated member list** — Single "Members" section, 100-per-page. Online-first within each role group.

28. **Member sort order** — Owner → Moderators → Members. Within each role: online first, then alphabetical by display name.

29. **Owner danger zone** — Collapsible "Danger Zone" in owner settings:
    - **Transfer ownership** — Dropdown of members (1/3 width), right-aligned confirm button. Owner becomes member, new owner gets role.
    - **Disband community** — Type community name to confirm. Button gets gradient red (`linear-gradient(to top, #991b1b, #dc2626)`) with white text when enabled. Deletes community, redirects to `/`.

30. **Mock API handlers added**:
    - `DELETE /communities/:id` — disband (owner only)
    - `POST /communities/:id/transfer` — transfer ownership (owner only)
    - `GET /communities/join/:code` — lookup with `is_member` + `has_mod_online`
    - `POST /communities/join/:code` — join/pending

### Files Modified (Session 2)

- `src/pages/CommunityDetailPage.tsx` — member sort order (role → online → alpha), promote/demote/remove buttons, join code with copy, danger zone (transfer/disband), non-member redirect, membership check
- `src/pages/JoinPage.tsx` — join page with pre-flight membership check, "Moderator online" badge, polling for manual approval
- `src/pages/CommunitiesPage.tsx` — 100+ display logic
- `src/pages/MockLoginPage.tsx` — reads `state.from` for redirect after login
- `src/components/ProtectedRoute.tsx` — passes `state: { from: location.pathname }` to login
- `src/components/layout/Sidebar.tsx` — removed username/footer, admin section always gated by `isAdmin`
- `src/App.tsx` — `/join/:joinLinkId` route inside ProtectedRoute
- `src/lib/mockData.ts` — `generateMembers` with extraMembers, 3 test communities, user in all communities, admin has empty communities
- `src/lib/apiClient.ts` — promote/demote/disband/transfer/join mock handlers
- `src/index.css` — member-row button alignment, join code styles, pagination, join page, danger zone (collapsible, gradient button, row layout)

---

## Session 1 — 2026-07-11 (prior, summarized)

### What Was Built

**Phase 1 — Foundation & Auth (complete):**
- `apiClient.ts` — fetch wrapper with mock mode (`VITE_MOCK=true`)
- `useAuth.tsx` — `AuthProvider` + `useAuth` hook, whoami + admin check via `GET /admin/tickets/count`
- `ProtectedRoute.tsx` — auth gate
- `LoginPage.tsx` — real Twitch OAuth (placeholder)
- `MockLoginPage.tsx` — mock login with user/admin toggle
- `AppLayout.tsx` — sidebar + header
- `Avatar.tsx`, `LoadingSpinner.tsx`, `ErrorBoundary.tsx`
- Routing via `AppRoutes` component inside `BrowserRouter`

**Phase 2 — Communities (complete):**
- `CommunitiesPage.tsx` — community grid, create modal
- `CommunityDetailPage.tsx` — logo upload, description editing, auto-join toggle, member lists, applications (accept/deny), remove members, promote members
- Mock API handlers for all CRUD, moderate, application flows
- Fixed stale object reference bug (mock handlers return new objects via spread)
- Removed Dashboard page; Communities is now the landing page at `/`

### Key Conventions

- No `public` keyword in class fields (`erasableSyntaxOnly` in tsconfig)
- ESLint `react-hooks/set-state-in-effect` enforced — no synchronous setState in useEffect
- ESLint `react-refresh/only-export-components` — hooks/lib files excluded
- Mock mode uses module-level variables in `apiClient.ts`, no extra dependencies
- Admin status determined by attempting `GET /admin/tickets/count` (403 = not admin)
- `CommunityDetailPage` uses `key={location.pathname}` via `AppRoutes` to force remount on community change

### Project Structure

```
ui/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppLayout.tsx
│   │   │   └── Sidebar.tsx
│   │   ├── Avatar.tsx
│   │   ├── CharacterCounter.tsx
│   │   ├── CreateTicketModal.tsx
│   │   ├── ErrorBoundary.tsx
│   │   ├── LoadingSpinner.tsx
│   │   ├── ProtectedRoute.tsx
│   │   ├── TicketMessage.tsx
│   │   └── TicketMessageForm.tsx
│   ├── hooks/useAuth.tsx
│   ├── lib/
│   │   ├── apiClient.ts          # fetch wrapper + all mock handlers
│   │   └── mockData.ts           # mock users, 6 communities, 6 tickets
│   ├── pages/
│   │   ├── LoginPage.tsx
│   │   ├── MockLoginPage.tsx
│   │   ├── CommunitiesPage.tsx    # landing page at /
│   │   ├── CommunityDetailPage.tsx
│   │   ├── JoinPage.tsx
│   │   ├── TicketsPage.tsx
│   │   └── TicketDetailPage.tsx
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   └── types.ts
├── TODO.md
├── AGENT_HISTORY.md              # <-- you are here
└── package.json
```

### Mock Data Overview

| Community | Role | Online | Total | Notes |
|-----------|------|--------|-------|-------|
| Speed Demons | owner | 3 | 5 | Auto-join, base test |
| Chill Zone | moderator | 2 | 4 | Manual approval, 2 pending apps |
| Late Night Lo-Fi | member | 0 | 2 | No online, auto-join |
| Century Club | owner | 100 | 110 | Exact 100 boundary test |
| Mega Stream Squad | mod | 150 | 200 | 100+ badge test, owner = MegaOwner |
| Pagination Playground | member | 10 | 130 | Multi-page test, owner = PageOwner |

### Mock Join Codes

| Community | Join Code | Auto-Join |
|-----------|-----------|-----------|
| Speed Demons | `aB3kQ9xM` | Yes |
| Chill Zone | `rT7mN2pL` | No |
| Late Night Lo-Fi | `wX4jK8vQ` | Yes |
| Century Club | `cL4bN8mK` | Yes |
| Mega Stream Squad | `mS7pQ2wR` | Yes |
| Pagination Playground | `pP9kL3nX` | No |

---

## Phase 2 Status: COMPLETE

The Communities feature is finalized. All community-related pages, mock data, and API handlers are working and tested.

---

## Phase 3 Status: COMPLETE

The Support Tickets feature is finalized. Full ticket CRUD, thread view, message system, and status filtering are working with mock data.

---

## Remaining Work (Phases 4-5)

### Phase 4 — Admin Panel
- AdminLayout, admin dashboard
- Community/ticket/user management
- Maintenance toggle, warn/ban actions

### Phase 5 — Polish
- CommunitySettingsTab, responsive breakpoints
- 404/permission pages, skeleton loaders
