interface DailyRecord {
  date: string
  amount: number
  hoursWorked: number
}

interface MonthlyTotal {
  month: string
  totalAmount: number
  totalHours: number
}

interface YearlyTotal {
  year: string
  totalAmount: number
  totalHours: number
}

interface WorkSettings {
  dailyStartTime: string
  workHours: number
  lunchDuration: number
  lunchIncluded: boolean
  lunchStartTime: string
}

type Currency = "USD" | "CNY"

export type { DailyRecord, MonthlyTotal, YearlyTotal, WorkSettings, Currency }
