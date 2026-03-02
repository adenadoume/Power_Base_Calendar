import { useState, useEffect, useCallback } from 'react'
import { supabase, LocationWeek, LocationType } from '../lib/supabase'

function getMondayOf(d: Date): Date {
  const r = new Date(d)
  const day = r.getDay()
  const diff = day === 0 ? -6 : 1 - day
  r.setDate(r.getDate() + diff)
  r.setHours(0, 0, 0, 0)
  return r
}

function addDays(d: Date, n: number): Date {
  const r = new Date(d)
  r.setDate(r.getDate() + n)
  return r
}

function toDateStr(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function fromDateStr(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export interface WeekEntry {
  id: string
  startDate: Date
  type: LocationType
}

export function useCalendar() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const [weeks, setWeeks] = useState<WeekEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchWeeks = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { data, error: err } = await supabase
        .from('location_weeks')
        .select('*')
        .order('start_date', { ascending: true })

      if (err) throw err

      if (data && data.length > 0) {
        setWeeks(
          (data as LocationWeek[]).map((row) => ({
            id: row.id,
            startDate: fromDateStr(row.start_date),
            type: row.type,
          }))
        )
      } else {
        // Default initial weeks if table is empty
        const mon = getMondayOf(today)
        setWeeks([
          { id: crypto.randomUUID(), startDate: new Date(mon), type: 'athens' },
          { id: crypto.randomUUID(), startDate: addDays(mon, 7), type: 'paleros' },
          { id: crypto.randomUUID(), startDate: addDays(mon, 14), type: 'paleros' },
        ])
      }
    } catch {
      setError('Failed to load data from Supabase')
      // Fallback to defaults
      const mon = getMondayOf(today)
      setWeeks([
        { id: crypto.randomUUID(), startDate: new Date(mon), type: 'athens' },
        { id: crypto.randomUUID(), startDate: addDays(mon, 7), type: 'paleros' },
        { id: crypto.randomUUID(), startDate: addDays(mon, 14), type: 'paleros' },
      ])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchWeeks()
  }, [fetchWeeks])

  const syncToSupabase = useCallback(async (updatedWeeks: WeekEntry[]) => {
    setSaving(true)
    try {
      await supabase.from('location_weeks').delete().neq('id', '00000000-0000-0000-0000-000000000000')
      const rows = updatedWeeks.map((w) => ({
        id: w.id,
        type: w.type,
        start_date: toDateStr(w.startDate),
      }))
      const { error: err } = await supabase.from('location_weeks').insert(rows)
      if (err) throw err
    } catch {
      setError('Failed to save changes')
    } finally {
      setSaving(false)
    }
  }, [])

  const addWeek = useCallback(
    (type: LocationType) => {
      const existing = weeks.filter((w) => w.type === type)
      const lastDate =
        existing.length > 0 ? existing[existing.length - 1].startDate : getMondayOf(today)
      const newWeek: WeekEntry = {
        id: crypto.randomUUID(),
        startDate: addDays(lastDate, 7),
        type,
      }
      const updated = [...weeks, newWeek].sort((a, b) => a.startDate.getTime() - b.startDate.getTime())
      setWeeks(updated)
      syncToSupabase(updated)
    },
    [weeks, today, syncToSupabase]
  )

  const removeWeek = useCallback(
    (id: string) => {
      const updated = weeks.filter((w) => w.id !== id)
      setWeeks(updated)
      syncToSupabase(updated)
    },
    [weeks, syncToSupabase]
  )

  const shiftWeek = useCallback(
    (id: string, direction: -1 | 1) => {
      const updated = weeks
        .map((w) => (w.id === id ? { ...w, startDate: addDays(w.startDate, direction * 7) } : w))
        .sort((a, b) => a.startDate.getTime() - b.startDate.getTime())
      setWeeks(updated)
      syncToSupabase(updated)
    },
    [weeks, syncToSupabase]
  )

  const switchType = useCallback(
    (id: string) => {
      const updated = weeks
        .map((w) => (w.id === id ? { ...w, type: w.type === 'athens' ? 'paleros' as LocationType : 'athens' as LocationType } : w))
        .sort((a, b) => a.startDate.getTime() - b.startDate.getTime())
      setWeeks(updated)
      syncToSupabase(updated)
    },
    [weeks, syncToSupabase]
  )

  // Build a map of date keys to location types
  const dayMap = new Map<string, Set<LocationType>>()
  for (const week of weeks) {
    for (let i = 0; i < 7; i++) {
      const d = addDays(week.startDate, i)
      const k = toDateStr(d)
      if (!dayMap.has(k)) dayMap.set(k, new Set())
      dayMap.get(k)!.add(week.type)
    }
  }

  return {
    today,
    weeks,
    dayMap,
    loading,
    saving,
    error,
    addWeek,
    removeWeek,
    shiftWeek,
    switchType,
    athensWeeks: weeks.filter((w) => w.type === 'athens').sort((a, b) => a.startDate.getTime() - b.startDate.getTime()),
    palerosWeeks: weeks.filter((w) => w.type === 'paleros').sort((a, b) => a.startDate.getTime() - b.startDate.getTime()),
  }
}
