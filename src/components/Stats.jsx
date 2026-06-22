import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { calculatePredictionStats } from '../utils/predictions'
import { calculateStandings } from '../utils/standings'

const colors = ['#18864b', '#0b6fb3', '#a66a00', '#c73b50', '#d71920']
const axisColor = '#627087'
const tooltipStyle = { background: '#ffffff', border: '1px solid #d9e1ec', color: '#152033' }

function ChartShell({ title, children }) {
  return (
    <article className="chart-card">
      <h3>{title}</h3>
      <div className="chart-frame">{children}</div>
    </article>
  )
}

function Stats({ matches, teams, predictions }) {
  const standings = useMemo(() => calculateStandings(matches, teams), [matches, teams])

  const goalsByTeam = useMemo(
    () =>
      teams
        .map((team) => {
          const goals = matches.reduce((sum, match) => {
            if (match.homeTeam?.id === team.id) return sum + Number(match.score?.fullTime?.home || 0)
            if (match.awayTeam?.id === team.id) return sum + Number(match.score?.fullTime?.away || 0)
            return sum
          }, 0)
          return { name: team.shortName, goals }
        })
        .filter((item) => item.goals > 0),
    [matches, teams],
  )

  const matchesByStadium = useMemo(() => {
    const counts = new Map()
    matches.forEach((match) => counts.set(match.venue, (counts.get(match.venue) || 0) + 1))
    return Array.from(counts, ([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count)
  }, [matches])

  const statusBreakdown = useMemo(() => {
    const counts = matches.reduce((acc, match) => {
      const key =
        match.status === 'FINISHED'
          ? 'Finished'
          : ['IN_PLAY', 'LIVE', 'PAUSED', '1H', 'HT', '2H'].includes(match.status)
            ? 'Live'
            : ['POSTPONED', 'CANCELLED'].includes(match.status)
              ? 'Postponed'
              : 'Scheduled'
      acc[key] = (acc[key] || 0) + 1
      return acc
    }, {})
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [matches])

  const groupPoints = standings
    .filter((row) => row.points > 0 || row.played > 0)
    .map((row) => ({ name: row.team.shortName, points: row.points, group: row.team.group }))

  const predictionStats = calculatePredictionStats(matches, predictions)
  const predictionData = [
    { name: 'Correct', value: predictionStats.correct },
    { name: 'Wrong', value: predictionStats.wrong },
    { name: 'Pending', value: predictionStats.pending },
  ].filter((item) => item.value > 0)

  return (
    <section className="section-stack">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Tournament view</p>
          <h2>Stats</h2>
        </div>
        <span className="section-count">Recharts</span>
      </div>

      <div className="charts-grid">
        <ChartShell title="Goals by Team">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={goalsByTeam}>
              <XAxis dataKey="name" stroke={axisColor} />
              <YAxis stroke={axisColor} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="goals" fill="#18864b" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartShell>

        <ChartShell title="Matches by Stadium">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={matchesByStadium.slice(0, 8)} layout="vertical" margin={{ left: 28 }}>
              <XAxis type="number" stroke={axisColor} allowDecimals={false} />
              <YAxis type="category" dataKey="name" stroke={axisColor} width={90} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="count" fill="#0b6fb3" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartShell>

        <ChartShell title="Match Status Breakdown">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={statusBreakdown} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={4}>
                {statusBreakdown.map((entry, index) => (
                  <Cell key={entry.name} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </ChartShell>

        <ChartShell title="Group Points Chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={groupPoints}>
              <XAxis dataKey="name" stroke={axisColor} />
              <YAxis stroke={axisColor} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="points" fill="#a66a00" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartShell>

        <ChartShell title="Prediction Accuracy">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={predictionData.length ? predictionData : [{ name: 'No picks', value: 1 }]} dataKey="value" nameKey="name" outerRadius={92} label>
                {(predictionData.length ? predictionData : [{ name: 'No picks', value: 1 }]).map((entry, index) => (
                  <Cell key={entry.name} fill={predictionData.length ? colors[index % colors.length] : '#d9e1ec'} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </ChartShell>
      </div>
    </section>
  )
}

export default Stats
