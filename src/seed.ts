import { createId, toISODate } from './format'
import type { AppState, SavingsGoal, Transaction } from './types'

function dateInMonth(year: number, month: number, day: number): string {
  const lastDay = new Date(year, month + 1, 0).getDate()
  return toISODate(new Date(year, month, Math.min(day, lastDay)))
}

function tx(
  type: Transaction['type'],
  amount: number,
  category: string,
  date: string,
  note: string,
): Transaction {
  return { id: createId(), type, amount, category, date, note }
}

export function createSeedState(): AppState {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  const prev = new Date(year, month - 1, 1)
  const prevYear = prev.getFullYear()
  const prevMonth = prev.getMonth()

  const transactions: Transaction[] = [
    tx('income', 45000, 'salary', dateInMonth(prevYear, prevMonth, 1), 'เงินเดือนประจำ'),
    tx('expense', 12000, 'housing', dateInMonth(prevYear, prevMonth, 2), 'ค่าเช่าห้อง'),
    tx('expense', 1680, 'housing', dateInMonth(prevYear, prevMonth, 5), 'ค่าไฟและค่าน้ำ'),
    tx('expense', 2450, 'food', dateInMonth(prevYear, prevMonth, 8), 'อาหารทั้งสัปดาห์'),
    tx('expense', 890, 'transport', dateInMonth(prevYear, prevMonth, 12), 'บัตรโดยสาร'),
    tx('income', 2800, 'side', dateInMonth(prevYear, prevMonth, 18), 'งานฟรีแลนซ์'),
    tx('expense', 1590, 'shopping', dateInMonth(prevYear, prevMonth, 21), 'ของใช้ในบ้าน'),
    tx('expense', 720, 'entertainment', dateInMonth(prevYear, prevMonth, 25), 'ดูหนังกับเพื่อน'),

    tx('income', 45000, 'salary', dateInMonth(year, month, 1), 'เงินเดือนประจำ'),
    tx('expense', 12000, 'housing', dateInMonth(year, month, 1), 'ค่าเช่าห้อง'),
    tx('expense', 1850, 'housing', dateInMonth(year, month, 3), 'ค่าไฟเดือนนี้'),
    tx('expense', 420, 'housing', dateInMonth(year, month, 3), 'ค่าน้ำและอินเทอร์เน็ต'),
    tx('expense', 320, 'food', dateInMonth(year, month, 4), 'ข้าวกล่องและกาแฟ'),
    tx('expense', 280, 'transport', dateInMonth(year, month, 5), 'BTS และวินมอเตอร์ไซค์'),
    tx('expense', 1290, 'shopping', dateInMonth(year, month, 6), 'เสื้อผ้าทำงาน'),
    tx('expense', 640, 'food', dateInMonth(year, month, 8), 'มื้อเย็นกับครอบครัว'),
    tx('expense', 450, 'health', dateInMonth(year, month, 10), 'ยาและวิตามิน'),
    tx('expense', 890, 'entertainment', dateInMonth(year, month, 12), 'คอนเสิร์ตเล็ก'),
    tx('expense', 510, 'food', dateInMonth(year, month, 14), 'ของสดจากตลาด'),
    tx('income', 3500, 'side', dateInMonth(year, month, 15), 'รับจ้างออกแบบ'),
    tx('expense', 350, 'transport', dateInMonth(year, month, 16), 'เติมน้ำมัน'),
    tx('expense', 2100, 'shopping', dateInMonth(year, month, 18), 'ของขวัญปีใหม่'),
    tx('income', 8000, 'bonus', dateInMonth(year, month, 20), 'โบนัสสิ้นปี'),
    tx('expense', 780, 'food', dateInMonth(year, month, 21), 'เลี้ยงฉลองทีม'),
    tx('expense', 450, 'entertainment', dateInMonth(year, month, 22), 'สตรีมมิงและเกม'),
    tx('expense', 300, 'other', dateInMonth(year, month, 24), 'ค่าธรรมเนียมธนาคาร'),
    tx('expense', 920, 'food', dateInMonth(year, month, 26), 'ซื้อของเข้าบ้าน'),
    tx('expense', 180, 'transport', dateInMonth(year, month, 27), 'แท็กซี่กลับบ้าน'),
  ]

  const goals: SavingsGoal[] = [
    {
      id: createId(),
      name: 'กองทุนฉุกเฉิน',
      targetAmount: 100000,
      currentAmount: 42500,
      color: '#0F766E',
    },
    {
      id: createId(),
      name: 'ทริปญี่ปุ่น',
      targetAmount: 60000,
      currentAmount: 18500,
      color: '#C2410C',
    },
  ]

  const prefersDark =
    typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches

  return {
    transactions,
    goals,
    theme: prefersDark ? 'dark' : 'light',
  }
}
