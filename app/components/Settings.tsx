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

  return (
    <>
      {!hideTitle && (
        <div className="meta-row mt-4 pt-3 border-t border-dashed border-gray-300">
          <span className="text-[11px] tracking-[0.06em] uppercase">
            {t.workSettingsTitle}
          </span>
        </div>
      )}
      <div className="field-list mt-2">
        <label className="field-row">
          <span className="field-label">{t.startTime}</span>
          <input
            type="time"
            value={workSettings.dailyStartTime}
            onChange={(e) =>
              setWorkSettings({
                ...workSettings,
                dailyStartTime: e.target.value,
              })
            }
            className="field-input"
          />
        </label>
        <label className="field-row">
          <span className="field-label">{t.lunchStartTime}</span>
          <input
            type="time"
            value={workSettings.lunchStartTime || "12:00"}
            onChange={(e) =>
              setWorkSettings({
                ...workSettings,
                lunchStartTime: e.target.value,
              })
            }
            className="field-input"
          />
        </label>
        <label className="field-row">
          <span className="field-label">{t.workHoursPerDay}</span>
          <input
            type="number"
            value={workSettings.workHours || ""}
            onChange={(e) =>
              setWorkSettings({
                ...workSettings,
                workHours: Math.max(0.1, parseFloat(e.target.value)),
              })
            }
            className="field-input"
            min="0.1"
            max="24"
            step="0.1"
          />
        </label>
        <label className="field-row">
          <span className="field-label">{t.lunchDuration}</span>
          <input
            type="number"
            value={workSettings.lunchDuration || ""}
            onChange={(e) =>
              setWorkSettings({
                ...workSettings,
                lunchDuration: Math.max(0, parseFloat(e.target.value) || 0),
              })
            }
            className="field-input"
            min="0"
            max="8"
            step="0.1"
          />
        </label>
        <label className="field-row">
          <span className="field-label field-label-wide">
            {t.lunchIncluded}
          </span>
          <input
            type="checkbox"
            checked={workSettings.lunchIncluded}
            onChange={(e) =>
              setWorkSettings({
                ...workSettings,
                lunchIncluded: e.target.checked,
              })
            }
            className="field-check"
          />
        </label>
        <label className="field-row">
          <span className="field-label">{t.workingDaysPerMonth}</span>
          <input
            type="number"
            value={workingDaysPerMonth || ""}
            onChange={(e) =>
              setWorkingDaysPerMonth(parseFloat(e.target.value) || 22)
            }
            className="field-input"
            min="1"
            max="31"
            step="1"
          />
        </label>
        <label className="field-row">
          <span className="field-label">{t.currency}</span>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as Currency)}
            className="field-input"
          >
            <option value="USD">USD ($)</option>
            <option value="CNY">CNY (¥)</option>
          </select>
        </label>
      </div>

      <div className="field-stats">
        <div className="meta-row">
          <span>{t.effectivePerDay}</span>
          <span>{effectiveWorkHoursPerDay.toFixed(1)}h</span>
        </div>
        <div className="meta-row">
          <span>{t.totalPerMonth}</span>
          <span>{totalWorkHoursPerMonth.toFixed(1)}h</span>
        </div>
        {!hideReset && (
          <div className="meta-row">
            <span>{t.effectiveTotal}</span>
            <span>{effectiveWorkHours.toFixed(1)}h</span>
          </div>
        )}
      </div>

      {!hideReset && onReset && (
        <div className="mt-3">
          <button onClick={onReset} className="button-receipt">
            {t.resetAll}
          </button>
        </div>
      )}
    </>
  )
}
