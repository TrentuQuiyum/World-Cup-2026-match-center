import { useMemo } from 'react'
import { CalendarClock, MapPin, Radio, Target, Trophy } from 'lucide-react'
import EmptyState from './EmptyState'
import MatchCard from './MatchCard'
import TeamFlag from './TeamFlag'
import { formatKickoffTime, formatMatchDate, getCountdown, isLive, isUpcoming } from '../utils/dateHelpers'

function UpcomingMatches({ matches, favouriteTeams, predictions, onFavouriteTeam, onPredict }) {
  const liveMatches = useMemo(() => matches.filter(isLive), [matches])
  const upcomingMatches = useMemo(
    () => matches.filter(isUpcoming).sort((a, b) => new Date(a.utcDate) - new Date(b.utcDate)),
    [matches],
  )
  const spotlight = liveMatches[0] || upcomingMatches[0]
  const featuredPrediction = spotlight ? predictions[spotlight.id] : null
  const upcomingByDay = upcomingMatches.slice(0, 12).reduce((groups, match) => {
    const date = formatMatchDate(match.utcDate)

    return {
      ...groups,
      [date]: [...(groups[date] || []), match],
    }
  }, {})

  return (
    <section className="section-stack">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Matchday desk</p>
          <h2>Upcoming Matches</h2>
        </div>
        <span className="section-count">{upcomingMatches.length} upcoming</span>
      </div>

      {spotlight ? (
        <div className={`match-day-hero upcoming-hero ${isLive(spotlight) ? 'is-live' : ''}`}>
          <div className="hero-kicker">
            <span className={`status-badge status-${spotlight.status?.toLowerCase()}`}>
              {isLive(spotlight) ? 'Live now' : spotlight.group || spotlight.stage}
            </span>
            <span>
              <CalendarClock size={16} aria-hidden="true" />
              {formatMatchDate(spotlight.utcDate)} at {formatKickoffTime(spotlight.utcDate)}
            </span>
            <span>
              <MapPin size={16} aria-hidden="true" />
              {spotlight.venue}, {spotlight.city}
            </span>
          </div>

          <div className="hero-matchup">
            <TeamFlag team={spotlight.homeTeam} className="hero-flag" />
            <div>
              <h2>
                {spotlight.homeTeam?.name} vs {spotlight.awayTeam?.name}
              </h2>
              <p>{isLive(spotlight) ? (spotlight.minute ? `${spotlight.minute}'` : 'Live') : getCountdown(spotlight.utcDate)}</p>
            </div>
            <TeamFlag team={spotlight.awayTeam} className="hero-flag" />
          </div>

          <div className="hero-actions">
            <button className="primary-button" type="button" onClick={() => onPredict(spotlight)}>
              <Target size={17} aria-hidden="true" />
              Predict
            </button>
            {featuredPrediction ? (
              <span className="saved-pick-chip">
                <Trophy size={16} aria-hidden="true" />
                Saved pick
              </span>
            ) : (
              <span className="saved-pick-chip muted-chip">
                <Radio size={16} aria-hidden="true" />
                Awaiting pick
              </span>
            )}
          </div>
        </div>
      ) : (
        <EmptyState title="No upcoming matches available" message="Fixtures will appear here as soon as the feed has scheduled matches." />
      )}

      <div className="upcoming-layout">
        <div>
          <div className="section-subheading">
            <h3>Next Fixtures</h3>
            <span>{Math.min(upcomingMatches.length, 12)}</span>
          </div>
          {Object.keys(upcomingByDay).length ? (
            <div className="upcoming-days">
              {Object.entries(upcomingByDay).map(([date, dateMatches]) => (
                <section className="upcoming-day" key={date}>
                  <h3>{date}</h3>
                  <div className="stacked-list">
                    {dateMatches.map((match) => (
                      <MatchCard
                        key={match.id}
                        match={match}
                        favouriteTeams={favouriteTeams}
                        predictions={predictions}
                        onFavouriteTeam={onFavouriteTeam}
                        onPredict={onPredict}
                        onViewDetails={() => {}}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <EmptyState title="No fixtures queued" message="Try the all fixtures tab for the full schedule." />
          )}
        </div>

        <div>
          <div className="section-subheading">
            <h3>Live Watch</h3>
            <span>{liveMatches.length}</span>
          </div>
          {liveMatches.length ? (
            <div className="stacked-list">
              {liveMatches.map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  favouriteTeams={favouriteTeams}
                  predictions={predictions}
                  onFavouriteTeam={onFavouriteTeam}
                  onPredict={onPredict}
                  onViewDetails={() => {}}
                />
              ))}
            </div>
          ) : (
            <EmptyState title="Nothing live right now" message="The next kickoff stays at the top of the page." />
          )}
        </div>
      </div>
    </section>
  )
}

export default UpcomingMatches
