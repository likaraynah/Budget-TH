type Props = {
  title: string
  message: string
  confirmLabel?: string
  onCancel: () => void
  onConfirm: () => void
}

export function ConfirmDialog({ title, message, confirmLabel = 'ลบ', onCancel, onConfirm }: Props) {
  return (
    <div className="overlay" role="presentation" onClick={onCancel}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        onClick={(event) => event.stopPropagation()}
        data-testid="confirm-dialog"
      >
        <h2 id="confirm-title">{title}</h2>
        <p>{message}</p>
        <div className="dialog-actions">
          <button type="button" className="btn ghost" onClick={onCancel} data-testid="confirm-cancel">
            ยกเลิก
          </button>
          <button type="button" className="btn danger" onClick={onConfirm} data-testid="confirm-delete">
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
