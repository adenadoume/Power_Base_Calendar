import React from 'react'
import { ChevronLeft, ChevronRight, ArrowRight, X, Plus } from 'lucide-react'
import { LocationType } from '../lib/supabase'
import { WeekEntry } from '../hooks/useCalendar'

interface WeekPanelProps {
  type: LocationType
  weeks: WeekEntry[]
  onAdd: (type: LocationType) => void
  onRemove: (id: string) => void
  onShift: (id: string, direction: -1 | 1) => void
  onSwitch: (id: string) => void
}

function fmt(d: Date): string {
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
}

function addDays(d: Date, n: number): Date {
  const r = new Date(d)
  r.setDate(r.getDate() + n)
  return r
}

export const WeekPanel: React.FC<WeekPanelProps> = ({
  type,
  weeks,
  onAdd,
  onRemove,
  onShift,
  onSwitch,
}) => {
  const isAthens = type === 'athens'
  const accentColor = isAthens ? '#4f8ef7' : '#34d399'
  const borderClass = isAthens ? 'border-[rgba(79,142,247,0.35)]' : 'border-[rgba(52,211,153,0.35)]'
  const label = isAthens ? 'Athens' : 'Paleros'
  const switchLabel = isAthens ? '→ PAL' : '→ ATH'

  return (
    <div
      className={`bg-[#1a1d27] border ${borderClass} rounded-xl p-5 flex flex-col gap-4 animate-slide-up`}
    >
      {/* Panel header */}
      <div className="flex items-center gap-2">
        <div
          className="w-3 h-3 rounded-full flex-shrink-0"
          style={{ background: accentColor }}
        />
        <span className="text-sm font-bold uppercase tracking-widest text-slate-400">
          {label} Weeks
        </span>
        <span
          className="ml-auto text-xs font-semibold px-2 py-1 rounded-md"
          style={{ background: `${accentColor}22`, color: accentColor }}
        >
          {weeks.length} week{weeks.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Week rows */}
      <div className="flex flex-col gap-2">
        {weeks.length === 0 ? (
          <p className="text-slate-500 text-sm py-2">No weeks set</p>
        ) : (
          weeks.map((week, i) => {
            const end = addDays(week.startDate, 6)
            return (
              <div
                key={week.id}
                className="flex items-center justify-between bg-[#22263a] border border-[#2e3350] rounded-lg px-4 py-3 gap-3 hover:border-slate-500 transition-colors duration-150 animate-slide-in"
              >
                <div className="flex flex-col gap-[3px] min-w-0">
                  <span className="text-base font-semibold text-slate-100">Week {i + 1}</span>
                  <span className="text-sm text-slate-500">
                    {fmt(week.startDate)} – {fmt(end)}
                  </span>
                </div>

                <div className="flex items-center gap-1 flex-shrink-0">
                  {/* Shift back */}
                  <button
                    onClick={() => onShift(week.id, -1)}
                    title="Shift back 1 week"
                    className="w-8 h-8 flex items-center justify-center rounded-md border border-[#2e3350] text-slate-400 hover:text-slate-100 hover:border-slate-500 transition-all duration-150"
                  >
                    <ChevronLeft size={15} />
                  </button>
                  {/* Shift forward */}
                  <button
                    onClick={() => onShift(week.id, 1)}
                    title="Shift forward 1 week"
                    className="w-8 h-8 flex items-center justify-center rounded-md border border-[#2e3350] text-slate-400 hover:text-slate-100 hover:border-slate-500 transition-all duration-150"
                  >
                    <ChevronRight size={15} />
                  </button>
                  {/* Switch location */}
                  <button
                    onClick={() => onSwitch(week.id)}
                    title={`Move to ${isAthens ? 'Paleros' : 'Athens'}`}
                    className={`flex items-center gap-1 h-8 px-2 rounded-md border text-xs font-semibold transition-all duration-150 ${
                      isAthens
                        ? 'border-[rgba(52,211,153,0.4)] text-[#34d399] hover:bg-[rgba(52,211,153,0.1)]'
                        : 'border-[rgba(79,142,247,0.4)] text-[#4f8ef7] hover:bg-[rgba(79,142,247,0.1)]'
                    }`}
                  >
                    <ArrowRight size={11} />
                    {switchLabel}
                  </button>
                  {/* Remove */}
                  <button
                    onClick={() => onRemove(week.id)}
                    title="Remove week"
                    className="w-8 h-8 flex items-center justify-center rounded-md border border-[rgba(239,68,68,0.3)] text-red-400 hover:bg-[rgba(239,68,68,0.1)] hover:border-red-400 transition-all duration-150"
                  >
                    <X size={13} />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Add week button */}
      <button
        onClick={() => onAdd(type)}
        className="flex items-center justify-center gap-2 w-full py-3 rounded-lg border border-dashed border-[#2e3350] text-slate-400 text-sm font-medium hover:border-slate-500 hover:text-slate-200 transition-all duration-150 mt-1"
      >
        <Plus size={15} />
        Add {label} week
      </button>
    </div>
  )
}
