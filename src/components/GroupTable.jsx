import EmptyState from './EmptyState'
import TeamFlag from './TeamFlag'

function GroupTable({ group, rows }) {
  return (
    <article className="table-card">
      <h3>{group}</h3>
      {rows.length === 0 ? (
        <EmptyState title="Teams TBD" message="Standings will appear when teams are assigned." />
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Pos</th>
                <th>Team</th>
                <th>P</th>
                <th>W</th>
                <th>D</th>
                <th>L</th>
                <th>GF</th>
                <th>GA</th>
                <th>GD</th>
                <th>Pts</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.team.id}>
                  <td>{index + 1}</td>
                  <td>
                    <span className="table-team">
                      <TeamFlag team={row.team} className="table-flag" />
                      {row.team.name}
                    </span>
                  </td>
                  <td>{row.played}</td>
                  <td>{row.wins}</td>
                  <td>{row.draws}</td>
                  <td>{row.losses}</td>
                  <td>{row.goalsFor}</td>
                  <td>{row.goalsAgainst}</td>
                  <td>{row.goalDifference}</td>
                  <td>
                    <strong>{row.points}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </article>
  )
}

export default GroupTable
