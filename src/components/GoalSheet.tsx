import { useEffect, useState, type FormEvent } from 'react'
import { GOAL_COLORS } from '../categories'
import { parseAmount } from '../format'
import type { GoalDraft, SavingsGoal } from '../types'
import { IconClose } from './Icons'

type Props = {
  initial?: SavingsGoal | null
  onClose: () => void
  onSave: (draft: Omit<SavingsGoal, 'id'>) => void
}

function toDraft(initial?: SavingsGoal | null): GoalDraft {
  if (initial) {
    return {
      name: initial.name,
      targetAmount: String(initial.targetAmount),
      currentAmount: String(initial.currentAmount),
      color: initial.color,
    }
  }
  return {
    name: '',
    targetAmount: '',
    currentAmount: '0',
    color: GOAL_COLORS[0],
  }
}

export function GoalSheet({ initial, onClose, onSave }: Props) {
  const [draft, setDraft] = useState<GoalDraft>(() => toDraft(initial))
  const [error, setError] = useState('')

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function submit(event: FormEvent) {
    event.preventDefault()
    const name = draft.name.trim()
    const targetAmount = parseAmount(draft.targetAmount)
    const currentRaw = draft.currentAmount.trim() === '' ? 0 : Number(draft.currentAmount.replace(/,/g, ''))
    if (!name) {
      setError('กรุณาตั้งชื่อเป้าหมาย')
      return
    }
    if (targetAmount === null) {
      setError('กรุณากรอกยอดเป้าหมายที่มากกว่า 0')
      return
    }
    if (!Number.isFinite(currentRaw) || currentRaw < 0) {
      setError('ยอดที่ออมแล้วต้องเป็นตัวเลขตั้งแต่ 0 ขึ้นไป')
      return
    }
    onSave({
      name,
      targetAmount,
      currentAmount: Math.round(currentRaw * 100) / 100,
      color: draft.color,
    })
  }

  return (
    <div className="overlay" role="presentation" onClick={onClose}>
      <form className="sheet" onClick={(event) => event.stopPropagation()} onSubmit={submit} data-testid="goal-sheet">
        <div className="sheet-handle" aria-hidden="true" />
        <div className="sheet-head">
          <h2>{initial ? 'แก้ไขเป้าหมาย' : 'เพิ่มเป้าหมายการออม'}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="ปิด">
            <IconClose />
          </button>
        </div>

        <label className="field">
          <span>ชื่อเป้าหมาย</span>
          <input
            value={draft.name}
            onChange={(event) => {
              setDraft((prev) => ({ ...prev, name: event.target.value }))
              if (error) setError('')
            }}
            placeholder="เช่น กองทุนฉุกเฉิน"
            autoFocus
            data-testid="goal-name"
          />
        </label>

        <label className="field">
          <span>ยอดเป้าหมาย (บาท)</span>
          <div className="amount-input">
            <span>฿</span>
            <input
              inputMode="decimal"
              value={draft.targetAmount}
              onChange={(event) => {
                setDraft((prev) => ({ ...prev, targetAmount: event.target.value }))
                if (error) setError('')
              }}
              placeholder="0"
              data-testid="goal-target"
            />
          </div>
        </label>

        <label className="field">
          <span>ออมแล้ว (บาท)</span>
          <div className="amount-input">
            <span>฿</span>
            <input
              inputMode="decimal"
              value={draft.currentAmount}
              onChange={(event) => {
                setDraft((prev) => ({ ...prev, currentAmount: event.target.value }))
                if (error) setError('')
              }}
              placeholder="0"
              data-testid="goal-current"
            />
          </div>
        </label>

        <fieldset className="field">
          <legend>สีประจำเป้าหมาย</legend>
          <div className="color-row">
            {GOAL_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                className={`color-swatch ${draft.color === color ? 'is-active' : ''}`}
                style={{ background: color }}
                onClick={() => setDraft((prev) => ({ ...prev, color }))}
                aria-label={`เลือกสี ${color}`}
                data-testid={`goal-color-${color}`}
              />
            ))}
          </div>
        </fieldset>

        {error ? <p className="form-error">{error}</p> : null}

        <div className="sheet-actions">
          <button type="button" className="btn ghost" onClick={onClose}>
            ยกเลิก
          </button>
          <button type="submit" className="btn primary" data-testid="goal-save">
            บันทึก
          </button>
        </div>
      </form>
    </div>
  )
}
