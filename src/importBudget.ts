import { GOAL_COLORS, categoriesFor } from './categories'
import { createId, toISODate } from './format'
import type { SavingsGoal, Transaction, TransactionType } from './types'
import { readXlsx, type SheetTable } from './xlsxRead'

export type ParsedBudgetImport = {
  transactions: Transaction[]
  goals: SavingsGoal[]
  hasTransactionsSheet: boolean
  hasGoalsSheet: boolean
}

export class ImportError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ImportError'
  }
}

const THAI_MONTHS: Record<string, number> = {
  มกราคม: 0,
  กุมภาพันธ์: 1,
  มีนาคม: 2,
  เมษายน: 3,
  พฤษภาคม: 4,
  มิถุนายน: 5,
  กรกฎาคม: 6,
  สิงหาคม: 7,
  กันยายน: 8,
  ตุลาคม: 9,
  พฤศจิกายน: 10,
  ธันวาคม: 11,
  'ม.ค.': 0,
  'ก.พ.': 1,
  'มี.ค.': 2,
  'เม.ย.': 3,
  'พ.ค.': 4,
  'มิ.ย.': 5,
  'ก.ค.': 6,
  'ส.ค.': 7,
  'ก.ย.': 8,
  'ต.ค.': 9,
  'พ.ย.': 10,
  'ธ.ค.': 11,
}

function normalizeHeader(value: string | number | null | undefined): string {
  return String(value ?? '')
    .replace(/\s+/g, '')
    .toLowerCase()
}

function cellText(value: string | number | null | undefined): string {
  if (value == null) return ''
  return String(value).trim()
}

function findSheet(sheets: SheetTable[], name: string): SheetTable | undefined {
  return sheets.find((sheet) => sheet.name.trim() === name)
}

function headerIndex(row: Array<string | number | null>, aliases: string[]): number {
  const wanted = aliases.map((alias) => normalizeHeader(alias))
  return row.findIndex((cell) => wanted.includes(normalizeHeader(cell)))
}

function findHeaderRow(
  rows: Array<Array<string | number | null>>,
  required: string[][],
): { index: number; columns: number[] } | null {
  const limit = Math.min(rows.length, 12)
  for (let index = 0; index < limit; index += 1) {
    const columns = required.map((aliases) => headerIndex(rows[index], aliases))
    if (columns.every((column) => column >= 0)) return { index, columns }
  }
  return null
}

function gregorianYear(year: number): number {
  return year >= 2400 ? year - 543 : year
}

function validISO(year: number, monthIndex: number, day: number): string | null {
  const date = new Date(year, monthIndex, day)
  if (date.getFullYear() !== year || date.getMonth() !== monthIndex || date.getDate() !== day) return null
  return toISODate(date)
}

