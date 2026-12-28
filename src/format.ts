const THAI_MONTHS = [
  'มกราคม',
  'กุมภาพันธ์',
  'มีนาคม',
  'เมษายน',
  'พฤษภาคม',
  'มิถุนายน',
  'กรกฎาคม',
  'สิงหาคม',
  'กันยายน',
  'ตุลาคม',
  'พฤศจิกายน',
  'ธันวาคม',
]

const THAI_MONTHS_SHORT = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
]

export function toBuddhistYear(year: number): number {
  return year + 543
}

export function formatTHB(amount: number, options?: { signed?: boolean; forceSign?: boolean }): string {
  const abs = Math.abs(amount)
  const fractionDigits = Number.isInteger(abs) ? 0 : 2
  const formatted = new Intl.NumberFormat('th-TH', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: 2,
  }).format(abs)

  if (options?.signed || options?.forceSign) {
    if (amount > 0) return `+฿${formatted}`
    if (amount < 0) return `−฿${formatted}`
  }

  if (amount < 0) return `−฿${formatted}`
  return `฿${formatted}`
}

export function formatPercent(value: number): string {
  const rounded = Math.round(value * 10) / 10
  const digits = Number.isInteger(rounded) ? 0 : 1
  return `${rounded.toFixed(digits)}%`
}

export function formatMonthLabel(year: number, month: number): string {
  return `${THAI_MONTHS[month]} ${toBuddhistYear(year)}`
}

export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function toISODate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayISO(): string {
  return toISODate(new Date())
}

export function formatDateHeading(iso: string, today = todayISO()): string {
  if (iso === today) return 'วันนี้'
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  if (iso === toISODate(yesterday)) return 'เมื่อวาน'

  const date = parseISODate(iso)
  return `${date.getDate()} ${THAI_MONTHS_SHORT[date.getMonth()]} ${toBuddhistYear(date.getFullYear())}`
}

export function formatFullDate(iso: string): string {
  const date = parseISODate(iso)
  return `${date.getDate()} ${THAI_MONTHS[date.getMonth()]} ${toBuddhistYear(date.getFullYear())}`
}

export function currentMonth(): { year: number; month: number } {
  const now = new Date()
  return { year: now.getFullYear(), month: now.getMonth() }
}

export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const date = new Date(year, month + delta, 1)
  return { year: date.getFullYear(), month: date.getMonth() }
}

export function isInMonth(iso: string, year: number, month: number): boolean {
  const date = parseISODate(iso)
  return date.getFullYear() === year && date.getMonth() === month
}

export function parseAmount(raw: string): number | null {
  const cleaned = raw.replace(/,/g, '').trim()
  if (!cleaned) return null
  const value = Number(cleaned)
  if (!Number.isFinite(value) || value <= 0) return null
  return Math.round(value * 100) / 100
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`
}
