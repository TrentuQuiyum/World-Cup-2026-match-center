import { useMemo, useState } from 'react'
import { Check, CircleDot, Save } from 'lucide-react'
import EmptyState from './EmptyState'
import TeamFlag from './TeamFlag'
import { comparePrediction, calculatePredictionStats } from '../utils/predictions'
import { formatKickoffTime, formatMatchDate, isFinished } from '../utils/dateHelpers'

const pickLabels = {
  HOME: 'Home win',
  DRAW: 'Draw',
  AWAY: 'Away win',
}

function Predictions({ matches, predictions, onSavePrediction }) {
  const [drafts, setDrafts] = useState(predictions)
  const stats = useMemo(() => calculatePredictionStats(matches, predictions), [matches, predictions])
  const predictionMatches = matches
    .filter((match) => !isFinished(match))
    .sort((a, b) => new Date(a.utcDate) - new Date(b.utcDate))

  const updateDraft = (matchId, patch) => {
    setDrafts((current) => ({
      ...current,
      [matchId]: {
        matchId,
        pick: current[matchId]?.pick || '',
        homeScore: current[matchId]?.homeScore ?? '',
        awayScore: current[matchId]?.awayScore ?? '',
        ...patch,
      },
    }))
  }

  const save = (matchId) => {
    const draft = drafts[matchId]

    if (!draft?.pick) {
      return
    }

    onSavePrediction(matchId, {
      ...draft,
      savedAt: new Date().toISOString(),
    })
  }

  return (
    <section className="section-stack">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Local picks</p>
          <h2>Predictions</h2>
        </div>
        <span className="section-count">{stats.total} saved</span>
      </div>

      <div className="dashboard-grid small">
        <div className="metric-card">
          <span>Total predictions</span>
          <strong>{stats.total}</strong>
        </div>
        <div className="metric-card success-card">
          <span>Correct results</span>
          <strong>{stats.correct}</strong>
        </div>
        <div className="metric-card">
          <span>Exact scores</span>
          <strong>{stats.exact}</strong>
        </div>
        <div className="metric-card danger-card">
          <span>Wrong predictions</span>
          <strong>{stats.wrong}</strong>
        </div>
        <div className="metric-card">
          <span>Accuracy</span>
          <strong>{stats.accuracy}%</strong>
        </div>
      </div>

      {predictionMatches.length === 0 ? (
        <EmptyState title="No upcoming matches to predict" message="Prediction cards appear before kickoff." />
      ) : (
        <div className="prediction-grid">
          {predictionMatches.map((match) => {
            const draft = drafts[match.id] || predictions[match.id] || {}
            const comparison = comparePrediction(match, predictions[match.id])

            return (
              <article className="prediction-card" key={match.id}>
                <div className="match-card-topline">
                  <span>{match.group || match.stage}</span>
                  <span>
                    {formatMatchDate(match.utcDate)} - {formatKickoffTime(match.utcDate)}
                  </span>
                </div>
                <h3 className="prediction-title">
                  <TeamFlag team={match.homeTeam} className="inline-flag" />
                  <span>
                    {match.homeTeam.name} vs {match.awayTeam.name}
                  </span>
                  <TeamFlag team={match.awayTeam} className="inline-flag" />
                </h3>
                <div className="pick-row">
                  {['HOME', 'DRAW', 'AWAY'].map((pick) => (
                    <button
                      className={`pick-button ${draft.pick === pick ? 'selected' : ''}`}
                      type="button"
                      key={pick}
                      onClick={() => updateDraft(match.id, { pick })}
                    >
                      {draft.pick === pick ? <Check size={16} aria-hidden="true" /> : <CircleDot size={16} aria-hidden="true" />}
                      {pick === 'HOME' ? match.homeTeam.shortName : pick === 'AWAY' ? match.awayTeam.shortName : pickLabels[pick]}
                    </button>
                  ))}
                </div>
                <div className="score-inputs">
                  <label>
                    {match.homeTeam.shortName}
                    <input
                      type="number"
                      min="0"
                      value={draft.homeScore ?? ''}
                      onChange={(event) => updateDraft(match.id, { homeScore: event.target.value })}
                    />
                  </label>
                  <label>
                    {match.awayTeam.shortName}
                    <input
                      type="number"
                      min="0"
                      value={draft.awayScore ?? ''}
                      onChange={(event) => updateDraft(match.id, { awayScore: event.target.value })}
                    />
                  </label>
                </div>
                <div className="prediction-footer">
                  <span className={`result-chip result-${comparison.status}`}>{comparison.label}</span>
                  <button className="primary-button" type="button" onClick={() => save(match.id)} disabled={!draft.pick}>
                    <Save size={16} aria-hidden="true" />
                    Save prediction
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default Predictions
