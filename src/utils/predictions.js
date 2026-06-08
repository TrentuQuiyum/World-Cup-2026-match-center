import { isFinished } from './dateHelpers'

export const getMatchResult = (match) => {
  if (!isFinished(match)) {
    return null
  }

  const home = Number(match.score?.fullTime?.home ?? 0)
  const away = Number(match.score?.fullTime?.away ?? 0)

  if (home > away) return 'HOME'
  if (away > home) return 'AWAY'
  return 'DRAW'
}

export const comparePrediction = (match, prediction) => {
  if (!prediction) {
    return { status: 'none', label: 'No prediction' }
  }

  if (!isFinished(match)) {
    return { status: 'pending', label: 'Pending' }
  }

  const result = getMatchResult(match)
  const home = Number(match.score?.fullTime?.home ?? 0)
  const away = Number(match.score?.fullTime?.away ?? 0)
  const hasExactScore =
    prediction.homeScore !== '' &&
    prediction.awayScore !== '' &&
    prediction.homeScore !== null &&
    prediction.awayScore !== null &&
    prediction.homeScore !== undefined &&
    prediction.awayScore !== undefined
  const exact =
    hasExactScore && Number(prediction.homeScore) === home && Number(prediction.awayScore) === away

  if (exact) {
    return { status: 'exact', label: 'Exact score prediction' }
  }

  if (prediction.pick === result) {
    return { status: 'correct', label: 'Correct result prediction' }
  }

  return { status: 'wrong', label: 'Wrong prediction' }
}

export const calculatePredictionStats = (matches, predictions) => {
  const stats = {
    total: 0,
    correct: 0,
    exact: 0,
    wrong: 0,
    pending: 0,
    accuracy: 0,
  }

  Object.values(predictions).forEach((prediction) => {
    const match = matches.find((item) => item.id === prediction.matchId)

    if (!match) {
      return
    }

    stats.total += 1
    const comparison = comparePrediction(match, prediction)

    if (comparison.status === 'exact') {
      stats.exact += 1
      stats.correct += 1
    } else if (comparison.status === 'correct') {
      stats.correct += 1
    } else if (comparison.status === 'wrong') {
      stats.wrong += 1
    } else if (comparison.status === 'pending') {
      stats.pending += 1
    }
  })

  const decided = stats.correct + stats.wrong
  stats.accuracy = decided ? Math.round((stats.correct / decided) * 100) : 0

  return stats
}
