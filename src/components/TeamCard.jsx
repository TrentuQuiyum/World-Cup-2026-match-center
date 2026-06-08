import { Heart } from 'lucide-react'
import TeamFlag from './TeamFlag'

function TeamCard({ team, standing, isFavourite, onFavourite, onSelect }) {
  return (
    <article className="team-card" onClick={() => onSelect(team)}>
      <div className="team-card-top">
        <TeamFlag team={team} className="team-card-flag" />
        <button
          className={`icon-only ${isFavourite ? 'selected' : ''}`}
          type="button"
          title={`Favourite ${team.name}`}
          onClick={(event) => {
            event.stopPropagation()
            onFavourite(team)
          }}
        >
          <Heart size={18} aria-hidden="true" />
        </button>
      </div>
      <h3>{team.name}</h3>
      <p>{team.group}</p>
      <div className="mini-stat-grid">
        <span>
          <strong>{standing?.played || 0}</strong>
          Played
        </span>
        <span>
          <strong>{standing?.wins || 0}</strong>
          Wins
        </span>
        <span>
          <strong>{standing?.goalsFor || 0}</strong>
          Goals
        </span>
        <span>
          <strong>{standing?.points || 0}</strong>
          Points
        </span>
      </div>
    </article>
  )
}

export default TeamCard
