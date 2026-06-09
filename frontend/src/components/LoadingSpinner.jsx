export default function LoadingSpinner({ text = 'Loading...' }) {
  return (
    <div className="d-flex flex-column justify-content-center align-items-center py-5">
      <div className="spinner-border text-primary mb-3" style={{ width: '2.5rem', height: '2.5rem' }} />
      <span className="text-muted">{text}</span>
    </div>
  )
}
