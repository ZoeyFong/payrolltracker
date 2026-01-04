"use client"

import { useState, useEffect, useRef } from "react"
import Settings from "./components/Settings"
import {
  Currency,
  WorkSettings,
  DailyRecord,
  MonthlyTotal,
  YearlyTotal,
} from "./types"

const CURRENCY_SYMBOLS: Record<Currency, string> = {
  CNY: "¥",
  USD: "$",
}

const WORK_STATUS_MESSAGES = {
  BEFORE_WORK: "还没到上班时间，不要焦虑还没发生的事哦～",
  AFTER_WORK: "下班时间到了！今天辛苦了，好好休息吧～",
  LUNCH_BREAK: "午休时间，好好享受午餐！",
  WORKING: "工作日几乎占据一年的5/7，不开心的话就先停下来，做让自己开心的事！",
} as const

export default function Home() {
  const [monthlyPayroll, setMonthlyPayroll] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("monthlyPayroll")
      return saved ? parseFloat(saved) : 0
    }
    return 0
  })

  const [workSettings, setWorkSettings] = useState<WorkSettings>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("workSettings")
      if (saved) {
        try {
          return JSON.parse(saved)
        } catch {
          return {
            dailyStartTime: "09:00",
            workHours: 8,
            lunchDuration: 1,
            lunchIncluded: false,
          }
        }
      }
    }
    return {
      dailyStartTime: "09:00",
      workHours: 8,
      lunchDuration: 1,
      lunchIncluded: false,
    }
  })

  const [currency, setCurrency] = useState<Currency>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("currency") as Currency
      return saved || "USD"
    }
    return "USD"
  })

  const [workingDaysPerMonth, setWorkingDaysPerMonth] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("workingDaysPerMonth")
      return saved ? parseFloat(saved) : 22
    }
    return 22
  })

  const [dailyRecords, setDailyRecords] = useState<Record<string, DailyRecord>>(
    () => {
      if (typeof window !== "undefined") {
        const saved = localStorage.getItem("dailyRecords")
        if (saved) {
          try {
            return JSON.parse(saved)
          } catch {
            return {}
          }
        }
      }
      return {}
    }
  )

  const [monthlyTotals, setMonthlyTotals] = useState<
    Record<string, MonthlyTotal>
  >(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("monthlyTotals")
      if (saved) {
        try {
          return JSON.parse(saved)
        } catch {
          return {}
        }
      }
    }
    return {}
  })

  const [yearlyTotals, setYearlyTotals] = useState<Record<string, YearlyTotal>>(
    () => {
      if (typeof window !== "undefined") {
        const saved = localStorage.getItem("yearlyTotals")
        if (saved) {
          try {
            return JSON.parse(saved)
          } catch {
            return {}
          }
        }
      }
      return {}
    }
  )

  const [showInput, setShowInput] = useState(() => {
    if (typeof window !== "undefined") {
      return !localStorage.getItem("monthlyPayroll")
    }
    return true
  })

  const [showSettings, setShowSettings] = useState(false)

  const [currentDate, setCurrentDate] = useState<string>("")
  const [todayAmount, setTodayAmount] = useState<number>(0)
  const [todayHoursWorked, setTodayHoursWorked] = useState<number>(0)
  const [isWorkingHours, setIsWorkingHours] = useState<boolean>(false)
  const [workStatusMessage, setWorkStatusMessage] = useState<string>("")

  const animationFrameRef = useRef<number | undefined>(undefined)

  useEffect(() => {
    const updateDate = () => {
      const now = new Date()
      const dateStr = now.toISOString().split("T")[0]
      const lastDate = localStorage.getItem("lastDate")
      
      // If date changed, reset today's state immediately
      if (lastDate && lastDate !== dateStr) {
        setTodayAmount(0)
        setTodayHoursWorked(0)
        setIsWorkingHours(false)
        setWorkStatusMessage(WORK_STATUS_MESSAGES.BEFORE_WORK)
        
        const newRecords = { ...dailyRecords }
        delete newRecords[lastDate]
        setDailyRecords(newRecords)
        localStorage.setItem("dailyRecords", JSON.stringify(newRecords))
      }
      
      setCurrentDate(dateStr)
      localStorage.setItem("lastDate", dateStr)
    }

    updateDate()
    const interval = setInterval(updateDate, 60000)
    return () => clearInterval(interval)
  }, [dailyRecords])

  const effectiveWorkHoursPerDay = workSettings.lunchIncluded
    ? workSettings.workHours
    : workSettings.workHours - workSettings.lunchDuration

  const totalWorkHoursPerMonth = effectiveWorkHoursPerDay * workingDaysPerMonth
  const effectiveWorkHours = totalWorkHoursPerMonth

  const effectiveHourlyRate =
    monthlyPayroll > 0 && effectiveWorkHours > 0
      ? monthlyPayroll / effectiveWorkHours
      : 0

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("workSettings", JSON.stringify(workSettings))
      localStorage.setItem("currency", currency)
      localStorage.setItem(
        "workingDaysPerMonth",
        workingDaysPerMonth.toString()
      )
      localStorage.setItem("monthlyPayroll", monthlyPayroll.toString())
    }
  }, [workSettings, currency, workingDaysPerMonth, monthlyPayroll])

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("dailyRecords", JSON.stringify(dailyRecords))
      localStorage.setItem("monthlyTotals", JSON.stringify(monthlyTotals))
      localStorage.setItem("yearlyTotals", JSON.stringify(yearlyTotals))
    }
  }, [dailyRecords, monthlyTotals, yearlyTotals])

  const calculateWorkStatus = () => {
    if (!currentDate || monthlyPayroll === 0 || effectiveHourlyRate === 0) {
      return
    }

    const now = new Date()
    const [startHour, startMinute] = workSettings.dailyStartTime
      .split(":")
      .map(Number)
    
    // Set startTime to today's start time (e.g., if now is 00:00 and start is 09:00, 
    // startTime will be today's 09:00, so now < startTime is true, showing BEFORE_WORK)
    const startTime = new Date(now)
    startTime.setHours(startHour, startMinute, 0, 0)

    const endTime = new Date(startTime)
    endTime.setHours(startTime.getHours() + workSettings.workHours)

    let actualEndTime = endTime
    if (!workSettings.lunchIncluded && workSettings.lunchDuration > 0) {
      actualEndTime = new Date(endTime)
      actualEndTime.setHours(
        actualEndTime.getHours() - workSettings.lunchDuration
      )
    }

    const isWorking = now >= startTime && now <= actualEndTime
    setIsWorkingHours(isWorking)

    let hoursWorked = 0
    let amount = 0

    if (now < startTime) {
      setWorkStatusMessage(WORK_STATUS_MESSAGES.BEFORE_WORK)
      hoursWorked = 0
      amount = 0
    } else if (now > actualEndTime) {
      hoursWorked = effectiveWorkHoursPerDay
      amount = effectiveHourlyRate * effectiveWorkHoursPerDay
      setWorkStatusMessage(WORK_STATUS_MESSAGES.AFTER_WORK)
    } else {
      const elapsedMs = now.getTime() - startTime.getTime()
      const elapsedHours = elapsedMs / (1000 * 60 * 60)

      let actualElapsedHours = elapsedHours
      if (!workSettings.lunchIncluded && workSettings.lunchDuration > 0) {
        const lunchStart = new Date(startTime)
        lunchStart.setHours(
          startTime.getHours() +
            workSettings.workHours / 2 -
            workSettings.lunchDuration / 2
        )
        const lunchEnd = new Date(lunchStart)
        lunchEnd.setHours(lunchEnd.getHours() + workSettings.lunchDuration)

        if (now >= lunchStart && now <= lunchEnd) {
          actualElapsedHours =
            (lunchStart.getTime() - startTime.getTime()) / (1000 * 60 * 60)
          setWorkStatusMessage(WORK_STATUS_MESSAGES.LUNCH_BREAK)
        } else if (now > lunchEnd) {
          const beforeLunchHours =
            (lunchStart.getTime() - startTime.getTime()) / (1000 * 60 * 60)
          const afterLunchHours =
            (now.getTime() - lunchEnd.getTime()) / (1000 * 60 * 60)
          actualElapsedHours = beforeLunchHours + afterLunchHours
          setWorkStatusMessage(WORK_STATUS_MESSAGES.WORKING)
        } else {
          setWorkStatusMessage(WORK_STATUS_MESSAGES.WORKING)
        }
      } else {
        setWorkStatusMessage(WORK_STATUS_MESSAGES.WORKING)
      }

      hoursWorked = Math.min(actualElapsedHours, effectiveWorkHoursPerDay)
      amount = effectiveHourlyRate * hoursWorked
    }

    setTodayHoursWorked(hoursWorked)
    setTodayAmount(amount)

    const todayRecord: DailyRecord = {
      date: currentDate,
      amount,
      hoursWorked,
    }

    const month = currentDate.substring(0, 7)
    const year = currentDate.substring(0, 4)

    setDailyRecords((prev) => {
      const updated = {
        ...prev,
        [currentDate]: todayRecord,
      }

      const monthRecords = Object.values(updated).filter((r) =>
        r.date.startsWith(month)
      )
      const monthlyTotalAmount = monthRecords.reduce(
        (sum, r) => sum + r.amount,
        0
      )
      const monthlyTotalHours = monthRecords.reduce(
        (sum, r) => sum + r.hoursWorked,
        0
      )

      setMonthlyTotals((prevTotals) => ({
        ...prevTotals,
        [month]: {
          month,
          totalAmount: monthlyTotalAmount,
          totalHours: monthlyTotalHours,
        },
      }))

      const yearRecords = Object.values(updated).filter((r) =>
        r.date.startsWith(year)
      )
      const yearlyTotalAmount = yearRecords.reduce(
        (sum, r) => sum + r.amount,
        0
      )
      const yearlyTotalHours = yearRecords.reduce(
        (sum, r) => sum + r.hoursWorked,
        0
      )

      setYearlyTotals((prevTotals) => ({
        ...prevTotals,
        [year]: {
          year,
          totalAmount: yearlyTotalAmount,
          totalHours: yearlyTotalHours,
        },
      }))

      return updated
    })
  }

  useEffect(() => {
    if (!currentDate || monthlyPayroll === 0 || effectiveHourlyRate === 0) {
      return
    }

    // Immediately calculate on mount or dependency change
    calculateWorkStatus()

    const updateAmount = () => {
      calculateWorkStatus()
      animationFrameRef.current = requestAnimationFrame(updateAmount)
    }

    // Start animation frame loop
    animationFrameRef.current = requestAnimationFrame(updateAmount)

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentDate, monthlyPayroll, effectiveHourlyRate, workSettings])

  const handleSetPayroll = () => {
    if (
      monthlyPayroll > 0 &&
      workSettings.workHours > 0 &&
      workingDaysPerMonth > 0
    ) {
      setShowInput(false)
    }
  }

  const handleReset = () => {
    setDailyRecords({})
    setMonthlyTotals({})
    setYearlyTotals({})
    setMonthlyPayroll(0)
    setShowInput(true)
    localStorage.removeItem("dailyRecords")
    localStorage.removeItem("monthlyTotals")
    localStorage.removeItem("yearlyTotals")
    localStorage.removeItem("monthlyPayroll")
  }

  const formatCurrency = (amount: number) => {
    const symbol = CURRENCY_SYMBOLS[currency]
    if (currency === "CNY") {
      return `${symbol}${amount.toLocaleString("en-US", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      })}`
    }
    return `${symbol}${amount.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`
  }

  // Format currency with always 2 decimal places for today's amount
  const formatCurrencyToday = (amount: number) => {
    const symbol = CURRENCY_SYMBOLS[currency]
    return `${symbol}${amount.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`
  }

  const formatTime = (hours: number) => {
    const h = Math.floor(hours)
    const m = Math.floor((hours - h) * 60)
    return `${h}h ${m}m`
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
  }

  const getCurrentTime = () => {
    const now = new Date()
    return now.toLocaleTimeString("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const month = currentDate ? currentDate.substring(0, 7) : ""
  const year = currentDate ? currentDate.substring(0, 4) : ""
  const monthlyTotal = monthlyTotals[month]
  const yearlyTotal = yearlyTotals[year]
  const dailyTarget = effectiveHourlyRate * effectiveWorkHoursPerDay
  const progressPercentage =
    dailyTarget > 0 ? Math.min((todayAmount / dailyTarget) * 100, 100) : 0

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="max-w-md mx-auto">
        {showInput ? (
          <div className="receipt">
            <div className="receipt-header">
              <div className="text-2xl font-bold mb-2">PAYROLL TRACKER</div>
              <div className="text-sm text-gray-600">工资追踪系统</div>
            </div>
            <div className="divider"></div>
            <div className="space-y-4">
              <div>
                <div className="text-sm mb-1">月薪</div>
                <input
                  type="number"
                  value={monthlyPayroll || ""}
                  onChange={(e) =>
                    setMonthlyPayroll(parseFloat(e.target.value) || 0)
                  }
                  className="input-receipt"
                  placeholder="5000"
                  min="0"
                  step="0.01"
                />
              </div>
              <Settings
                workSettings={workSettings}
                setWorkSettings={setWorkSettings}
                workingDaysPerMonth={workingDaysPerMonth}
                setWorkingDaysPerMonth={setWorkingDaysPerMonth}
                currency={currency}
                setCurrency={setCurrency}
                effectiveWorkHoursPerDay={effectiveWorkHoursPerDay}
                totalWorkHoursPerMonth={totalWorkHoursPerMonth}
                effectiveWorkHours={effectiveWorkHours}
                hideReset={true}
                hideTitle={true}
              />
              <div className="divider"></div>
              <button
                onClick={handleSetPayroll}
                disabled={
                  monthlyPayroll <= 0 ||
                  workingDaysPerMonth <= 0 ||
                  workSettings.workHours <= 0
                }
                className="button-receipt w-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                开始追踪
              </button>
            </div>
            <div className="receipt-footer">
              <div>设置完成后开始使用</div>
            </div>
          </div>
        ) : (
          <div className="receipt">
            {/* Header */}
            <div className="receipt-header">
              <div className="text-xl font-bold mb-1">PAYROLL TRACKER</div>
              <div className="text-xs text-gray-600">工资追踪系统</div>
              <div className="text-xs text-gray-600 mt-1">
                {formatDate(currentDate)} {getCurrentTime()}
              </div>
            </div>
            <div className="divider-thick"></div>

            {/* Status Message */}
            {workStatusMessage && (
              <div className="text-center py-2 mb-3">
                <div className="text-sm font-bold">{workStatusMessage}</div>
                <div className="text-xs text-gray-600 mt-1">
                  {isWorkingHours ? "[工作中]" : "[休息中]"}
                </div>
              </div>
            )}
            <div className="divider"></div>

            {/* Today's Amount */}
            <div className="text-center py-4">
              <div className="text-xs text-gray-600 mb-1">今日已赚</div>
              <div className="text-4xl font-bold mb-2">
                {formatCurrencyToday(todayAmount)}
              </div>
              <div className="text-xs text-gray-600">
                目标: {formatCurrencyToday(dailyTarget)}
              </div>
            </div>
            <div className="divider-thick"></div>

            {/* Items */}
            <div className="space-y-2">
              <div className="receipt-item">
                <span>工作时长</span>
                <span className="font-bold">
                  {formatTime(todayHoursWorked)}
                </span>
              </div>
              <div className="receipt-item">
                <span>时薪</span>
                <span className="font-bold">
                  {formatCurrency(effectiveHourlyRate)}/hr
                </span>
              </div>
              <div className="receipt-item">
                <span>完成度</span>
                <span className="font-bold">
                  {progressPercentage.toFixed(1)}%
                </span>
              </div>
            </div>
            <div className="divider"></div>

            {/* Totals */}
            <div className="space-y-2">
              <div className="receipt-item">
                <span>本月总计</span>
                <span className="font-bold">
                  {formatCurrency(monthlyTotal?.totalAmount || 0)}
                </span>
              </div>
              <div className="receipt-item text-xs text-gray-600">
                <span>工作时长</span>
                <span>{formatTime(monthlyTotal?.totalHours || 0)}</span>
              </div>
              <div className="receipt-item">
                <span>本年总计</span>
                <span className="font-bold">
                  {formatCurrency(yearlyTotal?.totalAmount || 0)}
                </span>
              </div>
              <div className="receipt-item text-xs text-gray-600">
                <span>工作时长</span>
                <span>{formatTime(yearlyTotal?.totalHours || 0)}</span>
              </div>
            </div>
            <div className="divider-thick"></div>

            {/* Controls */}
            <div className="space-y-2">
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="button-receipt w-full text-sm"
              >
                设置
              </button>
            </div>

            {/* Settings */}
            {showSettings && (
              <Settings
                workSettings={workSettings}
                setWorkSettings={setWorkSettings}
                workingDaysPerMonth={workingDaysPerMonth}
                setWorkingDaysPerMonth={setWorkingDaysPerMonth}
                currency={currency}
                setCurrency={setCurrency}
                effectiveWorkHoursPerDay={effectiveWorkHoursPerDay}
                totalWorkHoursPerMonth={totalWorkHoursPerMonth}
                effectiveWorkHours={effectiveWorkHours}
                onReset={handleReset}
              />
            )}

            {/* Footer */}
            <div className="receipt-footer">
              <div>感谢使用</div>
              <div className="mt-2 text-xs">保持健康的工作节奏</div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
