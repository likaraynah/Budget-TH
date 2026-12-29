import { useEffect, useMemo, useRef, useState } from 'react'
import { downloadBudgetWorkbook } from './exportBudget'
import { ImportError, parseBudgetWorkbook, type ParsedBudgetImport } from './importBudget'
import { CategoryChart } from './components/CategoryChart'
import { ConfirmDialog } from './components/ConfirmDialog'
import { GoalSheet } from './components/GoalSheet'
import { ImportDialog } from './components/ImportDialog'
import { IconHome, IconList, IconMoon, IconPlus, IconSun, IconTarget, IconWallet } from './components/Icons'
import { MonthSelector } from './components/MonthSelector'
import { OverviewCards } from './components/OverviewCards'
import { SavingsGoals } from './components/SavingsGoals'
import { TopUpSheet } from './components/TopUpSheet'
import { TransactionList } from './components/TransactionList'
import { TransactionSheet } from './components/TransactionSheet'
import { useBudget } from './hooks/useBudget'
import type { SavingsGoal, Transaction, ViewId } from './types'

type SheetState =
  | { kind: 'transaction'; transaction?: Transaction }
  | { kind: 'goal'; goal?: SavingsGoal }
  | { kind: 'topup'; goal: SavingsGoal }
  | { kind: 'delete-tx'; transaction: Transaction }
  | { kind: 'delete-goal'; goal: SavingsGoal }
  | null

