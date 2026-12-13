import { useEffect, useMemo, useState, type FormEvent, type CSSProperties } from 'react'
import { Activity, BellRing, CalendarClock, CheckCircle2, ClipboardList, Download, FileText, GraduationCap, Headset, RefreshCw, Search, Send, ShieldCheck, Users, Printer, Trash2 } from 'lucide-react'
import { supabase, type OfficerProfile } from './supabaseClient'

type Category = 'duty_roster' | 'correspondence' | 'personnel_training' | 'circular' | 'helpdesk' | 'attendance' | 'daily_activity' | 'knowledge' | 'reminder'
type WorkItem = {
  id: string; category: Category; title: string; details: string; station: string
  assigned_to: string | null; due_at: string | null; status: string; priority: string
  created_by: string; created_at: string; metadata: Record<string, unknown> | null
}
type Props = { profile: OfficerProfile; isMr: boolean }
const categories: { key: Category; en: string; mr: string }[] = [
  { key: 'duty_roster', en: 'Duty roster', mr: 'ड्युटी रोस्टर' },
  { key: 'correspondence', en: 'Inward / outward correspondence', mr: 'आवक / जावक पत्रव्यवहार' },
  { key: 'personnel_training', en: 'Personnel & training', mr: 'कर्मचारी व प्रशिक्षण' },
  { key: 'circular', en: 'Circulars & acknowledgements', mr: 'परिपत्रके व पोच' },
  { key: 'helpdesk', en: 'IT helpdesk', mr: 'आयटी मदत केंद्र' },
  { key: 'attendance', en: 'Attendance & roll call', mr: 'हजेरी व रोल कॉल' },
  { key: 'daily_activity', en: 'Daily activity register', mr: 'दैनंदिन कामकाज नोंद' },
  { key: 'knowledge', en: 'Training & knowledge centre', mr: 'प्रशिक्षण व ज्ञान केंद्र' },
  { key: 'reminder', en: 'Deadlines & reminders', mr: 'मुदती व स्मरणपत्रे' },
]
const statusOptions = ['Open', 'In progress', 'Completed', 'Acknowledged', 'Cancelled']
const priorityOptions = ['Low', 'Normal', 'High', 'Urgent']
const labels: Record<string, { en: string; mr: string }> = {
  dashboard: { en: 'Command & operations dashboard', mr: 'कमांड व कार्यसंचालन डॅशबोर्ड' },
  new: { en: 'Create record', mr: 'नोंद तयार करा' },
  title: { en: 'Title / reference number', mr: 'शीर्षक / संदर्भ क्रमांक' },
  details: { en: 'Details (do not enter confidential case data)', mr: 'तपशील (गोपनीय गुन्हा माहिती भरू नका)' },
  category: { en: 'Module', mr: 'विभाग' },
  due: { en: 'Deadline', mr: 'अंतिम मुदत' },
  priority: { en: 'Priority', mr: 'प्राधान्य' },
  save: { en: 'Save record', mr: 'नोंद जतन करा' },
  search: { en: 'Search this station’s records…', mr: 'या पोलीस ठाण्याच्या नोंदी शोधा…' },
}
const tr = (key: string, mr: boolean) => labels[key]?.[mr ? 'mr' : 'en'] ?? key

