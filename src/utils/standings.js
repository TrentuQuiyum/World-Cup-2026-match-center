import { isFinished } from './dateHelpers'

const buildRow = (team) => ({
  team,
  played: 0,
  wins: 0,
  draws: 0,
  losses: 0,
  goalsFor: 0,
  goalsAgainst: 0,
  goalDifference: 0,
  points: 0,
})

export const calculateStandings = (matches, teams) => {
  const rows = new Map(teams.map((team) => [team.id, buildRow(team)]))

  matches.filter(isFinished).forEach((match) => {
    const homeRow = rows.get(match.homeTeam?.id)
    const awayRow = rows.get(match.awayTeam?.id)
    const homeGoals = Number(match.score?.fullTime?.home ?? 0)
    const awayGoals = Number(match.score?.fullTime?.away ?? 0)

    if (!homeRow || !awayRow) {
      return
    }

    homeRow.played += 1
    awayRow.played += 1
    homeRow.goalsFor += homeGoals
    homeRow.goalsAgainst += awayGoals
    awayRow.goalsFor += awayGoals
    awayRow.goalsAgainst += homeGoals

    if (homeGoals > awayGoals) {
      homeRow.wins += 1
      awayRow.losses += 1
      homeRow.points += 3
    } else if (awayGoals > homeGoals) {
      awayRow.wins += 1
      homeRow.losses += 1
      awayRow.points += 3
    } else {
      homeRow.draws += 1
      awayRow.draws += 1
      homeRow.points += 1
      awayRow.points += 1
    }

    homeRow.goalDifference = homeRow.goalsFor - homeRow.goalsAgainst
    awayRow.goalDifference = awayRow.goalsFor - awayRow.goalsAgainst
  })

  return Array.from(rows.values()).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor
    return a.team.name.localeCompare(b.team.name)
  })
}
