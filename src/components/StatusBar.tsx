import React from 'react'
import { LocationType } from '../lib/supabase'
import { WeekEntry } from '../hooks/useCalendar'

interface StatusBarProps {
  today: Date
  dayMap: Map<string, Set<LocationType>>
  athensWeeks: WeekEntry[]
  palerosWeeks: WeekEntry[]
  saving: boolean
  error: string | null
}

function toDateStr(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function fmt(d: Date): string {
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
}

function addDays(d: Date, n: number): Date {
  const r = new Date(d)
  r.setDate(r.getDate() + n)
  return r
}

export const StatusBar: React.FC<StatusBarProps> = ({
  today,
  dayMap,
  athensWeeks,
  palerosWeeks,
  saving,
  error,
}) => {
  const todayStr = toDateStr(today)
  const types = dayMap.get(todayStr)
  const isAthens = types?.has('athens') ?? false
  const isPaleros = types?.has('paleros') ?? false

  const locationLabel = isAthens && isPaleros
    ? 'Both 📍🌊'
    : isAthens
    ? '📍 Athens'
    : isPaleros
    ? '🌊 Paleros'
    : '—'

  const dotColor = isAthens && isPaleros
    ? '#f59e0b'
    : isAthens
    ? '#4f8ef7'
    : isPaleros
    ? '#34d399'
    : '#475569'

  // Find next location switch within 90 days
  let nextSwitch: { date: Date; loc: string } | null = null
  for (let i = 1; i <= 90; i++) {
    const d = addDays(today, i)
    const k = toDateStr(d)
    const t = dayMap.get(k)
    const a = t?.has('athens') ?? false
    const p = t?.has('paleros') ?? false
    if (a !== isAthens || p !== isPaleros) {
      const loc = a && p ? 'Both' : a ? 'Athens' : p ? 'Paleros' : '—'
      nextSwitch = { date: d, loc }
      break
    }
  }

  return (
    <div className="bg-[#1a1d27] border border-[#2e3350] rounded-xl px-5 py-4 animate-fade-in">
      {error && (
        <div className="mb-3 text-sm text-red-400 bg-red-400/10 border border-red-400/30 rounded-lg px-3 py-2">
          {error}
        </div>
      )}
      <div className="flex items-center gap-4 flex-wrap text-base">
        {/* Today's location */}
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: dotColor }} />
          <span className="text-slate-400">Today:</span>
          <span className="font-semibold text-slate-100">{locationLabel}</span>
        </div>

        <span className="text-[#2e3350]">·</span>

        <div className="flex items-center gap-2">
          <span className="text-slate-400">Athens weeks:</span>
          <span className="font-semibold text-[#4f8ef7]">{athensWeeks.length}</span>
        </div>

        <span className="text-[#2e3350]">·</span>

        <div className="flex items-center gap-2">
          <span className="text-slate-400">Paleros weeks:</span>
          <span className="font-semibold text-[#34d399]">{palerosWeeks.length}</span>
        </div>

        {nextSwitch && (
          <>
            <span className="text-[#2e3350]">·</span>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Next switch:</span>
              <span className="font-semibold text-slate-100">
                {fmt(nextSwitch.date)} → {nextSwitch.loc}
              </span>
            </div>
          </>
        )}

        {saving && (
          <div className="ml-auto flex items-center gap-2 text-sm text-slate-500">
            <div className="w-3 h-3 rounded-full border-2 border-slate-500 border-t-transparent animate-spin" />
            Saving…
          </div>
        )}
      </div>
    </div>
  )
}
