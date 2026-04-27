import { createPortal } from 'react-dom'

export default function Toast({ toast }) {
  if (!toast.visible && !toast.message) return null

  return createPortal(
    <div className="toast-portal" aria-live="polite">
      <div className={`toast ${toast.visible ? 'toast-visible' : 'toast-invisible'}`}>
        <span className="toast-icon">{toast.icon}</span>
        {toast.message}
      </div>
    </div>,
    document.body
  )
}
