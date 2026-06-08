import { CalendarClock, MapPin } from 'lucide-react'
import { formatKickoffTime, formatMatchDate } from '../utils/dateHelpers'

const rounds = [
  {
    stage: 'LAST_32',
    name: 'Round of 32',
    placeholders: [
      ['Winner Group A', 'Runner-up Group B'],
      ['Winner Group C', 'Best Third Place Team'],
      ['Winner Group E', 'Runner-up Group F'],
      ['Winner Group G', 'TBD'],
    ],
  },
  {
    stage: 'LAST_16',
    name: 'Round of 16',
    placeholders: [
      ['Round of 32 Winner', 'Round of 32 Winner'],
      ['Round of 32 Winner', 'Round of 32 Winner'],
    ],
  },
  {
    stage: 'QUARTER_FINALS',
    name: 'Quarter-finals',
    placeholders: [
      ['Round of 16 Winner', 'Round of 16 Winner'],
      ['Round of 16 Winner', 'Round of 16 Winner'],
    ],
  },
  {
    stage: 'SEMI_FINALS',
    name: 'Semi-finals',
    placeholders: [['Quarter-final Winner', 'Quarter-final Winner']],
  },
  {
    stage: 'THIRD_PLACE',
    name: 'Third-place match',
    placeholders: [['Semi-final Loser', 'Semi-final Loser']],
  },
  {
    stage: 'FINAL',
    name: 'Final',
    placeholders: [['Semi-final Winner', 'Semi-final Winner']],
  },
]

function BracketMatch({ match, index, roundName }) {
  const isPlaceholder = !match.id

  return (
    <article className={`bracket-match ${isPlaceholder ? 'placeholder' : ''}`}>
      <div className="match-card-topline">
        <span>{roundName}</span>
        <span>Match {match.matchNumber || index + 1}</span>
      </div>
      <div className="bracket-teams">
        <span>{match.homeTeam?.name || match.homeTeam}</span>
        <strong>
          {match.score?.fullTime?.home ?? '-'} - {match.score?.fullTime?.away ?? '-'}
        </strong>
        <span>{match.awayTeam?.name || match.awayTeam}</span>
      </div>
      <div className="match-meta">
        <span>
          <CalendarClock size={15} aria-hidden="true" />
          {match.utcDate ? `${formatMatchDate(match.utcDate)} ${formatKickoffTime(match.utcDate)}` : 'Date TBD'}
        </span>
        <span>
          <MapPin size={15} aria-hidden="true" />
          {match.venue || 'Stadium TBD'}
        </span>
      </div>
    </article>
  )
}

function KnockoutBracket({ matches }) {
  return (
    <section className="section-stack">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Road to the final</p>
          <h2>Knockout Bracket</h2>
        </div>
        <span className="section-count">TBD placeholders</span>
      </div>

      <div className="bracket-board">
        {rounds.map((round) => {
          const roundMatches = matches.filter((match) => match.stage === round.stage)
          const displayMatches = roundMatches.length
            ? roundMatches
            : round.placeholders.map(([homeTeam, awayTeam], index) => ({
                homeTeam,
                awayTeam,
                matchNumber: index + 1,
              }))

          return (
            <div className="bracket-round" key={round.stage}>
              <h3>{round.name}</h3>
              {displayMatches.map((match, index) => (
                <BracketMatch key={match.id || `${round.stage}-${index}`} match={match} index={index} roundName={round.name} />
              ))}
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default KnockoutBracket
