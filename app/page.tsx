"use client"

import { useState, useEffect, useRef } from "react"
import Settings from "./components/Settings"
import { Currency, WorkSettings, DailyRecord, MonthlyTotal } from "./types"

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

// 每日一句 - 基于日期生成固定的鼓励话语
const DAILY_QUOTES = [
  "今天也要好好照顾自己，工作再忙也要记得休息～",
  "每一分钟的努力都在为更好的未来积累，加油！",
  "工作是为了生活，不要忘记生活的美好～",
  "累了就停下来，你的健康比什么都重要！",
  "慢慢来，比较快。保持自己的节奏就好～",
  "今天也要记得对自己好一点，你值得被温柔对待～",
  "工作只是生活的一部分，别忘了享受生活～",
  "累了就休息，这不是偷懒，是智慧～",
  "你的价值不只在工作中，也在生活的每一个瞬间～",
  "保持平衡，工作重要，但你的身心健康更重要～",
  "今天也要记得微笑，因为你在努力变得更好～",
  "不要把自己逼得太紧，适当的休息是为了走得更远～",
  "工作再忙，也要记得给自己留点时间～",
  "你的努力会被看见，但也要记得照顾好自己～",
  "今天也要保持好心情，因为好心情是最好的工作状态～",
  "工作是为了更好的生活，不要本末倒置～",
  "累了就停下来，看看窗外的风景，放松一下～",
  "你的身心健康是最重要的财富，要好好保护～",
  "工作再重要，也比不上你的快乐和健康～",
  "今天也要记得，你已经做得很好了～",
  "保持节奏，不要被工作绑架了生活～",
  "适当的休息不是浪费时间，而是为了更好地前进～",
  "工作很重要，但你的感受更重要～",
  "今天也要记得，你值得被温柔对待～",
  "累了就休息，这是对自己最好的投资～",
  "工作是为了生活，不要让工作成为生活的全部～",
  "保持平衡，工作与生活都很重要～",
  "今天也要记得，你已经很棒了～",
  "适当的休息，是为了走得更远～",
  "工作再忙，也要记得照顾好自己～",
  "今天也要保持好心情，因为好心情是最好的工作状态～",
]

// 获取每日一句（基于日期，每天固定）
const getDailyQuote = (dateStr: string): string => {
  const date = new Date(dateStr)
  const year = date.getFullYear()
  const startOfYear = new Date(year, 0, 0)
  const dayOfYear = Math.floor(
    (date.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24)
  )
  return DAILY_QUOTES[dayOfYear % DAILY_QUOTES.length]
}

