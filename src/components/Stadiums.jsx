import { stadiums as fallbackStadiums } from '../data/stadiums'
import StadiumCard from './StadiumCard'

function Stadiums({ matches, stadiums = fallbackStadiums }) {
  const venues = stadiums.length ? stadiums : fallbackStadiums

  return (
    <section className="section-stack">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Host venues</p>
          <h2>Stadiums</h2>
        </div>
        <span className="section-count">{venues.length} venues</span>
      </div>

      <div className="stadium-grid">
        {venues.map((stadium) => (
          <StadiumCard
            key={stadium.id}
            stadium={stadium}
            matches={matches.filter(
              (match) => match.stadiumId === stadium.id || match.venue === stadium.name,
            )}
          />
        ))}
      </div>
    </section>
  )
}

export default Stadiums
