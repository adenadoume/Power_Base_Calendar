import { useState } from 'react'
import { ChevronLeft, ChevronRight, MapPin, Cloud, Loader2 } from 'lucide-react'
import { CalendarGrid } from './components/CalendarGrid'
import { WeekPanel } from './components/WeekPanel'
import { StatusBar } from './components/StatusBar'
import { useCalendar } from './hooks/useCalendar'
import './index.css'

const MONTH_NAMES = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
]

export default function App() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())

  const {
    weeks,
    dayMap,
    loading,
    saving,
    error,
    addWeek,
    removeWeek,
    shiftWeek,
    switchType,
    athensWeeks,
    palerosWeeks,
  } = useCalendar()

  function changeMonth(dir: -1 | 1) {
    let m = viewMonth + dir
    let y = viewYear
    if (m > 11) { m = 0; y++ }
    if (m < 0) { m = 11; y-- }
    setViewMonth(m)
    setViewYear(y)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f1117] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-slate-400">
          <Loader2 className="animate-spin" size={36} />
          <span className="text-lg font-medium">Loading calendar…</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0f1117] text-slate-200 font-sans">
      <div className="max-w-4xl mx-auto px-4 py-8">

        {/* Header */}
        <header className="flex items-center justify-between mb-8 flex-wrap gap-4 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#4f8ef7] to-[#34d399] flex items-center justify-center shadow-lg shadow-blue-500/20">
              <MapPin size={22} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-100">
                Power <span className="text-slate-400 font-medium">Calendar</span>
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">Location schedule tracker</p>
            </div>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-5 flex-wrap">
            <div className="flex items-center gap-2 text-base">
              <div className="w-2.5 h-2.5 rounded-full bg-[#4f8ef7]" />
              <span className="text-slate-300 font-medium">Athens</span>
            </div>
            <div className="flex items-center gap-2 text-base">
              <div className="w-2.5 h-2.5 rounded-full bg-[#34d399]" />
              <span className="text-slate-300 font-medium">Paleros</span>
            </div>
            <div className="flex items-center gap-2 text-base">
              <div className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]" />
              <span className="text-slate-300 font-medium">Today</span>
            </div>
          </div>
        </header>

        {/* Month navigation */}
        <div className="flex items-center justify-center gap-5 mb-6">
          <button
            onClick={() => changeMonth(-1)}
            className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#1a1d27] border border-[#2e3350] text-slate-400 hover:text-slate-100 hover:bg-[#22263a] transition-all duration-150"
          >
            <ChevronLeft size={20} />
          </button>
          <h2 className="text-2xl font-bold min-w-[220px] text-center text-slate-100">
            {MONTH_NAMES[viewMonth]} {viewYear}
          </h2>
          <button
            onClick={() => changeMonth(1)}
            className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#1a1d27] border border-[#2e3350] text-slate-400 hover:text-slate-100 hover:bg-[#22263a] transition-all duration-150"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Calendar grid */}
        <CalendarGrid
          year={viewYear}
          month={viewMonth}
          today={today}
          dayMap={dayMap}
        />

        {/* Week control panels */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
          <WeekPanel
            type="athens"
            weeks={athensWeeks}
            onAdd={addWeek}
            onRemove={removeWeek}
            onShift={shiftWeek}
            onSwitch={switchType}
          />
          <WeekPanel
            type="paleros"
            weeks={palerosWeeks}
            onAdd={addWeek}
            onRemove={removeWeek}
            onShift={shiftWeek}
            onSwitch={switchType}
          />
        </div>

        {/* Status bar */}
        <StatusBar
          today={today}
          dayMap={dayMap}
          athensWeeks={athensWeeks}
          palerosWeeks={palerosWeeks}
          saving={saving}
          error={error}
        />

        {/* Supabase badge */}
        <div className="flex items-center justify-center gap-2 mt-6 text-sm text-slate-600">
          <Cloud size={14} />
          <span>Synced to Supabase · {weeks.length} weeks stored</span>
        </div>

      </div>
    </div>
  )
}
