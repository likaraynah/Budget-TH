import { useEffect, useState, type FormEvent } from 'react'
import { formatTHB, parseAmount } from '../format'
import type { SavingsGoal } from '../types'
import { IconClose } from './Icons'

type Props = {
  goal: SavingsGoal
  onClose: () => void
  onSave: (amount: number) => void
}

export function TopUpSheet({ goal, onClose, onSave }: Props) {
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')
  const remaining = Math.max(goal.targetAmount - goal.currentAmount, 0)

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function submit(event: FormEvent) {
    event.preventDefault()
    const value = parseAmount(amount)
    if (value === null) {
      setError('กรุณากรอกจำนวนเงินที่มากกว่า 0')
      return
    }
    onSave(value)
  }

  return (
    <div className="overlay" role="presentation" onClick={onClose}>
      <form className="sheet" onClick={(event) => event.stopPropagation()} onSubmit={submit} data-testid="topup-sheet">
        <div className="sheet-handle" aria-hidden="true" />
        <div className="sheet-head">
          <h2>ออมเพิ่ม</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="ปิด">
            <IconClose />
          </button>
        </div>
        <p className="sheet-lead">
          {goal.name} · เหลืออีก <span className="tabular">{formatTHB(remaining)}</span>
        </p>
        <label className="field">
          <span>จำนวนเงินที่ออมเพิ่ม</span>
          <div className="amount-input">
            <span>฿</span>
            <input
              inputMode="decimal"
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value)
                if (error) setError('')
              }}
              placeholder="0"
              autoFocus
              data-testid="topup-amount"
            />
          </div>
        </label>
        {error ? <p className="form-error">{error}</p> : null}
        <div className="sheet-actions">
          <button type="button" className="btn ghost" onClick={onClose}>
            ยกเลิก
          </button>
          <button type="submit" className="btn primary" data-testid="topup-save">
            บันทึก
          </button>
        </div>
      </form>
    </div>
  )
}
