import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://hetyghrjslepjmtmsfxm.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhldHlnaHJqc2xlcGptdG1zZnhtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI0NzAwNDUsImV4cCI6MjA4ODA0NjA0NX0.XmIHnNG1YI_bb6s9LNrCsIUUkY6S0fK4_Ehr2Ed94p4'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type LocationType = 'athens' | 'paleros'

export interface LocationWeek {
  id: string
  type: LocationType
  start_date: string
  created_at: string
}