function excelSerialToISO(serial: number): string | null {
  if (!Number.isFinite(serial) || serial < 1 || serial > 80000) return null
  const date = new Date(Math.round((serial - 25569) * 86400 * 1000))
  if (Number.isNaN(date.getTime())) return null
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  const day = String(date.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function parseImportedSaved(value: string | number | null | undefined): number {
  if (value == null || cellText(value) === '') return 0
  if (typeof value === 'number') {
    if (!Number.isFinite(value) || value < 0) return 0
    return Math.round(value * 100) / 100
  }
  const cleaned = cellText(value)
    .replace(/[฿,\s]/g, '')
    .replace(/บาท/g, '')
  const amount = Number(cleaned)
  if (!Number.isFinite(amount) || amount < 0) return 0
  return Math.round(amount * 100) / 100
}

export function parseImportedDate(value: string | number | null | undefined): string | null {
  if (typeof value === 'number') return excelSerialToISO(value)
  const text = cellText(value)
  if (!text) return null

  const iso = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
  if (iso) return validISO(gregorianYear(Number(iso[1])), Number(iso[2]) - 1, Number(iso[3]))

  const thai = text.match(/^(\d{1,2})\s+([^\s]+)\s+(\d{4})$/)
  if (thai) {
    const month = THAI_MONTHS[thai[2]]
    if (month == null) return null
    return validISO(gregorianYear(Number(thai[3])), month, Number(thai[1]))
  }

  const slash = text.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/)
  if (slash) return validISO(gregorianYear(Number(slash[3])), Number(slash[2]) - 1, Number(slash[1]))

  const numeric = Number(text.replace(/,/g, ''))
  if (Number.isFinite(numeric) && numeric > 20000) return excelSerialToISO(numeric)
  return null
}

export function parseImportedAmount(value: string | number | null | undefined): number | null {
  if (typeof value === 'number') {
    if (!Number.isFinite(value) || value <= 0) return null
    return Math.round(value * 100) / 100
  }
  const cleaned = cellText(value)
    .replace(/[฿,\s]/g, '')
    .replace(/บาท/g, '')
  if (!cleaned) return null
  const amount = Number(cleaned)
  if (!Number.isFinite(amount) || amount <= 0) return null
  return Math.round(amount * 100) / 100
}

function parseType(value: string | number | null | undefined): TransactionType | null {
  const text = cellText(value).toLowerCase()
  if (text === 'รายรับ' || text === 'income') return 'income'
  if (text === 'รายจ่าย' || text === 'expense') return 'expense'
  return null
}

function mapCategory(type: TransactionType, value: string | number | null | undefined): string {
  const text = cellText(value)
  const list = categoriesFor(type)
  const match = list.find((item) => item.id === text || item.label === text)
  return match?.id ?? 'other'
}

function parseTransactions(sheet: SheetTable): Transaction[] {
  const header = findHeaderRow(sheet.rows, [
    ['วันที่', 'date'],
    ['ประเภท', 'type'],
    ['หมวดหมู่', 'category'],
    ['จำนวนเงิน (บาท)', 'จำนวนเงิน', 'amount'],
  ])
  if (!header) return []

  const noteColumn = headerIndex(sheet.rows[header.index], ['หมายเหตุ', 'รายละเอียด', 'note'])
  const transactions: Transaction[] = []

  for (const row of sheet.rows.slice(header.index + 1)) {
    const date = parseImportedDate(row[header.columns[0]])
    const type = parseType(row[header.columns[1]])
    const amount = parseImportedAmount(row[header.columns[3]])
    if (!date || !type || amount == null) continue
    transactions.push({
      id: createId(),
      type,
      amount,
      category: mapCategory(type, row[header.columns[2]]),
      date,
      note: noteColumn >= 0 ? cellText(row[noteColumn]) : '',
    })
  }

  return transactions
}

function parseGoals(sheet: SheetTable): SavingsGoal[] {
  const header = findHeaderRow(sheet.rows, [
    ['ชื่อเป้าหมาย', 'name'],
    ['ออมแล้ว (บาท)', 'ออมแล้ว', 'saved'],
    ['เป้าหมาย (บาท)', 'เป้าหมาย', 'target'],
  ])
  if (!header) return []

  const goals: SavingsGoal[] = []
  for (const row of sheet.rows.slice(header.index + 1)) {
    const name = cellText(row[header.columns[0]])
    const currentAmount = parseImportedSaved(row[header.columns[1]])
    const targetAmount = parseImportedAmount(row[header.columns[2]])
    if (!name || targetAmount == null) continue
    goals.push({
      id: createId(),
      name,
      currentAmount,
      targetAmount,
      color: GOAL_COLORS[goals.length % GOAL_COLORS.length],
    })
  }
  return goals
}

export async function parseBudgetWorkbook(file: File): Promise<ParsedBudgetImport> {
  const name = file.name.toLowerCase()
  if (!name.endsWith('.xlsx')) {
    throw new ImportError('กรุณาเลือกไฟล์ .xlsx')
  }

  let sheets: SheetTable[]
  try {
    sheets = await readXlsx(await file.arrayBuffer())
  } catch {
    throw new ImportError('อ่านไฟล์ไม่สำเร็จ กรุณาเลือกไฟล์ .xlsx ที่ถูกต้อง')
  }

  const transactionSheet = findSheet(sheets, 'รายการธุรกรรม')
  const goalSheet = findSheet(sheets, 'เป้าหมายการออม')
  const transactions = transactionSheet ? parseTransactions(transactionSheet) : []
  const goals = goalSheet ? parseGoals(goalSheet) : []

  if (transactions.length === 0 && goals.length === 0) {
    throw new ImportError('ไม่พบรายการหรือเป้าหมายที่นำเข้าได้ในไฟล์นี้')
  }

  return {
    transactions,
    goals,
    hasTransactionsSheet: Boolean(transactionSheet),
    hasGoalsSheet: Boolean(goalSheet),
  }
}

export function transactionKey(item: Pick<Transaction, 'date' | 'type' | 'category' | 'note' | 'amount'>): string {
  return `${item.date}|${item.type}|${item.category}|${item.note}|${item.amount}`
}

export function goalKey(item: Pick<SavingsGoal, 'name' | 'currentAmount' | 'targetAmount'>): string {
  return `${item.name}|${item.currentAmount}|${item.targetAmount}`
}
