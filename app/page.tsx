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

  const todayAmount = (dailyTarget * amountProgressPercentage) / 100
  const shiftEnd = (() => {
    const [startHour, startMinute] = workSettings.dailyStartTime
      .split(":")
      .map(Number)
    const totalMinutes =
      startHour * 60 + startMinute + Math.round(actualSpanHoursPerDay * 60)
    const hh = Math.floor((totalMinutes % 1440) / 60)
    const mm = totalMinutes % 60
    return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`
  })()
  const shiftRange = `${workSettings.dailyStartTime}-${shiftEnd}`
  const ticketNo = `${currentDate.replace(/-/g, "")}-${String(
    Math.round(dailyTarget * 100)
  ).padStart(6, "0")}`
  const salaryNote = t.salaryNote
    .replace("{salary}", formatCurrency(currency, monthlyPayroll))
    .replace("{days}", String(workingDaysPerMonth))
    .replace("{hours}", String(effectiveWorkHoursPerDay))

  // Prevent hydration mismatch by showing loading state until mounted
  if (!mounted) {
    return (
      <div className="app-shell">
        <div className="receipt-paper">
          <Header />
        </div>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <div className="receipt-paper">
        <Header lang={lang} currency={currency} onToggleLang={toggleLang} />

        {showInput ? (
          <>
            <div className="meta-block">
              <div className="meta-row">
                <span>{t.labelDate}</span>
                <span>{formatDate(currentDate, lang)}</span>
              </div>
            </div>

            <div className="field-list mt-3">
              <label className="field-row">
                <span className="field-label">{t.salary}</span>
                <input
                  type="number"
                  value={monthlyPayroll || ""}
                  onChange={(e) =>
                    setMonthlyPayroll(parseFloat(e.target.value) || 0)
                  }
                  className="field-input"
                  placeholder="5000"
                  min="0"
                  step="0.01"
                />
              </label>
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

            <div className="mt-4">
              <button
                onClick={handleSetPayroll}
                disabled={
                  monthlyPayroll <= 0 ||
                  workingDaysPerMonth <= 0 ||
                  workSettings.workHours <= 0
                }
                className="button-receipt"
              >
                {t.startTracking}
              </button>
            </div>

            <div className="receipt-notes">{t.setupHint}</div>
          </>
        ) : (
          <>
            <div className="meta-block">
              <div className="meta-row">
                <span>{t.labelDate}</span>
                <span>{formatDate(currentDate, lang)}</span>
              </div>
              <div className="meta-row">
                <span>{t.labelTime}</span>
                <span>{getCurrentTime(lang)}</span>
              </div>
              <div className="meta-row">
                <span>{t.labelShift}</span>
                <span>{shiftRange}</span>
              </div>
              <div className="meta-row">
                <span>{t.labelStatus}</span>
                <span>{isWorkingHours ? t.workingTag : t.offTag}</span>
              </div>
              <div className="meta-row">
                <span>{t.labelTicketNo}</span>
                <span>{ticketNo}</span>
              </div>
            </div>

            {workStatusMessage && (
              <div className="status-note">{workStatusMessage}</div>
            )}

            <div className="items">
              <div className="items-head">
                <span>{t.colItem}</span>
                <span>{t.colHours}</span>
                <span>{t.colRate}</span>
                <span>{t.colAmount}</span>
              </div>
              <div className="items-row">
                <span>{t.rowTodayHours}</span>
                <span>{formatTime(todayEffectiveHours)}</span>
                <span>{formatCurrency(currency, effectiveHourlyRate)}</span>
                <span>{formatCurrencyToday(currency, todayAmount)}</span>
              </div>
              <div className="items-row">
                <span>{t.rowMonthTotal}</span>
                <span>{formatTime(monthlyTotal?.totalHours || 0)}</span>
                <span>{formatCurrency(currency, effectiveHourlyRate)}</span>
                <span>
                  {formatCurrencyToday(currency, monthlyTotal?.totalAmount || 0)}
                </span>
              </div>
            </div>

            <div className="totals">
              <div className="total-row">
                <span>{t.summaryGoal}</span>
                <span>{formatCurrencyToday(currency, dailyTarget)}</span>
              </div>
              <div className="total-row">
                <span>{t.summaryRemaining}</span>
                <span>
                  {formatCurrencyToday(
                    currency,
                    Math.max(dailyTarget - todayAmount, 0)
                  )}
                </span>
              </div>
              <div className="total-row">
                <span>{t.summaryRate}</span>
                <span>
                  {formatCurrency(currency, effectiveHourlyRate)}/hr
                </span>
              </div>
            </div>

            <div className="grand-total">
              <div className="grand-total-label">{t.summaryTotal}</div>
              <div className="grand-total-value">
                {formatCurrencyToday(currency, todayAmount)}
              </div>
            </div>

            <div className="barcode-progress">
              <div className="barcode-progress-bg"></div>
              <div
                className="barcode-bars"
                style={{ width: `${Math.max(progressPercentage, 0)}%` }}
              ></div>
            </div>
            <div className="barcode-caption">
              <span>{t.progressCaption}</span>
              <span>{progressPercentage.toFixed(1)}%</span>
            </div>

            {dailyQuote && (
              <div className="quote">&ldquo;{dailyQuote}&rdquo;</div>
            )}

            <div className="mt-4">
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="button-receipt"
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

            <Footer lang={lang} note={salaryNote} />
          </>
        )}
      </div>
    </div>
  )
}
