# CommBadge UI — Component Build Plan

## Phase 1 — Foundation & Auth ✅ COMPLETE

| Component | Status | Notes |
|-----------|--------|-------|
| `apiClient` | ✅ | Fetch wrapper with mock mode, credentials, error handling |
| `useAuth` hook | ✅ | whoami + admin check via `/admin/tickets/count` |
| `ProtectedRoute` | ✅ | Redirects to `/login` with `state.from` for return URL |
| `LoginPage` | ✅ | Real Twitch OAuth (placeholder) |
| `MockLoginPage` | ✅ | User/admin toggle, respects `state.from` redirect |
| `AppLayout` | ✅ | Sidebar + header + Outlet |
| `Header` | ✅ | Avatar, display name, logout button |
| `Sidebar` | ✅ | Nav links; admin section gated by `isAdmin` |
| `Avatar` | ✅ | Profile image with fallback initials |
| `LoadingSpinner` | ✅ | Full-page loading state |
| `ErrorBoundary` | ✅ | Catches render errors |

---

## Phase 2 — Communities (User-Facing) ✅ COMPLETE

| Component | Status | Notes |
|-----------|--------|-------|
| `CommunitiesPage` | ✅ | Community grid with create modal, 100+ badge |
| `CommunityDetailPage` | ✅ | Logo, description, settings, member list, applications, danger zone |
| `JoinPage` | ✅ | Pre-flight membership check, accept/reject, auto-join redirect, manual approval polling, "Moderator online" badge |
| `CreateCommunityModal` | ✅ | Inline in CommunitiesPage |
| Member moderation | ✅ | Promote/demote/remove buttons, role-sorted list (owner→mod→member, online first, alpha) |
| Owner settings | ✅ | Join mode toggle, transfer ownership, disband community |
| Join code | ✅ | Copy-to-clipboard with "Copied!" feedback |
| Pagination | ✅ | 100-per-page unified member list |
| Mock data | ✅ | 6 communities with consistent roles, 3 large test communities |

---

## Phase 3 — Support Tickets ✅ COMPLETE
*User-facing ticket system.*

| Component | Status | Notes |
|-----------|--------|-------|
| `TicketListPage` | ✅ | User's tickets with status filter tabs, sorted by updated_at |
| `TicketCard` | ✅ | Subject, status dot, priority badge, community name, relative time |
| `CreateTicketModal` | ✅ | Subject (100 chars) + body (2000 chars) + optional community dropdown |
| `TicketDetailPage` | ✅ | Full thread view, status badge, close button, reply form |
| `TicketMessage` | ✅ | User vs admin styling (purple left border), Staff badge |
| `TicketMessageForm` | ✅ | Textarea + CharacterCounter + send, auto-clear on success |
| `CharacterCounter` | ✅ | current/max display, orange at 80%, red at 100% |
| `Toast` | 🔲 | Deferred — not critical for mock mode |
| `StatusIndicator` | 🔲 | Deferred — using status dots inline instead |

---

## Phase 4 — Admin Panel
*Platform admin features — only visible to admin users.*

| Component | Status | Notes |
|-----------|--------|-------|
| `AdminLayout` | 🔲 | Sub-navigation wrapper |
| `AdminDashboardPage` | 🔲 | Stats overview + maintenance toggle |
| `AdminCommunityListPage` | 🔲 | Paginated list of all communities |
| `AdminTicketListPage` | 🔲 | All tickets, filterable |
| `AdminTicketDetailPage` | 🔲 | View any ticket, reply as admin |
| `AdminUserListPage` | 🔲 | Paginated user list |
| `AdminUserSearchBar` | 🔲 | Search by login/display name |
| `AdminUserDetailPanel` | 🔲 | User info, warn/ban/unban |
| `MaintenanceToggle` | 🔲 | Enable/disable maintenance mode |
| `WarnUserModal` | 🔲 | Warning form |
| `BanUserModal` | 🔲 | Ban form |

---

## Phase 5 — Polish
*UX improvements, error states, responsiveness.*

| Component | Status | Notes |
|-----------|--------|-------|
| `CommunitySettingsTab` | 🔲 | Edit name/description, regenerate invite link |
| Responsive breakpoints | 🔲 | Mobile-friendly sidebar collapse |
| Route-level error states | 🔲 | 404 page, permission denied page |
| Skeleton loaders | 🔲 | Content-shaped placeholders |
| `Toast` system | 🔲 | Global notification stack |
| Internationalization | 🔲 | i18n framework for hard-coded strings |

---

## Summary

| Phase | Components | Status |
|-------|-----------|--------|
| 1 — Foundation | 11 | ✅ Complete |
| 2 — Communities | 9 | ✅ Complete |
| 3 — Tickets | 7/9 | ✅ Complete (Toast & StatusIndicator deferred) |
| 4 — Admin | 11 | 🔲 Not started |
| 5 — Polish | 6 | 🔲 Not started |
