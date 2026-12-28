export type TransactionType = 'income' | 'expense'

export type ThemePreference = 'light' | 'dark'

export type ViewId = 'overview' | 'transactions' | 'goals'

export type MonthFilter = { mode: 'month'; year: number; month: number } | { mode: 'all' }

export type Transaction = {
  id: string
  type: TransactionType
  amount: number
  category: string
  date: string
  note: string
}

export type SavingsGoal = {
  id: string
  name: string
  targetAmount: number
  currentAmount: number
  color: string
}

export type AppState = {
  transactions: Transaction[]
  goals: SavingsGoal[]
  theme: ThemePreference
}

export type CategoryDef = {
  id: string
  label: string
  color: string
}

export type TransactionDraft = {
  type: TransactionType
  amount: string
  category: string
  date: string
  note: string
}

export type GoalDraft = {
  name: string
  targetAmount: string
  currentAmount: string
  color: string
}
