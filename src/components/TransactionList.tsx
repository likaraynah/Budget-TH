import { useMemo, useState } from 'react'
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, findCategory } from '../categories'
import { formatDateHeading, formatTHB } from '../format'
import { filterTransactions } from '../hooks/useBudget'
import type { Transaction, TransactionType } from '../types'
import { IconPencil, IconPlus, IconTrash } from './Icons'

type Props = {
  transactions: Transaction[]
  onEdit: (transaction: Transaction) => void
  onDelete: (transaction: Transaction) => void
  onAdd?: () => void
  compact?: boolean
}

export function TransactionList({ transactions, onEdit, onDelete, onAdd, compact = false }: Props) {
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all')
  const [categoryFilter, setCategoryFilter] = useState('all')

  const categoryOptions = useMemo(() => {
    if (typeFilter === 'income') return INCOME_CATEGORIES
    if (typeFilter === 'expense') return EXPENSE_CATEGORIES
    const seen = new Set<string>()
    return [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES].filter((item) => {
      const key = `${item.label}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }, [typeFilter])

  const filtered = useMemo(
    () => filterTransactions(transactions, typeFilter, categoryFilter === 'all' ? 'all' : categoryFilter),
    [categoryFilter, transactions, typeFilter],
  )

  const grouped = useMemo(() => {
    const map = new Map<string, Transaction[]>()
    for (const item of filtered) {
      const list = map.get(item.date) ?? []
      list.push(item)
      map.set(item.date, list)
    }
    return [...map.entries()]
  }, [filtered])

  const visibleGroups = compact ? grouped.slice(0, 4) : grouped

  return (
    <section className="panel" data-testid="transaction-list">
      <div className="panel-head">
        <div>
          <p className="panel-kicker">{compact ? 'ล่าสุด' : 'ทั้งหมด'}</p>
          <h2>{compact ? 'รายการล่าสุด' : 'รายการทั้งหมด'}</h2>
        </div>
        <p className="muted tabular">{filtered.length} รายการ</p>
      </div>

      {!compact ? (
        <div className="filters">
          <div className="seg">
            {(
              [
                ['all', 'ทั้งหมด'],
                ['income', 'รายรับ'],
                ['expense', 'รายจ่าย'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={typeFilter === id ? 'is-active' : ''}
                onClick={() => {
                  setTypeFilter(id)
                  setCategoryFilter('all')
                }}
                data-testid={`filter-${id}`}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="select-wrap">
            <span className="sr-only">กรองหมวดหมู่</span>
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              data-testid="filter-category"
            >
              <option value="all">ทุกหมวดหมู่</option>
              {categoryOptions.map((category) => (
                <option key={`${category.id}-${category.label}`} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <div className="empty-state" data-testid="transactions-empty">
          <div className="empty-orb" aria-hidden="true" />
          <p>ยังไม่มีรายการในช่วงนี้</p>
          <span>บันทึกรายรับหรือรายจ่ายเพื่อเริ่มติดตามงบประมาณ</span>
          {onAdd ? (
            <button type="button" className="btn primary" onClick={onAdd}>
              <IconPlus size={16} />
              เพิ่มรายการ
            </button>
          ) : null}
        </div>
      ) : (
        <div className="tx-groups">
          {visibleGroups.map(([date, items]) => (
            <div key={date} className="tx-group">
              <h3>{formatDateHeading(date)}</h3>
              <ul>
                {items.map((item) => {
                  const category = findCategory(item.type, item.category)
                  return (
                    <li key={item.id} className="tx-row" data-testid={`tx-row-${item.id}`}>
                      <span className="tx-mark" style={{ background: `${category.color}22`, color: category.color }}>
                        {category.label.slice(0, 1)}
                      </span>
                      <div className="tx-main">
                        <strong>{category.label}</strong>
                        <span>{item.note || (item.type === 'income' ? 'รายรับ' : 'รายจ่าย')}</span>
                      </div>
                      <div className={`tx-amount tabular ${item.type}`}>
                        {item.type === 'income' ? '+' : '−'}
                        {formatTHB(item.amount)}
                      </div>
                      <div className="tx-actions">
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => onEdit(item)}
                          aria-label="แก้ไขรายการ"
                          data-testid={`tx-edit-${item.id}`}
                        >
                          <IconPencil />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger-text"
                          onClick={() => onDelete(item)}
                          aria-label="ลบรายการ"
                          data-testid={`tx-delete-${item.id}`}
                        >
                          <IconTrash />
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
