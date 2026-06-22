import { useMemo, useState } from 'react'
import { Check, CircleDot, LogIn, LogOut, Save, UserPlus } from 'lucide-react'
import EmptyState from './EmptyState'
import TeamFlag from './TeamFlag'
import { comparePrediction, calculatePredictionStats } from '../utils/predictions'
import { formatKickoffTime, formatMatchDate, isPredictable } from '../utils/dateHelpers'

const pickLabels = {
  HOME: 'Home win',
  DRAW: 'Draw',
  AWAY: 'Away win',
}

const hasScorePick = (prediction) =>
  prediction?.homeScore !== '' &&
  prediction?.awayScore !== '' &&
  prediction?.homeScore !== null &&
  prediction?.awayScore !== null &&
  prediction?.homeScore !== undefined &&
  prediction?.awayScore !== undefined

const getPickLabel = (prediction, match) => {
  if (!prediction?.pick || !match) return 'No pick'

  const result =
    prediction.pick === 'HOME'
      ? `${match.homeTeam.shortName} win`
      : prediction.pick === 'AWAY'
        ? `${match.awayTeam.shortName} win`
        : 'Draw'
  const score = hasScorePick(prediction) ? `, ${prediction.homeScore}-${prediction.awayScore}` : ''

  return `${result}${score}`
}

function AuthPanel({ currentUser, onLogin, onRegister, onLogout }) {
  const [mode, setMode] = useState('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      if (mode === 'register') {
        await onRegister(username, password)
      } else {
        await onLogin(username, password)
      }

      setPassword('')
    } catch (authError) {
      setError(authError.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (currentUser) {
    return (
      <div className="auth-panel signed-in">
        <div>
          <p className="eyebrow">Signed in</p>
          <h3>{currentUser.username}</h3>
        </div>
        <button className="ghost-button" type="button" onClick={onLogout}>
          <LogOut size={16} aria-hidden="true" />
          Log out
        </button>
      </div>
    )
  }

  return (
    <form className="auth-panel" onSubmit={handleSubmit}>
      <div className="auth-tabs" role="tablist" aria-label="Prediction account mode">
        <button
          className={mode === 'login' ? 'selected' : ''}
          type="button"
          onClick={() => setMode('login')}
        >
          <LogIn size={16} aria-hidden="true" />
          Log in
        </button>
        <button
          className={mode === 'register' ? 'selected' : ''}
          type="button"
          onClick={() => setMode('register')}
        >
          <UserPlus size={16} aria-hidden="true" />
          Create
        </button>
      </div>
      <label>
        Username
        <input
          autoComplete="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          required
        />
      </label>
      <label>
        Password
        <input
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          minLength={6}
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </label>
      {error && <p className="form-error">{error}</p>}
      <button className="primary-button" type="submit" disabled={submitting}>
        {mode === 'register' ? <UserPlus size={16} aria-hidden="true" /> : <LogIn size={16} aria-hidden="true" />}
        {submitting ? 'Checking...' : mode === 'register' ? 'Create profile' : 'Log in'}
      </button>
    </form>
  )
}

function Predictions({
  matches,
  predictions,
  allPredictions,
  predictionUsers,
  currentUser,
  onSavePrediction,
  onLogin,
  onRegister,
  onLogout,
}) {
  const activeUserId = currentUser?.id || ''
  const [draftState, setDraftState] = useState({ userId: activeUserId, values: predictions })
  const drafts = draftState.userId === activeUserId ? draftState.values : predictions
  const stats = useMemo(() => calculatePredictionStats(matches, predictions), [matches, predictions])
  const predictionMatches = matches
    .filter(isPredictable)
    .sort((a, b) => new Date(a.utcDate) - new Date(b.utcDate))
  const predictionRows = useMemo(() => {
    const userMap = new Map(predictionUsers.map((user) => [user.id, user.username]))

    return Object.entries(allPredictions || {})
      .flatMap(([userId, userPredictions]) =>
        Object.values(userPredictions || {}).map((prediction) => {
          const match = matches.find((item) => item.id === prediction.matchId)

          return {
            prediction,
            match,
            userId,
            username: userMap.get(userId) || prediction.username || 'Local user',
          }
        }),
      )
      .filter((row) => row.match)
      .sort((a, b) => new Date(b.prediction.savedAt || 0) - new Date(a.prediction.savedAt || 0))
  }, [allPredictions, matches, predictionUsers])

  const updateDraft = (matchId, patch) => {
    setDraftState((current) => {
      const currentDrafts = current.userId === activeUserId ? current.values : predictions

      return {
        userId: activeUserId,
        values: {
          ...currentDrafts,
          [matchId]: {
            matchId,
            pick: currentDrafts[matchId]?.pick || '',
            homeScore: currentDrafts[matchId]?.homeScore ?? '',
            awayScore: currentDrafts[matchId]?.awayScore ?? '',
            ...patch,
          },
        },
      }
    })
  }

  const save = (matchId) => {
    const draft = drafts[matchId]

    if (!currentUser || !draft?.pick) {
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
          <p className="eyebrow">Match picks</p>
          <h2>Predictions</h2>
        </div>
        <span className="section-count">
          {currentUser ? `${stats.total} saved` : `${predictionRows.length} local picks`}
        </span>
      </div>

      <AuthPanel
        currentUser={currentUser}
        onLogin={onLogin}
        onRegister={onRegister}
        onLogout={onLogout}
      />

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

      {!currentUser ? (
        <EmptyState title="Log in to make predictions" message="Saved profiles keep picks separate on this device." />
      ) : predictionMatches.length === 0 ? (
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

      <div className="saved-predictions-panel">
        <div className="section-subheading">
          <h3>Saved Predictions</h3>
          <span>{predictionRows.length}</span>
        </div>
        {predictionRows.length === 0 ? (
          <EmptyState title="No saved predictions yet" message="Saved picks will appear here after a profile submits them." />
        ) : (
          <div className="prediction-board">
            {predictionRows.slice(0, 16).map(({ prediction, match, username }) => {
              const comparison = comparePrediction(match, prediction)

              return (
                <article className="prediction-board-row" key={`${username}-${prediction.matchId}`}>
                  <div>
                    <strong>{username}</strong>
                    <span>{getPickLabel(prediction, match)}</span>
                  </div>
                  <div className="prediction-board-match">
                    <TeamFlag team={match.homeTeam} className="inline-flag" />
                    <span>
                      {match.homeTeam.shortName} vs {match.awayTeam.shortName}
                    </span>
                    <TeamFlag team={match.awayTeam} className="inline-flag" />
                  </div>
                  <span className={`result-chip result-${comparison.status}`}>{comparison.label}</span>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

export default Predictions
