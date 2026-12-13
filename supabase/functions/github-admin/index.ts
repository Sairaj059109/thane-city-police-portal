import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const allowedOrigin = 'https://sairaj059109.github.io'
const corsHeaders = {
  'Access-Control-Allow-Origin': allowedOrigin,
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
}
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
const owner = 'Sairaj059109'
const repo = 'thane-city-police-portal'
const apiBase = `https://api.github.com/repos/${owner}/${repo}`
const allowedPath = (p: string) => (p.startsWith('src/') || p.startsWith('admin/') || p.startsWith('public/')) && !p.split('/').some(part => part === '..' || part.startsWith('.env')) || p === 'index.html' || p === 'vite.config.ts'
const allowedBranch = (b: string) => /^admin\/draft-[a-z0-9-]{8,100}$/.test(b)
const getNamedKey = (newName: string, oldName: string) => {
  const raw = Deno.env.get(newName)
  if (raw) { try { const v = JSON.parse(raw); if (typeof v.default === 'string') return v.default } catch { /* use legacy key */ } }
  return Deno.env.get(oldName) || null
}
const base64 = (bytes: Uint8Array) => { let binary = ''; for (const b of bytes) binary += String.fromCharCode(b); return btoa(binary) }
const b64text = (value: string) => base64(new TextEncoder().encode(value))
const utf8 = (value: string) => new TextDecoder().decode(Uint8Array.from(atob(value.replace(/\s/g, '')), c => c.charCodeAt(0)))
const pemBytes = (pem: string) => Uint8Array.from(atob(pem.replace(/\\n/g, '\n').replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g, '')), c => c.charCodeAt(0))

