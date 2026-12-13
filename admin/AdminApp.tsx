import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { supabase, isSupabaseConfigured } from '../src/supabaseClient'
import { Activity, ArrowLeft, CheckCircle2, ChevronRight, CircleAlert, CloudUpload, Code2, FileCode2, GitPullRequest, KeyRound, LoaderCircle, LogOut, RefreshCw, ShieldCheck, TerminalSquare } from 'lucide-react'

type FileItem = { path: string; sha?: string; size?: number }
type ApiResult = { ok?: boolean; error?: string; message?: string; configured?: boolean; files?: FileItem[]; path?: string; content?: string; branch?: string; number?: number; html_url?: string; checks?: {name:string;status:string;conclusion:string|null}[] }
const FN = 'github-admin'
const enc = (s: string) => new TextEncoder().encode(s)
const bytesToBase64 = (bytes: Uint8Array) => { let binary=''; for (const b of bytes) binary += String.fromCharCode(b); return btoa(binary) }

export default function AdminApp() {
  const [session, setSession] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [configured, setConfigured] = useState<boolean | null>(null)
  const [files, setFiles] = useState<FileItem[]>([])
  const [filter, setFilter] = useState('')
  const [selectedPath, setSelectedPath] = useState('')
  const [content, setContent] = useState('')
  const [branch, setBranch] = useState(sessionStorage.getItem('tcp-admin-branch') || '')
  const [pr, setPr] = useState<{number:number;url:string}|null>(() => {
    try { const raw=sessionStorage.getItem('tcp-admin-pr'); return raw ? JSON.parse(raw) : null } catch { return null }
  })
  const [dirty, setDirty] = useState(false)

  const api = useCallback(async (action: string, payload: Record<string, unknown> = {}): Promise<ApiResult> => {
    const { data } = await supabase.auth.getSession()
    if (!data.session?.access_token) throw new Error('Please sign in again.')
    const { data: result, error: invokeError } = await supabase.functions.invoke(FN, {
      body: { action, ...payload },
      headers: { Authorization: 'Bearer ' + data.session.access_token },
    })
    if (invokeError) throw new Error(invokeError.message || 'Admin backend request failed.')
    if (result?.error) throw new Error(result.error)
    return result as ApiResult
  }, [])

  const refreshFiles = useCallback(async () => {
    const r = await api('list_files', { branch })
    setFiles(r.files || [])
  }, [api, branch])

  const loadProfile = useCallback(async (s: any) => {
    if (!s?.user?.id) { setProfile(null); return }
    const { data, error: profileError } = await supabase.from('profiles')
      .select('id,full_name,role,is_approved').eq('id', s.user.id).maybeSingle()
    if (profileError) throw profileError
    if (!data || data.role !== 'admin' || data.is_approved !== true) throw new Error('This page is limited to approved administrator accounts.')
    setProfile(data)
  }, [])

  useEffect(() => {
    let alive = true
    void (async () => {
      try {
        const { data } = await supabase.auth.getSession()
        if (!alive) return
        setSession(data.session)
        if (data.session) await loadProfile(data.session)
      } catch (e) { if (alive) setError(e instanceof Error ? e.message : 'Unable to verify administrator.') }
      finally { if (alive) setLoading(false) }
    })()
    const { data: listener } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s)
      if (!s) { setProfile(null); setLoading(false) }
      else { void loadProfile(s).catch(e => setError(e instanceof Error ? e.message : 'Administrator verification failed.')) }
    })
    return () => { alive = false; listener.subscription.unsubscribe() }
  }, [loadProfile])

  useEffect(() => {
    if (!profile) return
    void api('status').then(r => setConfigured(r.configured === true)).catch(e => { setConfigured(false); setError(e instanceof Error ? e.message : 'Backend status unavailable.') })
    void refreshFiles().catch(e => setError(e instanceof Error ? e.message : 'Could not load source files.'))
  }, [profile, api, refreshFiles])

  const visibleFiles = useMemo(() => files.filter(f => f.path.toLowerCase().includes(filter.toLowerCase())), [files, filter])

  const openFile = async (path: string) => {
    setBusy(true); setError(''); setNotice('')
    try {
      const r = await api('get_file', { path, branch })
      setSelectedPath(path); setContent(r.content || ''); setDirty(false)
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not open file.') }
    finally { setBusy(false) }
  }

  const newDraft = async () => {
    setBusy(true); setError(''); setNotice('')
    try {
      const r = await api('create_draft')
      if (!r.branch) throw new Error('The server did not return a draft branch.')
      setBranch(r.branch); sessionStorage.setItem('tcp-admin-branch', r.branch)
      setPr(null); sessionStorage.removeItem('tcp-admin-pr')
      setNotice('Draft workspace created. Your changes will not be live until you preview and publish.')
      await refreshFiles()
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not create draft.') }
    finally { setBusy(false) }
  }

  const saveFile = async () => {
    if (!branch || !selectedPath) return setError('Create a draft workspace and choose a file first.')
    if (!window.confirm('Save this file to the draft branch? The live website will not change yet.')) return
    setBusy(true); setError(''); setNotice('')
    try {
      await api('save_file', { branch, path: selectedPath, content })
      setDirty(false); setNotice('Saved to draft branch. Next, create a preview pull request.')
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save draft.') }
    finally { setBusy(false) }
  }

  const createPreview = async () => {
    if (!branch) return setError('Create a draft workspace first.')
    if (dirty) return setError('Save your unsaved editor changes before creating a preview.')
    if (!window.confirm('Create a preview request for review and automated build checks? This does not publish to the live site.')) return
    setBusy(true); setError(''); setNotice('')
    try {
      const r = await api('create_preview', { branch })
      if (!r.number || !r.html_url) throw new Error('Preview request could not be created.')
      const next = { number: r.number, url: r.html_url }
      setPr(next); sessionStorage.setItem('tcp-admin-pr', JSON.stringify(next))
      setNotice('Preview request created. Review the changes and wait for build checks before publishing.')
      window.open(r.html_url, '_blank', 'noopener,noreferrer')
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not create preview.') }
    finally { setBusy(false) }
  }

  const publish = async () => {
    if (!pr) return setError('Create a preview request before publishing.')
    if (!window.confirm('PUBLISH TO LIVE WEBSITE? This merges the reviewed changes into main and starts the live deployment.')) return
    setBusy(true); setError(''); setNotice('')
    try {
      const r = await api('publish', { pull_number: pr.number })
      setNotice(r.message || 'Publish request accepted. Check deployment status before using the live site.')
    } catch (e) { setError(e instanceof Error ? e.message : 'Publish was blocked.') }
    finally { setBusy(false) }
  }

  const signIn = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setError('')
    try {
      if (!isSupabaseConfigured) throw new Error('Supabase is not configured.')
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (authError) throw authError
      await loadProfile(data.session)
      setSession(data.session); setPassword('')
    } catch (e) { setError(e instanceof Error ? e.message : 'Sign-in failed.') }
    finally { setBusy(false); setLoading(false) }
  }

  const signOut = async () => { await supabase.auth.signOut(); sessionStorage.removeItem('tcp-admin-branch'); sessionStorage.removeItem('tcp-admin-pr'); setBranch(''); setPr(null); setProfile(null); setSession(null) }

  if (loading) return <main className="admin-center"><LoaderCircle className="spin" size={28}/> Checking secure session…</main>
  if (!session || !profile) return <main className="admin-login"><div className="admin-login-card"><div className="admin-mark"><ShieldCheck size={28}/></div><p className="eyebrow">THANE CITY POLICE</p><h1>Website Control Center</h1><p className="muted">Restricted administrator access. Use your existing approved portal account.</p><form onSubmit={signIn}><label>Email<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="primary" disabled={busy}>{busy?'Signing in…':'Sign in securely'}</button></form>{error&&<p className="error" role="alert">{error}</p>}<a href={import.meta.env.BASE_URL}>← Return to portal</a></div></main>

  return <main className="admin-shell">
    <header className="admin-top"><a className="brand" href={import.meta.env.BASE_URL}><span className="admin-mark"><ShieldCheck size={22}/></span><span><b>THANE CITY POLICE</b><small>WEBSITE CONTROL CENTER</small></span></a><div className="top-actions"><span className="identity">{profile.full_name || session.user.email}</span><button className="quiet" onClick={()=>void signOut()}><LogOut size={16}/> Sign out</button></div></header>
    <section className="hero"><div><p className="eyebrow">ADMINISTRATION / PUBLISHING</p><h1>Manage your website.</h1><p className="muted">Edit source files in an isolated draft, preview the changes, then explicitly publish after automated checks pass.</p></div><div className="hero-chip"><ShieldCheck size={18}/> Approved admin</div></section>
    {(error||notice)&&<div className={error?'banner error':'banner success'} role="status">{error?<CircleAlert size={18}/>:<CheckCircle2 size={18}/>}<span>{error||notice}</span><button onClick={()=>{setError('');setNotice('')}} aria-label="Dismiss">×</button></div>}
    <div className="status-grid"><article className="status-card"><span>Admin backend</span><b>{configured===null?'Checking…':configured?'Connected':'Setup required'}</b><small>{configured?'Server-side GitHub integration available':'GitHub App secrets and Edge Function deployment required'}</small></article><article className="status-card"><span>Draft workspace</span><b>{branch?branch:'Not created'}</b><small>Draft edits do not change the live site.</small></article><article className="status-card"><span>Publish gate</span><b>Preview + build checks</b><small>Publish is blocked unless required checks pass.</small></article></div>
    {configured===false&&<section className="setup panel"><h2><KeyRound size={19}/> One-time backend setup required</h2><p>This interface deliberately does not store a GitHub token in your browser. An administrator must register a GitHub App for this repository, add its App ID, installation ID and private key as Supabase Edge Function secrets, and deploy the <code>github-admin</code> function. Until those secrets are configured, editing and publishing actions remain unavailable.</p><p>Required GitHub App permissions: Contents (read/write), Pull requests (read/write), Checks (read), Metadata (read). Restrict installation to <code>Sairaj059109/thane-city-police-portal</code>.</p></section>}
    <section className="workspace">
      <aside className="panel file-panel"><div className="panel-title"><div><FileCode2 size={19}/><h2>Source files</h2></div><button className="icon-button" onClick={()=>void refreshFiles()} disabled={busy} aria-label="Refresh files"><RefreshCw size={16}/></button></div><input className="search" placeholder="Filter files…" value={filter} onChange={e=>setFilter(e.target.value)}/><button className="primary full" onClick={()=>void newDraft()} disabled={busy||configured===false}><Code2 size={16}/> New draft workspace</button><div className="file-list">{visibleFiles.map(f=><button className={selectedPath===f.path?'file active':'file'} key={f.path} onClick={()=>void openFile(f.path)} disabled={busy}><FileCode2 size={15}/><span>{f.path}</span><ChevronRight size={14}/></button>)}{!visibleFiles.length&&<p className="muted small">No files found.</p>}</div><p className="small muted">Protected files such as secrets, dependencies, database migrations and deployment workflows are not editable here.</p></aside>
      <section className="panel editor-panel"><div className="panel-title"><div><TerminalSquare size={19}/><h2>{selectedPath||'Code editor'}</h2></div><span className={dirty?'dirty-pill':'clean-pill'}>{dirty?'Unsaved changes':'Draft editor'}</span></div><p className="muted small">Code changes are written only to your draft branch. Review the diff in GitHub before publishing.</p><textarea className="code-editor" spellCheck={false} value={content} onChange={e=>{setContent(e.target.value);setDirty(true)}} placeholder="Choose a source file to edit…" disabled={!selectedPath||busy} aria-label="Source code editor"/><div className="editor-actions"><button className="secondary" onClick={()=>selectedPath&&void openFile(selectedPath)} disabled={!selectedPath||busy}><RefreshCw size={15}/> Reload file</button><button className="primary" onClick={()=>void saveFile()} disabled={!selectedPath||!branch||!dirty||busy||configured===false}><CloudUpload size={16}/> Save draft</button></div><div className="divider"/><div className="publish-row"><div><h3><GitPullRequest size={18}/> Preview and publish</h3><p className="muted small">{pr?<>Preview PR #{pr.number} · <a href={pr.url} target="_blank" rel="noreferrer">Review changes on GitHub ↗</a></>:'Create a pull request to run the build checks and inspect the changes.'}</p></div><div className="publish-actions"><button className="secondary" onClick={()=>void createPreview()} disabled={!branch||dirty||busy||configured===false}><Activity size={16}/> Preview</button><button className="publish" onClick={()=>void publish()} disabled={!pr||busy||configured===false}><CloudUpload size={16}/> Publish live</button></div></div></section>
    </section>
    <footer>Keep sensitive police or personal records out of code edits. The control center changes website source only; it does not grant direct access to operational data.</footer>
  </main>
}
