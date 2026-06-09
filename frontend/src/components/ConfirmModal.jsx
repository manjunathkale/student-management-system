export default function ConfirmModal({ show, title, message, onConfirm, onCancel, variant = 'danger' }) {
  if (!show) return null
  return (
    <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 2000 }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: 16 }}>
          <div className="modal-header border-0 pb-0">
            <h5 className="modal-title fw-bold">{title}</h5>
            <button className="btn-close" onClick={onCancel} />
          </div>
          <div className="modal-body py-3">
            <p className="text-muted mb-0">{message}</p>
          </div>
          <div className="modal-footer border-0 pt-0">
            <button className="btn btn-outline-secondary" onClick={onCancel}>Cancel</button>
            <button className={`btn btn-${variant}`} onClick={onConfirm}>Confirm</button>
          </div>
        </div>
      </div>
    </div>
  )
}
