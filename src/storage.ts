import { createSeedState } from './seed'
import type { AppState, SavingsGoal, ThemePreference, Transaction } from './types'

export const STORAGE_KEY = 'thai-budget-planner'

function isTheme(value: unknown): value is ThemePreference {
  return value === 'light' || value === 'dark'
}

function isTransaction(value: unknown): value is Transaction {
  if (!value || typeof value !== 'object') return false
  const item = value as Transaction
  return (
    typeof item.id === 'string' &&
    (item.type === 'income' || item.type === 'expense') &&
    typeof item.amount === 'number' &&
    typeof item.category === 'string' &&
    typeof item.date === 'string' &&
    typeof item.note === 'string'
  )
}

function isGoal(value: unknown): value is SavingsGoal {
  if (!value || typeof value !== 'object') return false
  const item = value as SavingsGoal
  return (
    typeof item.id === 'string' &&
    typeof item.name === 'string' &&
    typeof item.targetAmount === 'number' &&
    typeof item.currentAmount === 'number' &&
    typeof item.color === 'string'
  )
}

function parseState(raw: string): AppState | null {
  try {
    const parsed = JSON.parse(raw) as Partial<AppState>
    if (!parsed || typeof parsed !== 'object') return null
    const transactions = Array.isArray(parsed.transactions)
      ? parsed.transactions.filter(isTransaction)
      : []
    const goals = Array.isArray(parsed.goals) ? parsed.goals.filter(isGoal) : []
    const theme = isTheme(parsed.theme) ? parsed.theme : 'light'
    return { transactions, goals, theme }
  } catch {
    return null
  }
}

export function loadState(): AppState {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw === null) {
    const seeded = createSeedState()
    saveState(seeded)
    return seeded
  }

  return parseState(raw) ?? { transactions: [], goals: [], theme: 'light' }
}

export function saveState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}
