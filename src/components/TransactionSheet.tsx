import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { categoriesFor, defaultCategory } from '../categories'
import { formatFullDate, parseAmount, todayISO } from '../format'
import type { Transaction, TransactionDraft, TransactionType } from '../types'
import { IconClose } from './Icons'

type Props = {
  initial?: Transaction | null
  onClose: () => void
  onSave: (draft: Omit<Transaction, 'id'>) => void
}

function toDraft(initial?: Transaction | null): TransactionDraft {
  if (initial) {
    return {
      type: initial.type,
      amount: String(initial.amount),
      category: initial.category,
      date: initial.date,
      note: initial.note,
    }
  }
  return {
    type: 'expense',
    amount: '',
    category: defaultCategory('expense'),
    date: todayISO(),
    note: '',
  }
}

export function TransactionSheet({ initial, onClose, onSave }: Props) {
  const [draft, setDraft] = useState<TransactionDraft>(() => toDraft(initial))
  const [error, setError] = useState('')
  const categories = useMemo(() => categoriesFor(draft.type), [draft.type])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function setType(type: TransactionType) {
    setDraft((prev) => ({
      ...prev,
      type,
      category: defaultCategory(type),
    }))
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const amount = parseAmount(draft.amount)
    if (amount === null) {
      setError('กรุณากรอกจำนวนเงินที่มากกว่า 0')
      return
    }
    if (!draft.date) {
      setError('กรุณาเลือกวันที่')
      return
    }
    onSave({
      type: draft.type,
      amount,
      category: draft.category,
      date: draft.date,
      note: draft.note.trim(),
    })
  }

  return (
    <div className="overlay" role="presentation" onClick={onClose}>
      <form
        className="sheet"
        onClick={(event) => event.stopPropagation()}
        onSubmit={submit}
        data-testid="transaction-sheet"
      >
        <div className="sheet-handle" aria-hidden="true" />
        <div className="sheet-head">
          <h2>{initial ? 'แก้ไขรายการ' : 'เพิ่มรายการ'}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="ปิด">
            <IconClose />
          </button>
        </div>

        <div className="type-toggle" role="tablist" aria-label="ประเภทรายการ">
          <button
            type="button"
            className={draft.type === 'income' ? 'is-income' : ''}
            onClick={() => setType('income')}
            data-testid="type-income"
          >
            รายรับ
          </button>
          <button
            type="button"
            className={draft.type === 'expense' ? 'is-expense' : ''}
            onClick={() => setType('expense')}
            data-testid="type-expense"
          >
            รายจ่าย
          </button>
        </div>

        <label className="field">
          <span>จำนวนเงิน (บาท)</span>
          <div className="amount-input">
            <span>฿</span>
            <input
              inputMode="decimal"
              value={draft.amount}
              onChange={(event) => {
                setDraft((prev) => ({ ...prev, amount: event.target.value }))
                if (error) setError('')
              }}
              placeholder="0"
              autoFocus
              data-testid="tx-amount"
            />
          </div>
        </label>

        <fieldset className="field">
          <legend>หมวดหมู่</legend>
          <div className="category-grid">
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                className={`category-chip ${draft.category === category.id ? 'is-active' : ''}`}
                onClick={() => setDraft((prev) => ({ ...prev, category: category.id }))}
                data-testid={`tx-category-${category.id}`}
              >
                <span className="dot" style={{ background: category.color }} />
                {category.label}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="field">
          <span>วันที่</span>
          <input
            type="date"
            value={draft.date}
            onChange={(event) => {
              setDraft((prev) => ({ ...prev, date: event.target.value }))
              if (error) setError('')
            }}
            data-testid="tx-date"
          />
          {draft.date ? <small className="muted">{formatFullDate(draft.date)}</small> : null}
        </label>

        <label className="field">
          <span>บันทึกเพิ่มเติม (ไม่บังคับ)</span>
          <input
            value={draft.note}
            onChange={(event) => setDraft((prev) => ({ ...prev, note: event.target.value }))}
            placeholder="เช่น ค่าข้าวกลางวัน"
            data-testid="tx-note"
          />
        </label>

        {error ? (
          <p className="form-error" data-testid="tx-error">
            {error}
          </p>
        ) : null}

        <div className="sheet-actions">
          <button type="button" className="btn ghost" onClick={onClose}>
            ยกเลิก
          </button>
          <button type="submit" className="btn primary" data-testid="tx-save">
            บันทึก
          </button>
        </div>
      </form>
    </div>
  )
}