export default function PersonnelOperationsSuite({ profile, isMr }: Props) {
  const [items, setItems] = useState<WorkItem[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [category, setCategory] = useState<Category | 'all'>('all')
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [details, setDetails] = useState('')
  const [dueAt, setDueAt] = useState('')
  const [priority, setPriority] = useState('Normal')
  const [itemCategory, setItemCategory] = useState<Category>('correspondence')
  const [assignedTo, setAssignedTo] = useState('')
  const isAdmin = profile.role === 'admin'

  const load = async () => {
    setLoading(true); setError('')
    const { data, error: loadError } = await supabase.from('portal_work_items')
      .select('id,category,title,details,station,assigned_to,due_at,status,priority,created_by,created_at,metadata')
      .order('created_at', { ascending: false }).limit(500)
    if (loadError) {
      setError(loadError.message.includes('portal_work_items')
        ? (isMr ? 'नवीन मॉड्यूल डेटाबेसमध्ये अजून सेटअप केलेले नाही. रिपॉझिटरीतील SQL migration प्रशासकाने Supabase मध्ये लागू करणे आवश्यक आहे.' : 'The module database is not set up yet. An administrator must apply the SQL migration from the repository in Supabase.')
        : loadError.message)
      setItems([])
    } else setItems((data ?? []) as WorkItem[])
    setLoading(false)
  }
  useEffect(() => { void load() }, [])

  const filtered = useMemo(() => items.filter(item =>
    (category === 'all' || item.category === category) &&
    `${item.title} ${item.details} ${item.station} ${item.status}`.toLowerCase().includes(search.toLowerCase())
  ), [items, category, search])
  const overdue = items.filter(item => item.due_at && new Date(item.due_at).getTime() < Date.now() && !['Completed', 'Acknowledged', 'Cancelled'].includes(item.status)).length
  const openCount = items.filter(item => ['Open', 'In progress'].includes(item.status)).length
  const completedCount = items.filter(item => ['Completed', 'Acknowledged'].includes(item.status)).length

  const save = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setError(''); setNotice('')
    const { data: auth } = await supabase.auth.getUser()
    if (!auth.user || auth.user.id !== profile.id) { setBusy(false); setError(isMr ? 'सत्र पडताळता आले नाही. पुन्हा लॉगिन करा.' : 'Session verification failed. Please sign in again.'); return }
    const { error: saveError } = await supabase.from('portal_work_items').insert({
      category: itemCategory, title: title.trim(), details: details.trim(), station: profile.police_station,
      assigned_to: isAdmin ? (assignedTo.trim() || null) : null, due_at: dueAt ? new Date(dueAt).toISOString() : null,
      priority, status: 'Open', created_by: auth.user.id, metadata: {}
    })
    setBusy(false)
    if (saveError) { setError(saveError.message); return }
    setTitle(''); setDetails(''); setDueAt(''); setAssignedTo(''); setShowForm(false)
    setNotice(isMr ? 'नोंद यशस्वीरित्या जतन झाली.' : 'Record saved successfully.')
    await load()
  }

  const updateStatus = async (item: WorkItem, next: string) => {
    setBusy(true); setError(''); setNotice('')
    const { error: updateError } = await supabase.from('portal_work_items').update({ status: next }).eq('id', item.id)
    setBusy(false)
    if (updateError) setError(updateError.message)
    else { setNotice(isMr ? 'स्थिती अद्ययावत झाली.' : 'Status updated.'); await load() }
  }

  const deleteItem = async (item: WorkItem) => {
    if (!isAdmin && item.created_by !== profile.id) return
    const confirmed = window.confirm(isMr
      ? `“${item.title}” ही नोंद कायमची हटवायची आहे का?`
      : `Permanently delete “${item.title}”?`)
    if (!confirmed) return
    setBusy(true); setError(''); setNotice('')
    const { data: auth } = await supabase.auth.getUser()
    if (!auth.user || auth.user.id !== profile.id) {
      setBusy(false)
      setError(isMr ? 'सत्र पडताळता आले नाही. पुन्हा लॉगिन करा.' : 'Session verification failed. Please sign in again.')
      return
    }
    const { error: deleteError } = await supabase.from('portal_work_items').delete().eq('id', item.id)
    setBusy(false)
    if (deleteError) setError(deleteError.message)
    else {
      setItems(current => current.filter(existing => existing.id !== item.id))
      setNotice(isMr ? 'नोंद हटवली.' : 'Record deleted.')
    }
  }

  const acknowledge = async (item: WorkItem) => {
    setBusy(true); setError(''); setNotice('')
    const { data: auth } = await supabase.auth.getUser()
    if (!auth.user) { setBusy(false); setError(isMr ? 'पुन्हा लॉगिन करा.' : 'Please sign in again.'); return }
    const { error: ackError } = await supabase.from('portal_work_item_acknowledgements').upsert(
      { item_id: item.id, user_id: auth.user.id }, { onConflict: 'item_id,user_id' }
    )
    setBusy(false)
    if (ackError) setError(ackError.message)
    else setNotice(isMr ? 'पोच नोंदवली.' : 'Acknowledgement recorded.')
  }

  const exportCsv = () => {
    const fields = ['category','title','details','station','status','priority','due_at','created_at']
    const csv = [fields.join(','), ...filtered.map(item => fields.map(key => {
      const value = String((item as unknown as Record<string, unknown>)[key] ?? '')
      return '"' + value.replace(/"/g, '""') + '"'
    }).join(','))].join('\r\n')
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob); const a = document.createElement('a')
    a.href = url; a.download = 'thane-portal-report.csv'; a.click(); URL.revokeObjectURL(url)
  }

  const fieldStyle: CSSProperties = { display: 'block', width: '100%', margin: '5px 0 12px', padding: 10, border: '1px solid var(--line)', borderRadius: 8, background: 'var(--panel)', color: 'var(--text)' }
  const categoryName = (key: Category) => categories.find(c => c.key === key)?.[isMr ? 'mr' : 'en'] ?? key

  return <div className="page-stack personnel-suite">
    <section className="panel" style={{ padding: 18 }}>
      <div className="panel-heading">
        <div><div className="eyebrow"><span className="eyebrow-dot"/>{isMr ? 'एकत्रित प्रशासकीय कार्यक्षेत्र' : 'UNIFIED ADMINISTRATIVE WORKSPACE'}</div><h2>{tr('dashboard', isMr)}</h2><p>{isMr ? 'प्रशासकीय नोंदी, कामे, मुदती व स्टेशन-स्तरीय पाठपुरावा.' : 'Administrative records, tasks, deadlines and station-level follow-up.'}</p></div>
        <div className="head-actions"><button className="outline-button small" onClick={() => void load()} disabled={loading}><RefreshCw size={14}/>{isMr ? 'रीफ्रेश' : 'Refresh'}</button><button className="primary-button" onClick={() => setShowForm(v => !v)}>{isMr ? ' + नवीन नोंद' : '+ New record'}</button></div>
      </div>
      <div className="content-grid suite-metrics">
        <div className="metric-card"><Activity size={18}/><span>{isMr ? 'एकूण नोंदी' : 'Total records'}</span><strong>{items.length}</strong></div>
        <div className="metric-card"><ClipboardList size={18}/><span>{isMr ? 'प्रलंबित कामे' : 'Open items'}</span><strong>{openCount}</strong></div>
        <div className="metric-card"><CalendarClock size={18}/><span>{isMr ? 'मुदत संपलेली' : 'Overdue'}</span><strong>{overdue}</strong></div>
        <div className="metric-card"><CheckCircle2 size={18}/><span>{isMr ? 'पूर्ण / पोच' : 'Completed / acknowledged'}</span><strong>{completedCount}</strong></div>
      </div>
      <div className="suite-shortcuts">
        {[
          {icon: ClipboardList, key: 'duty_roster', en: 'Duty roster', mr: 'ड्युटी'},
          {icon: FileText, key: 'correspondence', en: 'Correspondence', mr: 'पत्रव्यवहार'},
          {icon: BellRing, key: 'circular', en: 'Circulars', mr: 'परिपत्रके'},
          {icon: Headset, key: 'helpdesk', en: 'IT helpdesk', mr: 'मदत केंद्र'},
          {icon: Users, key: 'attendance', en: 'Attendance', mr: 'हजेरी'},
          {icon: GraduationCap, key: 'knowledge', en: 'Training', mr: 'प्रशिक्षण'},
          {icon: Activity, key: 'daily_activity', en: 'Daily register', mr: 'दैनंदिन नोंद'},
          {icon: CalendarClock, key: 'reminder', en: 'Reminders', mr: 'स्मरणपत्रे'}
        ].map(tile => { const Icon = tile.icon; return <button key={tile.key} className={`suite-shortcut ${category === tile.key ? 'active' : ''}`} onClick={() => setCategory(tile.key as Category)}><Icon size={17}/><span>{isMr ? tile.mr : tile.en}</span></button> })}
      </div>
      {showForm && <form onSubmit={e => void save(e)} className="suite-form">
        <h3>{tr('new', isMr)}</h3>
        <div className="content-grid">
          <label>{tr('category', isMr)}<select value={itemCategory} onChange={e => setItemCategory(e.target.value as Category)} style={fieldStyle}>{categories.map(c => <option key={c.key} value={c.key}>{isMr ? c.mr : c.en}</option>)}</select></label>
          <label>{tr('title', isMr)}<input required maxLength={160} value={title} onChange={e => setTitle(e.target.value)} style={fieldStyle}/></label>
        </div>
        <label>{tr('details', isMr)}<textarea maxLength={2000} rows={3} value={details} onChange={e => setDetails(e.target.value)} style={fieldStyle}/></label>
        <div className="content-grid">
          <label>{tr('due', isMr)}<input type="datetime-local" value={dueAt} onChange={e => setDueAt(e.target.value)} style={fieldStyle}/></label>
          <label>{tr('priority', isMr)}<select value={priority} onChange={e => setPriority(e.target.value)} style={fieldStyle}>{priorityOptions.map(p => <option key={p}>{p}</option>)}</select></label>
        </div>
        {isAdmin && <label>{isMr ? 'Assigned officer user ID (optional)' : 'Assigned officer user ID (optional)'}<input value={assignedTo} onChange={e => setAssignedTo(e.target.value)} placeholder="UUID" style={fieldStyle}/></label>}
        <p className="fine-print">{isMr ? 'फक्त अधिकृत प्रशासकीय माहिती भरा. गोपनीय तपास, वैयक्तिक किंवा संवेदनशील ऑपरेशनल माहिती येथे नोंदवू नका.' : 'Enter administrative information only. Do not store confidential investigation, personal or sensitive operational data here.'}</p>
        <div className="profile-modal-actions"><button type="button" className="outline-button" onClick={() => setShowForm(false)}>{isMr ? 'रद्द करा' : 'Cancel'}</button><button className="primary-button" disabled={busy}>{busy ? (isMr ? 'जतन होत आहे…' : 'Saving…') : tr('save', isMr)}</button></div>
      </form>}
      {error && <div className="integration-warning" role="alert"><ShieldCheck size={18}/><div><strong>{isMr ? 'कारवाई आवश्यक / त्रुटी' : 'Action required / error'}</strong><p>{error}</p></div></div>}
      {notice && <p className="notice-inline" role="status"><CheckCircle2 size={16}/>{notice}</p>}
    </section>

    <section className="panel" style={{ padding: 18 }}>
      <div className="panel-heading"><div><h2>{isMr ? 'नोंदी व अहवाल' : 'Records & reports'}</h2><p>{isMr ? 'भूमिका व स्टेशननुसार प्रवेश-नियंत्रित नोंदी.' : 'Access-controlled records scoped by role and station.'}</p></div><div className="head-actions"><button className="outline-button small" onClick={exportCsv} disabled={!filtered.length}><Download size={14}/>{isMr ? 'CSV निर्यात' : 'Export CSV'}</button><button className="outline-button small" onClick={() => window.print()}><Printer size={14}/>{isMr ? 'प्रिंट / PDF' : 'Print / PDF'}</button></div></div>
      <div className="suite-filters">
        <label className="suite-search"><Search size={16}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder={tr('search', isMr)}/></label>
        <select value={category} onChange={e => setCategory(e.target.value as Category | 'all')} style={{...fieldStyle, width: 'auto', minWidth: 220, margin: 0}}><option value="all">{isMr ? 'सर्व विभाग' : 'All modules'}</option>{categories.map(c => <option key={c.key} value={c.key}>{isMr ? c.mr : c.en}</option>)}</select>
      </div>
      {loading ? <p>{isMr ? 'लोड होत आहे…' : 'Loading records…'}</p> : !filtered.length ? <div className="empty-state"><ClipboardList size={28}/><p>{isMr ? 'नोंदी नाहीत. नवीन प्रशासकीय नोंद तयार करा.' : 'No records yet. Create an administrative record to get started.'}</p></div> : <div className="suite-record-list">
        {filtered.map(item => <article className="suite-record" key={item.id}>
          <div className="suite-record-main"><div className="suite-record-tags"><span className="demo-chip">{categoryName(item.category)}</span><span className={`suite-priority priority-${item.priority.toLowerCase()}`}>{item.priority}</span><span className="fine-print">{item.station}</span></div><h3>{item.title}</h3>{item.details && <p>{item.details}</p>}<small>{isMr ? 'नोंद तारीख' : 'Created'}: {new Date(item.created_at).toLocaleString(isMr ? 'mr-IN' : 'en-IN')}{item.due_at ? ` • ${isMr ? 'मुदत' : 'Due'}: ${new Date(item.due_at).toLocaleString(isMr ? 'mr-IN' : 'en-IN')}` : ''}</small></div>
          <div className="suite-record-actions"><span className={`suite-status status-${item.status.toLowerCase().replace(/\s+/g, '-')}`}>{item.status}</span><select aria-label={isMr ? 'स्थिती बदला' : 'Change status'} value={item.status} disabled={busy || (!isAdmin && item.created_by !== profile.id && item.assigned_to !== profile.id)} onChange={e => void updateStatus(item, e.target.value)}>{statusOptions.map(s => <option key={s}>{s}</option>)}</select>{item.category === 'circular' && item.created_by !== profile.id && <button className="outline-button small" disabled={busy} onClick={() => void acknowledge(item)}><CheckCircle2 size={14}/>{isMr ? 'पोच द्या' : 'Acknowledge'}</button>}{(isAdmin || item.created_by === profile.id) && <button className="outline-button small" disabled={busy} onClick={() => void deleteItem(item)} title={isMr ? 'नोंद हटवा' : 'Delete record'}><Trash2 size={14}/>{isMr ? 'हटवा' : 'Delete'}</button>}</div>
        </article>)}
      </div>}
      <p className="fine-print"><ShieldCheck size={13} style={{verticalAlign:'middle'}}/> {isMr ? 'आकडेवारी ही फक्त या मॉड्यूलमधील प्रत्यक्ष डेटावर आधारित आहे. वापरण्यापूर्वी अधिकृतता व विभागीय मंजुरी तपासा.' : 'Metrics are calculated only from records returned by the database. Verify department approval and access policies before operational use.'}</p>
    </section>
    <section className="panel suite-ai-note" style={{ padding: 18 }}>
      <div className="panel-heading"><div><h2>{isMr ? 'AI मसुदा सहाय्यकासाठी सुरक्षित कार्यप्रवाह' : 'AI drafting assistant — safe workflow'}</h2><p>{isMr ? 'मसुदा तयार करण्यासाठी खालील नमुना कॉपी करा आणि मंजूर AI साधनात वापरा.' : 'Use this template in an approved AI tool for drafting; verify all facts and legal references before issuing.'}</p></div><Send size={19}/></div>
      <p>{isMr ? '“खालील प्रशासकीय विषयासाठी मराठी व इंग्रजीत औपचारिक मसुदा तयार करा. कोणतेही तथ्य, कायदा किंवा संदर्भ क्रमांक बनवू नका. अपूर्ण माहिती [चौकोनी कंसात] दाखवा.”' : '“Draft a formal administrative note in Marathi and English for the topic below. Do not invent facts, laws, or reference numbers. Mark missing information in [square brackets].”'}</p>
      <button className="outline-button small" onClick={() => { void navigator.clipboard?.writeText(isMr ? 'खालील प्रशासकीय विषयासाठी मराठी व इंग्रजीत औपचारिक मसुदा तयार करा. कोणतेही तथ्य, कायदा किंवा संदर्भ क्रमांक बनवू नका. अपूर्ण माहिती [चौकोनी कंसात] दाखवा.' : 'Draft a formal administrative note in Marathi and English for the topic below. Do not invent facts, laws, or reference numbers. Mark missing information in [square brackets].'); setNotice(isMr ? 'मसुदा सूचना कॉपी केली.' : 'Drafting prompt copied.') }}><FileText size={14}/>{isMr ? 'मसुदा सूचना कॉपी करा' : 'Copy drafting prompt'}</button>
    </section>
  </div>
}
