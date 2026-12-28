import type { ParsedBudgetImport } from '../importBudget'

type Props = {
  parsed: ParsedBudgetImport
  onCancel: () => void
  onMerge: () => void
  onReplace: () => void
}

export function ImportDialog({ parsed, onCancel, onMerge, onReplace }: Props) {
  return (
    <div className="overlay" role="presentation" onClick={onCancel}>
      <div
        className="dialog import-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-title"
        onClick={(event) => event.stopPropagation()}
        data-testid="import-dialog"
      >
        <h2 id="import-title">นำเข้าไฟล์ .xlsx</h2>
        <p data-testid="import-summary">
          พบรายการ {parsed.transactions.length} รายการ และเป้าหมาย {parsed.goals.length} รายการ
        </p>
        <p className="muted">เลือกว่าจะรวมกับข้อมูลเดิม หรือแทนที่ข้อมูลเดิม</p>
        <div className="import-actions">
          <button type="button" className="btn primary" onClick={onMerge} data-testid="import-merge">
            รวมกับข้อมูลเดิม
          </button>
          <button type="button" className="btn" onClick={onReplace} data-testid="import-replace">
            แทนที่ข้อมูลเดิม
          </button>
          <button type="button" className="btn ghost" onClick={onCancel} data-testid="import-cancel">
            ยกเลิก
          </button>
        </div>
      </div>
    </div>
  )
}
