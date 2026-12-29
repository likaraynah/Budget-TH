import { formatPercent, formatTHB } from '../format'

type Props = {
  balance: number
  income: number
  expense: number
  saved: number
  progressSaved: number
  savingsTarget: number
}

export function OverviewCards({ balance, income, expense, saved, progressSaved, savingsTarget }: Props) {
  const balanceTone = balance > 0 ? 'positive' : balance < 0 ? 'negative' : 'neutral'
  const savingsRate = income > 0 ? Math.max(((income - expense) / income) * 100, 0) : 0
  const goalProgress = savingsTarget > 0 ? Math.min((progressSaved / savingsTarget) * 100, 100) : 0

  return (
    <section className="overview" aria-label="สรุปยอด">
      <article className="hero-card">
        <div className="hero-copy">
          <p className="eyebrow">ยอดคงเหลือ</p>
          <p className={`balance-value tabular ${balanceTone}`} data-testid="net-balance">
            {formatTHB(balance)}
          </p>
          <p className="balance-hint">รายรับหักรายจ่ายในช่วงที่เลือก</p>
        </div>
        <div className="hero-aside">
          <div className="hero-metric">
            <span>อัตราคงเหลือ</span>
            <strong className="tabular">{income > 0 ? formatPercent(savingsRate) : '—'}</strong>
          </div>
          <div className="hero-metric">
            <span>ความคืบหน้าเป้าออม</span>
            <strong className="tabular">{savingsTarget > 0 ? formatPercent(goalProgress) : '—'}</strong>
          </div>
        </div>
      </article>

      <div className="stat-grid">
        <article className="stat-card income-card">
          <p className="eyebrow">รายรับรวม</p>
          <p className="stat-value tabular income" data-testid="total-income">
            {formatTHB(income)}
          </p>
        </article>
        <article className="stat-card expense-card">
          <p className="eyebrow">รายจ่ายรวม</p>
          <p className="stat-value tabular expense" data-testid="total-expense">
            {formatTHB(expense)}
          </p>
        </article>
        <article className="stat-card savings-card">
          <p className="eyebrow">ออมแล้ว</p>
          <p className="stat-value tabular savings" data-testid="total-saved">
            {formatTHB(saved)}
          </p>
          <p className="stat-sub muted">
            {savingsTarget > 0 ? (
              <>
                จากเป้า <span className="tabular">{formatTHB(savingsTarget)}</span>
              </>
            ) : (
              'ยังไม่มีเป้าหมาย'
            )}
          </p>
        </article>
      </div>
    </section>
  )
}
