import { CalendarDays, ShieldCheck, Star } from 'lucide-react'
import { format } from 'date-fns'

function Header({ activeSection, sections, onSectionChange, apiMode, favouriteTeams }) {
  const today = format(new Date(), 'EEEE, MMMM d')
  const favouriteLabel =
    favouriteTeams.length > 0
      ? favouriteTeams.slice(0, 2).map((team) => team.shortName).join(', ')
      : 'No favourites'
  const apiStatusLabel =
    {
      live: 'Live API',
      static: 'Schedule Snapshot',
      demo: 'Demo Data Mode',
      loading: 'Loading Data',
    }[apiMode] || 'Data Status'

  return (
    <header className="app-header">
      <div className="brand-block">
        <span className="brand-mark">26</span>
        <div>
          <p className="eyebrow">Football dashboard</p>
          <h1>FIFA World Cup 2026 Match Center</h1>
        </div>
      </div>

      <div className="header-actions">
        <div className="header-pill">
          <CalendarDays size={16} aria-hidden="true" />
          <span>{today}</span>
        </div>
        <div className={`header-pill status-${apiMode}`}>
          <ShieldCheck size={16} aria-hidden="true" />
          <span>{apiStatusLabel}</span>
        </div>
        <div className="header-pill">
          <Star size={16} aria-hidden="true" />
          <span>{favouriteLabel}</span>
        </div>
        <label className="mobile-nav-label" htmlFor="mobile-nav">
          Section
        </label>
        <select
          id="mobile-nav"
          className="mobile-nav"
          value={activeSection}
          onChange={(event) => onSectionChange(event.target.value)}
        >
          {sections.map((section) => (
            <option key={section.id} value={section.id}>
              {section.label}
            </option>
          ))}
        </select>
      </div>
    </header>
  )
}

export default Header
