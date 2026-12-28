import type { CategoryDef, TransactionType } from './types'

export const EXPENSE_CATEGORIES: CategoryDef[] = [
  { id: 'food', label: 'อาหาร', color: '#E11D48' },
  { id: 'transport', label: 'เดินทาง', color: '#2563EB' },
  { id: 'housing', label: 'ที่พักและบิล', color: '#7C3AED' },
  { id: 'shopping', label: 'ช้อปปิ้ง', color: '#DB2777' },
  { id: 'health', label: 'สุขภาพ', color: '#0D9488' },
  { id: 'entertainment', label: 'บันเทิง', color: '#D97706' },
  { id: 'other', label: 'อื่นๆ', color: '#64748B' },
]

export const INCOME_CATEGORIES: CategoryDef[] = [
  { id: 'salary', label: 'เงินเดือน', color: '#059669' },
  { id: 'side', label: 'รายได้เสริม', color: '#0F766E' },
  { id: 'bonus', label: 'โบนัส', color: '#CA8A04' },
  { id: 'other', label: 'อื่นๆ', color: '#64748B' },
]

export const GOAL_COLORS = ['#0F766E', '#2563EB', '#C2410C', '#7C3AED', '#BE185D', '#0369A1']

export function categoriesFor(type: TransactionType): CategoryDef[] {
  return type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES
}

export function findCategory(type: TransactionType, id: string): CategoryDef {
  const list = categoriesFor(type)
  return list.find((item) => item.id === id) ?? list[list.length - 1]
}

export function defaultCategory(type: TransactionType): string {
  return categoriesFor(type)[0].id
}