async function githubToken() {
  const appId = Deno.env.get('GITHUB_APP_ID')
  const installationId = Deno.env.get('GITHUB_INSTALLATION_ID')
  const privateKey = Deno.env.get('GITHUB_APP_PRIVATE_KEY')
  if (!appId || !installationId || !privateKey) throw new Error('GitHub App is not configured. Add GITHUB_APP_ID, GITHUB_INSTALLATION_ID and GITHUB_APP_PRIVATE_KEY as Supabase Edge Function secrets.')
  const now = Math.floor(Date.now() / 1000)
  const header = b64text(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_')
  const payload = b64text(JSON.stringify({ iat: now - 30, exp: now + 540, iss: appId })).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_')
  const unsigned = header + '.' + payload
  const key = await crypto.subtle.importKey('pkcs8', pemBytes(privateKey), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign'])
  const signature = new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(unsigned)))
  const jwt = unsigned + '.' + base64(signature).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_')
  const response = await fetch(`https://api.github.com/app/installations/${installationId}/access_tokens`, {
    method: 'POST', headers: { Authorization: `Bearer ${jwt}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
    body: JSON.stringify({ repositories: [repo], permissions: { contents: 'write', pull_requests: 'write', checks: 'read', metadata: 'read' } }),
  })
  const data = await response.json()
  if (!response.ok || typeof data.token !== 'string') throw new Error('GitHub App token could not be issued. Verify the App installation and repository permissions.')
  return data.token as string
}
async function gh(token: string, path: string, init: RequestInit = {}) {
  const response = await fetch('https://api.github.com' + path, {
    ...init, headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': '2022-11-28', ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...(init.headers || {}) },
  })
  const data = response.status === 204 ? null : await response.json().catch(() => ({}))
  if (!response.ok) {
    const message = response.status === 404 ? 'GitHub resource not found or App permissions are missing.' : response.status === 409 ? 'GitHub reports a conflict. Refresh the draft and retry.' : `GitHub request failed (${response.status}).`
    throw new Error(message)
  }
  return data as any
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  const origin = req.headers.get('Origin')
  if (origin && origin !== allowedOrigin) return json({ error: 'Origin not allowed.' }, 403)
  const url = Deno.env.get('SUPABASE_URL')
  const publishable = getNamedKey('SUPABASE_PUBLISHABLE_KEYS', 'SUPABASE_ANON_KEY')
  const secret = getNamedKey('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY')
  const authorization = req.headers.get('Authorization')
  if (!url || !publishable || !secret || !authorization) return json({ error: 'Server authentication is not configured.' }, 500)
  const caller = createClient(url, publishable, { global: { headers: { Authorization: authorization } }, auth: { persistSession: false, autoRefreshToken: false } })
  const { data: auth, error: authError } = await caller.auth.getUser()
  if (authError || !auth.user) return json({ error: 'Sign in is required.' }, 401)
  const service = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } })
  const { data: profile, error: profileError } = await service.from('profiles').select('role,is_approved').eq('id', auth.user.id).maybeSingle()
  if (profileError || !profile || profile.role !== 'admin' || profile.is_approved !== true) return json({ error: 'Only an approved administrator can manage website source.' }, 403)
  let input: Record<string, unknown>
  try { input = await req.json() } catch { return json({ error: 'Invalid JSON body.' }, 400) }
  const action = input.action
  try {
    if (action === 'status') {
      const configured = Boolean(Deno.env.get('GITHUB_APP_ID') && Deno.env.get('GITHUB_INSTALLATION_ID') && Deno.env.get('GITHUB_APP_PRIVATE_KEY'))
      return json({ configured })
    }
    const token = await githubToken()
    if (action === 'list_files') {
      const branch = typeof input.branch === 'string' && allowedBranch(input.branch) ? input.branch : 'main'
      const tree = await gh(token, `/repos/${owner}/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`)
      const files = (tree.tree || []).filter((f: any) => f.type === 'blob' && allowedPath(String(f.path)) && Number(f.size || 0) <= 500000)
        .map((f: any) => ({ path: f.path, sha: f.sha, size: f.size })).slice(0, 500)
      return json({ files })
    }
    if (action === 'get_file') {
      const path = typeof input.path === 'string' ? input.path : ''
      const branch = typeof input.branch === 'string' && allowedBranch(input.branch) ? input.branch : 'main'
      if (!allowedPath(path)) return json({ error: 'This path is protected from browser-based editing.' }, 403)
      const f = await gh(token, `/repos/${owner}/${repo}/contents/${path.split('/').map(encodeURIComponent).join('/')}?ref=${encodeURIComponent(branch)}`)
      if (Array.isArray(f) || f.type !== 'file' || !f.content) return json({ error: 'File is not a readable text file.' }, 400)
      if (f.size > 500000) return json({ error: 'File is too large for the safe editor.' }, 413)
      return json({ path, content: utf8(f.content), sha: f.sha })
    }
    if (action === 'create_draft') {
      const ref = await gh(token, `/repos/${owner}/${repo}/git/ref/heads/main`)
      const branch = `admin/draft-${auth.user.id.slice(0,8)}-${Date.now().toString(36)}`
      await gh(token, `/repos/${owner}/${repo}/git/refs`, { method: 'POST', body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: ref.object.sha }) })
      return json({ branch })
    }
    if (action === 'save_file') {
      const branch = typeof input.branch === 'string' ? input.branch : ''
      const path = typeof input.path === 'string' ? input.path : ''
      const content = typeof input.content === 'string' ? input.content : null
      if (!allowedBranch(branch) || !branch.includes(auth.user.id.slice(0,8)) || !allowedPath(path)) return json({ error: 'Invalid draft branch or protected file path.' }, 403)
      if (content === null || content.length > 500000) return json({ error: 'File content is missing or exceeds the 500 KB limit.' }, 400)
      const encodedPath = path.split('/').map(encodeURIComponent).join('/')
      let sha: string | undefined
      try { const current = await gh(token, `/repos/${owner}/${repo}/contents/${encodedPath}?ref=${encodeURIComponent(branch)}`); sha = current.sha } catch { sha = undefined }
      await gh(token, `/repos/${owner}/${repo}/contents/${encodedPath}`, { method: 'PUT', body: JSON.stringify({ message: `admin draft: update ${path}`, branch, content: b64text(content), ...(sha ? { sha } : {}) }) })
      return json({ message: 'Saved to draft branch.' })
    }
    if (action === 'create_preview') {
      const branch = typeof input.branch === 'string' ? input.branch : ''
      if (!allowedBranch(branch) || !branch.includes(auth.user.id.slice(0,8))) return json({ error: 'Invalid draft branch.' }, 403)
      const existing = await gh(token, `/repos/${owner}/${repo}/pulls?state=open&head=${owner}:${encodeURIComponent(branch)}&base=main`)
      if (existing.length) return json({ number: existing[0].number, html_url: existing[0].html_url })
      const pr = await gh(token, `/repos/${owner}/${repo}/pulls`, { method: 'POST', body: JSON.stringify({ title: 'Website admin preview', head: branch, base: 'main', body: 'Created by the restricted Website Control Center. Review the complete diff and wait for the required build check before publishing.' }) })
      return json({ number: pr.number, html_url: pr.html_url })
    }
    if (action === 'publish') {
      const n = Number(input.pull_number)
      if (!Number.isInteger(n) || n <= 0) return json({ error: 'A valid preview pull request is required.' }, 400)
      const pr = await gh(token, `/repos/${owner}/${repo}/pulls/${n}`)
      if (pr.base?.ref !== 'main' || pr.state !== 'open' || !String(pr.head?.ref || '').startsWith(`admin/draft-${auth.user.id.slice(0,8)}-`)) return json({ error: 'This preview is not an open draft belonging to your account.' }, 403)
      const checks = await gh(token, `/repos/${owner}/${repo}/commits/${pr.head.sha}/check-runs`)
      const runs = checks.check_runs || []
      if (!runs.length || runs.some((c: any) => c.status !== 'completed' || c.conclusion !== 'success')) return json({ error: 'Publish blocked: the required build checks have not all passed. Open the preview pull request and wait for the checks to complete successfully.' }, 409)
      const merged = await gh(token, `/repos/${owner}/${repo}/pulls/${n}/merge`, { method: 'PUT', body: JSON.stringify({ merge_method: 'squash', sha: pr.head.sha }) })
      if (!merged.merged) return json({ error: 'GitHub did not merge the preview. The live site has not been updated.' }, 409)
      return json({ message: 'Changes merged successfully. The existing GitHub Pages workflow has been triggered; verify its deployment run before relying on the live website.' })
    }
    return json({ error: 'Unsupported action.' }, 400)
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Admin backend request failed.'
    return json({ error: message }, 500)
  }
})
