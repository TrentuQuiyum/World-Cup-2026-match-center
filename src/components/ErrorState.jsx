import { AlertTriangle } from 'lucide-react'

function ErrorState({ message, onUseDemoData }) {
  return (
    <div className="state-panel error-panel">
      <AlertTriangle size={30} aria-hidden="true" />
      <div>
        <h2>Could not load live data</h2>
        <p>{message || 'The app is ready to continue with demo data.'}</p>
      </div>
      {onUseDemoData && (
        <button className="primary-button" type="button" onClick={onUseDemoData}>
          Use demo data
        </button>
      )}
    </div>
  )
}

export default ErrorState
