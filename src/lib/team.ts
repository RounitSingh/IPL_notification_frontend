import type { PlayerRole, Team } from './types'

const FALLBACK = '#1d4ed8'

const hexToRgb = (hex: string): [number, number, number] => {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

const luminance = (hex: string) => {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Mix a colour towards black (amount < 0) or white (amount > 0). */
export const shade = (hex: string, amount: number) => {
  const [r, g, b] = hexToRgb(hex)
  const t = amount < 0 ? 0 : 255
  const p = Math.abs(amount)
  const mix = (c: number) => Math.round((t - c) * p + c)
  return `#${[mix(r), mix(g), mix(b)].map((c) => c.toString(16).padStart(2, '0')).join('')}`
}

export type TeamTheme = {
  color: string
  dark: string
  light: string
  text: string
  isLight: boolean
}

export const teamTheme = (team?: Pick<Team, 'primaryColor'> | null): TeamTheme => {
  const color = team?.primaryColor && /^#[0-9a-f]{6}$/i.test(team.primaryColor) ? team.primaryColor : FALLBACK
  const isLight = luminance(color) > 0.38
  return {
    color,
    dark: shade(color, -0.35),
    light: shade(color, 0.85),
    text: isLight ? '#0f172a' : '#ffffff',
    isLight,
  }
}

export const ROLE_LABEL: Record<PlayerRole, string> = {
  batter: 'Batter',
  all_rounder: 'All-rounder',
  wicket_keeper: 'Wicket-keeper',
  bowler: 'Bowler',
}

export const ROLE_GROUP_LABEL: Record<PlayerRole, string> = {
  batter: 'Batters',
  all_rounder: 'All-rounders',
  wicket_keeper: 'Wicket-keepers',
  bowler: 'Bowlers',
}

export const ROLE_ORDER: PlayerRole[] = ['batter', 'all_rounder', 'wicket_keeper', 'bowler']

/** Topics shown first in the subscribe dialog; the rest go under "More fields". */
export const PRIMARY_TOPICS = [
  'captain',
  'coach',
  'owner',
  'homeGround',
  'stats.points',
  'titles',
  'squad',
  'news',
  'videos',
  'matches',
]

export const TOPIC_LABEL: Record<string, string> = {
  name: 'Team name',
  shortName: 'Short name',
  city: 'City',
  captain: 'Captain',
  coach: 'Coach',
  homeGround: 'Venue',
  owner: 'Owner',
  titles: 'Titles',
  titleYears: 'Title years',
  logoUrl: 'Logo',
  primaryColor: 'Team colour',
  stats: 'All stats',
  'stats.matches': 'Matches played',
  'stats.wins': 'Wins',
  'stats.losses': 'Losses',
  'stats.points': 'Points',
  'stats.netRunRate': 'Net run rate',
  squad: 'Squad',
  news: 'News',
  videos: 'Videos',
  matches: 'Fixtures & results',
}

export const topicLabel = (t: string) => TOPIC_LABEL[t] ?? t
