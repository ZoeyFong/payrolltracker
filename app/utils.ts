import { CURRENCY_SYMBOLS } from "./constant"
import { DAILY_QUOTES, Lang } from "./i18n"
import { Currency, WorkSettings } from "./types"

export const getWorkingSettings = (): WorkSettings => {
  if (typeof window !== "undefined") {
    const saved = localStorage.getItem("workSettings")
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        return {
          dailyStartTime: parsed.dailyStartTime ?? "09:00",
          workHours: parsed.workHours ?? 8,
          lunchDuration: parsed.lunchDuration ?? 1,
          lunchIncluded: parsed.lunchIncluded ?? false,
          lunchStartTime: parsed.lunchStartTime ?? "12:00",
        }
      } catch {
        return {
          dailyStartTime: "09:00",
          workHours: 8,
          lunchDuration: 1,
          lunchIncluded: false,
          lunchStartTime: "12:00",
        }
      }
    }
  }
  return {
    dailyStartTime: "09:00",
    workHours: 8,
    lunchDuration: 1,
    lunchIncluded: false,
    lunchStartTime: "12:00",
  }
}

export const formatTime = (hours: number) => {
  const h = Math.floor(hours)
  const m = Math.floor((hours - h) * 60)
  return `${h}h ${m}m`
}

export const formatDate = (dateStr: string, lang: Lang) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString(lang === "zh" ? "zh-CN" : "en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
}

export const getCurrentTime = (lang: Lang) => {
  const now = new Date()
  return now.toLocaleTimeString(lang === "zh" ? "zh-CN" : "en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
}

export const formatCurrency = (currency: Currency, amount: number) => {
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
export const formatCurrencyToday = (currency: Currency, amount: number) => {
  const symbol = CURRENCY_SYMBOLS[currency]
  return `${symbol}${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export const getDailyQuote = (dateStr: string, lang: Lang): string => {
  const date = new Date(dateStr)
  const year = date.getFullYear()
  const startOfYear = new Date(year, 0, 0)
  const dayOfYear = Math.floor(
    (date.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24)
  )
  const quotes = DAILY_QUOTES[lang]
  return quotes[dayOfYear % quotes.length]
}
