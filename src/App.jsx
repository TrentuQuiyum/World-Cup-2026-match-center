import { useEffect, useMemo, useState } from 'react'
import Dashboard from './components/Dashboard'
import ErrorState from './components/ErrorState'
import Fixtures from './components/Fixtures'
import Groups from './components/Groups'
import Header from './components/Header'
import KnockoutBracket from './components/KnockoutBracket'
import LiveScores from './components/LiveScores'
import LoadingState from './components/LoadingState'
import News from './components/News'
import Predictions from './components/Predictions'
import Sidebar from './components/Sidebar'
import Stadiums from './components/Stadiums'
import Stats from './components/Stats'
import Teams from './components/Teams'
import UpcomingMatches from './components/UpcomingMatches'
import { mockMatches } from './data/mockMatches'
import { stadiums as fallbackStadiums } from './data/stadiums'
import { mockTeams } from './data/mockTeams'
import { getWorldCupData } from './services/footballApi'
import {
  createPredictionAccount,
  getPredictionAccounts,
  getStoredPredictionSession,
  loginPredictionAccount,
  logoutPredictionAccount,
} from './utils/auth'
import { getFromStorage, saveToStorage } from './utils/storage'

const sections = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'fixtures', label: 'All Fixtures' },
  { id: 'live', label: 'Live Scores' },
  { id: 'predictions', label: 'Predictions' },
  { id: 'news', label: 'News' },
  { id: 'dashboard', label: 'Overview' },
  { id: 'groups', label: 'Groups' },
  { id: 'teams', label: 'Teams' },
  { id: 'stadiums', label: 'Stadiums' },
  { id: 'knockout', label: 'Knockout' },
  { id: 'stats', label: 'Stats' },
]

const PREDICTIONS_BY_USER_KEY = 'wc2026_predictions_by_user'

