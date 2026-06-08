import { LoaderCircle } from 'lucide-react'

function LoadingState({ message = 'Loading match center...' }) {
  return (
    <div className="state-panel loading-panel">
      <LoaderCircle className="spin" size={26} aria-hidden="true" />
      <p>{message}</p>
      <div className="skeleton-grid" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    </div>
  )
}

export default LoadingState
