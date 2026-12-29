import { formatPercent, formatTHB } from '../format'
import type { SavingsGoal } from '../types'
import { IconPencil, IconPlus, IconTrash } from './Icons'

type Props = {
  goals: SavingsGoal[]
  onAdd: () => void
  onEdit: (goal: SavingsGoal) => void
  onDelete: (goal: SavingsGoal) => void
  onTopUp: (goal: SavingsGoal) => void
}

export function SavingsGoals({ goals, onAdd, onEdit, onDelete, onTopUp }: Props) {
  return (
    <section className="panel" data-testid="savings-goals">
      <div className="panel-head">
        <div>
          <p className="panel-kicker">เป้าหมาย</p>
          <h2>เป้าหมายการออม</h2>
        </div>
        <button type="button" className="btn small" onClick={onAdd} data-testid="goal-add">
          <IconPlus size={16} />
          เพิ่มเป้าหมาย
        </button>
      </div>

      {goals.length === 0 ? (
        <div className="empty-state" data-testid="goals-empty">
          <div className="empty-orb" aria-hidden="true" />
          <p>ยังไม่มีเป้าหมายการออม</p>
          <span>ตั้งเป้าแล้วติดตามความคืบหน้าได้ทันที</span>
          <button type="button" className="btn primary" onClick={onAdd}>
            <IconPlus size={16} />
            เพิ่มเป้าหมาย
          </button>
        </div>
      ) : (
        <div className="goal-list">
          {goals.map((goal) => {
            const ratio = goal.targetAmount > 0 ? goal.currentAmount / goal.targetAmount : 0
            const percent = Math.min(ratio * 100, 100)
            const remaining = Math.max(goal.targetAmount - goal.currentAmount, 0)
            return (
              <article key={goal.id} className="goal-card" data-testid={`goal-card-${goal.id}`}>
                <div className="goal-top">
                  <div>
                    <h3>{goal.name}</h3>
                    <p className="muted">
                      ออมแล้ว <span className="tabular">{formatTHB(goal.currentAmount)}</span> จาก{' '}
                      <span className="tabular">{formatTHB(goal.targetAmount)}</span>
                    </p>
                  </div>
                  <div className="tx-actions">
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => onEdit(goal)}
                      aria-label="แก้ไขเป้าหมาย"
                      data-testid={`goal-edit-${goal.id}`}
                    >
                      <IconPencil />
                    </button>
                    <button
                      type="button"
                      className="icon-btn danger-text"
                      onClick={() => onDelete(goal)}
                      aria-label="ลบเป้าหมาย"
                      data-testid={`goal-delete-${goal.id}`}
                    >
                      <IconTrash />
                    </button>
                  </div>
                </div>
                <div className="progress" aria-hidden="true">
                  <span style={{ width: `${percent}%`, background: goal.color }} />
                </div>
                <div className="goal-meta">
                  <strong className="tabular" style={{ color: goal.color }}>
                    {formatPercent(ratio * 100)}
                  </strong>
                  <span className="muted">
                    {remaining > 0 ? (
                      <>
                        เหลืออีก <span className="tabular">{formatTHB(remaining)}</span>
                      </>
                    ) : (
                      'ถึงเป้าแล้ว'
                    )}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn ghost full"
                  onClick={() => onTopUp(goal)}
                  data-testid={`goal-topup-${goal.id}`}
                >
                  + ออมเพิ่ม
                </button>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
