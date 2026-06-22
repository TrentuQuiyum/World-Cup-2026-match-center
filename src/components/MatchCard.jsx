import { CalendarClock, Heart, Info, MapPin, Target } from 'lucide-react'
import { formatKickoffTime, formatMatchDate, isLive } from '../utils/dateHelpers'
import TeamFlag from './TeamFlag'

const statusLabels = {
  SCHEDULED: 'Not Started',
  TIMED: 'Not Started',
  IN_PLAY: 'Live',
  LIVE: 'Live',
  '1H': 'Live',
  HT: 'Half Time',
  PAUSED: 'Half Time',
  '2H': 'Live',
  FINISHED: 'Finished',
  POSTPONED: 'Postponed',
  CANCELLED: 'Cancelled',
}

const stageLabels = {
  GROUP_STAGE: 'Group stage',
  LAST_32: 'Round of 32',
  LAST_16: 'Round of 16',
  QUARTER_FINALS: 'Quarter-finals',
  SEMI_FINALS: 'Semi-finals',
  THIRD_PLACE: 'Third-place match',
  FINAL: 'Final',
}

const predictionLabels = {
  HOME: 'Home win',
  DRAW: 'Draw',
  AWAY: 'Away win',
}

const hasPredictionScore = (prediction) =>
  prediction?.homeScore !== '' &&
  prediction?.awayScore !== '' &&
  prediction?.homeScore !== null &&
  prediction?.awayScore !== null &&
  prediction?.homeScore !== undefined &&
  prediction?.awayScore !== undefined

function TeamIdentity({ team }) {
  return (
    <div className="team-identity">
      <TeamFlag team={team} />
      <div>
        <strong>{team?.name || 'TBD'}</strong>
        <small>{team?.shortName || 'TBD'}</small>
      </div>
    </div>
  )
}

function MatchCard({
  match,
  onPredict,
  onFavouriteTeam,
  onViewDetails,
  favouriteTeams = [],
  predictions = {},
  compact = false,
}) {
  const homeFavourite = favouriteTeams.includes(match.homeTeam?.id)
  const awayFavourite = favouriteTeams.includes(match.awayTeam?.id)
  const homeScore = match.score?.fullTime?.home
  const awayScore = match.score?.fullTime?.away
  const status = statusLabels[match.status] || match.status
  const savedPrediction = predictions[match.id]
  const predictionLabel = savedPrediction
    ? `${predictionLabels[savedPrediction.pick] || 'Saved pick'}${
        hasPredictionScore(savedPrediction)
          ? ` ${savedPrediction.homeScore}-${savedPrediction.awayScore}`
          : ''
      }`
    : ''

  return (
    <article className={`match-card ${compact ? 'compact' : ''} ${isLive(match) ? 'live-card' : ''}`}>
      <div className="match-card-topline">
        <span className={`status-badge status-${match.status?.toLowerCase()}`}>{status}</span>
        <span>{match.group || stageLabels[match.stage] || match.stage}</span>
      </div>

      <div className="match-teams">
        <TeamIdentity team={match.homeTeam} />
        <div className="score-box">
          <strong>{homeScore ?? '-'}</strong>
          <span>vs</span>
          <strong>{awayScore ?? '-'}</strong>
        </div>
        <TeamIdentity team={match.awayTeam} />
      </div>

      <div className="match-meta">
        <span>
          <CalendarClock size={15} aria-hidden="true" />
          {formatMatchDate(match.utcDate)} at {formatKickoffTime(match.utcDate)}
        </span>
        <span>
          <MapPin size={15} aria-hidden="true" />
          {match.venue}, {match.city}
        </span>
        {predictionLabel && (
          <span className="saved-pick-inline">
            <Target size={15} aria-hidden="true" />
            {predictionLabel}
          </span>
        )}
      </div>

      {!compact && (
        <div className="match-actions">
          <button
            className={`icon-button ${homeFavourite ? 'selected' : ''}`}
            type="button"
            title={`Favourite ${match.homeTeam?.name}`}
            onClick={() => onFavouriteTeam(match.homeTeam)}
          >
            <Heart size={17} aria-hidden="true" />
            <span>{match.homeTeam?.shortName}</span>
          </button>
          <button
            className={`icon-button ${awayFavourite ? 'selected' : ''}`}
            type="button"
            title={`Favourite ${match.awayTeam?.name}`}
            onClick={() => onFavouriteTeam(match.awayTeam)}
          >
            <Heart size={17} aria-hidden="true" />
            <span>{match.awayTeam?.shortName}</span>
          </button>
          <button className="secondary-button" type="button" onClick={() => onPredict(match)}>
            <Target size={17} aria-hidden="true" />
            Predict
          </button>
          <button className="ghost-button" type="button" onClick={() => onViewDetails(match)}>
            <Info size={17} aria-hidden="true" />
            Details
          </button>
        </div>
      )}
    </article>
  )
}

export default MatchCard