function App() {
  const [activeSection, setActiveSection] = useState('upcoming')
  const [matches, setMatches] = useState([])
  const [teams, setTeams] = useState([])
  const [stadiums, setStadiums] = useState([])
  const [apiMode, setApiMode] = useState('loading')
  const [fallbackReason, setFallbackReason] = useState('')
  const [loading, setLoading] = useState(true)
  const [selectedTeam, setSelectedTeam] = useState(null)
  const [favouriteTeams, setFavouriteTeams] = useState(() =>
    getFromStorage('wc2026_favourites', []),
  )
  const [predictionUser, setPredictionUser] = useState(() => getStoredPredictionSession())
  const [predictionUsers, setPredictionUsers] = useState(() => getPredictionAccounts())
  const [predictionsByUser, setPredictionsByUser] = useState(() =>
    getFromStorage(PREDICTIONS_BY_USER_KEY, {}),
  )

  useEffect(() => {
    saveToStorage('wc2026_timezone', Intl.DateTimeFormat().resolvedOptions().timeZone)
  }, [])

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const result = await getWorldCupData()
      const data = result.data || {}

      setMatches(data.matches?.length ? data.matches : mockMatches)
      setTeams(data.teams?.length ? data.teams : mockTeams)
      setStadiums(data.stadiums?.length ? data.stadiums : fallbackStadiums)
      setApiMode(result.source)
      setFallbackReason(result.error || '')
      setLoading(false)
    }

    load()
  }, [])

  useEffect(() => {
    saveToStorage('wc2026_favourites', favouriteTeams)
  }, [favouriteTeams])

  useEffect(() => {
    saveToStorage(PREDICTIONS_BY_USER_KEY, predictionsByUser)
  }, [predictionsByUser])

  const favouriteTeamObjects = useMemo(
    () => teams.filter((team) => favouriteTeams.includes(team.id)),
    [favouriteTeams, teams],
  )
  const predictions = useMemo(
    () => (predictionUser ? predictionsByUser[predictionUser.id] || {} : {}),
    [predictionUser, predictionsByUser],
  )

  const toggleFavouriteTeam = (team) => {
    if (!team?.id) return

    setFavouriteTeams((current) =>
      current.includes(team.id) ? current.filter((id) => id !== team.id) : [...current, team.id],
    )
  }

  const handleSelectTeam = (team) => {
    setSelectedTeam(team)

    if (team) {
      const recentTeams = getFromStorage('wc2026_recentTeams', [])
      saveToStorage(
        'wc2026_recentTeams',
        [team.id, ...recentTeams.filter((id) => id !== team.id)].slice(0, 5),
      )
    }
  }

  const handlePredict = () => {
    setActiveSection('predictions')
  }

  const refreshPredictionUsers = () => {
    setPredictionUsers(getPredictionAccounts())
  }

  const handleLogin = async (username, password) => {
    const account = await loginPredictionAccount(username, password)
    setPredictionUser(account)
    refreshPredictionUsers()
    return account
  }

  const handleRegister = async (username, password) => {
    const account = await createPredictionAccount(username, password)
    setPredictionUser(account)
    refreshPredictionUsers()
    setPredictionsByUser((current) => ({
      ...current,
      [account.id]: current[account.id] || {},
    }))
    return account
  }

  const handleLogout = () => {
    logoutPredictionAccount()
    setPredictionUser(null)
  }

  const handleSavePrediction = (matchId, prediction) => {
    if (!predictionUser) return

    setPredictionsByUser((current) => ({
      ...current,
      [predictionUser.id]: {
        ...(current[predictionUser.id] || {}),
        [matchId]: {
          ...prediction,
          userId: predictionUser.id,
          username: predictionUser.username,
        },
      },
    }))
  }

  const contentProps = {
    matches,
    teams,
    favouriteTeams,
    predictions,
    onFavouriteTeam: toggleFavouriteTeam,
    onPredict: handlePredict,
  }

  const renderSection = () => {
    if (loading) {
      return <LoadingState />
    }

    if (!matches.length || !teams.length) {
      return (
        <ErrorState
          message="No API or demo data could be loaded."
          onUseDemoData={() => {
            setMatches(mockMatches)
            setTeams(mockTeams)
            setStadiums(fallbackStadiums)
            setApiMode('demo')
          }}
        />
      )
    }

    switch (activeSection) {
      case 'upcoming':
        return <UpcomingMatches {...contentProps} />
      case 'fixtures':
        return <Fixtures {...contentProps} />
      case 'live':
        return <LiveScores {...contentProps} />
      case 'groups':
        return <Groups matches={matches} teams={teams} />
      case 'teams':
        return (
          <Teams
            {...contentProps}
            selectedTeam={selectedTeam}
            onSelectTeam={handleSelectTeam}
          />
        )
      case 'stadiums':
        return <Stadiums matches={matches} stadiums={stadiums} />
      case 'knockout':
        return <KnockoutBracket matches={matches} />
      case 'predictions':
        return (
          <Predictions
            matches={matches}
            predictions={predictions}
            allPredictions={predictionsByUser}
            predictionUsers={predictionUsers}
            currentUser={predictionUser}
            onSavePrediction={handleSavePrediction}
            onLogin={handleLogin}
            onRegister={handleRegister}
            onLogout={handleLogout}
          />
        )
      case 'news':
        return <News />
      case 'stats':
        return <Stats matches={matches} teams={teams} predictions={predictions} />
      case 'dashboard':
      default:
        return <Dashboard {...contentProps} />
    }
  }

  return (
    <div className="app-shell">
      <Header
        activeSection={activeSection}
        sections={sections}
        onSectionChange={setActiveSection}
        apiMode={apiMode}
        favouriteTeams={favouriteTeamObjects}
      />
      <div className="app-body">
        <Sidebar
          sections={sections}
          activeSection={activeSection}
          onSectionChange={setActiveSection}
        />
        <main className="main-content">
          {apiMode === 'demo' && !loading && (
            <div className="fallback-notice">
              <strong>Demo Data Mode</strong>
              <span>
                Fallback data is being used{fallbackReason ? `: ${fallbackReason}` : '.'}
              </span>
            </div>
          )}
          {renderSection()}
        </main>
      </div>
    </div>
  )
}

export default App
