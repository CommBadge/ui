import type { WhoamiResponse, CommunityDetail, CommunityMember, Ticket, TicketMessage } from '../types'

function generateMembers(count: number, onlineCount: number, startId: number, extraMembers?: CommunityMember[]): CommunityMember[] {
  const members: CommunityMember[] = extraMembers ? [...extraMembers] : []
  const baseCount = members.length
  for (let i = 0; i < count; i++) {
    const id = String(startId + i).padStart(8, '0')
    members.push({
      user_id: id,
      display_name: `User${startId + i}`,
      avatar_url: '',
      twitch_login: `user${startId + i}`,
      role: 'member',
      online: baseCount + i < onlineCount,
    })
  }
  return members
}

export const mockUser: WhoamiResponse = {
  id: '12345678',
  login: 'teststreamer',
  display_name: 'TestStreamer',
  email: 'test@example.com',
  avatar_url: '',
  shoutout_template: 'Go check out {twitch_url}!',
  communities: [
    {
      id: 'c1a2b3c4-d5e6-7890-abcd-ef1234567890',
      name: 'Speed Demons',
      description: 'Community for speedrunning enthusiasts',
      logo_url: '',
      role: 'owner',
      online_count: 12,
    },
    {
      id: 'c2b3c4d5-e6f7-8901-bcde-f12345678901',
      name: 'Chill Zone',
      description: 'Relaxed vibes, good company',
      logo_url: '',
      role: 'moderator',
      online_count: 5,
    },
    {
      id: 'c3d4e5f6-a7b8-9012-cdef-123456789012',
      name: 'Late Night Lo-Fi',
      description: 'Late night streams with lo-fi beats',
      logo_url: '',
      role: 'member',
      online_count: 0,
    },
    {
      id: 'c4e5f6a7-b8c9-0123-defa-234567890123',
      name: 'Century Club',
      description: 'Exactly 100 online — testing 100+ boundary',
      logo_url: '',
      role: 'owner',
      online_count: 100,
    },
    {
      id: 'c5f6a7b8-c9d0-1234-efab-345678901234',
      name: 'Mega Stream Squad',
      description: '150 online — shows 100+ on the card',
      logo_url: '',
      role: 'moderator',
      online_count: 150,
    },
    {
      id: 'c6a7b8c9-d0e1-2345-fabc-456789012345',
      name: 'Pagination Playground',
      description: '130 members — multi-page offline list',
      logo_url: '',
      role: 'member',
      online_count: 10,
    },
  ],
}

export const mockAdminUser: WhoamiResponse = {
  ...mockUser,
  id: '99999999',
  login: 'adminuser',
  display_name: 'AdminUser',
  email: 'admin@example.com',
  communities: [],
}

