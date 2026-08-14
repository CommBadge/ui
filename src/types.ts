export interface User {
  id: string
  login: string
  display_name: string
  email: string
  avatar_url: string
}

export interface CommunityBrief {
  id: string
  name: string
  description: string
  logo_url: string
  role: 'owner' | 'moderator' | 'member'
  online_count: number
}

export interface CommunityMember {
  user_id: string
  display_name: string
  avatar_url: string
  twitch_login: string
  role: 'owner' | 'moderator' | 'member'
  online: boolean
}

export interface CommunityApplication {
  id: string
  user_id: string
  display_name: string
  avatar_url: string
  twitch_login: string
  message: string
  created_at: string
}

export interface CommunityDetail extends CommunityBrief {
  owner_id: string
  moderators: string[]
  join_link_id: string
  member_count: number
  auto_join: boolean
  created_at: string
  updated_at: string
  members: CommunityMember[]
  applications: CommunityApplication[]
}

export interface WhoamiResponse extends User {
  shoutout_template: string
  communities: CommunityBrief[]
}

export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed'
export type TicketPriority = 'low' | 'medium' | 'high'

export interface Ticket {
  id: string
  subject: string
  status: TicketStatus
  priority: TicketPriority
  created_by: string
  created_at: string
  updated_at: string
  community_id?: string
  community_name?: string
  messages?: TicketMessage[]
}

export interface TicketMessage {
  id: string
  ticket_id: string
  user_id: string
  display_name: string
  avatar_url: string
  content: string
  created_at: string
  is_admin: boolean
}

export interface ApiError {
  error: string
}
