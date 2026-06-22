import EmptyState from './EmptyState'
import MatchCard from './MatchCard'
import { formatKickoffTime, isLive } from '../utils/dateHelpers'

function LiveScores({ matches, favouriteTeams, predictions, onFavouriteTeam, onPredict }) {
  const liveMatches = matches.filter(isLive)

  return (
    <section className="section-stack">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Real-time focus</p>
          <h2>Live Scores</h2>
        </div>
        <span className="section-count">{liveMatches.length} live</span>
      </div>

      {liveMatches.length === 0 ? (
        <EmptyState title="No live matches right now" message="Check upcoming fixtures for the next kickoff." />
      ) : (
        <div className="match-grid">
          {liveMatches.map((match) => (
            <div className="live-wrapper" key={match.id}>
              <MatchCard
                match={match}
                favouriteTeams={favouriteTeams}
                predictions={predictions}
                onFavouriteTeam={onFavouriteTeam}
                onPredict={onPredict}
                onViewDetails={() => {}}
              />
              <div className="live-footer">
                <strong>{match.minute ? `${match.minute}'` : 'Live'}</strong>
                <span>Last updated {formatKickoffTime(match.lastUpdated || new Date())}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default LiveScores