export const mockCommunityDetails: Record<string, CommunityDetail> = {
  'c1a2b3c4-d5e6-7890-abcd-ef1234567890': {
    id: 'c1a2b3c4-d5e6-7890-abcd-ef1234567890',
    name: 'Speed Demons',
    description: 'Community for speedrunning enthusiasts. Join us for weekly races and share your PBs!',
    logo_url: '',
    role: 'owner',
    online_count: 3,
    owner_id: '12345678',
    moderators: ['11111111'],
    join_link_id: 'aB3kQ9xM',
    member_count: 5,
    auto_join: true,
    created_at: '2025-09-15T10:30:00Z',
    updated_at: '2026-07-10T14:22:00Z',
    members: [
      { user_id: '12345678', display_name: 'TestStreamer', avatar_url: '', twitch_login: 'teststreamer', role: 'owner', online: true },
      { user_id: '11111111', display_name: 'ModGirl', avatar_url: '', twitch_login: 'modgirl', role: 'moderator', online: true },
      { user_id: '22222222', display_name: 'RunnerX', avatar_url: '', twitch_login: 'runnerx', role: 'member', online: true },
      { user_id: '33333333', display_name: 'SpeedyBoi', avatar_url: '', twitch_login: 'speedyboi', role: 'member', online: false },
      { user_id: '44444444', display_name: 'GlitchHunter', avatar_url: '', twitch_login: 'glitchhunter', role: 'member', online: false },
    ],
    applications: [],
  },
  'c2b3c4d5-e6f7-8901-bcde-f12345678901': {
    id: 'c2b3c4d5-e6f7-8901-bcde-f12345678901',
    name: 'Chill Zone',
    description: 'Relaxed vibes, good company. All are welcome.',
    logo_url: '',
    role: 'moderator',
    online_count: 2,
    owner_id: '22222222',
    moderators: ['12345678'],
    join_link_id: 'rT7mN2pL',
    member_count: 4,
    auto_join: false,
    created_at: '2025-06-01T08:00:00Z',
    updated_at: '2026-07-11T09:15:00Z',
    members: [
      { user_id: '22222222', display_name: 'ChillKing', avatar_url: '', twitch_login: 'chillking', role: 'owner', online: true },
      { user_id: '12345678', display_name: 'TestStreamer', avatar_url: '', twitch_login: 'teststreamer', role: 'moderator', online: true },
      { user_id: '55555555', display_name: 'LofiFan', avatar_url: '', twitch_login: 'lofifan', role: 'member', online: false },
      { user_id: '66666666', display_name: 'CozyCat', avatar_url: '', twitch_login: 'cozycat', role: 'member', online: false },
    ],
    applications: [
      { id: 'app-1', user_id: '77777777', display_name: 'NewKid', avatar_url: '', twitch_login: 'newkid', message: 'Hey! Love the vibe, want to join.', created_at: '2026-07-11T08:00:00Z' },
      { id: 'app-2', user_id: '88888888', display_name: 'ChillPanda', avatar_url: '', twitch_login: 'chillpanda', message: 'Looking for a relaxed community.', created_at: '2026-07-12T02:30:00Z' },
    ],
  },
  'c3d4e5f6-a7b8-9012-cdef-123456789012': {
    id: 'c3d4e5f6-a7b8-9012-cdef-123456789012',
    name: 'Late Night Lo-Fi',
    description: 'Late night streams with lo-fi beats. Chill streams after midnight.',
    logo_url: '',
    role: 'member',
    online_count: 0,
    owner_id: '33333333',
    moderators: [],
    join_link_id: 'wX4jK8vQ',
    member_count: 2,
    auto_join: true,
    created_at: '2026-01-20T22:00:00Z',
    updated_at: '2026-07-09T03:45:00Z',
    members: [
      { user_id: '33333333', display_name: 'NightOwl', avatar_url: '', twitch_login: 'nightowl', role: 'owner', online: false },
      { user_id: '12345678', display_name: 'TestStreamer', avatar_url: '', twitch_login: 'teststreamer', role: 'member', online: false },
    ],
    applications: [],
  },

  // Test community with exactly 100 online users
  'c4e5f6a7-b8c9-0123-defa-234567890123': {
    id: 'c4e5f6a7-b8c9-0123-defa-234567890123',
    name: 'Century Club',
    description: 'Exactly 100 online members for testing the 100+ badge boundary.',
    logo_url: '',
    role: 'owner',
    online_count: 100,
    owner_id: '12345678',
    moderators: [],
    join_link_id: 'cL4bN8mK',
    member_count: 110,
    auto_join: true,
    created_at: '2026-06-01T10:00:00Z',
    updated_at: '2026-07-12T08:00:00Z',
    members: generateMembers(109, 100, 50000000, [
      { user_id: '12345678', display_name: 'TestStreamer', avatar_url: '', twitch_login: 'teststreamer', role: 'owner', online: true },
    ]),
    applications: [],
  },

  // Test community with 150 online users (100+ badge)
  'c5f6a7b8-c9d0-1234-efab-345678901234': {
    id: 'c5f6a7b8-c9d0-1234-efab-345678901234',
    name: 'Mega Stream Squad',
    description: 'Massive community with 150 online — should show 100+ on the card.',
    logo_url: '',
    role: 'moderator',
    online_count: 150,
    owner_id: '60000000',
    moderators: ['12345678'],
    join_link_id: 'mS7pQ2wR',
    member_count: 200,
    auto_join: true,
    created_at: '2026-05-15T12:00:00Z',
    updated_at: '2026-07-12T08:00:00Z',
    members: [
      { user_id: '60000000', display_name: 'MegaOwner', avatar_url: '', twitch_login: 'megaowner', role: 'owner', online: true },
      { user_id: '12345678', display_name: 'TestStreamer', avatar_url: '', twitch_login: 'teststreamer', role: 'moderator', online: true },
      ...generateMembers(198, 148, 60000001),
    ],
    applications: [],
  },

  // Test community with multi-page offline (120 offline, 10 online)
  'c6a7b8c9-d0e1-2345-fabc-456789012345': {
    id: 'c6a7b8c9-d0e1-2345-fabc-456789012345',
    name: 'Pagination Playground',
    description: '130 total members — offline list spans 3 pages at 50 per page.',
    logo_url: '',
    role: 'member',
    online_count: 10,
    owner_id: '70000000',
    moderators: [],
    join_link_id: 'pP9kL3nX',
    member_count: 130,
    auto_join: false,
    created_at: '2026-04-10T18:00:00Z',
    updated_at: '2026-07-12T08:00:00Z',
    members: [
      { user_id: '70000000', display_name: 'PageOwner', avatar_url: '', twitch_login: 'pageowner', role: 'owner', online: true },
      { user_id: '12345678', display_name: 'TestStreamer', avatar_url: '', twitch_login: 'teststreamer', role: 'member', online: true },
      ...generateMembers(128, 8, 70000001),
    ],
    applications: [
      { id: 'app-p1', user_id: '80000000', display_name: 'PageTester', avatar_url: '', twitch_login: 'pagetester', message: 'Testing pagination with lots of members.', created_at: '2026-07-12T06:00:00Z' },
    ],
  },
}

