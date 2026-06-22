import { mockMatches } from '../data/mockMatches'
import { mockTeams } from '../data/mockTeams'
import { stadiums as localStadiums } from '../data/stadiums'
import { isLive, isToday } from '../utils/dateHelpers'
import { calculateStandings } from '../utils/standings'

const LIVE_API_URL = import.meta.env.VITE_WORLDCUP26_API_URL || '/api/worldcup26'
const STATIC_DATA_URL =
  import.meta.env.VITE_WORLDCUP26_STATIC_DATA_URL ||
  'https://raw.githubusercontent.com/rezarahiminia/worldcup2026/main'

const toPositiveInteger = (value, fallback) => {
  const number = Number(value)
  return Number.isFinite(number) && number > 0 ? number : fallback
}

const REQUEST_TIMEOUT_MS = toPositiveInteger(import.meta.env.VITE_WORLDCUP26_TIMEOUT_MS, 8000)

const LIVE_ENDPOINTS = {
  matches: '/get/games',
  teams: '/get/teams',
  groups: '/get/groups',
  stadiums: '/get/stadiums',
}

const STATIC_ENDPOINTS = {
  matches: '/football.matches.json',
  teams: '/football.teams.json',
  stadiums: '/football.stadiums.json',
}

const stageByType = {
  group: 'GROUP_STAGE',
  r32: 'LAST_32',
  r16: 'LAST_16',
  qf: 'QUARTER_FINALS',
  sf: 'SEMI_FINALS',
  third: 'THIRD_PLACE',
  final: 'FINAL',
}

const timeZoneByStadiumId = {
  1: 'America/Mexico_City',
  2: 'America/Mexico_City',
  3: 'America/Monterrey',
  4: 'America/Chicago',
  5: 'America/Chicago',
  6: 'America/Chicago',
  7: 'America/New_York',
  8: 'America/New_York',
  9: 'America/New_York',
  10: 'America/New_York',
  11: 'America/New_York',
  12: 'America/Toronto',
  13: 'America/Vancouver',
  14: 'America/Los_Angeles',
  15: 'America/Los_Angeles',
  16: 'America/Los_Angeles',
}

const hostTagByCountry = {
  Canada: 'CAN',
  Mexico: 'MEX',
  'United States': 'USA',
}

const demoResponse = (data, error = null) => ({
  data,
  source: 'demo',
  error,
})

const liveResponse = (data) => ({
  data,
  source: 'live',
  error: null,
})

const staticResponse = (data, error = null) => ({
  data,
  source: 'static',
  error,
})

const buildUrl = (baseUrl, path) =>
  `${String(baseUrl).replace(/\/$/, '')}/${String(path).replace(/^\//, '')}`

const requestJson = async (url, providerName) => {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  let response

  try {
    response = await fetch(url, { signal: controller.signal })
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error(`${providerName} request timed out after ${REQUEST_TIMEOUT_MS}ms`, {
        cause: error,
      })
    }

    throw new Error(`${providerName} request failed: ${error.message}`, { cause: error })
  } finally {
    clearTimeout(timeoutId)
  }

  if (!response.ok) {
    throw new Error(`${providerName} request failed with ${response.status}`)
  }

  try {
    return await response.json()
  } catch (error) {
    throw new Error(`${providerName} returned invalid JSON: ${error.message}`, { cause: error })
  }
}

const requestLive = (path) => requestJson(buildUrl(LIVE_API_URL, path), 'WorldCup26 API')

const requestStatic = (path) =>
  requestJson(buildUrl(STATIC_DATA_URL, path), 'WorldCup26 static data')

const combineErrors = (...errors) => errors.map((error) => error?.message).filter(Boolean).join('; ')

const getDemoData = () => ({
  matches: mockMatches,
  teams: mockTeams,
  stadiums: localStadiums,
})

const requestPayloads = async (requester, endpoints) => {
  const [matchesPayload, teamsPayload, stadiumsPayload] = await Promise.all([
    requester(endpoints.matches),
    requester(endpoints.teams),
    requester(endpoints.stadiums),
  ])

  return { matchesPayload, teamsPayload, stadiumsPayload }
}

const unwrapArray = (payload, key) => {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.[key])) return payload[key]
  return []
}

const toNumber = (value, fallback = 0) => {
  const number = Number(value)
  return Number.isFinite(number) ? number : fallback
}

const toBoolean = (value) => String(value).toLowerCase() === 'true'

