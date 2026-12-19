export type Role = 'user' | 'admin'

export type User = {
  id: string
  name: string
  email: string
  role: Role
  createdAt: string
}

export type TeamStats = {
  matches: number
  wins: number
  losses: number
  points: number
  netRunRate: number
}

export type Team = {
  id: string
  name: string
  shortName: string
  city: string | null
  homeGround: string | null
  owner: string | null
  captain: string | null
  coach: string | null
  titles: number
  titleYears: number[]
  logoUrl: string | null
  primaryColor: string | null
  socials: Record<string, string | null>
  stats: TeamStats
  createdAt: string
  updatedAt: string
}

export type PlayerRole = 'batter' | 'bowler' | 'all_rounder' | 'wicket_keeper'

export type Player = {
  id: string
  teamId: string
  season: number
  name: string
  role: PlayerRole
  jerseyNumber: number | null
  nationality: string | null
  isOverseas: boolean
  photoUrl: string | null
}

export type ContentStatus = 'draft' | 'published'

export type NewsItem = {
  id: string
  teamId: string
  category: string | null
  title: string
  summary: string | null
  body?: string | null
  coverUrl: string | null
  status?: ContentStatus
  publishedAt: string | null
  createdAt?: string
}

export type Video = {
  id: string
  teamId: string
  category: string | null
  title: string
  videoUrl: string
  thumbnailUrl: string | null
  durationSec: number | null
  status: ContentStatus
  publishedAt: string | null
  createdAt: string
}

export type MatchStatus = 'scheduled' | 'live' | 'completed'

export type TeamRef = { id: string; name: string; shortName: string; logoUrl: string | null }

export type Match = {
  id: string
  season: number
  homeTeamId: string
  awayTeamId: string
  venue: string | null
  startsAt: string | null
  status: MatchStatus
  homeScore: string | null
  awayScore: string | null
  result: string | null
  homeTeam: TeamRef
  awayTeam: TeamRef
}

export type Subscription = {
  id: string
  teamId: string
  fields: string[]
  createdAt: string
  updatedAt: string
  team?: TeamRef
}

export type FieldChange = { field: string; oldValue: unknown; newValue: unknown }

export type Notification = {
  id: string
  userId: string
  teamId: string | null
  teamName: string | null
  eventId: number
  operation: string
  changes: FieldChange[]
  message: string
  read: boolean
  changedAt: string
  createdAt: string
}

export type ChangeLogEntry = {
  id: number
  entity: string
  operation: string
  teamId: string | null
  teamShortName: string | null
  summary: string
  notified: number
  changedAt: string
}

export type TeamOverview = { team: Team; players: Player[]; videos: Video[]; news: NewsItem[] }
export type SquadResponse = { season: number | null; seasons: number[]; groups: Record<PlayerRole, Player[]> }
