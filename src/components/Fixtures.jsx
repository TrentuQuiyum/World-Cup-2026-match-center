import { useMemo, useState } from 'react'
import EmptyState from './EmptyState'
import Filters from './Filters'
import MatchCard from './MatchCard'
import { formatKickoffTime, formatMatchDate } from '../utils/dateHelpers'

const roundLabels = {
  GROUP_STAGE: 'Group stage',
  LAST_32: 'Round of 32',
  LAST_16: 'Round of 16',
  QUARTER_FINALS: 'Quarter-finals',
  SEMI_FINALS: 'Semi-finals',
  THIRD_PLACE: 'Third-place match',
  FINAL: 'Final',
}

const statusLabels = {
  SCHEDULED: 'Not Started',
  TIMED: 'Not Started',
  IN_PLAY: 'Live',
  PAUSED: 'Half Time',
  LIVE: 'Live',
  FINISHED: 'Finished',
  POSTPONED: 'Postponed',
  CANCELLED: 'Cancelled',
}

const defaultFilters = {
  search: '',
  group: 'all',
  round: 'all',
  status: 'all',
  stadium: 'all',
  country: 'all',
  sort: 'date',
}

function unique(values) {
  return Array.from(new Set(values.filter(Boolean))).sort((a, b) => a.localeCompare(b))
}

function Fixtures({ matches, favouriteTeams, predictions, onFavouriteTeam, onPredict }) {
  const [filters, setFilters] = useState(defaultFilters)
  const [selectedMatch, setSelectedMatch] = useState(null)

  const options = useMemo(
    () => ({
      groups: unique(matches.map((match) => match.group)),
      rounds: unique(matches.map((match) => match.stage)).map((round) => ({
        value: round,
        label: roundLabels[round] || round,
      })),
      statuses: unique(matches.map((match) => match.status)).map((status) => ({
        value: status,
        label: statusLabels[status] || status,
      })),
      stadiums: unique(matches.map((match) => match.venue)),
      countries: unique(matches.map((match) => match.country)),
    }),
    [matches],
  )

  const filteredMatches = useMemo(() => {
    const search = filters.search.trim().toLowerCase()

    return matches
      .filter((match) => {
        const teamMatch =
          match.homeTeam?.name?.toLowerCase().includes(search) ||
          match.awayTeam?.name?.toLowerCase().includes(search)

        return (
          (!search || teamMatch) &&
          (filters.group === 'all' || match.group === filters.group) &&
          (filters.round === 'all' || match.stage === filters.round) &&
          (filters.status === 'all' || match.status === filters.status) &&
          (filters.stadium === 'all' || match.venue === filters.stadium) &&
          (filters.country === 'all' || match.country === filters.country)
        )
      })
      .sort((a, b) => {
        if (filters.sort === 'newest') return new Date(b.utcDate) - new Date(a.utcDate)
        if (filters.sort === 'group') return (a.group || '').localeCompare(b.group || '')
        if (filters.sort === 'stadium') return a.venue.localeCompare(b.venue)
        return new Date(a.utcDate) - new Date(b.utcDate)
      })
  }, [filters, matches])

  return (
    <section className="section-stack">
      <div className="section-heading">
        <div>
          <p className="eyebrow">All matches</p>
          <h2>Fixtures</h2>
        </div>
        <span className="section-count">{filteredMatches.length} shown</span>
      </div>

      <Filters filters={filters} onChange={setFilters} options={options} />

      {selectedMatch && (
        <div className="detail-panel">
          <div>
            <p className="eyebrow">Match details</p>
            <h3>
              {selectedMatch.homeTeam?.name} vs {selectedMatch.awayTeam?.name}
            </h3>
            <p>
              {formatMatchDate(selectedMatch.utcDate)} at {formatKickoffTime(selectedMatch.utcDate)}
            </p>
          </div>
          <div className="detail-grid">
            <span>Round: {roundLabels[selectedMatch.stage] || selectedMatch.stage}</span>
            <span>Group: {selectedMatch.group || 'Knockout'}</span>
            <span>Venue: {selectedMatch.venue}</span>
            <span>
              Host: {selectedMatch.city}, {selectedMatch.country}
            </span>
          </div>
          <button className="ghost-button" type="button" onClick={() => setSelectedMatch(null)}>
            Close
          </button>
        </div>
      )}

      {filteredMatches.length === 0 ? (
        <EmptyState title="No fixtures match those filters" message="Try a broader team, stadium, or status filter." />
      ) : (
        <div className="match-grid">
          {filteredMatches.map((match) => (
            <MatchCard
              key={match.id}
              match={match}
              favouriteTeams={favouriteTeams}
              predictions={predictions}
              onFavouriteTeam={onFavouriteTeam}
              onPredict={onPredict}
              onViewDetails={setSelectedMatch}
            />
          ))}
        </div>
      )}
    </section>
  )
}

export default Fixtures
