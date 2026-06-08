import { useMemo } from 'react'
import { calculateStandings } from '../utils/standings'
import TeamCard from './TeamCard'
import TeamDetails from './TeamDetails'

function Teams({
  matches,
  teams,
  favouriteTeams,
  onFavouriteTeam,
  predictions,
  selectedTeam,
  onSelectTeam,
}) {
  const standings = useMemo(() => calculateStandings(matches, teams), [matches, teams])

  if (selectedTeam) {
    return (
      <TeamDetails
        team={selectedTeam}
        matches={matches}
        standing={standings.find((row) => row.team.id === selectedTeam.id)}
        predictions={predictions}
        onBack={() => onSelectTeam(null)}
      />
    )
  }

  return (
    <section className="section-stack">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Countries</p>
          <h2>Teams</h2>
        </div>
        <span className="section-count">{teams.length} teams</span>
      </div>

      <div className="team-grid">
        {teams.map((team) => (
          <TeamCard
            key={team.id}
            team={team}
            standing={standings.find((row) => row.team.id === team.id)}
            isFavourite={favouriteTeams.includes(team.id)}
            onFavourite={onFavouriteTeam}
            onSelect={onSelectTeam}
          />
        ))}
      </div>
    </section>
  )
}

export default Teams
