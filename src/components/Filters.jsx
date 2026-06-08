import { ArrowDownUp, Search } from 'lucide-react'

function Filters({ filters, onChange, options }) {
  const update = (key, value) => onChange({ ...filters, [key]: value })

  return (
    <div className="filters-panel">
      <label className="search-control">
        <Search size={17} aria-hidden="true" />
        <input
          type="search"
          value={filters.search}
          onChange={(event) => update('search', event.target.value)}
          placeholder="Search teams"
        />
      </label>

      <select value={filters.group} onChange={(event) => update('group', event.target.value)}>
        <option value="all">All groups</option>
        {options.groups.map((group) => (
          <option key={group} value={group}>
            {group}
          </option>
        ))}
      </select>

      <select value={filters.round} onChange={(event) => update('round', event.target.value)}>
        <option value="all">All rounds</option>
        {options.rounds.map((round) => (
          <option key={round.value} value={round.value}>
            {round.label}
          </option>
        ))}
      </select>

      <select value={filters.status} onChange={(event) => update('status', event.target.value)}>
        <option value="all">All statuses</option>
        {options.statuses.map((status) => (
          <option key={status.value} value={status.value}>
            {status.label}
          </option>
        ))}
      </select>

      <select value={filters.stadium} onChange={(event) => update('stadium', event.target.value)}>
        <option value="all">All stadiums</option>
        {options.stadiums.map((stadium) => (
          <option key={stadium} value={stadium}>
            {stadium}
          </option>
        ))}
      </select>

      <select value={filters.country} onChange={(event) => update('country', event.target.value)}>
        <option value="all">All host countries</option>
        {options.countries.map((country) => (
          <option key={country} value={country}>
            {country}
          </option>
        ))}
      </select>

      <label className="sort-control">
        <ArrowDownUp size={17} aria-hidden="true" />
        <select value={filters.sort} onChange={(event) => update('sort', event.target.value)}>
          <option value="date">Date</option>
          <option value="newest">Newest</option>
          <option value="group">Group</option>
          <option value="stadium">Stadium</option>
        </select>
      </label>
    </div>
  )
}

export default Filters
