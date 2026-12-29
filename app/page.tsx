"use client"

import { useState, useEffect, useRef } from "react"
import Settings from "./components/Settings"
import { Currency, WorkSettings, DailyRecord, MonthlyTotal } from "./types"
import Header from "./components/Header"
import { Lang, UI_TEXT, WORK_STATUS_MESSAGES } from "./i18n"
import {
  formatCurrency,
  formatCurrencyToday,
  formatDate,
  formatTime,
  getCurrentTime,
  getDailyQuote,
  getWorkingSettings,
} from "./utils"
import Footer from "./components/Footer"

export default function Home() {
  const [monthlyPayroll, setMonthlyPayroll] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("monthlyPayroll")
      return saved ? parseFloat(saved) : 0
    }
    return 0
  })

  const [workSettings, setWorkSettings] = useState<WorkSettings>(() =>
    getWorkingSettings()
  )

  const [currency, setCurrency] = useState<Currency>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("currency") as Currency
      return saved || "CNY"
    }
    return "CNY"
  })

  const [workingDaysPerMonth, setWorkingDaysPerMonth] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("workingDaysPerMonth")
      return saved ? parseFloat(saved) : 22
    }
    return 22
  })

  const [lang, setLang] = useState<Lang>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("lang") === "zh" ? "zh" : "en"
    }
    return "en"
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

  const [todayEffectiveHours, setTodayEffectiveHours] = useState<number>(0)
  const [isWorkingHours, setIsWorkingHours] = useState<boolean>(false)
  const [workStatusMessage, setWorkStatusMessage] = useState<string>("")
  const [dailyQuote, setDailyQuote] = useState<string>("")

  const animationFrameRef = useRef<number | undefined>(undefined)

  const t = UI_TEXT[lang]
  const statusMessages = WORK_STATUS_MESSAGES[lang]
  const toggleLang = () => setLang((prev) => (prev === "en" ? "zh" : "en"))

  // Initialize from localStorage only on client side
  useEffect(() => {
    setMounted(true)
    const savedPayroll = localStorage.getItem("monthlyPayroll")
    if (savedPayroll) {
      setShowInput(false)
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("lang", lang)
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en"
  }, [lang])

  useEffect(() => {
    const updateDate = () => {
      const now = new Date()
      const dateStr = now.toISOString().split("T")[0]
      const lastDate = localStorage.getItem("lastDate")

      // If date changed, reset today's state immediately
      if (lastDate && lastDate !== dateStr) {
        setTodayEffectiveHours(0)
        setIsWorkingHours(false)
        setWorkStatusMessage(statusMessages.BEFORE_WORK)

        const newRecords = { ...dailyRecords }
        delete newRecords[lastDate]
        setDailyRecords(newRecords)
        localStorage.setItem("dailyRecords", JSON.stringify(newRecords))
      }

      setCurrentDate(dateStr)
      setDailyQuote(getDailyQuote(dateStr, lang))
      localStorage.setItem("lastDate", dateStr)
    }

    updateDate()
    const interval = setInterval(updateDate, 60000)
    return () => clearInterval(interval)
  }, [dailyRecords, lang, statusMessages])

  const effectiveWorkHoursPerDay = workSettings.lunchIncluded
    ? Math.max(workSettings.workHours - workSettings.lunchDuration, 0)
    : workSettings.workHours
  const actualSpanHoursPerDay =
    workSettings.workHours +
    (workSettings.lunchIncluded ? 0 : workSettings.lunchDuration)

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

    const actualEndTime = new Date(startTime)
    actualEndTime.setHours(startTime.getHours() + actualSpanHoursPerDay)

    const isWorking = now >= startTime && now <= actualEndTime
    setIsWorkingHours(isWorking)

    let hoursWorked = 0
    let amount = 0

    if (now < startTime) {
      setWorkStatusMessage(statusMessages.BEFORE_WORK)
      hoursWorked = 0
      amount = 0
      setTodayEffectiveHours(0)
    } else if (now > actualEndTime) {
      hoursWorked = actualSpanHoursPerDay
      amount = effectiveHourlyRate * effectiveWorkHoursPerDay
      setTodayEffectiveHours(effectiveWorkHoursPerDay)
      setWorkStatusMessage(statusMessages.AFTER_WORK)
    } else {
      const elapsedMs = now.getTime() - startTime.getTime()
      const elapsedHours = elapsedMs / (1000 * 60 * 60)

      const elapsedActualHours = Math.max(
        0,
        Math.min(elapsedHours, actualSpanHoursPerDay)
      )

      const [lunchHour, lunchMinute] = (workSettings.lunchStartTime || "12:00")
        .split(":")
        .map(Number)
      const lunchStart = new Date(startTime)
      lunchStart.setHours(lunchHour, lunchMinute, 0, 0)
      const lunchEnd = new Date(lunchStart)
      lunchEnd.setHours(lunchEnd.getHours() + workSettings.lunchDuration)

      let effectiveElapsedHours = 0
      if (workSettings.lunchIncluded) {
        effectiveElapsedHours =
          (elapsedActualHours / actualSpanHoursPerDay) *
          effectiveWorkHoursPerDay
        if (now >= lunchStart && now <= lunchEnd) {
          setWorkStatusMessage(statusMessages.LUNCH_BREAK)
        } else {
          setWorkStatusMessage(statusMessages.WORKING)
        }
      } else {
        if (now >= lunchStart && now <= lunchEnd) {
          effectiveElapsedHours =
            (lunchStart.getTime() - startTime.getTime()) / (1000 * 60 * 60)
          setWorkStatusMessage(statusMessages.LUNCH_BREAK)
        } else if (now > lunchEnd) {
          const beforeLunchHours =
            (lunchStart.getTime() - startTime.getTime()) / (1000 * 60 * 60)
          const afterLunchHours =
            (now.getTime() - lunchEnd.getTime()) / (1000 * 60 * 60)
          effectiveElapsedHours = beforeLunchHours + afterLunchHours
          setWorkStatusMessage(statusMessages.WORKING)
        } else {
          effectiveElapsedHours = elapsedActualHours
          setWorkStatusMessage(statusMessages.WORKING)
        }
      }

      const effectiveHoursForAmount = Math.min(
        effectiveElapsedHours,
        effectiveWorkHoursPerDay
      )
      hoursWorked = Math.min(elapsedActualHours, actualSpanHoursPerDay)
      const progressFraction =
        actualSpanHoursPerDay > 0
          ? Math.max(0, Math.min(elapsedActualHours / actualSpanHoursPerDay, 1))
          : 0
      amount = dailyTarget * progressFraction
      setTodayEffectiveHours(effectiveHoursForAmount)
    }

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
  }, [currentDate, monthlyPayroll, effectiveHourlyRate, workSettings, lang])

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

  const month = currentDate ? currentDate.substring(0, 7) : ""
  const monthlyTotal = monthlyTotals[month]
  const dailyTarget = effectiveHourlyRate * effectiveWorkHoursPerDay
  const progressPercentage = (() => {
    const now = new Date()
    const [startHour, startMinute] = workSettings.dailyStartTime
      .split(":")
      .map(Number)
    const startTime = new Date(now)
    startTime.setHours(startHour, startMinute, 0, 0)
    const elapsedMs = now.getTime() - startTime.getTime()
    const elapsedHours = elapsedMs / (1000 * 60 * 60)
    const elapsedActualHours = Math.max(
      0,
      Math.min(elapsedHours, actualSpanHoursPerDay)
    )
    return actualSpanHoursPerDay > 0
      ? Math.min((elapsedActualHours / actualSpanHoursPerDay) * 100, 100)
      : 0
  })()

  const amountProgressPercentage = (() => {
    const now = new Date()
    const [startHour, startMinute] = workSettings.dailyStartTime
      .split(":")
      .map(Number)
    const startTime = new Date(now)
    startTime.setHours(startHour, startMinute, 0, 0)

    const elapsedMs = now.getTime() - startTime.getTime()
    const elapsedHours = elapsedMs / (1000 * 60 * 60)
    const elapsedActualHours = Math.max(
      0,
      Math.min(elapsedHours, actualSpanHoursPerDay)
    )

    const [lunchHour, lunchMinute] = (workSettings.lunchStartTime || "12:00")
      .split(":")
      .map(Number)
    const lunchStart = new Date(startTime)
    lunchStart.setHours(lunchHour, lunchMinute, 0, 0)
    const lunchEnd = new Date(lunchStart)
    lunchEnd.setHours(lunchEnd.getHours() + workSettings.lunchDuration)

    let effectiveElapsedHours = 0
    if (workSettings.lunchIncluded) {
      effectiveElapsedHours =
        (elapsedActualHours / actualSpanHoursPerDay) * effectiveWorkHoursPerDay
    } else {
      if (now >= lunchStart && now <= lunchEnd) {
        effectiveElapsedHours =
          (lunchStart.getTime() - startTime.getTime()) / (1000 * 60 * 60)
      } else if (now > lunchEnd) {
        const beforeLunchHours =
          (lunchStart.getTime() - startTime.getTime()) / (1000 * 60 * 60)
        const afterLunchHours =
          (now.getTime() - lunchEnd.getTime()) / (1000 * 60 * 60)
        effectiveElapsedHours = beforeLunchHours + afterLunchHours
      } else {
        effectiveElapsedHours = elapsedActualHours
      }
    }

    const pct =
      effectiveWorkHoursPerDay > 0
        ? Math.min(
            (Math.max(0, effectiveElapsedHours) / effectiveWorkHoursPerDay) *
              100,
            100
          )
        : 0
    return pct
  })()

  // Prevent hydration mismatch by showing loading state until mounted
  if (!mounted) {
    return (
      <div className="min-h-screen bg-gray-100 p-4 md:p-8">
        <div className="max-w-md mx-auto">
          <div className="receipt">
            <div className="receipt-header">
              <Header />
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
              <Header lang={lang} onToggleLang={toggleLang} />
            </div>
            <div className="divider"></div>
            <div className="space-y-4">
              <div>
                <div className="text-sm mb-1">{t.salary}</div>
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
                lang={lang}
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
                {t.startTracking}
              </button>
            </div>
            <div className="receipt-footer">
              <div>{t.setupHint}</div>
            </div>
          </div>
        ) : (
          <div className="receipt">
            {/* Header */}
            <div className="receipt-header">
              <Header lang={lang} onToggleLang={toggleLang} />
              <div className="text-xs text-gray-600 mt-1">
                {formatDate(currentDate, lang)} {getCurrentTime(lang)}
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
                  {isWorkingHours ? t.workingTag : t.offTag}
                </div>
              </div>
            )}

            <div className="divider"></div>

            {/* Today's Amount */}
            <div className="text-center py-4">
              <div className="text-xs text-gray-600 mb-1">{t.earnedToday}</div>
              <div className="text-4xl font-bold mb-2">
                {formatCurrencyToday(
                  currency,
                  (dailyTarget * amountProgressPercentage) / 100
                )}
              </div>
              <div className="text-xs text-gray-600 mb-3">
                {t.goal}: {formatCurrencyToday(currency, dailyTarget)}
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
                <span>{t.effectiveHoursToday}</span>
                <span className="font-bold">
                  {formatTime(todayEffectiveHours)}
                </span>
              </div>
              <div className="receipt-item">
                <span>{t.hourlyRate}</span>
                <span className="font-bold">
                  {formatCurrency(currency, effectiveHourlyRate)}/hr
                </span>
              </div>
            </div>
            <div className="divider"></div>

            {/* Totals */}
            <div className="space-y-2">
              <div className="receipt-item">
                <span>{t.thisMonthTotal}</span>
                <span className="font-bold">
                  {formatCurrency(currency, monthlyTotal?.totalAmount || 0)}
                </span>
              </div>
              <div className="receipt-item text-xs text-gray-600">
                <span>{t.deskHoursThisMonth}</span>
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
                {t.settings}
              </button>
            </div>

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
                lang={lang}
                onReset={handleReset}
              />
            )}

            <Footer lang={lang} />
          </div>
        )}
      </div>
    </div>
  )
}