// ── Ticket mock data ──────────────────────────────────

export const mockTicketMessages: Record<string, TicketMessage[]> = {
  't1': [
    { id: 'm1', ticket_id: 't1', user_id: '12345678', display_name: 'TestStreamer', avatar_url: '', content: 'I can\'t seem to upload a logo to my community. It keeps failing with a network error.', created_at: '2026-07-12T10:00:00Z', is_admin: false },
    { id: 'm2', ticket_id: 't1', user_id: '99999999', display_name: 'AdminUser', avatar_url: '', content: 'Thanks for reporting! Can you tell me which browser you\'re using? Also, try clearing your cache and uploading again.', created_at: '2026-07-12T10:15:00Z', is_admin: true },
    { id: 'm3', ticket_id: 't1', user_id: '12345678', display_name: 'TestStreamer', avatar_url: '', content: 'I\'m on Chrome 126. Cleared cache but still getting the same error.', created_at: '2026-07-12T10:22:00Z', is_admin: false },
  ],
  't2': [
    { id: 'm4', ticket_id: 't2', user_id: '33333333', display_name: 'NightOwl', avatar_url: '', content: 'Is there a way to enable two-factor authentication for my community settings?', created_at: '2026-07-11T22:00:00Z', is_admin: false },
    { id: 'm5', ticket_id: 't2', user_id: '99999999', display_name: 'AdminUser', avatar_url: '', content: 'Not yet, but 2FA support is planned for the next release. We\'ll announce it when it\'s available.', created_at: '2026-07-11T22:30:00Z', is_admin: true },
  ],
  't3': [
    { id: 'm6', ticket_id: 't3', user_id: '55555555', display_name: 'LofiFan', avatar_url: '', content: 'How do I transfer ownership of my community?', created_at: '2026-07-10T14:00:00Z', is_admin: false },
  ],
  't4': [
    { id: 'm7', ticket_id: 't4', user_id: '22222222', display_name: 'ChillKing', avatar_url: '', content: 'A member is spamming messages in my community. Can you help?', created_at: '2026-07-12T08:00:00Z', is_admin: false },
    { id: 'm8', ticket_id: 't4', user_id: '99999999', display_name: 'AdminUser', avatar_url: '', content: 'I\'ve looked into it. The user has been issued a warning. If it continues, let us know and we can escalate to a ban.', created_at: '2026-07-12T08:10:00Z', is_admin: true },
  ],
}

export const mockTickets: Ticket[] = [
  { id: 't1', subject: 'Logo upload failing', status: 'open', priority: 'high', created_by: '12345678', created_at: '2026-07-12T10:00:00Z', updated_at: '2026-07-12T10:22:00Z', community_id: 'c1a2b3c4-d5e6-7890-abcd-ef1234567890', community_name: 'Speed Demons' },
  { id: 't2', subject: 'Request: 2FA support', status: 'in_progress', priority: 'medium', created_by: '33333333', created_at: '2026-07-11T22:00:00Z', updated_at: '2026-07-11T22:30:00Z', community_id: 'c3d4e5f6-a7b8-9012-cdef-123456789012', community_name: 'Late Night Lo-Fi' },
  { id: 't3', subject: 'Transfer ownership question', status: 'resolved', priority: 'low', created_by: '55555555', created_at: '2026-07-10T14:00:00Z', updated_at: '2026-07-10T14:05:00Z', community_id: 'c2b3c4d5-e6f7-8901-bcde-f12345678901', community_name: 'Chill Zone' },
  { id: 't4', subject: 'Member spamming', status: 'closed', priority: 'high', created_by: '22222222', created_at: '2026-07-12T08:00:00Z', updated_at: '2026-07-12T08:15:00Z', community_id: 'c2b3c4d5-e6f7-8901-bcde-f12345678901', community_name: 'Chill Zone' },
  { id: 't5', subject: 'Dark mode not working properly', status: 'open', priority: 'medium', created_by: '66666666', created_at: '2026-07-12T11:00:00Z', updated_at: '2026-07-12T11:00:00Z', community_id: 'c1a2b3c4-d5e6-7890-abcd-ef1234567890', community_name: 'Speed Demons' },
  { id: 't6', subject: 'Community list not loading', status: 'open', priority: 'high', created_by: '77777777', created_at: '2026-07-12T12:00:00Z', updated_at: '2026-07-12T12:00:00Z', community_id: 'c4e5f6a7-b8c9-0123-defa-234567890123', community_name: 'Century Club' },
]
