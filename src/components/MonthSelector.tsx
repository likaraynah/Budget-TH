import { currentMonth, formatMonthLabel, shiftMonth } from '../format'
import type { MonthFilter } from '../types'
import { IconChevron, IconDownload, IconUpload } from './Icons'

type Props = {
  value: MonthFilter
  onChange: (next: MonthFilter) => void
  onExport: () => void
  onImport: () => void
  exporting?: boolean
  importing?: boolean
}

export function MonthSelector({
  value,
  onChange,
  onExport,
  onImport,
  exporting = false,
  importing = false,
}: Props) {
  const current = currentMonth()
  const viewing = value.mode === 'month' ? value : current
  const isThisMonth = value.mode === 'month' && value.year === current.year && value.month === current.month

  function go(delta: number) {
    const next = shiftMonth(viewing.year, viewing.month, delta)
    onChange({ mode: 'month', year: next.year, month: next.month })
  }

  return (
    <div className="month-bar" data-testid="month-selector">
      <div className="month-nav">
        <button type="button" className="icon-btn" onClick={() => go(-1)} aria-label="เดือนก่อนหน้า" data-testid="month-prev">
          <IconChevron dir="left" />
        </button>
        <div className="month-label" data-testid="month-label">
          {value.mode === 'all' ? 'ทั้งหมด' : formatMonthLabel(value.year, value.month)}
        </div>
        <button type="button" className="icon-btn" onClick={() => go(1)} aria-label="เดือนถัดไป" data-testid="month-next">
          <IconChevron dir="right" />
        </button>
      </div>
      <div className="month-actions">
        <button
          type="button"
          className={`chip ${isThisMonth ? 'is-active' : ''}`}
          onClick={() => onChange({ mode: 'month', year: current.year, month: current.month })}
          data-testid="month-this"
        >
          เดือนนี้
        </button>
        <button
          type="button"
          className={`chip ${value.mode === 'all' ? 'is-active' : ''}`}
          onClick={() => onChange({ mode: 'all' })}
          data-testid="month-all"
        >
          ทั้งหมด
        </button>
        <div className="file-actions">
          <button
            type="button"
            className="btn small export-btn"
            onClick={onImport}
            disabled={importing}
            data-testid="import-xlsx"
          >
            <IconUpload size={15} />
            <span className="file-label">{importing ? 'กำลังอ่าน...' : 'นำเข้า'}</span>
            <span className="file-ext">.xlsx</span>
          </button>
          <button
            type="button"
            className="btn small export-btn"
            onClick={onExport}
            disabled={exporting}
            data-testid="export-xlsx"
          >
            <IconDownload size={15} />
            <span className="file-label">{exporting ? 'กำลังส่งออก...' : 'ส่งออก'}</span>
            <span className="file-ext">.xlsx</span>
          </button>
        </div>
      </div>
    </div>
  )
}
