import { CalendarClock, MapPin, Users } from 'lucide-react'
import { formatMatchDate } from '../utils/dateHelpers'

function StadiumCard({ stadium, matches }) {
  const upcoming = matches
    .filter((match) => new Date(match.utcDate) > new Date())
    .sort((a, b) => new Date(a.utcDate) - new Date(b.utcDate))

  return (
    <article className="stadium-card">
      <div className="stadium-visual">
        {stadium.imageUrl ? <img src={stadium.imageUrl} alt="" /> : <span>{stadium.hostTag}</span>}
      </div>
      <div className="stadium-body">
        <div>
          <p className="eyebrow">
            <MapPin size={14} aria-hidden="true" />
            {stadium.city}, {stadium.country}
          </p>
          <h3>{stadium.name}</h3>
          <p>{stadium.description}</p>
        </div>
        <div className="stadium-stats">
          <span>
            <Users size={15} aria-hidden="true" />
            {stadium.capacity.toLocaleString()} capacity
          </span>
          <span>
            <CalendarClock size={15} aria-hidden="true" />
            {matches.length} matches
          </span>
        </div>
        <div className="stadium-upcoming">
          <strong>Upcoming</strong>
          {upcoming.length ? (
            upcoming.slice(0, 2).map((match) => (
              <span key={match.id}>
                {formatMatchDate(match.utcDate)} - {match.homeTeam.shortName} vs {match.awayTeam.shortName}
              </span>
            ))
          ) : (
            <span>No upcoming fixtures</span>
          )}
        </div>
      </div>
    </article>
  )
}

export default StadiumCard
