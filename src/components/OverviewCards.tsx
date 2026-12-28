import { formatTHB } from '../format'

type Props = {
  balance: number
  income: number
  expense: number
}

export function OverviewCards({ balance, income, expense }: Props) {
  const balanceTone = balance > 0 ? 'positive' : balance < 0 ? 'negative' : 'neutral'

  return (
    <section className="overview" aria-label="สรุปยอด">
      <article className="balance-card">
        <p className="eyebrow">ยอดคงเหลือ</p>
        <p className={`balance-value tabular ${balanceTone}`} data-testid="net-balance">
          {formatTHB(balance)}
        </p>
        <p className="balance-hint">รายรับหักรายจ่ายในช่วงที่เลือก</p>
      </article>
      <div className="stat-grid">
        <article className="stat-card">
          <p className="eyebrow">รายรับรวม</p>
          <p className="stat-value tabular income" data-testid="total-income">
            {formatTHB(income)}
          </p>
        </article>
        <article className="stat-card">
          <p className="eyebrow">รายจ่ายรวม</p>
          <p className="stat-value tabular expense" data-testid="total-expense">
            {formatTHB(expense)}
          </p>
        </article>
      </div>
    </section>
  )
}
