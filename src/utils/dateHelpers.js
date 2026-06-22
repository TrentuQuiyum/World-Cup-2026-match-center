import { format, formatDistanceStrict, isFuture, isToday as dateFnsIsToday } from 'date-fns'

const toDate = (input) => new Date(input?.utcDate || input)

export const formatMatchDate = (date) => format(toDate(date), 'EEE, MMM d')

export const formatKickoffTime = (date) => format(toDate(date), 'h:mm a')

export const getCountdown = (date) => {
  const kickoff = toDate(date)
  const now = new Date()

  if (kickoff <= now) {
    return 'Kickoff reached'
  }

  return formatDistanceStrict(kickoff, now, { addSuffix: false })
}

export const isToday = (date) => dateFnsIsToday(toDate(date))

export const isLive = (match) =>
  ['IN_PLAY', 'PAUSED', 'LIVE', '1H', 'HT', '2H'].includes(match?.status)

export const isFinished = (match) => match?.status === 'FINISHED'

export const isPredictable = (match) =>
  Boolean(match) &&
  !isFinished(match) &&
  !isLive(match) &&
  !['POSTPONED', 'CANCELLED'].includes(match?.status)

export const isUpcoming = (input) => {
  if (input?.status) {
    return isPredictable(input) && (isFuture(toDate(input)) || ['SCHEDULED', 'TIMED'].includes(input.status))
  }

  return isFuture(toDate(input))
}
