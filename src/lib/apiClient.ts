import { mockUser as defaultMockUser, mockAdminUser, mockCommunityDetails, mockTickets, mockTicketMessages } from './mockData'
import type { WhoamiResponse, CommunityDetail, Ticket, TicketMessage } from '../types'

const BASE_URL = import.meta.env.VITE_API_URL ?? ''
const MOCK = import.meta.env.VITE_MOCK === 'true'

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

// ── Mock handler ────────────────────────────────────────

let mockIsAdmin = false
let currentUser: WhoamiResponse | null = null
let mockTicketsData: Ticket[] = [...mockTickets]
let mockTicketMessagesData: Record<string, TicketMessage[]> = { ...mockTicketMessages }

function parseCommunityId(path: string): string | null {
  const m = path.match(/^\/communities\/([a-f0-9-]+)/)
  return m ? m[1] : null
}

async function mockRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const method = options.method ?? 'GET'

  await new Promise((r) => setTimeout(r, 150))

  if (path === '/auth/whoami' && method === 'GET') {
    if (!currentUser) throw new ApiError(401, 'unauthorized')
    return currentUser as T
  }

  // PATCH /me/shoutout-template
  if (path === '/me/shoutout-template' && method === 'PATCH') {
    if (!currentUser) throw new ApiError(401, 'unauthorized')
    const body = JSON.parse(options.body as string) as { template: string }
    currentUser.shoutout_template = body.template
    return { message: 'shoutout template updated', template: body.template } as T
  }

  if (path === '/auth/logout' && method === 'POST') {
    currentUser = null
    mockIsAdmin = false
    return { message: 'logged out' } as T
  }

  if (path === '/admin/tickets/count' && method === 'GET') {
    if (!mockIsAdmin) throw new ApiError(403, 'forbidden')
    return { count: mockTicketsData.filter((t) => t.status === 'open').length } as T
  }

  if (path.startsWith('/admin/')) {
    if (!mockIsAdmin) throw new ApiError(403, 'forbidden')
    return {} as T
  }

  // GET /api/communities/join/:joinLinkId — lookup community by join code
  const joinLookupMatch = path.match(/^\/communities\/join\/([a-zA-Z0-9]+)$/)
  if (joinLookupMatch && method === 'GET') {
    const code = joinLookupMatch[1]
    const detail = Object.values(mockCommunityDetails).find((c) => c.join_link_id === code)
    if (!detail) throw new ApiError(404, 'invalid join code')
    const isMember = currentUser ? detail.members.some((m) => m.user_id === currentUser!.id) : false
    const hasModOnline = detail.members.some((m) => m.online && (m.role === 'moderator' || m.role === 'owner'))
    return { ...detail, members: [], applications: [], is_member: isMember, has_mod_online: hasModOnline } as T
  }

  // POST /api/communities/join/:joinLinkId — accept join
  if (joinLookupMatch && method === 'POST') {
    const code = joinLookupMatch[1]
    const detail = Object.values(mockCommunityDetails).find((c) => c.join_link_id === code)
    if (!detail) throw new ApiError(404, 'invalid join code')
    if (!currentUser) throw new ApiError(401, 'unauthorized')

    const alreadyMember = detail.members.some((m) => m.user_id === currentUser!.id)
    if (alreadyMember) return { status: 'joined' } as T

    if (detail.auto_join) {
      mockCommunityDetails[detail.id] = {
        ...detail,
        members: [...detail.members, {
          user_id: currentUser.id,
          display_name: currentUser.display_name,
          avatar_url: currentUser.avatar_url,
          twitch_login: currentUser.login,
          role: 'member' as const,
          online: true,
        }],
        member_count: detail.member_count + 1,
        online_count: detail.online_count + 1,
      }
      currentUser.communities.push({
        id: detail.id,
        name: detail.name,
        description: detail.description,
        logo_url: detail.logo_url,
        role: 'member',
        online_count: detail.online_count + 1,
      })
      return { status: 'joined' } as T
    }

    // Manual approval — add application
    mockCommunityDetails[detail.id] = {
      ...detail,
      applications: [...detail.applications, {
        id: crypto.randomUUID(),
        user_id: currentUser.id,
        display_name: currentUser.display_name,
        avatar_url: currentUser.avatar_url,
        twitch_login: currentUser.login,
        message: 'Joined via invite link',
        created_at: new Date().toISOString(),
      }],
    }
    return { status: 'pending' } as T
  }

  // GET /api/communities/:id
  const cid = parseCommunityId(path)
  const sub = path.replace(/^\/communities\/[a-f0-9-]+/, '')

  if (cid && sub === '' && method === 'GET') {
    const detail = mockCommunityDetails[cid]
    if (!detail) throw new ApiError(404, 'community not found')
    return { ...detail, members: [...detail.members], applications: [...detail.applications] } as T
  }

  // PUT /api/communities/:id — edit description / auto_join
  if (cid && sub === '' && method === 'PUT') {
    const detail = mockCommunityDetails[cid]
    if (!detail) throw new ApiError(404, 'community not found')
    const body = JSON.parse(options.body as string) as { description?: string; auto_join?: boolean }
    const updated: CommunityDetail = {
      ...detail,
      description: body.description !== undefined ? body.description : detail.description,
      auto_join: body.auto_join !== undefined ? body.auto_join : detail.auto_join,
      updated_at: new Date().toISOString(),
    }
    mockCommunityDetails[cid] = updated
    return updated as T
  }

  // POST /api/communities
  if (path === '/communities' && method === 'POST') {
    const body = JSON.parse(options.body as string) as { name: string; description: string }
    const id = crypto.randomUUID()
    const newCommunity: CommunityDetail = {
      id,
      name: body.name,
      description: body.description,
      logo_url: '',
      role: 'owner',
      online_count: 1,
      owner_id: currentUser?.id ?? '',
      moderators: [],
      join_link_id: Math.random().toString(36).slice(2, 10),
      member_count: 1,
      auto_join: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      members: currentUser ? [
        { user_id: currentUser.id, display_name: currentUser.display_name, avatar_url: '', twitch_login: currentUser.login, role: 'owner', online: true },
      ] : [],
      applications: [],
    }
    mockCommunityDetails[id] = newCommunity
    if (currentUser) {
      currentUser.communities.push({
        id,
        name: body.name,
        description: body.description,
        logo_url: '',
        role: 'owner',
        online_count: 1,
      })
    }
    return newCommunity as T
  }

  // POST /api/communities/:id/leave
  if (cid && sub === '/leave' && method === 'POST') {
    const detail = mockCommunityDetails[cid]
    if (!detail) throw new ApiError(404, 'community not found')
    if (detail.owner_id === currentUser?.id) throw new ApiError(400, 'owner cannot leave')
    const updated: CommunityDetail = {
      ...detail,
      members: detail.members.filter((m) => m.user_id !== currentUser?.id),
      member_count: detail.member_count - 1,
    }
    mockCommunityDetails[cid] = updated
    if (currentUser) {
      currentUser.communities = currentUser.communities.filter((c) => c.id !== cid)
    }
    return { message: 'left community' } as T
  }

  // POST /api/communities/:id/moderate — remove member
  if (cid && sub === '/moderate' && method === 'POST') {
    const detail = mockCommunityDetails[cid]
    if (!detail) throw new ApiError(404, 'community not found')
    const body = JSON.parse(options.body as string) as { user_id: string; action: string }
    if (body.action === 'remove') {
      mockCommunityDetails[cid] = {
        ...detail,
        members: detail.members.filter((m) => m.user_id !== body.user_id),
        member_count: detail.member_count - 1,
      }
    }
    if (body.action === 'promote') {
      mockCommunityDetails[cid] = {
        ...detail,
        members: detail.members.map((m) => m.user_id === body.user_id ? { ...m, role: 'moderator' as const } : m),
        moderators: [...detail.moderators, body.user_id],
      }
    }
    if (body.action === 'demote') {
      mockCommunityDetails[cid] = {
        ...detail,
        members: detail.members.map((m) => m.user_id === body.user_id ? { ...m, role: 'member' as const } : m),
        moderators: detail.moderators.filter((id) => id !== body.user_id),
      }
    }
    return { message: 'moderated' } as T
  }

  // DELETE /api/communities/:id — disband community
  if (cid && sub === '' && method === 'DELETE') {
    const detail = mockCommunityDetails[cid]
    if (!detail) throw new ApiError(404, 'community not found')
    if (detail.owner_id !== currentUser?.id) throw new ApiError(403, 'only the owner can disband')
    delete mockCommunityDetails[cid]
    if (currentUser) {
      currentUser.communities = currentUser.communities.filter((c) => c.id !== cid)
    }
    return { message: 'disbanded' } as T
  }

  // POST /api/communities/:id/transfer — transfer ownership
  if (cid && sub === '/transfer' && method === 'POST') {
    const detail = mockCommunityDetails[cid]
    if (!detail) throw new ApiError(404, 'community not found')
    if (detail.owner_id !== currentUser?.id) throw new ApiError(403, 'only the owner can transfer')
    const body = JSON.parse(options.body as string) as { user_id: string }
    const newOwner = detail.members.find((m) => m.user_id === body.user_id)
    if (!newOwner) throw new ApiError(404, 'user not a member')

    mockCommunityDetails[cid] = {
      ...detail,
      owner_id: body.user_id,
      members: detail.members.map((m) => {
        if (m.user_id === body.user_id) return { ...m, role: 'owner' as const }
        if (m.user_id === detail.owner_id) return { ...m, role: 'member' as const }
        return m
      }),
      moderators: detail.moderators.filter((id) => id !== body.user_id),
    }

    if (currentUser && currentUser.id === detail.owner_id) {
      const idx = currentUser.communities.findIndex((c) => c.id === cid)
      if (idx !== -1) currentUser.communities[idx] = { ...currentUser.communities[idx], role: 'member' }
    }

    return { message: 'transferred' } as T
  }

  // POST /api/communities/:id/applications/:appId/accept
  const acceptMatch = cid && sub.match(/^\/applications\/(.+)\/accept$/)
  if (acceptMatch && method === 'POST') {
    const detail = mockCommunityDetails[cid!]
    if (!detail) throw new ApiError(404, 'community not found')
    const appId = acceptMatch[1]
    const app = detail.applications.find((a) => a.id === appId)
    if (!app) throw new ApiError(404, 'application not found')
    mockCommunityDetails[cid!] = {
      ...detail,
      members: [...detail.members, {
        user_id: app.user_id,
        display_name: app.display_name,
        avatar_url: app.avatar_url,
        twitch_login: app.twitch_login,
        role: 'member' as const,
        online: false,
      }],
      member_count: detail.member_count + 1,
      applications: detail.applications.filter((a) => a.id !== appId),
    }
    return { message: 'accepted' } as T
  }

  // POST /api/communities/:id/applications/:appId/deny
  const denyMatch = cid && sub.match(/^\/applications\/(.+)\/deny$/)
  if (denyMatch && method === 'POST') {
    const detail = mockCommunityDetails[cid!]
    if (!detail) throw new ApiError(404, 'community not found')
    const appId = denyMatch[1]
    mockCommunityDetails[cid!] = {
      ...detail,
      applications: detail.applications.filter((a) => a.id !== appId),
    }
    return { message: 'denied' } as T
  }

  // ── Ticket handlers ──────────────────────────

  // GET /tickets
  if (path === '/tickets' && method === 'GET') {
    if (!currentUser) throw new ApiError(401, 'unauthorized')
    const userTickets = mockTicketsData
      .filter((t) => t.created_by === currentUser!.id)
      .map((t) => ({ ...t }))
      .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    return userTickets as T
  }

  // GET /tickets/:id
  const ticketMatch = path.match(/^\/tickets\/([a-f0-9-]+)$/)
  if (ticketMatch && method === 'GET') {
    if (!currentUser) throw new ApiError(401, 'unauthorized')
    const ticket = mockTicketsData.find((t) => t.id === ticketMatch[1])
    if (!ticket) throw new ApiError(404, 'ticket not found')
    const messages = mockTicketMessagesData[ticket.id] ?? []
    return { ...ticket, messages: [...messages] } as T
  }

  // POST /tickets
  if (path === '/tickets' && method === 'POST') {
    if (!currentUser) throw new ApiError(401, 'unauthorized')
    const body = JSON.parse(options.body as string) as { subject: string; body: string; community_id?: string }
    if (!body.subject.trim() || !body.body.trim()) throw new ApiError(400, 'subject and body required')
    const id = crypto.randomUUID()
    const now = new Date().toISOString()
    const community = body.community_id ? mockCommunityDetails[body.community_id] : null
    const newTicket: Ticket = {
      id,
      subject: body.subject.trim(),
      status: 'open',
      priority: 'medium',
      created_by: currentUser.id,
      created_at: now,
      updated_at: now,
      community_id: body.community_id || undefined,
      community_name: community?.name,
    }
    const firstMessage: TicketMessage = {
      id: crypto.randomUUID(),
      ticket_id: id,
      user_id: currentUser.id,
      display_name: currentUser.display_name,
      avatar_url: currentUser.avatar_url,
      content: body.body.trim(),
      created_at: now,
      is_admin: false,
    }
    mockTicketsData = [newTicket, ...mockTicketsData]
    mockTicketMessagesData = { ...mockTicketMessagesData, [id]: [firstMessage] }
    return { ...newTicket, messages: [firstMessage] } as T
  }

  // POST /tickets/:id/messages
  const msgMatch = path.match(/^\/tickets\/([a-f0-9-]+)\/messages$/)
  if (msgMatch && method === 'POST') {
    if (!currentUser) throw new ApiError(401, 'unauthorized')
    const ticket = mockTicketsData.find((t) => t.id === msgMatch[1])
    if (!ticket) throw new ApiError(404, 'ticket not found')
    if (ticket.status === 'closed') throw new ApiError(400, 'ticket is closed')
    const body = JSON.parse(options.body as string) as { content: string }
    if (!body.content.trim()) throw new ApiError(400, 'content required')
    const msg: TicketMessage = {
      id: crypto.randomUUID(),
      ticket_id: ticket.id,
      user_id: currentUser.id,
      display_name: currentUser.display_name,
      avatar_url: currentUser.avatar_url,
      content: body.content.trim(),
      created_at: new Date().toISOString(),
      is_admin: mockIsAdmin,
    }
    mockTicketMessagesData = {
      ...mockTicketMessagesData,
      [ticket.id]: [...(mockTicketMessagesData[ticket.id] ?? []), msg],
    }
    const updatedTicket: Ticket = { ...ticket, updated_at: msg.created_at, status: ticket.status === 'resolved' ? 'open' : ticket.status }
    mockTicketsData = mockTicketsData.map((t) => t.id === ticket.id ? updatedTicket : t)
    return { ...updatedTicket, messages: [...(mockTicketMessagesData[ticket.id] ?? [])] } as T
  }

  // POST /tickets/:id/close
  const closeMatch = path.match(/^\/tickets\/([a-f0-9-]+)\/close$/)
  if (closeMatch && method === 'POST') {
    if (!currentUser) throw new ApiError(401, 'unauthorized')
    const ticket = mockTicketsData.find((t) => t.id === closeMatch[1])
    if (!ticket) throw new ApiError(404, 'ticket not found')
    const closed: Ticket = { ...ticket, status: 'closed', updated_at: new Date().toISOString() }
    mockTicketsData = mockTicketsData.map((t) => t.id === ticket.id ? closed : t)
    return closed as T
  }

  return {} as T
}

