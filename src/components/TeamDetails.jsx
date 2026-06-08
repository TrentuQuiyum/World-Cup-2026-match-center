import { ArrowLeft } from 'lucide-react'
import MatchCard from './MatchCard'
import EmptyState from './EmptyState'
import TeamFlag from './TeamFlag'
import { comparePrediction } from '../utils/predictions'
import { isFinished, isUpcoming } from '../utils/dateHelpers'

function TeamDetails({ team, matches, standing, predictions, onBack }) {
  const teamMatches = matches.filter(
    (match) => match.homeTeam?.id === team.id || match.awayTeam?.id === team.id,
  )
  const upcoming = teamMatches.filter(isUpcoming)
  const completed = teamMatches.filter(isFinished)
  const predictionHistory = teamMatches
    .filter((match) => predictions[match.id])
    .map((match) => ({ match, comparison: comparePrediction(match, predictions[match.id]) }))

  return (
    <section className="section-stack">
      <button className="ghost-button inline-button" type="button" onClick={onBack}>
        <ArrowLeft size={17} aria-hidden="true" />
        All teams
      </button>

      <div className="team-detail-hero">
        <TeamFlag team={team} className="team-detail-flag" />
        <div>
          <p className="eyebrow">{team.group}</p>
          <h2>{team.name}</h2>
          <p>
            Record {standing?.wins || 0}-{standing?.draws || 0}-{standing?.losses || 0}, GD{' '}
            {standing?.goalDifference || 0}
          </p>
        </div>
      </div>

      <div className="dashboard-grid small">
        <div className="metric-card">
          <span>Played</span>
          <strong>{standing?.played || 0}</strong>
        </div>
        <div className="metric-card">
          <span>Goals For</span>
          <strong>{standing?.goalsFor || 0}</strong>
        </div>
        <div className="metric-card">
          <span>Goals Against</span>
          <strong>{standing?.goalsAgainst || 0}</strong>
        </div>
        <div className="metric-card">
          <span>Points</span>
          <strong>{standing?.points || 0}</strong>
        </div>
      </div>

      <div className="two-column">
        <div>
          <h3>Upcoming matches</h3>
          {upcoming.length ? (
            <div className="stacked-list">
              {upcoming.map((match) => (
                <MatchCard key={match.id} match={match} compact />
              ))}
            </div>
          ) : (
            <EmptyState title="No upcoming matches" message="This team has no future fixtures listed." />
          )}
        </div>
        <div>
          <h3>Completed matches</h3>
          {completed.length ? (
            <div className="stacked-list">
              {completed.map((match) => (
                <MatchCard key={match.id} match={match} compact />
              ))}
            </div>
          ) : (
            <EmptyState title="No completed matches" message="Results will appear after full time." />
          )}
        </div>
      </div>

      <div>
        <h3>Prediction history</h3>
        {predictionHistory.length ? (
          <div className="prediction-history">
            {predictionHistory.map(({ match, comparison }) => (
              <span className={`result-chip result-${comparison.status}`} key={match.id}>
                {match.homeTeam.shortName} vs {match.awayTeam.shortName}: {comparison.label}
              </span>
            ))}
          </div>
        ) : (
          <EmptyState title="No predictions for this team" message="Predictions involving this team will be saved here." />
        )}
      </div>
    </section>
  )
}

export default TeamDetails
