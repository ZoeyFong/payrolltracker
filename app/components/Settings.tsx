"use client"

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
  onReset,
  hideReset = false,
  hideTitle = false,
}: SettingsProps) {
  return (
    <>
      {!hideTitle && <div className="divider-thick"></div>}
      {!hideTitle && <div className="text-sm font-bold mb-3">工作设置</div>}
      <div className="space-y-3 text-sm">
        <div>
          <div className="text-xs text-gray-600 mb-1">每天开始时间</div>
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
          <div className="text-xs text-gray-600 mb-1">午休开始时间</div>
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
          <div className="text-xs text-gray-600 mb-1">每天工作小时数</div>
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
          <div className="text-xs text-gray-600 mb-1">午休时长（小时）</div>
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
            午休时也计薪（午休时间包含在工作时间内）
          </label>
        </div>
        <div>
          <div className="text-xs text-gray-600 mb-1">每月工作日数</div>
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
          <div className="text-xs text-gray-600 mb-1">货币</div>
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
          <div>每天有效工作: {effectiveWorkHoursPerDay.toFixed(1)}h</div>
          <div>每月总工作: {totalWorkHoursPerMonth.toFixed(1)}h</div>
          {!hideReset && <div>有效工作: {effectiveWorkHours.toFixed(1)}h</div>}
        </div>
        {!hideReset && onReset && (
          <>
            <div className="divider"></div>
            <button onClick={onReset} className="button-receipt w-full text-sm">
              重置所有数据
            </button>
          </>
        )}
      </div>
      {!hideTitle && <div className="divider"></div>}
    </>
  )
}