export default function App() {
  const budget = useBudget()
  const [view, setView] = useState<ViewId>('overview')

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [view])
  const [sheet, setSheet] = useState<SheetState>(null)
  const [exporting, setExporting] = useState(false)
  const [importing, setImporting] = useState(false)
  const [pendingImport, setPendingImport] = useState<ParsedBudgetImport | null>(null)
  const [notice, setNotice] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const recentTransactions = useMemo(() => budget.visibleTransactions, [budget.visibleTransactions])
  const savingsTotals = useMemo(() => {
    return budget.state.goals.reduce(
      (acc, goal) => {
        acc.saved += goal.currentAmount
        acc.target += goal.targetAmount
        acc.progressSaved += Math.min(goal.currentAmount, goal.targetAmount)
        return acc
      },
      { saved: 0, target: 0, progressSaved: 0 },
    )
  }, [budget.state.goals])

  function closeSheet() {
    setSheet(null)
  }

  function showNotice(tone: 'ok' | 'error', text: string) {
    setNotice({ tone, text })
    window.setTimeout(() => {
      setNotice((current) => (current?.text === text ? null : current))
    }, 4200)
  }

  async function handleImportFile(file: File | undefined) {
    if (!file) return
    setImporting(true)
    try {
      const parsed = await parseBudgetWorkbook(file)
      setPendingImport(parsed)
    } catch (error) {
      const message = error instanceof ImportError ? error.message : 'อ่านไฟล์ไม่สำเร็จ กรุณาเลือกไฟล์ .xlsx ที่ถูกต้อง'
      showNotice('error', message)
    } finally {
      setImporting(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  function applyPendingImport(mode: 'merge' | 'replace') {
    if (!pendingImport) return
    const result = budget.applyImport(mode, pendingImport)
    setPendingImport(null)
    if (mode === 'replace') {
      showNotice(
        'ok',
        `แทนที่ข้อมูลแล้ว: รายการ ${result.addedTransactions} รายการ เป้าหมาย ${result.addedGoals} รายการ`,
      )
      return
    }
    const skipped = result.skippedTransactions + result.skippedGoals
    showNotice(
      'ok',
      skipped > 0
        ? `รวมข้อมูลแล้ว: เพิ่มรายการ ${result.addedTransactions} รายการ เป้าหมาย ${result.addedGoals} รายการ ข้ามรายการซ้ำ ${skipped} รายการ`
        : `รวมข้อมูลแล้ว: เพิ่มรายการ ${result.addedTransactions} รายการ เป้าหมาย ${result.addedGoals} รายการ`,
    )
  }

  function handleExport() {
    setExporting(true)
    try {
      downloadBudgetWorkbook({
        monthFilter: budget.monthFilter,
        transactions: budget.visibleTransactions,
        goals: budget.state.goals,
        income: budget.totals.income,
        expense: budget.totals.expense,
        balance: budget.totals.balance,
        expensesByCategory: budget.expensesByCategory,
      })
    } finally {
      window.setTimeout(() => setExporting(false), 400)
    }
  }

  const overviewCards = (
    <OverviewCards
      balance={budget.totals.balance}
      income={budget.totals.income}
      expense={budget.totals.expense}
      saved={savingsTotals.saved}
      progressSaved={savingsTotals.progressSaved}
      savingsTarget={savingsTotals.target}
    />
  )

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">
            <IconWallet />
          </span>
          <div>
            <p className="brand-kicker">การเงินส่วนตัว</p>
            <h1>วางแผนงบประมาณ</h1>
          </div>
        </div>
        <div className="topbar-actions">
          <button
            type="button"
            className="btn primary desktop-add"
            onClick={() => setSheet({ kind: 'transaction' })}
            data-testid="add-transaction-desktop"
          >
            <IconPlus size={16} />
            เพิ่มรายการ
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => budget.setTheme(budget.state.theme === 'dark' ? 'light' : 'dark')}
            aria-label={budget.state.theme === 'dark' ? 'ใช้โหมดสว่าง' : 'ใช้โหมดมืด'}
            data-testid="theme-toggle"
          >
            {budget.state.theme === 'dark' ? <IconSun /> : <IconMoon />}
          </button>
        </div>
      </header>

      <input
        ref={fileInputRef}
        className="sr-only"
        type="file"
        accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        data-testid="import-file"
        onChange={(event) => {
          void handleImportFile(event.target.files?.[0])
        }}
      />

      <MonthSelector
        value={budget.monthFilter}
        onChange={budget.setMonthFilter}
        onExport={handleExport}
        onImport={() => fileInputRef.current?.click()}
        exporting={exporting}
        importing={importing}
      />

      {notice ? (
        <div className={`notice ${notice.tone === 'error' ? 'is-error' : 'is-ok'}`} role="status" data-testid="import-notice">
          {notice.text}
        </div>
      ) : null}

      <nav className="desktop-tabs" aria-label="เมนูหลัก">
        {(
          [
            ['overview', 'ภาพรวม'],
            ['transactions', 'รายการ'],
            ['goals', 'เป้าหมาย'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={view === id ? 'is-active' : ''}
            onClick={() => setView(id)}
            data-testid={`desktop-tab-${id}`}
          >
            {label}
          </button>
        ))}
      </nav>

      <main className="content">
        {view === 'overview' ? (
          <div className="stack">
            {overviewCards}
            <div className="overview-grid">
              <CategoryChart slices={budget.expensesByCategory} total={budget.totals.expense} />
              <SavingsGoals
                goals={budget.state.goals}
                onAdd={() => setSheet({ kind: 'goal' })}
                onEdit={(goal) => setSheet({ kind: 'goal', goal })}
                onDelete={(goal) => setSheet({ kind: 'delete-goal', goal })}
                onTopUp={(goal) => setSheet({ kind: 'topup', goal })}
              />
            </div>
            <TransactionList
              transactions={recentTransactions}
              compact
              onAdd={() => setSheet({ kind: 'transaction' })}
              onEdit={(transaction) => setSheet({ kind: 'transaction', transaction })}
              onDelete={(transaction) => setSheet({ kind: 'delete-tx', transaction })}
            />
          </div>
        ) : null}

        {view === 'transactions' ? (
          <div className="stack">
            {overviewCards}
            <TransactionList
              transactions={budget.visibleTransactions}
              onAdd={() => setSheet({ kind: 'transaction' })}
              onEdit={(transaction) => setSheet({ kind: 'transaction', transaction })}
              onDelete={(transaction) => setSheet({ kind: 'delete-tx', transaction })}
            />
          </div>
        ) : null}

        {view === 'goals' ? (
          <SavingsGoals
            goals={budget.state.goals}
            onAdd={() => setSheet({ kind: 'goal' })}
            onEdit={(goal) => setSheet({ kind: 'goal', goal })}
            onDelete={(goal) => setSheet({ kind: 'delete-goal', goal })}
            onTopUp={(goal) => setSheet({ kind: 'topup', goal })}
          />
        ) : null}
      </main>

      <nav className="bottom-nav" aria-label="เมนูมือถือ">
        <button
          type="button"
          className={view === 'overview' ? 'is-active' : ''}
          onClick={() => setView('overview')}
          data-testid="nav-overview"
        >
          <IconHome />
          ภาพรวม
        </button>
        <button
          type="button"
          className={view === 'transactions' ? 'is-active' : ''}
          onClick={() => setView('transactions')}
          data-testid="nav-transactions"
        >
          <IconList />
          รายการ
        </button>
        <button
          type="button"
          className="fab"
          onClick={() => setSheet({ kind: 'transaction' })}
          data-testid="add-transaction"
          aria-label="เพิ่มรายการ"
        >
          <IconPlus />
          <span>เพิ่ม</span>
        </button>
        <button
          type="button"
          className={view === 'goals' ? 'is-active' : ''}
          onClick={() => setView('goals')}
          data-testid="nav-goals"
        >
          <IconTarget />
          เป้าหมาย
        </button>
      </nav>

      {sheet?.kind === 'transaction' ? (
        <TransactionSheet
          initial={sheet.transaction}
          onClose={closeSheet}
          onSave={(draft) => {
            if (sheet.transaction) budget.updateTransaction(sheet.transaction.id, draft)
            else budget.addTransaction(draft)
            closeSheet()
          }}
        />
      ) : null}

      {sheet?.kind === 'goal' ? (
        <GoalSheet
          initial={sheet.goal}
          onClose={closeSheet}
          onSave={(draft) => {
            if (sheet.goal) budget.updateGoal(sheet.goal.id, draft)
            else budget.addGoal(draft)
            closeSheet()
          }}
        />
      ) : null}

      {sheet?.kind === 'topup' ? (
        <TopUpSheet
          goal={sheet.goal}
          onClose={closeSheet}
          onSave={(amount) => {
            budget.addToGoal(sheet.goal.id, amount)
            closeSheet()
          }}
        />
      ) : null}

      {sheet?.kind === 'delete-tx' ? (
        <ConfirmDialog
          title="ลบรายการนี้?"
          message="รายการนี้จะถูกลบออกจากงบประมาณ และยอดคงเหลือจะคำนวณใหม่ทันที"
          onCancel={closeSheet}
          onConfirm={() => {
            budget.deleteTransaction(sheet.transaction.id)
            closeSheet()
          }}
        />
      ) : null}

      {pendingImport ? (
        <ImportDialog
          parsed={pendingImport}
          onCancel={() => setPendingImport(null)}
          onMerge={() => applyPendingImport('merge')}
          onReplace={() => applyPendingImport('replace')}
        />
      ) : null}

      {sheet?.kind === 'delete-goal' ? (
        <ConfirmDialog
          title="ลบเป้าหมายนี้?"
          message={`ต้องการลบเป้าหมาย “${sheet.goal.name}” หรือไม่`}
          onCancel={closeSheet}
          onConfirm={() => {
            budget.deleteGoal(sheet.goal.id)
            closeSheet()
          }}
        />
      ) : null}
    </div>
  )
}
