import React from 'react'
import { LocationType } from '../lib/supabase'

interface CalendarGridProps {
  year: number
  month: number
  today: Date
  dayMap: Map<string, Set<LocationType>>
}

function toDateStr(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function todayKey(d: Date): string {
  return toDateStr(d)
}

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export const CalendarGrid: React.FC<CalendarGridProps> = ({ year, month, today, dayMap }) => {
  const firstDay = new Date(year, month, 1)
  let offset = firstDay.getDay()
  offset = offset === 0 ? 6 : offset - 1

  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const daysInPrevMonth = new Date(year, month, 0).getDate()
  const totalCells = Math.ceil((offset + daysInMonth) / 7) * 7

  const todayStr = todayKey(today)

  const cells: { date: Date; isOther: boolean }[] = []
  for (let i = 0; i < totalCells; i++) {
    let date: Date
    let isOther = false
    if (i < offset) {
      date = new Date(year, month - 1, daysInPrevMonth - offset + i + 1)
      isOther = true
    } else if (i >= offset + daysInMonth) {
      date = new Date(year, month + 1, i - offset - daysInMonth + 1)
      isOther = true
    } else {
      date = new Date(year, month, i - offset + 1)
    }
    cells.push({ date, isOther })
  }

  return (
    <div className="rounded-xl overflow-hidden border border-[#2e3350] bg-[#1a1d27] mb-5 animate-fade-in">
      {/* Day headers */}
      <div className="grid grid-cols-7 bg-[#22263a] border-b border-[#2e3350]">
        {DAY_LABELS.map((label, i) => (
          <div
            key={label}
            className={`text-center py-3 text-sm font-semibold tracking-wide uppercase ${
              i >= 5 ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            {label}
          </div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7">
        {cells.map(({ date, isOther }, idx) => {
          const key = toDateStr(date)
          const types = dayMap.get(key)
          const isAthens = types?.has('athens') ?? false
          const isPaleros = types?.has('paleros') ?? false
          const isToday = key === todayStr
          const isBoth = isAthens && isPaleros

          let cellBg = ''
          if (isBoth) cellBg = 'bg-gradient-to-br from-[rgba(79,142,247,0.12)] to-[rgba(52,211,153,0.12)]'
          else if (isAthens) cellBg = 'bg-[rgba(79,142,247,0.10)]'
          else if (isPaleros) cellBg = 'bg-[rgba(52,211,153,0.10)]'

          return (
            <div
              key={idx}
              className={`min-h-[88px] p-2 border-r border-b border-[#2e3350] flex flex-col gap-1 transition-colors duration-150
                ${idx % 7 === 6 ? 'border-r-0' : ''}
                ${isOther ? 'opacity-20' : ''}
                ${cellBg}
              `}
            >
              {/* Day number */}
              <div
                className={`w-8 h-8 flex items-center justify-center rounded-full text-base font-bold
                  ${isToday ? 'bg-[#f59e0b] text-[#0f1117]' : isAthens ? 'text-[#4f8ef7]' : isPaleros ? 'text-[#34d399]' : 'text-slate-400'}
                `}
              >
                {date.getDate()}
              </div>

              {/* Location badges */}
              {!isOther && (
                <div className="flex flex-col gap-[3px]">
                  {isAthens && (
                    <span className="text-[10px] font-bold px-[5px] py-[2px] rounded bg-[rgba(79,142,247,0.2)] text-[#4f8ef7] uppercase tracking-wide w-fit">
                      ATH
                    </span>
                  )}
                  {isPaleros && (
                    <span className="text-[10px] font-bold px-[5px] py-[2px] rounded bg-[rgba(52,211,153,0.2)] text-[#34d399] uppercase tracking-wide w-fit">
                      PAL
                    </span>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
