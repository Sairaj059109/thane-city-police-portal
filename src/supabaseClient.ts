import { createClient } from '@supabase/supabase-js'

// Use the matching URL and publishable (browser-safe) key from the build environment
// when configured. The fallback keeps the existing demo project usable locally.
// Never put a Supabase service_role/secret key in this client-side file.
const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://wflzuzviubzsamlhjirr.supabase.co'
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_trMDAU6wcwnq4Pu_0jsWQw_vSxk01Br'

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
