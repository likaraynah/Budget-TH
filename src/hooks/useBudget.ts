import { useCallback, useEffect, useMemo, useState } from 'react'
import { createId, currentMonth, isInMonth } from '../format'
import { loadState, saveState } from '../storage'
import type {
  AppState,
  MonthFilter,
  SavingsGoal,
  ThemePreference,
  Transaction,
  TransactionType,
} from '../types'

export function useBudget() {
  const [state, setState] = useState<AppState>(() => loadState())
  const [monthFilter, setMonthFilter] = useState<MonthFilter>(() => {
    const current = currentMonth()
    return { mode: 'month', year: current.year, month: current.month }
  })

  useEffect(() => {
    saveState(state)
    document.documentElement.dataset.theme = state.theme
    document.documentElement.style.colorScheme = state.theme
  }, [state])

  const visibleTransactions = useMemo(() => {
    const list =
      monthFilter.mode === 'all'
        ? state.transactions
        : state.transactions.filter((item) => isInMonth(item.date, monthFilter.year, monthFilter.month))

    return [...list].sort((a, b) => {
      if (a.date === b.date) return b.id.localeCompare(a.id)
      return b.date.localeCompare(a.date)
    })
  }, [monthFilter, state.transactions])

  const totals = useMemo(() => {
    const income = visibleTransactions
      .filter((item) => item.type === 'income')
      .reduce((sum, item) => sum + item.amount, 0)
    const expense = visibleTransactions
      .filter((item) => item.type === 'expense')
      .reduce((sum, item) => sum + item.amount, 0)
    return {
      income,
      expense,
      balance: income - expense,
    }
  }, [visibleTransactions])

  const setTheme = useCallback((theme: ThemePreference) => {
    setState((prev) => ({ ...prev, theme }))
  }, [])

  const addTransaction = useCallback((input: Omit<Transaction, 'id'>) => {
    const next: Transaction = { ...input, id: createId() }
    setState((prev) => ({ ...prev, transactions: [next, ...prev.transactions] }))
    return next
  }, [])

  const updateTransaction = useCallback((id: string, input: Omit<Transaction, 'id'>) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((item) => (item.id === id ? { ...input, id } : item)),
    }))
  }, [])

  const deleteTransaction = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((item) => item.id !== id),
    }))
  }, [])

  const addGoal = useCallback((input: Omit<SavingsGoal, 'id'>) => {
    const next: SavingsGoal = { ...input, id: createId() }
    setState((prev) => ({ ...prev, goals: [...prev.goals, next] }))
    return next
  }, [])

  const updateGoal = useCallback((id: string, input: Omit<SavingsGoal, 'id'>) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((item) => (item.id === id ? { ...input, id } : item)),
    }))
  }, [])

  const deleteGoal = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.filter((item) => item.id !== id),
    }))
  }, [])

  const addToGoal = useCallback((id: string, amount: number) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((item) =>
        item.id === id ? { ...item, currentAmount: Math.round((item.currentAmount + amount) * 100) / 100 } : item,
      ),
    }))
  }, [])

  const expensesByCategory = useMemo(() => {
    const map = new Map<string, number>()
    for (const item of visibleTransactions) {
      if (item.type !== 'expense') continue
      map.set(item.category, (map.get(item.category) ?? 0) + item.amount)
    }
    return [...map.entries()]
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount)
  }, [visibleTransactions])

  return {
    state,
    monthFilter,
    setMonthFilter,
    visibleTransactions,
    totals,
    expensesByCategory,
    setTheme,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addGoal,
    updateGoal,
    deleteGoal,
    addToGoal,
  }
}

export function filterTransactions(
  transactions: Transaction[],
  typeFilter: 'all' | TransactionType,
  categoryFilter: string,
): Transaction[] {
  return transactions.filter((item) => {
    if (typeFilter !== 'all' && item.type !== typeFilter) return false
    if (categoryFilter !== 'all' && item.category !== categoryFilter) return false
    return true
  })
}
