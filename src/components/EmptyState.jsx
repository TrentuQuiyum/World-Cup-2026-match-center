import { SearchX } from 'lucide-react'

function EmptyState({ title = 'Nothing here yet', message = 'Try another filter or check back later.' }) {
  return (
    <div className="empty-state">
      <SearchX size={30} aria-hidden="true" />
      <h3>{title}</h3>
      <p>{message}</p>
    </div>
  )
}

export default EmptyState