// 休息提醒阈值（小时）
const REST_REMINDER_THRESHOLD = 2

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

  const [mounted, setMounted] = useState(false)
  const [showInput, setShowInput] = useState(true)
  const [showSettings, setShowSettings] = useState(false)

  const [currentDate, setCurrentDate] = useState<string>("")
  const [todayAmount, setTodayAmount] = useState<number>(0)
  const [todayHoursWorked, setTodayHoursWorked] = useState<number>(0)
  const [isWorkingHours, setIsWorkingHours] = useState<boolean>(false)
  const [workStatusMessage, setWorkStatusMessage] = useState<string>("")
  const [restReminder, setRestReminder] = useState<string>("")
  const [lastRestTime, setLastRestTime] = useState<number | null>(null)
  const [dailyQuote, setDailyQuote] = useState<string>("")

  const animationFrameRef = useRef<number | undefined>(undefined)

  // Initialize from localStorage only on client side
  useEffect(() => {
    setMounted(true)
    const savedPayroll = localStorage.getItem("monthlyPayroll")
    if (savedPayroll) {
      setShowInput(false)
    }
  }, [])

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
        setRestReminder("")
        setLastRestTime(null)

        const newRecords = { ...dailyRecords }
        delete newRecords[lastDate]
        setDailyRecords(newRecords)
        localStorage.setItem("dailyRecords", JSON.stringify(newRecords))
      }

      setCurrentDate(dateStr)
      setDailyQuote(getDailyQuote(dateStr))
      localStorage.setItem("lastDate", dateStr)
    }

    updateDate()
    const interval = setInterval(updateDate, 60000)
    return () => clearInterval(interval)
  }, [dailyRecords])

  const effectiveWorkHoursPerDay = workSettings.lunchIncluded
    ? workSettings.workHours - workSettings.lunchDuration
    : workSettings.workHours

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
    }
  }, [dailyRecords, monthlyTotals])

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
          // 午休时重置连续工作时间
          setLastRestTime(now.getTime())
          setRestReminder("")
        } else if (now > lunchEnd) {
          const beforeLunchHours =
            (lunchStart.getTime() - startTime.getTime()) / (1000 * 60 * 60)
          const afterLunchHours =
            (now.getTime() - lunchEnd.getTime()) / (1000 * 60 * 60)
          actualElapsedHours = beforeLunchHours + afterLunchHours
          setWorkStatusMessage(WORK_STATUS_MESSAGES.WORKING)

          // 检查休息提醒（午休后连续工作时间）
          const continuousWorkHours = afterLunchHours
          if (continuousWorkHours >= REST_REMINDER_THRESHOLD) {
            const hours = Math.floor(continuousWorkHours)
            const minutes = Math.floor((continuousWorkHours - hours) * 60)
            if (hours > 0) {
              setRestReminder(`已经连续工作${hours}小时了，起来活动一下吧！`)
            } else {
              setRestReminder(`已经连续工作${minutes}分钟了，起来活动一下吧！`)
            }
          } else {
            setRestReminder("")
          }
          // 更新最后休息时间（午休结束时间）
          if (!lastRestTime || lastRestTime < lunchEnd.getTime()) {
            setLastRestTime(lunchEnd.getTime())
          }
        } else {
          setWorkStatusMessage(WORK_STATUS_MESSAGES.WORKING)

          // 检查休息提醒（从开始工作到现在）
          const continuousWorkHours = elapsedHours
          if (continuousWorkHours >= REST_REMINDER_THRESHOLD) {
            const hours = Math.floor(continuousWorkHours)
            const minutes = Math.floor((continuousWorkHours - hours) * 60)
            if (hours > 0) {
              setRestReminder(`已经连续工作${hours}小时了，起来活动一下吧！`)
            } else {
              setRestReminder(`已经连续工作${minutes}分钟了，起来活动一下吧！`)
            }
          } else {
            setRestReminder("")
          }
          // 更新最后休息时间
          if (!lastRestTime) {
            setLastRestTime(startTime.getTime())
          }
        }
      } else {
        setWorkStatusMessage(WORK_STATUS_MESSAGES.WORKING)

        // 检查休息提醒（无午休情况）
        const continuousWorkHours = elapsedHours
        if (continuousWorkHours >= REST_REMINDER_THRESHOLD) {
          const hours = Math.floor(continuousWorkHours)
          const minutes = Math.floor((continuousWorkHours - hours) * 60)
          if (hours > 0) {
            setRestReminder(`已经连续工作${hours}小时了，起来活动一下吧！`)
          } else {
            setRestReminder(`已经连续工作${minutes}分钟了，起来活动一下吧！`)
          }
        } else {
          setRestReminder("")
        }
        // 更新最后休息时间
        if (!lastRestTime) {
          setLastRestTime(startTime.getTime())
        }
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
    setMonthlyPayroll(0)
    setShowInput(true)
    localStorage.removeItem("dailyRecords")
    localStorage.removeItem("monthlyTotals")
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
  const monthlyTotal = monthlyTotals[month]
  const dailyTarget = effectiveHourlyRate * effectiveWorkHoursPerDay
  const progressPercentage =
    dailyTarget > 0 ? Math.min((todayAmount / dailyTarget) * 100, 100) : 0

  // Prevent hydration mismatch by showing loading state until mounted
  if (!mounted) {
    return (
      <div className="min-h-screen bg-gray-100 p-4 md:p-8">
        <div className="max-w-md mx-auto">
          <div className="receipt">
            <div className="receipt-header">
              <div className="text-2xl font-bold mb-2">PAYROLL TRACKER</div>
              <div className="text-sm text-gray-600">工资追踪系统</div>
            </div>
          </div>
        </div>
      </div>
    )
  }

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

            {/* Daily Quote */}
            {dailyQuote && (
              <div className="text-center py-2 mb-3">
                <div className="text-xs text-gray-600 italic">
                  &ldquo;{dailyQuote}&rdquo;
                </div>
              </div>
            )}
            <div className="divider"></div>

            {/* Status Message */}
            {workStatusMessage && (
              <div className="text-center py-2 mb-3">
                <div className="text-sm font-bold">{workStatusMessage}</div>
                <div className="text-xs text-gray-600 mt-1">
                  {isWorkingHours ? "[工作中]" : "[休息中]"}
                </div>
              </div>
            )}

            {/* Rest Reminder */}
            {restReminder && isWorkingHours && (
              <div className="text-center py-2 mb-3 border-2 border-black bg-white">
                <div className="text-sm font-bold">💡 {restReminder}</div>
              </div>
            )}
            <div className="divider"></div>

            {/* Today's Amount */}
            <div className="text-center py-4">
              <div className="text-xs text-gray-600 mb-1">今日已赚</div>
              <div className="text-4xl font-bold mb-2">
                {formatCurrencyToday(todayAmount)}
              </div>
              <div className="text-xs text-gray-600 mb-3">
                目标: {formatCurrencyToday(dailyTarget)}
              </div>
              {/* Barcode Progress */}
              <div className="barcode-progress">
                <div className="barcode-progress-bg"></div>
                <div
                  className="barcode-bars"
                  style={{ width: `${Math.max(progressPercentage, 0)}%` }}
                ></div>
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