const abbreviation = (value = 'TBD') =>
  value
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 3)
    .toUpperCase() || 'TBD'

const normalizeGroupName = (value) => {
  if (!value) return null

  const group = String(value).trim().toUpperCase()
  return /^[A-L]$/.test(group) ? `Group ${group}` : null
}

const getTimeZoneOffset = (date, timeZone) => {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  const parts = formatter.formatToParts(date).reduce((acc, part) => {
    if (part.type !== 'literal') acc[part.type] = part.value
    return acc
  }, {})
  const zonedDateAsUtc = Date.UTC(
    toNumber(parts.year),
    toNumber(parts.month) - 1,
    toNumber(parts.day),
    toNumber(parts.hour),
    toNumber(parts.minute),
    toNumber(parts.second),
  )

  return zonedDateAsUtc - date.getTime()
}

const localKickoffToUtc = (value, timeZone = 'UTC') => {
  if (!value) return null

  const [datePart, timePart] = String(value).split(' ')
  const [month, day, year] = datePart?.split('/').map(Number) || []
  const [hour, minute] = timePart?.split(':').map(Number) || []

  if (!month || !day || !year || Number.isNaN(hour) || Number.isNaN(minute)) {
    return value
  }

  const utcGuess = new Date(Date.UTC(year, month - 1, day, hour, minute))
  const offset = getTimeZoneOffset(utcGuess, timeZone)
  return new Date(utcGuess.getTime() - offset).toISOString()
}

const normalizeTeam = (team, index = 0) => ({
  id: String(team.id || team._id || index),
  name: team.name_en || team.name || 'TBD',
  shortName: team.fifa_code || team.shortName || abbreviation(team.name_en || team.name),
  flag: team.flag || '',
  crest: team.flag || '',
  group: normalizeGroupName(team.groups || team.group) || 'TBD',
  iso2: team.iso2 || '',
})

const normalizeStadium = (stadium) => ({
  id: String(stadium.id || stadium._id),
  name: stadium.name_en || stadium.name || stadium.fifa_name || 'Stadium TBD',
  fifaName: stadium.fifa_name || stadium.name_en || stadium.name || 'Stadium TBD',
  city: stadium.city_en || stadium.city || 'Host city TBD',
  country: stadium.country_en || stadium.country || 'Host country TBD',
  capacity: toNumber(stadium.capacity),
  imageUrl: stadium.imageUrl || '',
  description:
    stadium.description ||
    `${stadium.fifa_name || stadium.name_en || 'Host venue'} is one of the 16 FIFA World Cup 2026 stadiums.`,
  hostTag: stadium.hostTag || hostTagByCountry[stadium.country_en || stadium.country] || '',
  region: stadium.region || '',
  timeZone: timeZoneByStadiumId[String(stadium.id)] || 'UTC',
})

const normalizeStatus = (matchItem) => {
  const elapsed = String(matchItem.time_elapsed || '').toLowerCase()

  if (toBoolean(matchItem.finished) || ['finished', 'fulltime', 'full-time', 'ft'].includes(elapsed)) {
    return 'FINISHED'
  }

  if (['halftime', 'half-time', 'ht'].includes(elapsed)) {
    return 'HT'
  }

  if (['notstarted', 'not-started', 'not started', 'ns', '0', ''].includes(elapsed)) {
    return 'SCHEDULED'
  }

  if (Number.isFinite(Number(elapsed))) {
    return 'IN_PLAY'
  }

  return 'LIVE'
}

const normalizeMinute = (matchItem) => {
  const elapsed = Number(matchItem.time_elapsed)
  return Number.isFinite(elapsed) && elapsed > 0 ? elapsed : null
}

const buildPlaceholderTeam = (label, id, group) => ({
  id,
  name: label || 'TBD',
  shortName: abbreviation(label || 'TBD'),
  flag: '',
  crest: '',
  group: group || 'Knockout',
})

const getMatchTeam = (teamId, teamsById, fallbackLabel, placeholderId, group) => {
  const team = teamsById.get(String(teamId))
  if (team) return team
  return buildPlaceholderTeam(fallbackLabel, placeholderId, group)
}

