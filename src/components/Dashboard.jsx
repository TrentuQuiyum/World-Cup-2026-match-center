import { useEffect, useMemo, useState } from 'react'
import { Activity, Clock, Goal, Heart, Radio, Trophy } from 'lucide-react'
import EmptyState from './EmptyState'
import MatchCard from './MatchCard'
import TeamFlag from './TeamFlag'
import { comparePrediction } from '../utils/predictions'
import { getCountdown, isFinished, isLive, isToday, isUpcoming } from '../utils/dateHelpers'

function MetricCard({ icon: Icon, label, value, tone = '' }) {
  return (
    <div className={`metric-card ${tone}`}>
      <Icon size={20} aria-hidden="true" />
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function Dashboard({ matches, favouriteTeams, predictions, onPredict, onFavouriteTeam }) {
  const [, setTicker] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => setTicker((value) => value + 1), 30000)
    return () => window.clearInterval(timer)
  }, [])

  const liveMatches = useMemo(() => matches.filter(isLive), [matches])
  const upcomingMatches = useMemo(
    () => matches.filter(isUpcoming).sort((a, b) => new Date(a.utcDate) - new Date(b.utcDate)),
    [matches],
  )
  const completedMatches = matches.filter(isFinished)
  const todayMatches = matches.filter((match) => isToday(match.utcDate))
  const totalGoals = matches.reduce(
    (sum, match) => sum + Number(match.score?.fullTime?.home || 0) + Number(match.score?.fullTime?.away || 0),
    0,
  )
  const nextMatch = upcomingMatches[0]
  const featuredLive = liveMatches[0]
  const favouriteMatchIds = new Set(favouriteTeams)
  const recommended = upcomingMatches
    .filter(
      (match) =>
        favouriteMatchIds.has(match.homeTeam?.id) ||
        favouriteMatchIds.has(match.awayTeam?.id) ||
        match.stage !== 'GROUP_STAGE',
    )
    .slice(0, 3)
  const fallbackRecommended = recommended.length ? recommended : upcomingMatches.slice(0, 3)

  return (
    <section className="section-stack">
      <div className="dashboard-grid">
        <MetricCard icon={Trophy} label="Total matches" value={matches.length} />
        <MetricCard icon={Activity} label="Completed" value={completedMatches.length} />
        <MetricCard icon={Clock} label="Upcoming" value={upcomingMatches.length} />
        <MetricCard icon={Radio} label="Live" value={liveMatches.length} tone="live-metric" />
        <MetricCard icon={Goal} label="Total goals" value={totalGoals} />
        <MetricCard icon={Heart} label="Favourite teams" value={favouriteTeams.length} />
      </div>

      <div className={`match-day-hero ${featuredLive ? 'is-live' : ''}`}>
        {featuredLive ? (
          <>
            <div>
              <p className="eyebrow">Match Day Mode</p>
              <h2>
                {featuredLive.homeTeam?.name} vs {featuredLive.awayTeam?.name}
              </h2>
              <p>
                {featuredLive.venue}, {featuredLive.city}
              </p>
            </div>
            <div className="hero-score">
              <TeamFlag team={featuredLive.homeTeam} className="hero-flag" />
              <strong>{featuredLive.score?.fullTime?.home ?? 0}</strong>
              <small>{featuredLive.minute ? `${featuredLive.minute}'` : 'Live'}</small>
              <strong>{featuredLive.score?.fullTime?.away ?? 0}</strong>
              <TeamFlag team={featuredLive.awayTeam} className="hero-flag" />
            </div>
            <div className="hero-footer">
              <span className="status-badge status-in_play">Live match center</span>
              <span>
                {comparePrediction(featuredLive, predictions[featuredLive.id]).label}
                {nextMatch ? ` - Next: ${nextMatch.homeTeam.shortName} vs ${nextMatch.awayTeam.shortName}` : ''}
              </span>
            </div>
          </>
        ) : nextMatch ? (
          <>
            <div>
              <p className="eyebrow">Next match countdown</p>
              <h2>
                {nextMatch.homeTeam?.name} vs {nextMatch.awayTeam?.name}
              </h2>
              <p>
                {nextMatch.venue}, {nextMatch.city}
              </p>
            </div>
            <div className="countdown-block">
              <strong>{getCountdown(nextMatch.utcDate)}</strong>
              <span className="countdown-teams">
                <TeamFlag team={nextMatch.homeTeam} className="inline-flag" />
                {nextMatch.homeTeam?.shortName} vs {nextMatch.awayTeam?.shortName}
                <TeamFlag team={nextMatch.awayTeam} className="inline-flag" />
              </span>
            </div>
          </>
        ) : (
          <EmptyState title="Tournament data is quiet" message="No live or upcoming matches are available yet." />
        )}
      </div>

      <div className="two-column">
        <div>
          <div className="section-subheading">
            <h3>Today's Matches</h3>
            <span>{todayMatches.length}</span>
          </div>
          {todayMatches.length ? (
            <div className="stacked-list">
              {todayMatches.map((match) => (
                <MatchCard key={match.id} match={match} predictions={predictions} compact />
              ))}
            </div>
          ) : (
            <EmptyState title="No matches today" message="Fixtures will appear here on matchdays." />
          )}
        </div>

        <div>
          <div className="section-subheading">
            <h3>Recommended Matches</h3>
            <span>{fallbackRecommended.length}</span>
          </div>
          {fallbackRecommended.length ? (
            <div className="stacked-list">
              {fallbackRecommended.map((match) => (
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
            <EmptyState title="No recommendations yet" message="Favourite a team to personalize this list." />
          )}
        </div>
      </div>
    </section>
  )
}

export default Dashboard
