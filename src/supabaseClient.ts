import { createClient } from '@supabase/supabase-js'

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://wflzuzviubzsamlhjirr.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey || 'placeholder-key-until-configured'
)

export interface OfficerProfile {
  id: string
  full_name: string
  buckle_or_sevarth_id: string | null
  rank: string
  police_station: string
  role: 'officer' | 'admin'
  is_approved: boolean
}
