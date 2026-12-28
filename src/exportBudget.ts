import { findCategory } from './categories'
import { formatMonthLabel } from './format'
import type { MonthFilter, SavingsGoal, Transaction } from './types'
import {
  STYLE_HEADER,
  STYLE_PERCENT,
  buildXlsx,
  numberCell,
  textCell,
  type SheetSpec,
} from './xlsx'

export type BudgetExportInput = {
  monthFilter: MonthFilter
  transactions: Transaction[]
  goals: SavingsGoal[]
  income: number
  expense: number
  balance: number
  expensesByCategory: { category: string; amount: number }[]
}

function periodLabel(filter: MonthFilter): string {
  if (filter.mode === 'all') return 'ทั้งหมด'
  return formatMonthLabel(filter.year, filter.month)
}

export function exportFilename(filter: MonthFilter): string {
  if (filter.mode === 'all') return 'budget-planner-all.xlsx'
  const month = String(filter.month + 1).padStart(2, '0')
  return `budget-planner-${filter.year}-${month}.xlsx`
}

function sortedTransactions(transactions: Transaction[]): Transaction[] {
  return [...transactions].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date)
    return a.id.localeCompare(b.id)
  })
}

function overviewSheet(input: BudgetExportInput): SheetSpec {
  const rows: SheetSpec['rows'] = [
    [textCell('รายการ', STYLE_HEADER), textCell('ค่า', STYLE_HEADER)],
    [textCell('ช่วงเวลา'), textCell(periodLabel(input.monthFilter))],
    [textCell('รายรับรวม'), numberCell(input.income)],
    [textCell('รายจ่ายรวม'), numberCell(input.expense)],
    [textCell('ยอดคงเหลือ'), numberCell(input.balance)],
    [textCell(''), textCell('')],
    [textCell('รายจ่ายตามหมวดหมู่', STYLE_HEADER), textCell(''), textCell('')],
    [
      textCell('หมวดหมู่', STYLE_HEADER),
      textCell('จำนวนเงิน (บาท)', STYLE_HEADER),
      textCell('สัดส่วน (%)', STYLE_HEADER),
    ],
  ]

  if (input.expensesByCategory.length === 0) {
    rows.push([textCell('ไม่มีรายจ่ายในช่วงนี้'), textCell(''), textCell('')])
  } else {
    for (const item of input.expensesByCategory) {
      const share = input.expense > 0 ? (item.amount / input.expense) * 100 : 0
      rows.push([
        textCell(findCategory('expense', item.category).label),
        numberCell(item.amount),
        numberCell(Math.round(share * 10) / 10, STYLE_PERCENT),
      ])
    }
  }

  return {
    name: 'ภาพรวม',
    columns: [28, 22, 16],
    rows,
  }
}

function transactionsSheet(transactions: Transaction[]): SheetSpec {
  const rows: SheetSpec['rows'] = [
    [
      textCell('วันที่', STYLE_HEADER),
      textCell('ประเภท', STYLE_HEADER),
      textCell('หมวดหมู่', STYLE_HEADER),
      textCell('หมายเหตุ', STYLE_HEADER),
      textCell('จำนวนเงิน (บาท)', STYLE_HEADER),
    ],
  ]

  for (const item of sortedTransactions(transactions)) {
    rows.push([
      textCell(item.date),
      textCell(item.type === 'income' ? 'รายรับ' : 'รายจ่าย'),
      textCell(findCategory(item.type, item.category).label),
      textCell(item.note),
      numberCell(item.amount),
    ])
  }

  return {
    name: 'รายการธุรกรรม',
    columns: [16, 14, 16, 36, 18],
    rows,
  }
}

function goalsSheet(goals: SavingsGoal[]): SheetSpec {
  const rows: SheetSpec['rows'] = [
    [
      textCell('ชื่อเป้าหมาย', STYLE_HEADER),
      textCell('ออมแล้ว (บาท)', STYLE_HEADER),
      textCell('เป้าหมาย (บาท)', STYLE_HEADER),
      textCell('คงเหลือ (บาท)', STYLE_HEADER),
      textCell('ความคืบหน้า (%)', STYLE_HEADER),
    ],
  ]

  for (const goal of goals) {
    const remaining = Math.max(goal.targetAmount - goal.currentAmount, 0)
    const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0
    rows.push([
      textCell(goal.name),
      numberCell(goal.currentAmount),
      numberCell(goal.targetAmount),
      numberCell(remaining),
      numberCell(Math.round(progress * 10) / 10, STYLE_PERCENT),
    ])
  }

  return {
    name: 'เป้าหมายการออม',
    columns: [24, 16, 16, 16, 16],
    rows,
  }
}

export function buildBudgetWorkbook(input: BudgetExportInput): Uint8Array {
  return buildXlsx([overviewSheet(input), transactionsSheet(input.transactions), goalsSheet(input.goals)])
}

export function downloadBudgetWorkbook(input: BudgetExportInput): void {
  const bytes = buildBudgetWorkbook(input)
  const blob = new Blob([new Uint8Array(bytes)], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = exportFilename(input.monthFilter)
  link.rel = 'noopener'
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
