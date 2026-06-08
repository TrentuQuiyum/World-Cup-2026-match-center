import {
  BarChart3,
  CalendarRange,
  CircleDot,
  ClipboardList,
  Home,
  Map,
  Medal,
  Radio,
  Shield,
  Trophy,
} from 'lucide-react'

const iconMap = {
  dashboard: Home,
  fixtures: CalendarRange,
  live: Radio,
  groups: ClipboardList,
  teams: Shield,
  stadiums: Map,
  knockout: Trophy,
  predictions: CircleDot,
  stats: BarChart3,
}

function Sidebar({ sections, activeSection, onSectionChange }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-title">
        <Medal size={18} aria-hidden="true" />
        <span>Match Center</span>
      </div>
      <nav aria-label="Dashboard sections">
        {sections.map((section) => {
          const Icon = iconMap[section.id] || CircleDot
          const active = activeSection === section.id

          return (
            <button
              className={`nav-button ${active ? 'active' : ''}`}
              type="button"
              key={section.id}
              onClick={() => onSectionChange(section.id)}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{section.label}</span>
            </button>
          )
        })}
      </nav>
    </aside>
  )
}

export default Sidebar