// ── Mock login helpers ──────────────────────────────────

export function mockLogin(isAdmin = false) {
  currentUser = isAdmin ? { ...mockAdminUser } : { ...defaultMockUser }
  mockIsAdmin = isAdmin
}

export function mockIsLoggedIn() {
  return currentUser !== null
}

// ── Real fetch ──────────────────────────────────────────

async function realRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  // Auth routes live at the root (/auth/...); everything else is mounted under
  // /api by the server. Prefix accordingly so callers can use the bare path.
  const fullPath = path.startsWith('/auth') || path.startsWith('/api') ? path : `/api${path}`
  const res = await fetch(`${BASE_URL}${fullPath}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  })

  if (!res.ok) {
    let message = res.statusText
    try {
      const body = await res.json()
      if (body.error) message = body.error
    } catch {
      // ignore parse error
    }
    throw new ApiError(res.status, message)
  }

  if (res.status === 204) return undefined as T
  return res.json()
}

// ── Public API ──────────────────────────────────────────

const handler = MOCK ? mockRequest : realRequest

export const api = {
  get: <T>(path: string) => handler<T>(path),
  post: <T>(path: string, body?: unknown) =>
    handler<T>(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }),
  put: <T>(path: string, body?: unknown) =>
    handler<T>(path, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }),
  patch: <T>(path: string, body?: unknown) =>
    handler<T>(path, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }),
  delete: <T>(path: string) => handler<T>(path, { method: 'DELETE' }),
  upload: <T>(path: string, file: File) => {
    if (MOCK) return handler<T>(path, { method: 'POST' })
    const form = new FormData()
    form.append('file', file)
    return realRequest<T>(path, {
      method: 'POST',
      body: form,
      headers: {},
    })
  },
}
