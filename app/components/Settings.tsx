"use client"

import { Lang, UI_TEXT } from "../i18n"
import { WorkSettings, Currency } from "../types"

interface SettingsProps {
  workSettings: WorkSettings
  setWorkSettings: (settings: WorkSettings) => void
  workingDaysPerMonth: number
  setWorkingDaysPerMonth: (days: number) => void
  currency: Currency
  setCurrency: (currency: Currency) => void
  effectiveWorkHoursPerDay: number
  totalWorkHoursPerMonth: number
  effectiveWorkHours: number
  lang: Lang
  onReset?: () => void
  hideReset?: boolean
  hideTitle?: boolean
}

export default function Settings({
  workSettings,
  setWorkSettings,
  workingDaysPerMonth,
  setWorkingDaysPerMonth,
  currency,
  setCurrency,
  effectiveWorkHoursPerDay,
  totalWorkHoursPerMonth,
  effectiveWorkHours,
  lang,
  onReset,
  hideReset = false,
  hideTitle = false,
}: SettingsProps) {
  const t = UI_TEXT[lang]
  const stat = (template: string, value: number) =>
    template.replace("{value}", value.toFixed(1))

  return (
    <>
      {!hideTitle && <div className="divider-thick"></div>}
      {!hideTitle && (
        <div className="text-sm font-bold mb-3">{t.workSettingsTitle}</div>
      )}
      <div className="space-y-3 text-sm">
        <div>
          <div className="text-xs text-gray-600 mb-1">{t.startTime}</div>
          <input
            type="time"
            value={workSettings.dailyStartTime}
            onChange={(e) =>
              setWorkSettings({
                ...workSettings,
                dailyStartTime: e.target.value,
              })
            }
            className="input-receipt"
          />
        </div>
        <div>
          <div className="text-xs text-gray-600 mb-1">{t.lunchStartTime}</div>
          <input
            type="time"
            value={workSettings.lunchStartTime || "12:00"}
            onChange={(e) =>
              setWorkSettings({
                ...workSettings,
                lunchStartTime: e.target.value,
              })
            }
            className="input-receipt"
          />
        </div>
        <div>
          <div className="text-xs text-gray-600 mb-1">{t.workHoursPerDay}</div>
          <input
            type="number"
            value={workSettings.workHours || ""}
            onChange={(e) =>
              setWorkSettings({
                ...workSettings,
                workHours: Math.max(0.1, parseFloat(e.target.value)),
              })
            }
            className="input-receipt"
            min="0.1"
            max="24"
            step="0.1"
          />
        </div>
        <div>
          <div className="text-xs text-gray-600 mb-1">{t.lunchDuration}</div>
          <input
            type="number"
            value={workSettings.lunchDuration || ""}
            onChange={(e) =>
              setWorkSettings({
                ...workSettings,
                lunchDuration: Math.max(0, parseFloat(e.target.value) || 0),
              })
            }
            className="input-receipt"
            min="0"
            max="8"
            step="0.1"
          />
        </div>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="lunchIncluded"
            checked={workSettings.lunchIncluded}
            onChange={(e) =>
              setWorkSettings({
                ...workSettings,
                lunchIncluded: e.target.checked,
              })
            }
            className="w-4 h-4"
          />
          <label htmlFor="lunchIncluded" className="text-xs">
            {t.lunchIncluded}
          </label>
        </div>
        <div>
          <div className="text-xs text-gray-600 mb-1">
            {t.workingDaysPerMonth}
          </div>
          <input
            type="number"
            value={workingDaysPerMonth || ""}
            onChange={(e) =>
              setWorkingDaysPerMonth(parseFloat(e.target.value) || 22)
            }
            className="input-receipt"
            min="1"
            max="31"
            step="1"
          />
        </div>
        <div>
          <div className="text-xs text-gray-600 mb-1">{t.currency}</div>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as Currency)}
            className="input-receipt"
          >
            <option value="USD">USD ($)</option>
            <option value="CNY">CNY (¥)</option>
          </select>
        </div>
        <div className="text-xs text-gray-600 space-y-1 pt-2">
          <div>{stat(t.effectivePerDay, effectiveWorkHoursPerDay)}</div>
          <div>{stat(t.totalPerMonth, totalWorkHoursPerMonth)}</div>
          {!hideReset && <div>{stat(t.effectiveTotal, effectiveWorkHours)}</div>}
        </div>
        {!hideReset && onReset && (
          <>
            <div className="divider"></div>
            <button onClick={onReset} className="button-receipt w-full text-sm">
              {t.resetAll}
            </button>
          </>
        )}
      </div>
      {!hideTitle && <div className="divider"></div>}
    </>
  )
}
