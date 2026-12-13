import { createClient } from '@supabase/supabase-js'

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://wflzuzviubzsamlhjirr.supabase.co'
const supabaseAnonKey = 'sb_publishable_trMDAU6wcwnq4Pu_0jsWQw_vSxk01Br'

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey || 'placeholder-key-until-configured',
  {
    auth: {
      // Keep authentication scoped to this browser tab/session rather than
      // persisting it as a long-lived "remember me" login in localStorage.
      storage: window.sessionStorage,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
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
