import { useMemo, useState } from 'react'
import { findCategory } from '../categories'
import { formatPercent, formatTHB } from '../format'

type Slice = {
  category: string
  amount: number
}

type Props = {
  slices: Slice[]
  total: number
}

export function CategoryChart({ slices, total }: Props) {
  const [active, setActive] = useState<string | null>(null)

  const geometry = useMemo(() => {
    const radius = 58
    const circumference = 2 * Math.PI * radius
    const gap = slices.length > 1 ? 4 : 0
    const usable = Math.max(circumference - gap * slices.length, 0)
    let offset = 0
    return slices.map((slice) => {
      const share = total > 0 ? slice.amount / total : 0
      const length = share * usable
      const item = {
        ...slice,
        share,
        dasharray: `${length} ${circumference - length}`,
        dashoffset: -offset,
        color: findCategory('expense', slice.category).color,
        label: findCategory('expense', slice.category).label,
      }
      offset += length + gap
      return item
    })
  }, [slices, total])

  const highlighted = geometry.find((item) => item.category === active) ?? null

  if (slices.length === 0 || total <= 0) {
    return (
      <section className="panel" data-testid="category-chart">
        <div className="panel-head">
          <div>
            <p className="panel-kicker">สัดส่วน</p>
            <h2>การใช้จ่ายตามหมวดหมู่</h2>
          </div>
        </div>
        <div className="empty-state compact">
          <div className="empty-orb" aria-hidden="true" />
          <p>ยังไม่มีรายจ่ายในช่วงนี้</p>
          <span>เพิ่มรายจ่ายเพื่อดูสัดส่วนตามหมวดหมู่</span>
        </div>
      </section>
    )
  }

  return (
    <section className="panel" data-testid="category-chart">
      <div className="panel-head">
        <div>
          <p className="panel-kicker">สัดส่วน</p>
          <h2>การใช้จ่ายตามหมวดหมู่</h2>
        </div>
        <p className="muted tabular">{formatTHB(total)}</p>
      </div>
      <div className="chart-layout">
        <div className="donut-wrap">
          <svg viewBox="0 0 160 160" className="donut" role="img" aria-label="กราฟรายจ่ายตามหมวดหมู่">
            <circle cx="80" cy="80" r="58" className="donut-track" />
            {geometry.map((slice) => (
              <circle
                key={slice.category}
                cx="80"
                cy="80"
                r="58"
                className={`donut-slice ${active && active !== slice.category ? 'is-dim' : ''} ${active === slice.category ? 'is-active' : ''}`}
                stroke={slice.color}
                strokeDasharray={slice.dasharray}
                strokeDashoffset={slice.dashoffset}
                onMouseEnter={() => setActive(slice.category)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(slice.category)}
                onBlur={() => setActive(null)}
                onClick={() => setActive((prev) => (prev === slice.category ? null : slice.category))}
                tabIndex={0}
              />
            ))}
          </svg>
          <div className="donut-center">
            <span className="muted">{highlighted ? highlighted.label : 'รายจ่ายรวม'}</span>
            <strong className="tabular">{formatTHB(highlighted ? highlighted.amount : total)}</strong>
            {highlighted ? <em className="tabular">{formatPercent(highlighted.share * 100)}</em> : null}
          </div>
        </div>
        <ol className="rank-list">
          {geometry.map((slice) => (
            <li key={slice.category}>
              <button
                type="button"
                className={`rank-row ${active === slice.category ? 'is-active' : ''}`}
                onMouseEnter={() => setActive(slice.category)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(slice.category)}
                onBlur={() => setActive(null)}
                onClick={() => setActive((prev) => (prev === slice.category ? null : slice.category))}
                data-testid={`chart-category-${slice.category}`}
              >
                <span className="dot" style={{ background: slice.color }} />
                <span className="rank-copy">
                  <span className="rank-name">{slice.label}</span>
                  <span className="rank-bar" aria-hidden="true">
                    <span style={{ width: `${Math.max(slice.share * 100, 4)}%`, background: slice.color }} />
                  </span>
                </span>
                <span className="rank-amount tabular">{formatTHB(slice.amount)}</span>
                <span className="rank-share tabular">{formatPercent(slice.share * 100)}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
