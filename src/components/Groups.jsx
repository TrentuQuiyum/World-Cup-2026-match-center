import { useMemo } from 'react'
import { groups } from '../data/groups'
import { calculateStandings } from '../utils/standings'
import GroupTable from './GroupTable'

function Groups({ matches, teams }) {
  const standings = useMemo(() => calculateStandings(matches, teams), [matches, teams])

  return (
    <section className="section-stack">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Group phase</p>
          <h2>Groups</h2>
        </div>
        <span className="section-count">12 groups</span>
      </div>

      <div className="tables-grid">
        {groups.map((group) => (
          <GroupTable
            key={group.name}
            group={group.name}
            rows={standings.filter((row) => row.team.group === group.name)}
          />
        ))}
      </div>
    </section>
  )
}

export default Groups