const normalizeMatch = (matchItem, teamsById, stadiumsById) => {
  const stadium = stadiumsById.get(String(matchItem.stadium_id))
  const stage = stageByType[String(matchItem.type || 'group').toLowerCase()] || 'GROUP_STAGE'
  const group = stage === 'GROUP_STAGE' ? normalizeGroupName(matchItem.group) : null
  const status = normalizeStatus(matchItem)
  const hasScore = status !== 'SCHEDULED'
  const homeLabel = matchItem.home_team_name_en || matchItem.home_team_label
  const awayLabel = matchItem.away_team_name_en || matchItem.away_team_label

  return {
    id: String(matchItem.id || matchItem._id),
    matchNumber: toNumber(matchItem.id),
    utcDate: localKickoffToUtc(matchItem.local_date, stadium?.timeZone),
    status,
    stage,
    group,
    matchday: toNumber(matchItem.matchday),
    homeTeam: getMatchTeam(
      matchItem.home_team_id,
      teamsById,
      homeLabel,
      `match-${matchItem.id}-home`,
      group,
    ),
    awayTeam: getMatchTeam(
      matchItem.away_team_id,
      teamsById,
      awayLabel,
      `match-${matchItem.id}-away`,
      group,
    ),
    score: {
      fullTime: {
        home: hasScore ? toNumber(matchItem.home_score) : null,
        away: hasScore ? toNumber(matchItem.away_score) : null,
      },
    },
    venue: stadium?.name || 'Stadium TBD',
    city: stadium?.city || 'Host city TBD',
    country: stadium?.country || 'Host country TBD',
    stadiumId: stadium?.id || String(matchItem.stadium_id || ''),
    minute: normalizeMinute(matchItem),
    lastUpdated: new Date().toISOString(),
    sourceId: matchItem._id,
  }
}

const groupOrder = Array.from({ length: 12 }, (_, index) => `Group ${String.fromCharCode(65 + index)}`)

const sortTeams = (teams) =>
  [...teams].sort((a, b) => {
    const groupDelta = groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group)
    if (groupDelta !== 0) return groupDelta
    return toNumber(a.id) - toNumber(b.id)
  })

const normalizeApiData = ({ matchesPayload, teamsPayload, stadiumsPayload }) => {
  const teams = sortTeams(unwrapArray(teamsPayload, 'teams').map(normalizeTeam))
  const stadiums = unwrapArray(stadiumsPayload, 'stadiums').map(normalizeStadium)
  const teamsById = new Map(teams.map((team) => [team.id, team]))
  const stadiumsById = new Map(stadiums.map((stadium) => [stadium.id, stadium]))
  const matches = unwrapArray(matchesPayload, 'games')
    .map((matchItem) => normalizeMatch(matchItem, teamsById, stadiumsById))
    .sort((a, b) => new Date(a.utcDate) - new Date(b.utcDate))

  return { matches, teams, stadiums }
}

export const getWorldCupData = async () => {
  try {
    const payloads = await requestPayloads(requestLive, LIVE_ENDPOINTS)
    return liveResponse(normalizeApiData(payloads))
  } catch (liveError) {
    try {
      const payloads = await requestPayloads(requestStatic, STATIC_ENDPOINTS)
      return staticResponse(normalizeApiData(payloads), liveError.message)
    } catch (staticError) {
      return demoResponse(getDemoData(), combineErrors(liveError, staticError))
    }
  }
}

export const getWorldCupMatches = async () => {
  const result = await getWorldCupData()
  return {
    ...result,
    data: result.data.matches,
  }
}

export const getTodayMatches = async () => {
  const result = await getWorldCupMatches()
  return {
    ...result,
    data: result.data.filter((matchItem) => isToday(matchItem.utcDate)),
  }
}

export const getLiveMatches = async () => {
  const result = await getWorldCupMatches()
  return {
    ...result,
    data: result.data.filter(isLive),
  }
}

export const getTeams = async () => {
  const result = await getWorldCupData()
  return {
    ...result,
    data: result.data.teams,
  }
}

export const getStandings = async () => {
  const result = await getWorldCupData()
  return {
    ...result,
    data: calculateStandings(result.data.matches, result.data.teams),
  }
}

export const getMatchById = async (id) => {
  const result = await getWorldCupMatches()
  return {
    ...result,
    data: result.data.find((matchItem) => matchItem.id === String(id)) || null,
  }
}

export const getCompetitionInfo = async () =>
  liveResponse({
    id: 'WC2026',
    name: 'FIFA World Cup 2026',
    code: 'WC2026',
    area: { name: 'Canada, Mexico, United States' },
    provider: 'worldcup26.ir',
  })
