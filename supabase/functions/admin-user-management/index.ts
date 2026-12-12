import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

// Supabase now provides named publishable/secret keys as JSON dictionaries.
// Keep legacy fallbacks so existing projects continue working during migration.
const getNamedKey = (newEnvName: string, legacyEnvName: string): string | null => {
  const raw = Deno.env.get(newEnvName)
  if (raw) {
    try {
      const keys = JSON.parse(raw) as Record<string, unknown>
      if (typeof keys.default === 'string' && keys.default.length > 0) return keys.default
    } catch {
      // Fall through to the legacy key if the new variable is not valid JSON.
    }
  }
  return Deno.env.get(legacyEnvName) || null
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  const url = Deno.env.get('SUPABASE_URL')
  const serviceKey = getNamedKey('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY')
  const publishableKey = getNamedKey('SUPABASE_PUBLISHABLE_KEYS', 'SUPABASE_ANON_KEY')
  const authHeader = req.headers.get('Authorization')
  if (!url || !serviceKey || !publishableKey || !authHeader) {
    return json({ error: 'Server configuration or sign-in is missing. Check that Supabase Edge Functions provide the project keys.' }, 500)
  }

  const callerClient = createClient(url, publishableKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { data: authData, error: authError } = await callerClient.auth.getUser()
  if (authError || !authData.user) return json({ error: 'Sign in is required.' }, 401)

  const adminClient = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { data: callerProfile, error: profileError } = await adminClient
    .from('profiles')
    .select('id, role, is_approved')
    .eq('id', authData.user.id)
    .maybeSingle()

  if (profileError) {
    // Log the database error without logging credentials or access tokens.
    console.error('Admin profile lookup failed:', {
      code: profileError.code,
      message: profileError.message,
      userId: authData.user.id,
    })
    return json({ error: 'Could not verify your administrator profile. Check the Edge Function logs for "Admin profile lookup failed".' }, 500)
  }

  if (!callerProfile) {
    console.warn('Admin profile row not found for authenticated user:', authData.user.id)
    return json({ error: 'No profiles row was found for the currently signed-in account. Sign in with the account linked to your admin profile.' }, 403)
  }

  if (callerProfile.role !== 'admin' || callerProfile.is_approved !== true) {
    console.warn('Signed-in user is not an approved admin:', {
      userId: authData.user.id,
      role: callerProfile.role,
      isApproved: callerProfile.is_approved,
    })
    return json({ error: 'The signed-in account is not an approved administrator. Verify the role and approval for this account.' }, 403)
  }

  let input: Record<string, unknown>
  try { input = await req.json() } catch { return json({ error: 'Invalid JSON body.' }, 400) }
  const action = input.action
  const password = typeof input.password === 'string' ? input.password : ''
  if (password.length < 12 || password.length > 128) {
    return json({ error: 'Password must be between 12 and 128 characters.' }, 400)
  }

  if (action === 'create_user') {
    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : ''
    const fullName = typeof input.full_name === 'string' ? input.full_name.trim() : ''
    const rank = typeof input.rank === 'string' ? input.rank.trim() : ''
    const station = typeof input.police_station === 'string' ? input.police_station.trim() : ''
    const role = input.role === 'admin' ? 'admin' : input.role === 'officer' ? 'officer' : null
    if (!/^\S+@\S+\.\S+$/.test(email) || !fullName || fullName.length > 120 ||
        !rank || rank.length > 100 || !station || station.length > 160 || !role) {
      return json({ error: 'Provide a valid email, name, rank, office/station, and role.' }, 400)
    }

    const { data: created, error: createError } = await adminClient.auth.admin.createUser({
      email, password, email_confirm: true,
      user_metadata: { full_name: fullName },
    })
    if (createError || !created.user) return json({ error: createError?.message ?? 'Could not create account.' }, 400)

    const { error: insertError } = await adminClient.from('profiles').insert({
      id: created.user.id,
      full_name: fullName,
      rank,
      police_station: station,
      role,
      is_approved: input.is_approved === true,
      buckle_or_sevarth_id: null,
    })
    if (insertError) {
      await adminClient.auth.admin.deleteUser(created.user.id)
      return json({ error: 'Account profile could not be created. Check the existing profiles schema and required fields.' }, 500)
    }
    return json({ message: 'Account created. Share the initial password securely and ask the user to change it after signing in.', user_id: created.user.id })
  }

  if (action === 'set_password') {
    const userId = typeof input.user_id === 'string' ? input.user_id : ''
    if (!userId || userId === authData.user.id) return json({ error: 'Select another valid user; self-password changes are not handled here.' }, 400)
    const { data: target, error: targetError } = await adminClient.auth.admin.getUserById(userId)
    if (targetError || !target.user) return json({ error: 'User account was not found.' }, 404)
    const { error: updateError } = await adminClient.auth.admin.updateUserById(userId, { password })
    if (updateError) return json({ error: updateError.message }, 400)
    return json({ message: 'Password updated. Notify the user securely; do not send passwords in public messages.' })
  }

  return json({ error: 'Unsupported action.' }, 400)
})
