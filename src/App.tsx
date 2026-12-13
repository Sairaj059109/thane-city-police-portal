import { useEffect, useState, type FormEvent } from 'react'
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, BookOpen, BriefcaseBusiness, Camera, Save, UserRound, Sparkles, Zap, Bot, Cloud, BrainCircuit,
  CalendarClock, CheckCircle2, ChevronDown, ClipboardList, Database,
  ExternalLink, FileText, Fingerprint, FolderLock, Gavel, Home,
  Languages, LayoutDashboard, ListChecks, LockKeyhole, MapPinned, Menu, Settings,
  MessageSquareText, Plug, Scale, Search, Shield, ShieldCheck, Users, X
} from 'lucide-react'
import { supabase, isSupabaseConfigured, type OfficerProfile } from './supabaseClient'
import PersonnelOperationsSuite from './PersonnelOperationsSuite'

type Lang = 'en' | 'mr'
type PageKey =
  | 'dashboard' | 'complaints' | 'law' | 'topics' | 'cases' | 'ai'
  | 'registers' | 'personnel' | 'patrol' | 'courts'
  | 'documents' | 'leave' | 'tasks' | 'suite' | 'security' | 'integrations' | 'users' | 'admin'
type IconType = typeof Home

const nav: { key: PageKey; icon: IconType; en: string; mr: string; group: string }[] = [
  { key: 'dashboard', icon: LayoutDashboard, en: 'Overview', mr: 'आढावा', group: 'MAIN' },
  { key: 'complaints', icon: MessageSquareText, en: 'Complaints & FIR workflow', mr: 'तक्रारी व FIR कार्यप्रवाह', group: 'OPERATIONS' },
  { key: 'cases', icon: BriefcaseBusiness, en: 'Case & investigation', mr: 'गुन्हे व तपास', group: 'OPERATIONS' },
  { key: 'registers', icon: ClipboardList, en: 'Station registers', mr: 'पोलीस ठाणे नोंदवही', group: 'OPERATIONS' },
  { key: 'patrol', icon: MapPinned, en: 'Beat & patrol', mr: 'बीट व गस्त', group: 'OPERATIONS' },
  { key: 'personnel', icon: Users, en: 'Personnel & duty', mr: 'कर्मचारी व ड्युटी', group: 'OPERATIONS' },
  { key: 'courts', icon: Gavel, en: 'Courts & compliance', mr: 'न्यायालय व अनुपालन', group: 'OPERATIONS' },
  { key: 'law', icon: Scale, en: 'Law & case-law library', mr: 'कायदे व न्यायनिर्णय', group: 'INTELLIGENCE' },
  { key: 'ai', icon: Bot, en: 'AI Agent Centre', mr: 'AI एजंट केंद्र', group: 'INTELLIGENCE' },
  { key: 'topics', icon: FileText, en: 'Topic PDF Library', mr: 'विषयानुसार PDF संग्रह', group: 'INTELLIGENCE' },
  { key: 'documents', icon: FolderLock, en: 'Document vault', mr: 'दस्तऐवज संग्रह', group: 'ADMINISTRATION' },
  { key: 'leave', icon: CalendarClock, en: 'Leave management', mr: 'रजा व्यवस्थापन', group: 'ADMINISTRATION' },
  { key: 'tasks', icon: ListChecks, en: 'Tasks & deadlines', mr: 'कामे व मुदती', group: 'ADMINISTRATION' },
  { key: 'suite', icon: Activity, en: 'Personnel Operations Suite', mr: 'कर्मचारी कार्यसंचालन केंद्र', group: 'ADMINISTRATION' },
  { key: 'security', icon: ShieldCheck, en: 'Security & access', mr: 'सुरक्षा व प्रवेश', group: 'ADMINISTRATION' },
  { key: 'integrations', icon: Plug, en: 'Integration hub', mr: 'एकत्रीकरण केंद्र', group: 'ADMINISTRATION' },
  { key: 'users', icon: Users, en: 'User management', mr: 'वापरकर्ता व्यवस्थापन', group: 'ADMINISTRATION' },
  { key: 'admin', icon: Settings, en: 'Admin & audit', mr: 'प्रशासन व ऑडिट', group: 'ADMINISTRATION' }
]

const copy = {
  en: {
    badge: 'SUPABASE CONNECTED • LIVE WORKSPACE',
    search: 'Search modules, laws…',
    command: 'Command centre',
    goodMorning: 'Operations overview',
    overviewText: 'Unified workspace for station operations, legal research and task follow-up.',
    pending: 'Pending complaints',
    active: 'Active cases',
    deadlines: 'Upcoming deadlines',
    staff: 'Duty assignments',
    workload: 'Workload overview',
    status: 'Complaint status',
    recent: 'Recent activity',
    viewAll: 'View all',
    quick: 'Quick actions',
    newComplaint: 'Complaints & FIR desk',
    searchLaw: 'Search law library',
    draft: 'Investigation checklist',
    aiReview: 'Browse topic PDFs',
    notices: 'Operational notice',
    noticeText: 'Verify all statutory provisions, case law, and departmental procedures against official records.',
    open: 'Open module',
    signOut: 'Sign out',
    backDashboard: 'Back to overview',
    footer: 'Thane City Police Operations Portal • Supabase Authenticated Workspace'
  },
  mr: {
    badge: 'सुपाबेस जोडलेले • थेट कार्यक्षेत्र',
    search: 'मॉड्यूल, कायदे शोधा…',
    command: 'कमांड सेंटर',
    goodMorning: 'कार्यसंचालन आढावा',
    overviewText: 'पोलीस ठाण्याचे कामकाज, कायदेशीर संशोधन आणि कामांचा पाठपुरावा यासाठी एकत्रित कार्यक्षेत्र.',
    pending: 'प्रलंबित तक्रारी',
    active: 'सक्रिय प्रकरणे',
    deadlines: 'आगामी मुदती',
    staff: 'ड्युटी नेमणुका',
    workload: 'कामकाजाचा आढावा',
    status: 'तक्रारींची स्थिती',
    recent: 'अलीकडील हालचाली',
    viewAll: 'सर्व पहा',
    quick: 'जलद कृती',
    newComplaint: 'तक्रारी व FIR विभाग',
    searchLaw: 'कायदे शोधा',
    draft: 'तपास कामांची यादी',
    aiReview: 'विषयानुसार PDF पहा',
    notices: 'महत्त्वाची सूचना',
    noticeText: 'सर्व कायदेशीर कलमे, न्यायनिर्णय आणि कार्यपद्धती अधिकृत स्रोतांवरून तपासा.',
    open: 'मॉड्यूल उघडा',
    signOut: 'बाहेर पडा',
    backDashboard: 'आढाव्याकडे परत',
    footer: 'ठाणे शहर पोलीस कार्यसंचालन पोर्टल • सुपाबेस प्रमाणित कार्यक्षेत्र'
  }
}

const laws = [
  { title: 'Bharatiya Nyaya Sanhita, 2023 (BNS)', mr: 'भारतीय न्याय संहिता, २०२३', category: 'Central Act', description: 'Substantive criminal law. Search the official text and verify exact sections and amendments before use.', pdf: 'Bharatiya Nyaya Sanhita, 2023 (BNS).pdf' },
  { title: 'Bharatiya Nagarik Suraksha Sanhita, 2023 (BNSS)', mr: 'भारतीय नागरिक सुरक्षा संहिता, २०२३', category: 'Procedure', description: 'Criminal procedure framework. Confirm provisions, commencement and applicable rules.', pdf: 'Bharatiya Nagarik Suraksha Sanhita, 2023 (BNSS).pdf' },
  { title: 'Bharatiya Sakshya Adhiniyam, 2023 (BSA)', mr: 'भारतीय साक्ष्य अधिनियम, २०२३', category: 'Evidence', description: 'Evidence law framework including electronic records. Verify current statutory text.', pdf: 'Bharatiya Sakshya Adhiniyam, 2023 (BSA).pdf' },
  { title: 'Information Technology Act, 2000', mr: 'माहिती तंत्रज्ञान अधिनियम, २०००', category: 'Special Act', description: 'Electronic and cyber provisions; verify applicability against incident facts.', pdf: 'Information Technology Act, 2000.pdf' },
  { title: 'Protection of Children from Sexual Offences Act, 2012', mr: 'बालकांचे लैंगिक अपराधांपासून संरक्षण अधिनियम, २०१२', category: 'Special Act', description: 'Special legislation with mandatory protections and procedures. Consult official text.', pdf: 'Protection of Children from Sexual Offences AcT.pdf' },
  { title: 'Narcotic Drugs and Psychotropic Substances Act, 1985', mr: 'अमली पदार्थ व मनःप्रभावी पदार्थ अधिनियम, १९८५', category: 'Special Act', description: 'Special law with specific search, seizure and procedural requirements.', pdf: 'Narcotic Drugs and Psychotropic Substances AcT.pdf' },
  { title: 'Maharashtra Police Act, 1951', mr: 'महाराष्ट्र पोलीस अधिनियम, १९५१', category: 'Maharashtra', description: 'State police legislation. Confirm amendments and applicable rules from official sources.', pdf: 'Maharashtra Police Act, 1951.pdf' }
]

type Entry = { id: number; entry_type: string; title: string; details: string; status: string; created_at: string; station: string | null; created_by?: string | null }
type Station = { name: string; zone: string }
const STATUSES = ['Received', 'Under inquiry', 'Investigation', 'Closed']
const SECTIONS: Record<string, string[]> = {
  complaints: ['Complaint', 'FIR', 'Zero FIR', 'NC complaint'],
  cases: ['Case diary', 'Panchanama', 'Seizure memo', 'Witness statement'],
  registers: ['Station diary', 'NC register', 'Arrest register', 'Muddemal register'],
  patrol: ['Beat patrol', 'Nakabandi', 'Night round', 'Patrol incident'],
  personnel: ['Duty assignment', 'Leave note', 'Attendance note'],
  courts: ['Court date', 'Charge-sheet deadline', 'Summons', 'Warrant'],
}

type StoredFile = { name: string; view: string; download: string; owner_id?: string | null }

function AppleFilePicker({ id, accept, disabled = false, label, hint, onSelect }: {
  id: string; accept: string; disabled?: boolean; label: string; hint: string;
  onSelect: (input: HTMLInputElement) => void;
}) {
  const [fileName, setFileName] = useState('')
  return <div className="apple-file-picker">
    <input className="apple-file-input" id={id} type="file" accept={accept} disabled={disabled}
      onChange={e => { const input = e.target; setFileName(input.files?.[0]?.name ?? ''); onSelect(input) }} />
    <label className={`apple-file-dropzone${disabled ? ' is-disabled' : ''}`} htmlFor={id}>
      <span className="apple-file-symbol"><FileText size={22} /></span>
      <span className="apple-file-copy">
        <strong>{disabled ? (label.toLowerCase().includes('csv') ? 'Importing…' : 'Uploading…') : label}</strong>
        <small>{fileName || hint}</small>
      </span>
      <span className="apple-file-button">{fileName ? 'Choose another' : 'Choose file'}</span>
    </label>
  </div>
}

function FileVault({ section, userId, isAdmin, isMr = false }: { section: string; userId: string; isAdmin: boolean; isMr?: boolean }) {
  const [files, setFiles] = useState<StoredFile[]>([])
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const bucket = () => supabase.storage.from('station-files')

  const load = async () => {
    const { data, error } = await bucket().list(section, { limit: 100, sortBy: { column: 'name', order: 'desc' } })
    if (error) return setMsg(error.message)
    const objects = (data ?? []).filter(f => f.id)
    const names = objects.map(f => f.name)
    if (!names.length) return setFiles([])
    const paths = names.map(n => `${section}/${n}`)
    const [view, down] = await Promise.all([
      bucket().createSignedUrls(paths, 3600),
      bucket().createSignedUrls(paths, 3600, { download: true }),
    ])
    if (view.error || down.error) return setMsg((view.error || down.error)!.message)
    setFiles(names.map((name, i) => ({ name, view: view.data[i]?.signedUrl ?? '', download: down.data[i]?.signedUrl ?? '', owner_id: (objects[i] as { owner_id?: string | null }).owner_id })))
  }
  useEffect(() => { void load() }, [section])

  const deleteFile = async (file: StoredFile) => {
    if (!(isAdmin || file.owner_id === userId)) return setMsg(isMr ? 'फाइल हटवण्याची परवानगी नाही.' : 'You do not have permission to delete this file.')
    if (!window.confirm(`${isMr ? 'ही फाइल हटवायची?' : 'Delete this file?'} ${file.name.replace(/^\d+_/, '')}`)) return
    setBusy(true)
    const { error } = await bucket().remove([`${section}/${file.name}`])
    setBusy(false)
    if (error) return setMsg(error.message)
    setMsg(isMr ? 'फाइल हटवली.' : 'File deleted.')
    await load()
  }

  const upload = async (input: HTMLInputElement) => {
    const file = input.files?.[0]
    if (!file) return
    input.value = ''
    if (!/\.(pdf|xlsx|xls)$/i.test(file.name)) return setMsg(isMr ? 'फक्त PDF आणि Excel फाइल्सना परवानगी आहे.' : 'Only PDF and Excel files are allowed.')
    if (file.size > 10 * 1024 * 1024) return setMsg(isMr ? 'फाइलचा आकार 10 MB पेक्षा कमी असावा.' : 'The file must be smaller than 10 MB.')
    setBusy(true)
    setMsg(isMr ? 'अपलोड होत आहे…' : 'Uploading…')
    const path = `${section}/${Date.now()}_${file.name.replace(/[^A-Za-z0-9._-]+/g, '_')}`
    const { error } = await bucket().upload(path, file)
    setBusy(false)
    setMsg(error ? error.message : (isMr ? 'फाइल अपलोड झाली.' : 'File uploaded.'))
    if (!error) await load()
  }

  return <section className="panel" style={{ padding: 18 }}>
    <h2>{isMr ? 'PDF आणि Excel फाइल्स' : 'PDF and Excel files'}</h2>
    <AppleFilePicker id={`vault-file-${section}`} accept=".pdf,.xlsx,.xls" disabled={busy} label={isMr ? "फाइल निवडा" : "Choose a file"} hint={isMr ? "PDF किंवा Excel • कमाल 10 MB" : "PDF or Excel • up to 10 MB"} onSelect={input => void upload(input)} />
    {msg && <p role="status">{msg}</p>}
    {!files.length && <p>{isMr ? 'अद्याप फाइल अपलोड केलेली नाही.' : 'No files uploaded.'}</p>}
    {files.map(f => <div key={f.name} style={{ borderTop: '1px solid var(--line)', padding: '10px 0', display: 'flex', gap: 14, flexWrap: 'wrap' }}>
      <span style={{ flex: 1, wordBreak: 'break-all' }}>{f.name.replace(/^\d+_/, '')}</span>
      {/\.pdf$/i.test(f.name) && <a href={f.view} target="_blank" rel="noreferrer">{isMr ? 'पहा' : 'View'}</a>}
      <a href={f.download}>{isMr ? 'डाउनलोड' : 'Download'}</a>
      {(isAdmin || f.owner_id === userId) && <button type="button" className="delete-entry-button" disabled={busy} onClick={() => void deleteFile(f)}>{isMr ? 'फाइल हटवा' : 'Delete file'}</button>}
    </div>)}
  </section>
}

function parseCsv(text: string) {
  const rows: string[][] = [[]]
  let cell = '', quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c !== '"') cell += c
      else if (text[i + 1] === '"') { cell += '"'; i++ }
      else quoted = false
    } else if (c === '"') quoted = true
    else if (c === ',') { rows[rows.length - 1].push(cell); cell = '' }
    else if (c === '\n') { rows[rows.length - 1].push(cell); cell = ''; rows.push([]) }
    else if (c !== '\r') cell += c
  }
  rows[rows.length - 1].push(cell)
  return rows.filter(r => r.some(x => x.trim()))
}

function ImportRecords({ userId, types, stations, onDone, isMr = false }: { userId: string; types: string[]; stations: string[]; onDone: () => Promise<void>; isMr?: boolean }) {
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  // Header-only template avoids invented station names or records.
  const template = 'type,station,subject,details,status,date\n'

  const csvCell = (value: unknown) => {
    const text = value == null ? '' : String(value)
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
  }

  const exportRecords = async () => {
    setBusy(true)
    setMsg(isMr ? 'नोंदी निर्यात होत आहेत…' : 'Exporting records…')
    const { data, error } = await supabase.from('station_records')
      .select('entry_type,station,title,details,status,created_at')
      .in('entry_type', types)
      .order('id', { ascending: false })
      .limit(5000)
    setBusy(false)
    if (error) return setMsg(error.message)
    const rows = [
      ['type', 'station', 'subject', 'details', 'status', 'date'],
      ...(data ?? []).map(r => {
        const d = r.created_at ? new Date(r.created_at) : null
        const date = d && !Number.isNaN(d.getTime()) ? `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}` : ''
        return [r.entry_type, r.station, r.title, r.details, r.status, date]
      })
    ]
    const csv = '\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `station-records-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    setMsg(isMr ? `${data?.length ?? 0} नोंदी CSV मध्ये निर्यात केल्या.` : `${data?.length ?? 0} records exported to CSV.`)
  }

  const run = async (input: HTMLInputElement) => {
    const file = input.files?.[0]
    if (!file) return
    input.value = ''
    const text = (await file.text()).replace(/^\uFEFF/, '')
    if (text.includes('\uFFFD')) return setMsg(isMr ? 'फाइल "CSV UTF-8" स्वरूपात जतन करून पुन्हा प्रयत्न करा.' : 'Save the file as "CSV UTF-8" and try again.')
    const [head, ...body] = parseCsv(text)
    const col = (n: string) => head?.findIndex(h => h.trim().toLowerCase() === n) ?? -1
    if (['type', 'station', 'subject', 'details'].some(n => col(n) < 0)) return setMsg(isMr ? 'पहिल्या ओळीत type, station, subject, details ही शीर्षके आवश्यक आहेत.' : 'The first row needs: type, station, subject, details.')
    if (!body.length || body.length > 500) return setMsg(isMr ? 'फाइलमध्ये 1 ते 500 नोंदी असाव्यात.' : 'A file must have 1 to 500 records.')
    const records = []
    for (let i = 0; i < body.length; i++) {
      const get = (n: string) => (body[i][col(n)] ?? '').trim()
      const type = types.find(t => t.toLowerCase() === get('type').toLowerCase())
      const station = stations.find(n => n.toLowerCase() === get('station').toLowerCase())
      const status = get('status') ? STATUSES.find(t => t.toLowerCase() === get('status').toLowerCase()) : 'Received'
      const d = get('date').match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/)
      const date = d ? new Date(Number(d[3]), Number(d[2]) - 1, Number(d[1]), 12) : null
      const badDate = get('date') && (!date || date.getDate() !== Number(d![1]) || date.getMonth() !== Number(d![2]) - 1)
      if (!type || !station || !status || !get('subject') || !get('details') || badDate)
        return setMsg(isMr ? `ओळ ${i + 2} मध्ये प्रकार, पोलीस ठाणे, स्थिती किंवा तारीख चुकीची आहे अथवा एखादे क्षेत्र रिकामे आहे. कोणतीही नोंद आयात केली नाही.` : `Row ${i + 2} has a wrong type, station, status or date, or an empty field. Nothing was imported.`)
      records.push({ entry_type: type, title: get('subject'), details: get('details'), status, created_by: userId, station, ...(date ? { created_at: date.toISOString() } : {}) })
    }
    setBusy(true)
    setMsg(isMr ? 'आयात होत आहे…' : 'Importing…')
    const { error } = await supabase.from('station_records').insert(records, { defaultToNull: false })
    setBusy(false)
    setMsg(error ? error.message : (isMr ? `${records.length} नोंदी आयात केल्या.` : `${records.length} records imported.`))
    if (!error) await onDone()
  }

  return <section className="panel" style={{ padding: 18 }}>
    <h2>{isMr ? 'जुन्या नोंदी आयात करा (प्रशासक)' : 'Import old records (admin)'}</h2>
    <p>{isMr ? 'CSV फाइल, जास्तीत जास्त 500 नोंदी. परवानगी असलेले प्रकार: ' : 'CSV file, up to 500 records. Allowed types: '}{types.join(', ')}.</p>
    <p><a href={`data:text/csv;charset=utf-8,${encodeURIComponent('\uFEFF' + template)}`} download="records-template.csv">{isMr ? 'नमुना डाउनलोड करा' : 'Download template'}</a></p>
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
      <AppleFilePicker id="records-import-file" accept=".csv" disabled={busy} label={isMr ? "CSV फाइल निवडा" : "Choose a CSV file"} hint={isMr ? "CSV फाइल • कमाल 500 नोंदी" : "CSV file • up to 500 records"} onSelect={input => void run(input)} />
      <button type="button" className="outline-button" disabled={busy} onClick={() => void exportRecords()}>{isMr ? 'नोंदी निर्यात करा (CSV)' : 'Export records (CSV)'}</button>
    </div>
    {msg && <p role="status">{msg}</p>}
  </section>
}

function StationRegister({ userId, section, canImport, canAdminDelete, isMr = false }: { userId: string; section: string; canImport: boolean; canAdminDelete: boolean; isMr?: boolean }) {
  const TYPES = SECTIONS[section]
  const [rows, setRows] = useState<Entry[]>([])
  const [type, setType] = useState(TYPES[0])
  const [title, setTitle] = useState('')
  const [details, setDetails] = useState('')
  const [find, setFind] = useState('')
  const [stations, setStations] = useState<Station[]>([])
  const [station, setStation] = useState('')
  useEffect(() => {
    void supabase.from('police_stations').select('name, zone').order('id').then(({ data, error }) => {
      if (error) setMsg(error.message)
      else setStations(data as Station[])
    })
  }, [])
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const ref = (id: number) => `TCP-${String(id).padStart(6, '0')}`

  const load = async () => {
    const { data, error } = await supabase.from('station_records').select('*').in('entry_type', TYPES).order('id', { ascending: false }).limit(200)
    if (error) setMsg(error.message)
    else setRows(data as Entry[])
  }
  useEffect(() => { void load() }, [])

  const save = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    const { data, error } = await supabase.from('station_records')
      .insert({ entry_type: type, title: title.trim(), details: details.trim(), created_by: userId, station })
      .select().single()
    setBusy(false)
    if (error) return setMsg(error.message)
    setMsg(`Saved. Tracking number: ${ref((data as Entry).id)}`)
    setTitle('')
    setDetails('')
    await load()
  }

  const setStatus = async (id: number, status: string) => {
    const { data, error } = await supabase.from('station_records').update({ status }).eq('id', id).select()
    setMsg(error ? error.message : data?.length ? `${ref(id)} updated.` : 'Only the creator or an admin can change this entry.')
    await load()
  }

  const deleteEntry = async (id: number) => {
    const entry = rows.find(r => r.id === id)
    if (!entry || !window.confirm(`Delete ${ref(id)} — ${entry.title}? This cannot be undone.`)) return
    setBusy(true)
    const { data, error } = await supabase.from('station_records').delete().eq('id', id).select('id')
    setBusy(false)
    if (error) {
      setMsg(`Delete failed: ${error.message}`)
      return
    }
    if (!data?.length) {
      setMsg(isMr ? 'नोंद हटवली नाही. तयार करणाऱ्याची किंवा प्रशासकाची परवानगी आवश्यक आहे.' : 'Entry was not deleted. Check the database DELETE policy for the creator or admin.')
      return
    }
    setRows(current => current.filter(row => row.id !== id))
    setMsg(`${ref(id)} deleted successfully.`)
  }

  const shown = rows.filter(r => `${ref(r.id)} ${r.entry_type} ${r.title} ${r.status} ${r.station ?? ''}`.toLowerCase().includes(find.toLowerCase()))
  const box = { display: 'block', width: '100%', margin: '4px 0 12px', padding: 10, border: '1px solid var(--line)', borderRadius: 7 }

  return <div className="page-stack">
    <section className="panel" style={{ padding: 18 }}>
      <h2>{isMr ? 'नवीन नोंद' : 'New entry'}</h2>
      <p>{isMr ? 'विभागाकडून वास्तविक माहितीला मंजुरी मिळेपर्यंत काल्पनिक माहिती वापरा.' : 'Test with made-up details until your department approves real data.'}</p>
      <form onSubmit={e => void save(e)}>
        <label>{isMr ? 'प्रकार' : 'Type'}<select value={type} onChange={e => setType(e.target.value)} style={box}>{TYPES.map(t => <option key={t}>{t}</option>)}</select></label>
        <label>{isMr ? 'पोलीस ठाणे' : 'Police station'}<select required value={station} onChange={e => setStation(e.target.value)} style={box}>
          <option value="">{isMr ? 'पोलीस ठाणे निवडा' : 'Select police station'}</option>
          {[...new Set(stations.map(x => x.zone))].map(z => <optgroup key={z} label={z}>{stations.filter(x => x.zone === z).map(x => <option key={x.name}>{x.name}</option>)}</optgroup>)}
        </select></label>
        <label>{isMr ? 'विषय' : 'Subject'}<input required maxLength={150} value={title} onChange={e => setTitle(e.target.value)} style={box} /></label>
        <label>{isMr ? 'तपशील' : 'Details'}<textarea required rows={4} value={details} onChange={e => setDetails(e.target.value)} style={box} /></label>
        <button className="primary-button" disabled={busy}>{busy ? (isMr ? 'जतन होत आहे…' : 'Saving…') : (isMr ? 'नोंद जतन करा' : 'Save entry')}</button>
      </form>
      {msg && <p role="status">{msg}</p>}
    </section>
    <section className="panel" style={{ padding: 18 }}>
      <h2>{isMr ? 'नोंदींचा मागोवा' : 'Track entries'}</h2>
      <input placeholder={isMr ? 'क्रमांक, पोलीस ठाणे, प्रकार, विषय किंवा स्थिती शोधा' : 'Search number, station, type, subject or status'} value={find} onChange={e => setFind(e.target.value)} style={box} />
      {!shown.length && <p>{isMr ? 'कोणतीही नोंद सापडली नाही.' : 'No entries found.'}</p>}
      {shown.map(r => <div key={r.id} style={{ borderTop: '1px solid var(--line)', padding: '12px 0' }}>
        <strong>{ref(r.id)} · {r.entry_type} · {r.title}</strong>
        <p style={{ whiteSpace: 'pre-wrap' }}>{r.details}</p>
        <small>{r.station ?? (isMr ? 'पोलीस ठाणे नाही' : 'No station')} · {new Date(r.created_at).toLocaleString('en-IN')}</small>{' '}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginTop: 8 }}>
          <label>{isMr ? 'स्थिती' : 'Status'} <select aria-label="Status" value={r.status} onChange={e => void setStatus(r.id, e.target.value)}>{STATUSES.map(x => <option key={x}>{x}</option>)}</select></label>
          {(canAdminDelete || r.created_by === userId) && <button type="button" className="delete-entry-button" disabled={busy} onClick={() => void deleteEntry(r.id)} aria-label={`Delete ${ref(r.id)}`}>{isMr ? 'नोंद हटवा' : 'Delete entry'}</button>}
        </div>
      </div>)}
    </section>
    {canImport && <ImportRecords userId={userId} types={TYPES} stations={stations.map(x => x.name)} onDone={load} isMr={isMr} />}
    <FileVault section={section} userId={userId} isAdmin={canAdminDelete} isMr={isMr} />
  </div>
}

function ProfileEditor({ profile, isMr, onClose, onSaved }: {
  profile: OfficerProfile; isMr: boolean; onClose: () => void; onSaved: (p: OfficerProfile) => void
}) {
  const [name, setName] = useState(profile.full_name || '')
  const [rank, setRank] = useState(profile.rank || '')
  const [station, setStation] = useState(profile.police_station || '')
  const [buckle, setBuckle] = useState(profile.buckle_or_sevarth_id || '')
  const [photo, setPhoto] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [preview, setPreview] = useState('')

  useEffect(() => {
    if (!photo) { setPreview(''); return }
    const url = URL.createObjectURL(photo)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [photo])

  const save = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true); setMessage('')
    const { data: authData, error: authError } = await supabase.auth.getUser()
    if (authError || !authData.user || authData.user.id !== profile.id) {
      setBusy(false); setMessage(isMr ? 'सत्र पडताळता आले नाही. पुन्हा लॉगिन करा.' : 'Could not verify your session. Please sign in again.'); return
    }
    let avatarPath = authData.user.user_metadata?.avatar_path as string | undefined
    if (photo) {
      if (!/^image\/(jpeg|png|webp)$/.test(photo.type) || photo.size > 3 * 1024 * 1024) {
        setBusy(false); setMessage(isMr ? 'JPG, PNG किंवा WebP फोटो 3 MB पेक्षा कमी असावा.' : 'Choose a JPG, PNG or WebP photo under 3 MB.'); return
      }
      const ext = photo.type === 'image/png' ? 'png' : photo.type === 'image/webp' ? 'webp' : 'jpg'
      avatarPath = 'profile-photos/' + profile.id + '/avatar.' + ext
      const { error } = await supabase.storage.from('station-files').upload(avatarPath, photo, { upsert: true, contentType: photo.type })
      if (error) { setBusy(false); setMessage(error.message); return }
    }
    const { data, error } = await supabase.from('profiles').update({
      full_name: name.trim(), rank: rank.trim(), police_station: station.trim(),
      buckle_or_sevarth_id: buckle.trim() || null
    }).eq('id', profile.id).select('id, full_name, buckle_or_sevarth_id, rank, police_station, role, is_approved').single()
    if (error || !data) { setBusy(false); setMessage(error?.message || 'Could not save profile.'); return }
    if (photo && avatarPath) {
      const { error: metadataError } = await supabase.auth.updateUser({ data: { avatar_path: avatarPath } })
      if (metadataError) { setBusy(false); setMessage(isMr ? 'माहिती जतन झाली; पण फोटोचा संदर्भ जतन झाला नाही: ' + metadataError.message : 'Profile saved, but photo reference could not be saved: ' + metadataError.message); onSaved(data as OfficerProfile); return }
    }
    setBusy(false); onSaved(data as OfficerProfile); onClose()
  }

  return <div className="profile-modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
    <section className="profile-modal" role="dialog" aria-modal="true" aria-labelledby="profile-editor-title">
      <div className="profile-modal-head">
        <div><span className="profile-modal-kicker">{isMr ? 'खाते सेटिंग्ज' : 'ACCOUNT SETTINGS'}</span><h2 id="profile-editor-title">{isMr ? 'तुमचे प्रोफाइल' : 'Customize your profile'}</h2><p>{isMr ? 'तुमची माहिती आणि प्रोफाइल फोटो बदला.' : 'Edit your details and upload a profile photo.'}</p></div>
        <button className="icon-button" type="button" onClick={onClose} aria-label={isMr ? 'बंद करा' : 'Close'}><X size={18}/></button>
      </div>
      <form onSubmit={e => void save(e)}>
        <label className="profile-photo-picker">
          <span className="profile-photo-preview">{preview ? <img src={preview} alt="" /> : <UserRound size={28}/>}</span>
          <span className="profile-photo-copy"><strong>{isMr ? 'प्रोफाइल फोटो' : 'Profile photo'}</strong><small>{photo?.name || (isMr ? 'JPG, PNG किंवा WebP • कमाल 3 MB' : 'JPG, PNG or WebP • max 3 MB')}</small></span>
          <span className="profile-photo-button"><Camera size={15}/>{isMr ? 'फोटो निवडा' : 'Upload photo'}</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setPhoto(e.target.files?.[0] || null)} />
        </label>
        <label className="profile-field">{isMr ? 'पूर्ण नाव' : 'Full name'}<input required maxLength={120} value={name} onChange={e => setName(e.target.value)}/></label>
        <div className="profile-fields-grid">
          <label className="profile-field">{isMr ? 'पद / दर्जा' : 'Rank / designation'}<input required maxLength={100} value={rank} onChange={e => setRank(e.target.value)}/></label>
          <label className="profile-field">{isMr ? 'पोलीस ठाणे / कार्यालय' : 'Police station / office'}<input required maxLength={160} value={station} onChange={e => setStation(e.target.value)}/></label>
        </div>
        <label className="profile-field">{isMr ? 'बकल / सेवर्थ क्रमांक' : 'Buckle / Sevarth ID'}<input maxLength={100} value={buckle} onChange={e => setBuckle(e.target.value)} /></label>
        <div className="profile-readonly"><span>{isMr ? 'भूमिका' : 'Access role'}</span><strong>{profile.role.toUpperCase()}</strong><small>{isMr ? 'भूमिका फक्त प्रशासक बदलू शकतो.' : 'Only an administrator can change access roles.'}</small></div>
        {message && <p className="profile-message" role="status">{message}</p>}
        <div className="profile-modal-actions"><button className="outline-button" type="button" onClick={onClose}>{isMr ? 'रद्द करा' : 'Cancel'}</button><button className="primary-button" disabled={busy}>{busy ? (isMr ? 'जतन होत आहे…' : 'Saving…') : <><Save size={15}/>{isMr ? 'बदल जतन करा' : 'Save changes'}</>}</button></div>
      </form>
    </section>
  </div>
}

function PortalWorkspace({ profile, onSignOut, onProfileUpdate }: { profile: OfficerProfile; onSignOut: () => Promise<void>; onProfileUpdate: (p: OfficerProfile) => void }) {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('tcp-portal-language') === 'mr' ? 'mr' : 'en'))
  const [page, setPage] = useState<PageKey>('dashboard')
  const [query, setQuery] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [lawQuery, setLawQuery] = useState('')
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [notifications, setNotifications] = useState<{id:string;kind:'record'|'admin';title:string;body:string;created_at:string;station?:string|null}[]>([])
  const [adminMessageTitle, setAdminMessageTitle] = useState('')
  const [adminMessageBody, setAdminMessageBody] = useState('')
  const [adminMessageStatus, setAdminMessageStatus] = useState('')
  const [sendingAdminMessage, setSendingAdminMessage] = useState(false)
  const [profileEditorOpen, setProfileEditorOpen] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState('')
  const isMr = lang === 'mr'

  useEffect(() => { let alive = true; void (async () => { const { data } = await supabase.auth.getUser(); const path = data.user?.user_metadata?.avatar_path as string | undefined; if (path) { const { data: signed } = await supabase.storage.from('station-files').createSignedUrl(path, 3600); if (alive) setAvatarUrl(signed?.signedUrl || '') } else if (alive) setAvatarUrl('') })(); return () => { alive = false } }, [profile.id, profile.full_name])

  useEffect(() => {
    let alive = true
    const loadNotifications = async () => {
      const [recordsResult, messagesResult] = await Promise.all([
        supabase.from('station_records').select('id,title,entry_type,status,created_at,station').order('created_at',{ascending:false}).limit(20),
        supabase.from('admin_messages').select('id,title,message,created_at').order('created_at',{ascending:false}).limit(20)
      ])
      if (!alive) return
      const records = (recordsResult.data || []).map((r:any) => ({ id:String(r.id), kind:'record' as const, title:r.title || r.entry_type || (isMr ? 'नोंद अद्ययावत' : 'Record updated'), body:[r.entry_type, r.status].filter(Boolean).join(' · '), created_at:r.created_at, station:r.station }))
      const messages = (messagesResult.data || []).map((m:any) => ({ id:String(m.id), kind:'admin' as const, title:m.title, body:m.message, created_at:m.created_at }))
      setNotifications([...messages, ...records].sort((a,b)=>new Date(b.created_at).getTime()-new Date(a.created_at).getTime()).slice(0,30))
    }
    void loadNotifications()
    const channel = supabase.channel('portal-notifications-'+profile.id)
      .on('postgres_changes',{event:'*',schema:'public',table:'station_records'},()=>void loadNotifications())
      .on('postgres_changes',{event:'*',schema:'public',table:'admin_messages'},()=>void loadNotifications())
      .subscribe()
    return () => { alive = false; void supabase.removeChannel(channel) }
  }, [profile.id, isMr])

  useEffect(() => { localStorage.setItem('tcp-portal-language', lang); document.documentElement.lang = lang === 'mr' ? 'mr' : 'en' }, [lang])

  const t = copy[lang]
  const isAdmin = profile.role === 'admin'

  const filteredNav = nav
    .filter(n => isAdmin || (n.key !== 'admin' && n.key !== 'users'))
    .filter(n => `${n.en} ${n.mr}`.toLowerCase().includes(query.toLowerCase()))

  const filteredLaws = laws.filter(l =>
    `${l.title} ${l.mr} ${l.category} ${l.description}`.toLowerCase().includes(lawQuery.toLowerCase())
  )

  const pageTitle = nav.find(n => n.key === page)
  const go = (key: PageKey) => { setPage(key); setMobileOpen(false); setQuery('') }

  const initials = profile.full_name
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'PO'

  const moduleCards = [
    { key: 'complaints' as PageKey, icon: MessageSquareText, title: isMr ? 'तक्रारी व FIR कार्यप्रवाह' : 'Complaints & FIR workflow', desc: isMr ? 'प्राप्ती, वर्गीकरण, स्थिती आणि पाठपुरावा' : 'Intake, classification, status and follow-up', count: '01' },
    { key: 'law' as PageKey, icon: Scale, title: isMr ? 'कायदे व न्यायनिर्णय' : 'Law & case-law library', desc: isMr ? 'कायदे, दुरुस्त्या आणि स्रोत' : 'Acts, amendments and official sources', count: String(laws.length).padStart(2, '0') },
    { key: 'topics' as PageKey, icon: FileText, title: isMr ? 'विषयानुसार PDF संग्रह' : 'Topic PDF Library', desc: isMr ? 'विषयवार PDF दस्तऐवज' : 'Manual PDF library', count: '06' },
    { key: 'cases' as PageKey, icon: BriefcaseBusiness, title: isMr ? 'गुन्हे व तपास' : 'Case & investigation', desc: isMr ? 'तपास टप्पे व कामांची यादी' : 'Investigation stages and task lists', count: '02' },
    { key: 'registers' as PageKey, icon: ClipboardList, title: isMr ? 'पोलीस ठाणे नोंदवही' : 'Station registers', desc: isMr ? 'डिजिटल नोंदवही कार्यप्रवाह' : 'Digital register workflows', count: '08' },
    { key: 'patrol' as PageKey, icon: MapPinned, title: isMr ? 'बीट व गस्त' : 'Beat & patrol', desc: isMr ? 'गस्त नियोजन व बीट कार्य' : 'Patrol planning and beat tasks', count: '04' },
    { key: 'personnel' as PageKey, icon: Users, title: isMr ? 'कर्मचारी व ड्युटी' : 'Personnel & duty', desc: isMr ? 'ड्युटी रोस्टर आणि रजा कार्यप्रवाह' : 'Duty roster and leave workflow', count: '05' },
    { key: 'courts' as PageKey, icon: Gavel, title: isMr ? 'न्यायालय व अनुपालन' : 'Courts & compliance', desc: isMr ? 'तारखा आणि प्रलंबित बाबी' : 'Dates and pending items', count: '04' },
    { key: 'documents' as PageKey, icon: FolderLock, title: isMr ? 'दस्तऐवज संग्रह' : 'Document vault', desc: isMr ? 'दस्तऐवज टेम्पलेट व प्रवेश नियंत्रण' : 'Document templates and access control', count: '06' },
    { key: 'leave' as PageKey, icon: CalendarClock, title: isMr ? 'रजा व्यवस्थापन' : 'Leave management', desc: isMr ? 'रजेचे अर्ज व मंजुरी स्थिती' : 'Leave requests and approval status', count: '—' },
    { key: 'tasks' as PageKey, icon: ListChecks, title: isMr ? 'कामे व मुदती' : 'Tasks & deadlines', desc: isMr ? 'कामांची जबाबदारी व प्रगती' : 'Assignments, due dates and progress', count: '—' },
    { key: 'security' as PageKey, icon: ShieldCheck, title: isMr ? 'सुरक्षा व प्रवेश' : 'Security & access', desc: isMr ? 'प्रवेश धोरणे व पडताळणी सूची' : 'Access policies and review checklist', count: '!' },
    { key: 'integrations' as PageKey, icon: Plug, title: isMr ? 'एकत्रीकरण केंद्र' : 'Integration hub', desc: isMr ? 'अधिकृत पोर्टल जोडणी' : 'Official portal connectors', count: '04' },
    { key: 'admin' as PageKey, icon: Settings, title: isMr ? 'प्रशासन व ऑडिट' : 'Admin & audit', desc: isMr ? 'अधिकारी मंजुरी, भूमिका व नियंत्रण' : 'Officer approvals, roles and controls', count: '03' },
    { key: 'personnel' as PageKey, icon: CalendarClock, title: isMr ? 'ड्युटी नियोजन' : 'Duty planning', desc: isMr ? 'शिफ्ट व ड्युटी नेमणुका' : 'Shift and duty assignments', count: '05' }
  ]

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><img src="https://cdn.brandfetch.io/id7xzw5I_D/w/601/h/601/theme/dark/logo.png?c=1bxid64Mup7aczewSAYMX&t=1792280141690" alt="Thane Police Commissionerate emblem" onError={(e) => { e.currentTarget.style.display = "none"; const fallback = e.currentTarget.nextElementSibling as HTMLElement | null; if (fallback) fallback.style.display = "block"; }} /><Shield className="brand-mark-fallback" size={25} strokeWidth={1.8} /></div>
          <div className="brand-copy"><strong>THANE CITY POLICE</strong><span>DIGITAL WORKSPACE</span></div>
          <button className="icon-button mobile-close" onClick={() => setMobileOpen(false)} aria-label={isMr ? 'मेनू बंद करा' : 'Close menu'}><X size={18}/></button>
        </div>
        <div className="sidebar-label">{isMr ? 'मुख्य मेनू' : 'WORKSPACE'}</div>
        <nav className="nav-list">
          {(['MAIN', 'OPERATIONS', 'INTELLIGENCE', 'ADMINISTRATION'] as const).map(group => {
            const groupItems = filteredNav.filter(n => n.group === group)
            if (!groupItems.length) return null
            return (
              <div className="nav-group" key={group}>
                {group !== 'MAIN' && (
                  <div className="nav-group-title">
                    {group === 'OPERATIONS' ? (isMr ? 'दैनंदिन कामकाज' : 'OPERATIONS')
                      : group === 'INTELLIGENCE' ? (isMr ? 'कायदे व माहिती' : 'INTELLIGENCE')
                      : (isMr ? 'प्रशासन' : 'ADMINISTRATION')}
                  </div>
                )}
                {groupItems.map(item => {
                  const Icon = item.icon
                  return (
                    <button key={item.key} className={`nav-item ${page === item.key ? 'active' : ''}`} onClick={() => go(item.key)}>
                      <Icon size={17}/><span>{isMr ? item.mr : item.en}</span>{page === item.key && <span className="active-line"/>}
                    </button>
                  )
                })}
              </div>
            )
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="secure-note">
            <LockKeyhole size={16}/>
            <div>
              <b>{profile.police_station}</b>
              <span>{profile.rank}{profile.buckle_or_sevarth_id ? ` • ${profile.buckle_or_sevarth_id}` : ''}</span>
            </div>
          </div>
          <div className="profile-row">
            <div className="avatar">{avatarUrl ? <img src={avatarUrl} alt="" /> : initials}</div>
            <div className="profile-text">
              <strong>{profile.full_name}</strong>
              <span>{profile.role.toUpperCase()}</span>
            </div>
            <button className="text-button" onClick={() => void onSignOut()}>{t.signOut}</button>
          </div>
        </div>
      </aside>

      {profileEditorOpen && <ProfileEditor profile={profile} isMr={isMr} onClose={() => setProfileEditorOpen(false)} onSaved={p => { onProfileUpdate(p); setAvatarUrl(""); }} />}
      {mobileOpen && <button className="mobile-overlay" onClick={() => setMobileOpen(false)} aria-label="Close navigation"/>}
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label={isMr ? 'मेनू उघडा' : 'Open menu'}><Menu size={20}/></button>
            <div className="breadcrumb">
              <span>{t.command}</span>
              <span className="crumb-slash">/</span>
              <strong>{isMr ? pageTitle?.mr : pageTitle?.en}</strong>
            </div>
          </div>
          <div className="topbar-actions">
            <label className="global-search">
              <Search size={16}/>
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search}/>
              <kbd>⌕</kbd>
            </label>
            <button className="language-button" onClick={() => setLang(lang === 'en' ? 'mr' : 'en')} title={lang === 'en' ? 'Switch to Marathi' : 'Switch to English'}>
              <Languages size={16}/><span>{lang === 'en' ? 'मराठी' : 'English'}</span>
            </button>
            <button className="icon-button notification-button" aria-label={isMr ? 'सूचना' : 'Notifications'} aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen(!notificationsOpen)}>
              <Bell size={18}/>{notifications.length > 0 && <i/>}
            </button>
            <button className="top-avatar profile-trigger" onClick={() => setProfileEditorOpen(true)} aria-label={isMr ? "प्रोफाइल संपादित करा" : "Edit profile"} title={isMr ? "प्रोफाइल संपादित करा" : "Edit profile"}>{avatarUrl ? <img src={avatarUrl} alt="" /> : initials}</button>
          </div>
        </header>

        <div className="page-content page-transition" key={page}>
          <div className="page-head">
            <div>
              <div className="eyebrow"><span className="eyebrow-dot"/>{isMr ? 'ठाणे शहर • कार्यसंचालन' : 'THANE CITY • OPERATIONS'}</div>
              <h1>{page === 'dashboard' ? t.goodMorning : (isMr ? pageTitle?.mr : pageTitle?.en)}</h1>
              <p>{page === 'dashboard' ? t.overviewText : `${profile.police_station} • ${profile.full_name} (${profile.rank})`}</p>
            </div>
            <div className="head-actions">
              <span className="demo-chip"><span/> {profile.role.toUpperCase()}</span>
              <button className="outline-button" onClick={() => go('dashboard')}><Home size={15}/>{t.backDashboard}</button>
            </div>
          </div>

          {notificationsOpen && (
            <section className="panel notification-panel" aria-label={isMr ? 'सूचना केंद्र' : 'Notification centre'}>
              <div className="panel-heading"><div><h2>{isMr ? 'सूचना केंद्र' : 'Notification centre'}</h2><p>{isMr ? 'फक्त अद्ययावत नोंदी आणि प्रशासकाचे संदेश' : 'Only updated records and administrator messages'}</p></div><button className="icon-button" onClick={() => setNotificationsOpen(false)} aria-label={isMr ? 'बंद करा' : 'Close'}><X size={16}/></button></div>
              {!notifications.length && <p className="notification-empty">{isMr ? 'अद्ययावत नोंदी किंवा प्रशासकाचे संदेश नाहीत.' : 'No updated records or administrator messages yet.'}</p>}
              <div className="notification-list">{notifications.map(n => <article className="notification-item" key={n.kind + n.id}><span className="notification-kind">{n.kind === 'admin' ? (isMr ? 'प्रशासक संदेश' : 'ADMIN MESSAGE') : (isMr ? 'डेटा अपडेट' : 'DATA UPDATE')}</span><strong>{n.title}</strong>{n.body && <p>{n.body}</p>}<small>{n.station ? n.station + ' · ' : ''}{new Date(n.created_at).toLocaleString(isMr ? 'mr-IN' : 'en-IN')}</small></article>)}</div>
              {isAdmin && <form className="admin-notification-form" onSubmit={e => { e.preventDefault(); void (async () => { setSendingAdminMessage(true); setAdminMessageStatus(''); const { error } = await supabase.from('admin_messages').insert({ title: adminMessageTitle.trim(), message: adminMessageBody.trim(), created_by: profile.id }); setSendingAdminMessage(false); if (error) { setAdminMessageStatus(isMr ? 'संदेश पाठवता आला नाही. admin_messages डेटाबेस सेटअप तपासा.' : 'Could not send message. Check the admin_messages database setup.'); return; } setAdminMessageTitle(''); setAdminMessageBody(''); setAdminMessageStatus(isMr ? 'प्रशासक संदेश पाठवला.' : 'Admin message sent.'); const { data } = await supabase.from('admin_messages').select('id,title,message,created_at').order('created_at',{ascending:false}).limit(20); if (data) setNotifications(prev => [...data.map((m:any)=>({id:m.id,kind:'admin' as const,title:m.title,body:m.message,created_at:m.created_at})), ...prev.filter(n=>n.kind==='record')].slice(0,30)); })() }}>
                <strong>{isMr ? 'प्रशासक संदेश पाठवा' : 'Send an administrator message'}</strong><input required maxLength={140} value={adminMessageTitle} onChange={e=>setAdminMessageTitle(e.target.value)} placeholder={isMr ? 'संदेशाचा विषय' : 'Message title'}/><textarea required maxLength={2000} rows={3} value={adminMessageBody} onChange={e=>setAdminMessageBody(e.target.value)} placeholder={isMr ? 'संदेश लिहा…' : 'Write a message…'}/><button className="primary-button" disabled={sendingAdminMessage}>{sendingAdminMessage ? (isMr ? 'पाठवत आहे…' : 'Sending…') : (isMr ? 'संदेश पाठवा' : 'Send message')}</button>{adminMessageStatus && <p role="status">{adminMessageStatus}</p>}
              </form>}
            </section>
          )}

          {page === 'dashboard' && (
            <Dashboard
              t={t}
              isMr={isMr}
              modules={moduleCards.filter(m => isAdmin || m.key !== 'admin')}
              station={profile.police_station}
              go={go}
            />
          )}
          {page in SECTIONS && <StationRegister key={page} section={page} userId={profile.id} canImport={profile.role === 'admin'} canAdminDelete={profile.role === 'admin'} isMr={isMr} />}
          {page === 'law' && <LawPage isMr={isMr} query={lawQuery} setQuery={setLawQuery} records={filteredLaws} />}
          {page === 'ai' && <AIAgentCentre isMr={isMr} />}
          {page === 'topics' && <TopicPdfLibrary isMr={isMr} isAdmin={isAdmin} />}
          {page === 'documents' && <DocumentsPage isMr={isMr} profile={profile} />}
          {page === 'leave' && <LeaveManager profile={profile} isMr={isMr} />}
          {page === 'tasks' && <TaskManager profile={profile} isMr={isMr} />}
          {page === 'suite' && <PersonnelOperationsSuite profile={profile} isMr={isMr} />}
          {page === 'security' && <SecurityPage isMr={isMr} />}
          {page === 'integrations' && <IntegrationsPage isMr={isMr} />}
          {(page === 'admin' || page === 'users') && isAdmin && <AdminPage isMr={isMr} currentProfile={profile} />}

          <footer className="footer">
            <span>{t.footer}</span>
            <span>{profile.police_station}</span>
          </footer>
        </div>
      </main>
    </div>
  )
}

function Dashboard({ t, isMr, modules, station, go }: any) {
  const [records, setRecords] = useState<Entry[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  useEffect(() => {
    let alive = true
    const load = async () => {
      const { data, error } = await supabase.from('station_records')
        .select('id,entry_type,title,details,status,created_at,station')
        .ilike('station', `${station}%`)
        .order('created_at', { ascending: false })
        .limit(1000)
      if (!alive) return
      if (error) setLoadError(error.message)
      else { setRecords((data ?? []) as Entry[]); setLoadError('') }
      setLoading(false)
    }
    void load()
    const channel = supabase.channel('overview-station-records')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'station_records' }, () => { void load() })
      .subscribe()
    return () => { alive = false; void supabase.removeChannel(channel) }
  }, [station])

  const countStatus = (status: string) => records.filter(r => (r.status || 'Received').toLowerCase() === status.toLowerCase()).length
  const received = countStatus('Received')
  const inquiry = countStatus('Under inquiry')
  const investigation = countStatus('Investigation')
  const closed = countStatus('Closed')
  const total = records.length
  const statusColors = ['#4a8eea', '#9d91ef', '#edbd60', '#50b88d']
  const segments = [received, inquiry, investigation, closed]
  const sum = segments.reduce((a, b) => a + b, 0)
  let angle = 0
  const gradient = sum ? segments.map((n, i) => {
    const from = angle
    angle += (n / sum) * 360
    return `${statusColors[i]} ${from}deg ${angle}deg`
  }).join(', ') : '#e5e7eb 0deg 360deg'
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() - (6 - i))
    return date
  })
  const daily = days.map(date => {
    const next = new Date(date); next.setDate(next.getDate() + 1)
    const inDay = records.filter(r => { const d = new Date(r.created_at); return d >= date && d < next })
    return { label: date.toLocaleDateString(isMr ? 'mr-IN' : 'en-IN', { weekday: 'short' }), received: inDay.length, closed: inDay.filter(r => (r.status || '').toLowerCase() === 'closed').length }
  })
  const maxDaily = Math.max(1, ...daily.flatMap(d => [d.received, d.closed]))
  const stats = [
    { label: isMr ? 'प्राप्त' : 'Received', value: received, icon: MessageSquareText, color: 'blue' },
    { label: isMr ? 'चौकशी सुरू' : 'Under inquiry', value: inquiry, icon: Search, color: 'violet' },
    { label: isMr ? 'तपास सुरू' : 'Investigation', value: investigation, icon: BriefcaseBusiness, color: 'amber' },
    { label: isMr ? 'निकाली / बंद' : 'Closed', value: closed, icon: CheckCircle2, color: 'green' }
  ]
  return (
    <>
      <div className="stats-grid">
        {stats.map((s: any) => {
          const Icon = s.icon
          return <div className="stat-card" key={s.label}>
            <div className="stat-top"><span>{s.label}</span><div className={`stat-icon ${s.color}`}><Icon size={18}/></div></div>
            <div className="stat-value">{loading ? '…' : s.value}</div>
            <div className="stat-bottom"><span className="muted-dot"/>{isMr ? 'या पोलीस ठाण्याच्या नोंदी' : 'Records for this station'}</div>
          </div>
        })}
      </div>
      <div className="dashboard-grid">
        <section className="panel workload-panel">
          <div className="panel-heading">
            <div><h2>{t.workload}</h2><p>{isMr ? 'मागील ७ दिवस • प्राप्त विरुद्ध बंद' : 'Last 7 days • received vs closed'}</p></div>
            <span className="period-chip">{isMr ? '७ दिवस' : '7 days'} <ChevronDown size={13}/></span>
          </div>
          <div className="chart-legend">
            <span><i className="legend-blue"/> {isMr ? 'प्राप्त नोंदी' : 'Records received'}</span>
            <span><i className="legend-violet"/> {isMr ? 'बंद नोंदी' : 'Records closed'}</span>
          </div>
          <div className="bar-chart" aria-label="Last seven days activity chart">
            {daily.map(d => <div className="bar-column" key={d.label}>
              <div className="bar-pair">
                <span className="bar received" title={`Received: ${d.received}`} style={{ height: `${Math.max(d.received ? 5 : 0, d.received / maxDaily * 100)}%` }}/>
                <span className="bar resolved" title={`Closed: ${d.closed}`} style={{ height: `${Math.max(d.closed ? 5 : 0, d.closed / maxDaily * 100)}%` }}/>
              </div>
              <small>{d.label}</small>
            </div>)}
          </div>
          {loadError && <p role="alert" className="chart-note">{isMr ? 'डेटा लोड करण्यात अडचण:' : 'Could not load records:'} {loadError}</p>}
          {!loadError && <div className="chart-note"><Activity size={14}/>{loading ? (isMr ? 'डेटा लोड होत आहे…' : 'Loading station records…') : (isMr ? `${station} साठी ${total} नोंदी. स्थिती बदलल्यावर चार्ट आपोआप अद्ययावत होतो.` : `${total} records for ${station}. Charts refresh automatically when a record status changes.`)}</div>}
        </section>
        <section className="panel status-panel">
          <div className="panel-heading">
            <div><h2>{t.status}</h2><p>{isMr ? 'प्राप्तीपासून निकालीपर्यंतची स्थिती' : 'From receipt through closure'}</p></div>
            <button className="text-button" onClick={() => go('complaints')}>{t.viewAll} <ExternalLink size={13}/></button>
          </div>
          <div className="donut-wrap">
            <div className={`donut ${sum ? '' : 'donut-empty'}`} style={{ background: `conic-gradient(${gradient})` }}><div><strong>{loading ? '…' : total}</strong><span>{isMr ? 'एकूण नोंदी' : 'total records'}</span></div></div>
            <div className="status-legend">
              <div><i className="dot-blue"/><span>{isMr ? 'प्राप्त' : 'Received'}</span><b>{loading ? '—' : received}</b></div>
              <div><i className="dot-violet"/><span>{isMr ? 'चौकशी' : 'Under inquiry'}</span><b>{loading ? '—' : inquiry}</b></div>
              <div><i className="dot-amber"/><span>{isMr ? 'तपास' : 'Investigation'}</span><b>{loading ? '—' : investigation}</b></div>
              <div><i className="dot-green"/><span>{isMr ? 'बंद' : 'Closed'}</span><b>{loading ? '—' : closed}</b></div>
            </div>
          </div>
        </section>
      </div>
      <div className="content-grid lower-grid">
        <section className="panel activity-panel">
          <div className="panel-heading"><div><h2>{t.recent}</h2><p>{isMr ? 'या पोलीस ठाण्याच्या अलीकडील नोंदी' : 'Latest records for this station'}</p></div></div>
          <div className="activity-list">
            {records.slice(0, 4).map(r => <div className="activity-row" key={r.id}>
              <div className="activity-icon"><FileText size={16}/></div>
              <div className="activity-main"><strong>{r.title}</strong><span>{r.entry_type} · {r.station} · {r.status || 'Received'}</span></div>
              <time>{new Date(r.created_at).toLocaleDateString('en-IN')}</time>
            </div>)}
            {!loading && !records.length && <div className="dashboard-empty"><div className="dashboard-empty-icon"><Activity size={21}/></div><strong>{isMr ? 'अद्याप नोंदी नाहीत' : 'No station records yet'}</strong><span>{isMr ? 'नोंद तयार केल्यावर आकडेवारी येथे दिसेल.' : 'Records will appear here once created in the station registers.'}</span></div>}
          </div>
        </section>
        <section className="panel quick-panel">
          <div className="panel-heading"><div><h2>{t.quick}</h2><p>{isMr ? 'सामान्य कृती' : 'Common actions'}</p></div><FileText size={17} className="muted-icon"/></div>
          <button className="quick-action" onClick={() => go('complaints')}><span className="quick-icon blue"><MessageSquareText size={17}/></span><span><b>{t.newComplaint}</b><small>{isMr ? 'तक्रार कार्यप्रवाह उघडा' : 'Open complaint workflow'}</small></span><span className="quick-arrow">↗</span></button>
          <button className="quick-action" onClick={() => go('law')}><span className="quick-icon violet"><BookOpen size={17}/></span><span><b>{t.searchLaw}</b><small>{isMr ? 'कायदे व स्रोत शोधा' : 'Search acts and sources'}</small></span><span className="quick-arrow">↗</span></button>
          <button className="quick-action" onClick={() => go('cases')}><span className="quick-icon amber"><ListChecks size={17}/></span><span><b>{t.draft}</b><small>{isMr ? 'तपास कामांची यादी' : 'Investigation task checklist'}</small></span><span className="quick-arrow">↗</span></button>
          <button className="quick-action" onClick={() => go('topics')}><span className="quick-icon green"><FileText size={17}/></span><span><b>{t.aiReview}</b><small>{isMr ? 'PDF संग्रह कार्यक्षेत्र' : 'Search and open topic PDFs'}</small></span><span className="quick-arrow">↗</span></button>
        </section>
      </div>
      <section className="module-section">
        <div className="section-heading"><div><h2>{isMr ? 'मॉड्यूल एक्सप्लोर करा' : 'Explore modules'}</h2><p>{isMr ? 'वेगवेगळ्या कार्यक्षेत्रांना भेट द्या' : 'Jump into the different workspaces'}</p></div><button className="outline-button small" onClick={() => go('complaints')}>{t.open} <ArrowUpRight size={14}/></button></div>
        <div className="module-grid">
          {modules.map((m: any) => { const Icon = m.icon; return <button className="module-card" key={m.key + m.title} onClick={() => go(m.key)}>
            <div className="module-card-top"><div className="module-icon"><Icon size={19}/></div><span className="module-count">{m.count}</span></div>
            <strong>{m.title}</strong><p>{m.desc}</p><span className="module-link">{t.open} <ArrowUpRight size={13}/></span>
          </button> })}
        </div>
      </section>
    </>
  )
}

function LawPage({ isMr, query, setQuery, records }: any) {
  const [pdfs, setPdfs] = useState<{name:string;topic:string;url:string;path:string}[]>([])
  const [pdfMessage, setPdfMessage] = useState('')
  useEffect(() => {
    let active = true
    const loadPdfs = async () => {
      const { data, error } = await supabase.storage.from('station-files').list('topic-pdfs', { limit: 200, sortBy: { column: 'name', order: 'desc' } })
      if (!active) return
      if (error) { setPdfMessage(isMr ? 'PDF संग्रह लोड करता आला नाही. Storage परवानग्या तपासा.' : 'Could not load topic PDFs. Check Storage permissions.'); return }
      const found = await Promise.all((data ?? []).filter(f => f.id && f.name.includes('__')).map(async f => {
        const { data: signed } = await supabase.storage.from('station-files').createSignedUrl('topic-pdfs/' + f.name, 3600)
        const parts = f.name.split('__')
        return signed?.signedUrl ? { topic: (parts[0] || 'Other').replace(/-/g, ' '), name: parts.slice(2).join('__') || f.name, url: signed.signedUrl, path: f.name } : null
      }))
      if (active) setPdfs(found.filter(Boolean) as {name:string;topic:string;url:string;path:string}[])
    }
    void loadPdfs()
    return () => { active = false }
  }, [isMr])
  const q = String(query || '').trim().toLowerCase()
  const matchingPdfs = pdfs.filter(p => !q || (p.topic + ' ' + p.name + ' ' + p.path).toLowerCase().includes(q))
  return (
    <div className="page-stack">
      <div className="legal-hero">
        <div className="legal-hero-icon"><Scale size={27}/></div>
        <div>
          <span className="eyebrow">{isMr ? 'कायदेशीर संशोधन' : 'LEGAL RESEARCH'}</span>
          <h2>{isMr ? 'कायदे शोध केंद्र' : 'Law & case-law library'}</h2>
          <p>{isMr ? 'कायदे आणि अपलोड केलेल्या विषयवार PDF मध्ये एकाच ठिकाणी शोधा.' : 'Search the law index and uploaded topic PDFs in one place.'}</p>
        </div>
      </div>
      <div className="law-search">
        <Search size={19}/>
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder={isMr ? 'कायदा, विषय, PDF फाइल किंवा संज्ञा शोधा…' : 'Search acts, topics, PDF filenames or keywords…'}/>
        <span>{records.length + matchingPdfs.length} {isMr ? 'परिणाम' : 'results'}</span>
      </div>
      <section className="panel" style={{padding:18}}>
        <div className="panel-heading"><div><h2>{isMr ? 'जुळणारे PDF दस्तऐवज' : 'Matching PDF documents'}</h2><p>{matchingPdfs.length} {isMr ? 'PDF' : 'PDFs'}</p></div></div>
        {pdfMessage && <p role="status">{pdfMessage}</p>}
        {!matchingPdfs.length && <p>{isMr ? 'या शोधासाठी विषयवार PDF आढळले नाहीत. प्रशासकाने Topic PDF Library मध्ये दस्तऐवज अपलोड केले आहेत का ते तपासा.' : 'No matching topic PDFs found. Check whether documents have been uploaded in Topic PDF Library.'}</p>}
        {matchingPdfs.map(p => <div className="activity-row" key={p.path}><div className="activity-icon"><FileText size={17}/></div><div className="activity-main"><strong>{p.name}</strong><span>{isMr ? 'विषय' : 'Topic'}: {p.topic}</span></div><a className="text-button" href={p.url} target="_blank" rel="noreferrer">{isMr ? 'PDF उघडा' : 'Open PDF'} <ExternalLink size={13}/></a></div>)}
      </section>
      <div className="law-cards">
        {records.map((l: any) => (
          <article className="law-card" key={l.title}>
            <div className="law-card-top"><div className="law-file-icon"><BookOpen size={19}/></div><span className="law-category">{l.category}</span></div>
            <h3>{isMr ? l.mr : l.title}</h3>
            {isMr && <p className="law-subtitle">{l.title}</p>}
            <p>{l.description}</p>
            <a href={`./laws/${encodeURIComponent(l.pdf)}`} target="_blank" rel="noreferrer" className="source-link">{isMr ? 'PDF मध्ये कायदा पहा' : 'View law in PDF'} <ExternalLink size={14}/></a>
          </article>
        ))}
        {!records.length && !matchingPdfs.length && <div className="empty-state">{isMr ? 'या शोधासाठी कायदे किंवा PDF सापडले नाहीत.' : 'No laws or PDFs matched this search.'}</div>}
      </div>
      <div className="notice-inline legal-warning">
        <ShieldCheck size={17}/>
        <span>{isMr ? 'हा शोध कायद्यांची नावे, विषय आणि PDF फाइलनाव तपासतो; PDF मधील संपूर्ण मजकूर शोधण्यासाठी स्वतंत्र मजकूर-इंडेक्स आवश्यक आहे. अचूक तरतूद व दुरुस्त्या अधिकृत स्रोतांवरून तपासा.' : 'This searches law metadata, topic names and PDF filenames; searching the full text inside PDFs requires a separate text index. Verify exact provisions and amendments from official sources.'}</span>
      </div>
    </div>
  )
}

function TopicPdfLibrary({ isMr, isAdmin }: { isMr: boolean; isAdmin: boolean }) {
 const [docs,setDocs]=useState<{name:string;topic:string;path:string;url:string}[]>([]),[topic,setTopic]=useState(''),[search,setSearch]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false)
 const storage=()=>supabase.storage.from('station-files')
 const load=async()=>{const {data,error}=await storage().list('topic-pdfs',{limit:200,sortBy:{column:'name',order:'desc'}});if(error){setMessage(isMr?'PDF सूची लोड झाली नाही. Storage परवानग्या तपासा.':'Could not load PDFs. Check Storage permissions.');return}const out=[];for(const f of (data||[]).filter(x=>x.id&&x.name.includes('__'))){const path='topic-pdfs/'+f.name;const {data:l}=await storage().createSignedUrl(path,3600);if(l?.signedUrl){const p=f.name.split('__');out.push({topic:(p[0]||'Other').replace(/-/g,' '),name:p.slice(2).join('__')||f.name,path,url:l.signedUrl})}}setDocs(out)}
 useEffect(()=>{void load()},[])
 const upload=async(el:HTMLInputElement)=>{const f=el.files?.[0];el.value='';if(!f)return;const t=topic.trim().replace(/[^\p{L}\p{N} -]+/gu,'').replace(/\s+/g,' ').slice(0,80);if(!t){setMessage(isMr?'विषयाचे नाव लिहा.':'Enter a topic first.');return}if(!f.name.toLowerCase().endsWith('.pdf')||(f.type&&f.type!=='application/pdf')){setMessage(isMr?'फक्त PDF फाइल स्वीकारली जाते.':'PDF files only.');return}if(f.size>20*1024*1024){setMessage(isMr?'फाइल कमाल 20 MB असावी.':'File must be 20 MB or smaller.');return}setBusy(true);const name=f.name.replace(/[^\p{L}\p{N}._-]+/gu,'_').slice(-120);const {error}=await storage().upload('topic-pdfs/'+t.toLowerCase().replace(/\s+/g,'-')+'__'+Date.now()+'__'+name,f,{contentType:'application/pdf',upsert:false});setBusy(false);if(error){setMessage(isMr?'अपलोड अयशस्वी. Storage परवानग्या तपासा.':'Upload failed. Check Storage policies.');return}setMessage(isMr?'PDF अपलोड झाला.':'PDF uploaded.');setTopic('');await load()}
 const visible=docs.filter(d=>(d.topic+' '+d.name).toLowerCase().includes(search.toLowerCase()))
 return <div className="page-stack"><div className="integration-warning"><FileText size={20}/><div><strong>{isMr?'विषयानुसार PDF ज्ञानसंग्रह':'Topic-based PDF knowledge library'}</strong><p>{isMr?'Indus Knowledge च्या संदर्भाप्रमाणे विषयवार दस्तऐवज संग्रह. AI चॅट नाही.':'Inspired by Indus Knowledge: a searchable PDF library, not an AI chat.'}</p></div></div>
 {isAdmin&&<section className="panel" style={{padding:18}}><h2>{isMr?'विषयासाठी PDF अपलोड करा':'Upload a topic PDF'}</h2><label className="field-label" htmlFor="topic-name">{isMr?'विषयाचे नाव':'Topic name'}</label><input id="topic-name" value={topic} onChange={e=>setTopic(e.target.value)} maxLength={80} placeholder={isMr?'कायदे, परिपत्रके, प्रशिक्षण…':'Laws, circulars, training…'}/><div style={{marginTop:12}}><label className="field-label" htmlFor="topic-file">{isMr?'PDF फाइल':'PDF file'}</label><AppleFilePicker id="topic-file" accept=".pdf,application/pdf" disabled={busy} label={isMr ? "PDF फाइल निवडा" : "Choose a PDF file"} hint={isMr ? "PDF • कमाल 20 MB" : "PDF • up to 20 MB"} onSelect={input=>void upload(input)} /></div><p className="fine-print">{isMr?'फक्त PDF • कमाल 20 MB.':'PDF only • maximum 20 MB.'}</p>{message&&<p role="status">{message}</p>}</section>}
 {!isAdmin&&message&&<p role="status">{message}</p>}
 <section className="panel" style={{padding:18}}><div className="panel-heading"><div><h2>{isMr?'विषय आणि दस्तऐवज':'Topics and documents'}</h2><p>{visible.length} {isMr?'दस्तऐवज':'documents'}</p></div><button className="outline-button" onClick={()=>void load()}>{isMr?'रीफ्रेश':'Refresh'}</button></div><input aria-label={isMr?'विषय शोधा':'Search topics'} value={search} onChange={e=>setSearch(e.target.value)} placeholder={isMr?'विषय किंवा फाइल शोधा…':'Search topics or filenames…'}/>{!visible.length?<p style={{padding:24}}>{isMr?'अद्याप PDF नाहीत. प्रशासकाने PDF अपलोड करावा.':'No PDFs yet. An administrator can upload one.'}</p>:<div className="activity-list">{visible.map(d=><div className="activity-row" key={d.path}><div className="activity-icon"><FileText size={17}/></div><div className="activity-main"><strong>{d.name}</strong><span>{isMr?'विषय':'Topic'}: {d.topic}</span></div><a className="text-button" href={d.url} target="_blank" rel="noreferrer">{isMr?'PDF उघडा':'Open PDF'} <ExternalLink size={13}/></a></div>)}</div>}<p className="fine-print">{isMr?'दुवे 1 तासाने कालबाह्य होतात. Storage policies योग्य असणे आवश्यक आहे.':'Links expire after one hour. Storage policies must be configured.'}</p></section></div>
}

type LeaveRequest = { id: string; user_id: string; leave_type: string; start_date: string; end_date: string; reason: string; status: string; reviewer_note: string | null; created_at: string }
type WorkTask = { id: string; title: string; description: string; due_date: string | null; priority: string; status: string; created_by: string; assigned_to: string | null; station: string | null; created_at: string }

function SecurityPage({ isMr }: { isMr: boolean }) {
  const items = [
    { title: isMr ? 'Supabase Row Level Security (RLS)' : 'Supabase Row Level Security (RLS)', detail: isMr ? 'profiles, station_records, आणि Storage बकेटच्या SELECT/INSERT/UPDATE/DELETE धोरणांची प्रत्यक्ष तपासणी करा.' : 'Inspect actual SELECT/INSERT/UPDATE/DELETE policies for profiles, station_records, and the Storage bucket.', status: isMr ? 'तपासणी आवश्यक' : 'Review required' },
    { title: isMr ? 'भूमिका व खाते मंजुरी' : 'Role and account approval', detail: isMr ? 'फक्त मंजूर admin ने इतर खाते मंजूर करावे किंवा भूमिका बदलावी. स्वतःला admin बनवण्याचा प्रयत्न रोखला जातो याची चाचणी करा.' : 'Only an approved admin should approve accounts or change roles. Test that self-approval and self-promotion are denied.', status: isMr ? 'तपासणी आवश्यक' : 'Review required' },
    { title: isMr ? 'दस्तऐवज स्टोरेज' : 'Document storage', detail: isMr ? 'station-files बकेट खाजगी ठेवा; signed URL कालमर्यादा, upload path आणि delete धोरण तपासा.' : 'Keep station-files private; review signed URL expiry, upload paths, and delete policies.', status: isMr ? 'तपासणी आवश्यक' : 'Review required' },
    { title: isMr ? 'PDF दस्तऐवज प्रवेश' : 'PDF document access', detail: isMr ? 'मंजुरी मिळेपर्यंत वास्तविक प्रकरण, पुरावे, नागरिक किंवा कर्मचारी माहिती PDF संग्रह वापरण्यापूर्वी प्रवेश धोरणे तपासा.' : 'Keep documents restricted to approved users. Review Storage policies before uploading confidential records.', status: isMr ? 'वापर मर्यादित' : 'Use restricted' },
    { title: isMr ? 'बॅकअप व पुनर्संचयित चाचणी' : 'Backup and restore test', detail: isMr ? 'डेटाबेस बॅकअप, पुनर्संचयित प्रक्रिया आणि घटना प्रतिसादाची नोंद तपासा.' : 'Verify database backups, restore procedures, and incident response documentation.', status: isMr ? 'तपासणी आवश्यक' : 'Review required' },
  ]
  return <div className="page-stack">
    <div className="integration-warning"><ShieldCheck size={20}/><div><strong>{isMr ? 'सुरक्षा स्थिती: अद्याप प्रमाणित नाही' : 'Security status: not yet verified'}</strong><p>{isMr ? 'हा पृष्ठ तपासणी सूची आहे; तो स्वयंचलित सुरक्षा ऑडिट नाही. सर्व तपासण्या पूर्ण होईपर्यंत वास्तविक किंवा गोपनीय पोलीस डेटा वापरू नका.' : 'This page is a review checklist, not an automated security audit. Do not use real or confidential police data until all checks are completed.'}</p></div></div>
    <section className="panel" style={{ padding: 18 }}>
      <div className="panel-heading"><div><h2>{isMr ? 'प्रवेश व गोपनीयता तपासणी' : 'Access and privacy review'}</h2><p>{isMr ? 'डेटाबेस व होस्टिंग प्रशासकासोबत प्रत्येक बाब तपासा.' : 'Review each item with the database and hosting administrator.'}</p></div><span className="demo-chip">{isMr ? 'पडताळलेले नाही' : 'Not verified'}</span></div>
      {items.map((item, index) => <div key={item.title} style={{ borderTop: '1px solid var(--line)', padding: '14px 0' }}>
        <div style={{ display:'flex', justifyContent:'space-between', gap:12, flexWrap:'wrap' }}><strong>{String(index + 1).padStart(2,'0')} · {item.title}</strong><span className="demo-chip">{item.status}</span></div>
        <p>{item.detail}</p>
      </div>)}
      <p className="fine-print">{isMr ? 'मार्गदर्शक: ' : 'Setup guide: '}<a href="https://github.com/Sairaj059109/thane-city-police-portal/blob/main/supabase/LEAVE-TASKS-SETUP.md" target="_blank" rel="noreferrer">{isMr ? 'रजा व कामे डेटाबेस सेटअप' : 'Leave and Tasks database setup'}</a></p>
    </section>
  </div>
}

function DocumentsPage({ isMr, profile }: { isMr: boolean; profile: OfficerProfile }) {
  return <div className="page-stack">
    <div className="integration-warning"><ShieldCheck size={20}/><div><strong>{isMr ? 'दस्तऐवज प्रवेश सुरक्षितता' : 'Document access safety'}</strong><p>{isMr ? 'फाइल अपलोड करण्यापूर्वी Supabase Storage मधील station-files बकेटच्या प्रवेश धोरणांची पडताळणी करा. सार्वजनिक किंवा गोपनीय अधिकृत नोंदी येथे अपलोड करू नका.' : 'Before uploading, verify the station-files bucket access policies in Supabase Storage. Do not upload public, confidential, or operational police records until access has been approved.'}</p></div></div>
    <FileVault section="documents" isMr={isMr} userId={profile.id} isAdmin={profile.role === 'admin'} />
    <section className="panel" style={{ padding: 18 }}>
      <h2>{isMr ? 'दस्तऐवज व्यवस्थापन स्थिती' : 'Document workflow status'}</h2>
      <p>{isMr ? 'फाइल यादी व अपलोड सुविधा कॉन्फिगर केलेल्या Supabase Storage बकेटवर अवलंबून आहे. प्रवेश नोंदवही आणि दस्तऐवज वर्गीकरणासाठी स्वतंत्र मंजूर धोरण आवश्यक आहे.' : 'The file list and upload depend on a configured Supabase Storage bucket. An approved policy is required for document classification and access auditing.'}</p>
    </section>
  </div>
}

function LeaveManager({ profile, isMr }: { profile: OfficerProfile; isMr: boolean }) {
  const [items, setItems] = useState<LeaveRequest[]>([])
  const [leaveType, setLeaveType] = useState('Casual leave')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [reason, setReason] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const isAdmin = profile.role === 'admin'
  const load = async () => {
    const { data, error } = await supabase.from('leave_requests').select('*').order('created_at', { ascending: false }).limit(200)
    if (error) setMessage(isMr ? 'रजा डेटाबेस उपलब्ध नाही. migration व RLS धोरणे लागू आहेत का ते तपासा.' : 'Leave database is not available. Check whether the migration and RLS policies have been applied.')
    else setItems((data ?? []) as LeaveRequest[])
  }
  useEffect(() => { void load() }, [])
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (end < start) return setMessage(isMr ? 'शेवटची तारीख सुरुवातीच्या तारखेपूर्वी असू शकत नाही.' : 'End date cannot be before start date.')
    setBusy(true)
    const { error } = await supabase.from('leave_requests').insert({ user_id: profile.id, leave_type: leaveType, start_date: start, end_date: end, reason: reason.trim() })
    setBusy(false)
    if (error) return setMessage(isMr ? 'अर्ज जतन झाला नाही. डेटाबेस स्थलांतर व परवानग्या तपासा.' : 'Request was not saved. Check database migration and permissions.')
    setMessage(isMr ? 'रजेचा अर्ज सादर झाला.' : 'Leave request submitted.')
    setStart(''); setEnd(''); setReason('')
    await load()
  }
  const decide = async (id: string, status: string) => {
    const { error } = await supabase.from('leave_requests').update({ status, reviewer_id: profile.id }).eq('id', id)
    setMessage(error ? (isMr ? 'स्थिती बदलता आली नाही. प्रशासक परवानग्या तपासा.' : 'Could not update status. Check admin permissions.') : (isMr ? 'रजा स्थिती अद्ययावत केली.' : 'Leave status updated.'))
    if (!error) await load()
  }
  return <div className="page-stack">
    <section className="panel" style={{ padding: 18 }}>
      <h2>{isMr ? 'रजेचा नवीन अर्ज' : 'New leave request'}</h2>
      <p>{isMr ? 'हा अर्ज डेटाबेस स्थलांतर लागू झाल्यावरच जतन होईल.' : 'Requests are saved only after the database migration is applied.'}</p>
      <form onSubmit={e => void submit(e)}>
        <label>{isMr ? 'रजेचा प्रकार' : 'Leave type'}<select required value={leaveType} onChange={e => setLeaveType(e.target.value)} style={{ display:'block', width:'100%', margin:'4px 0 12px', padding:10, border:'1px solid var(--line)', borderRadius:7 }}><option>Casual leave</option><option>Earned leave</option><option>Medical leave</option><option>Other</option></select></label>
        <div className="content-grid"><label>{isMr ? 'पासून' : 'Start date'}<input required type="date" value={start} onChange={e => setStart(e.target.value)} style={{ display:'block', width:'100%', margin:'4px 0 12px', padding:10, border:'1px solid var(--line)', borderRadius:7 }} /></label><label>{isMr ? 'पर्यंत' : 'End date'}<input required type="date" min={start || undefined} value={end} onChange={e => setEnd(e.target.value)} style={{ display:'block', width:'100%', margin:'4px 0 12px', padding:10, border:'1px solid var(--line)', borderRadius:7 }} /></label></div>
        <label>{isMr ? 'कारण (संवेदनशील वैयक्तिक माहिती लिहू नका)' : 'Reason (do not include sensitive personal information)'}<textarea required maxLength={1000} rows={3} value={reason} onChange={e => setReason(e.target.value)} style={{ display:'block', width:'100%', margin:'4px 0 12px', padding:10, border:'1px solid var(--line)', borderRadius:7 }} /></label>
        <button className="primary-button" disabled={busy}>{busy ? (isMr ? 'सादर होत आहे…' : 'Submitting…') : (isMr ? 'अर्ज सादर करा' : 'Submit request')}</button>
      </form>
      {message && <p role="status">{message}</p>}
    </section>
    <section className="panel" style={{ padding: 18 }}>
      <h2>{isMr ? 'रजा अर्ज' : 'Leave requests'}</h2>
      {!items.length && <p>{isMr ? 'दाखवण्यासाठी रजा अर्ज नाहीत.' : 'No leave requests to display.'}</p>}
      {items.map(item => <div key={item.id} style={{ borderTop:'1px solid var(--line)', padding:'12px 0' }}>
        <strong>{item.leave_type} · {item.start_date} – {item.end_date}</strong>
        <p>{item.reason}</p><small>{isMr ? 'स्थिती' : 'Status'}: {item.status}</small>
        {isAdmin && item.status === 'Pending' && <div style={{ display:'flex', gap:8, marginTop:8 }}><button className="outline-button small" onClick={() => void decide(item.id, 'Approved')}>{isMr ? 'मंजूर' : 'Approve'}</button><button className="outline-button small" onClick={() => void decide(item.id, 'Rejected')}>{isMr ? 'नामंजूर' : 'Reject'}</button></div>}
        {item.reviewer_note && <p>{item.reviewer_note}</p>}
      </div>)}
    </section>
  </div>
}

function TaskManager({ profile, isMr }: { profile: OfficerProfile; isMr: boolean }) {
  const [items, setItems] = useState<WorkTask[]>([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [priority, setPriority] = useState('Normal')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const load = async () => {
    const { data, error } = await supabase.from('work_tasks').select('*').order('created_at', { ascending: false }).limit(200)
    if (error) setMessage(isMr ? 'कामांचा डेटाबेस उपलब्ध नाही. migration व RLS धोरणे लागू आहेत का ते तपासा.' : 'Task database is not available. Check whether the migration and RLS policies have been applied.')
    else setItems((data ?? []) as WorkTask[])
  }
  useEffect(() => { void load() }, [])
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    const { error } = await supabase.from('work_tasks').insert({ title: title.trim(), description: description.trim(), due_date: dueDate || null, priority, created_by: profile.id, station: profile.police_station })
    setBusy(false)
    if (error) return setMessage(isMr ? 'काम जतन झाले नाही. डेटाबेस स्थलांतर व परवानग्या तपासा.' : 'Task was not saved. Check database migration and permissions.')
    setMessage(isMr ? 'काम तयार केले.' : 'Task created.')
    setTitle(''); setDescription(''); setDueDate(''); setPriority('Normal')
    await load()
  }
  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from('work_tasks').update({ status }).eq('id', id)
    setMessage(error ? (isMr ? 'स्थिती बदलता आली नाही.' : 'Could not update status.') : (isMr ? 'कामाची स्थिती अद्ययावत केली.' : 'Task status updated.'))
    if (!error) await load()
  }
  return <div className="page-stack">
    <section className="panel" style={{ padding: 18 }}>
      <h2>{isMr ? 'नवीन काम' : 'Create task'}</h2>
      <form onSubmit={e => void submit(e)}>
        <label>{isMr ? 'कामाचे शीर्षक' : 'Task title'}<input required maxLength={160} value={title} onChange={e => setTitle(e.target.value)} style={{ display:'block', width:'100%', margin:'4px 0 12px', padding:10, border:'1px solid var(--line)', borderRadius:7 }} /></label>
        <label>{isMr ? 'तपशील' : 'Description'}<textarea rows={3} maxLength={2000} value={description} onChange={e => setDescription(e.target.value)} style={{ display:'block', width:'100%', margin:'4px 0 12px', padding:10, border:'1px solid var(--line)', borderRadius:7 }} /></label>
        <div className="content-grid"><label>{isMr ? 'अंतिम तारीख' : 'Due date'}<input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} style={{ display:'block', width:'100%', margin:'4px 0 12px', padding:10, border:'1px solid var(--line)', borderRadius:7 }} /></label><label>{isMr ? 'प्राधान्य' : 'Priority'}<select value={priority} onChange={e => setPriority(e.target.value)} style={{ display:'block', width:'100%', margin:'4px 0 12px', padding:10, border:'1px solid var(--line)', borderRadius:7 }}><option>Low</option><option>Normal</option><option>High</option></select></label></div>
        <button className="primary-button" disabled={busy}>{busy ? (isMr ? 'जतन होत आहे…' : 'Saving…') : (isMr ? 'काम जतन करा' : 'Save task')}</button>
      </form>
      {message && <p role="status">{message}</p>}
    </section>
    <section className="panel" style={{ padding: 18 }}>
      <h2>{isMr ? 'कामांची यादी' : 'Task list'}</h2>
      {!items.length && <p>{isMr ? 'दाखवण्यासाठी कामे नाहीत.' : 'No tasks to display.'}</p>}
      {items.map(item => <div key={item.id} style={{ borderTop:'1px solid var(--line)', padding:'12px 0' }}>
        <strong>{item.title}</strong> <span className="demo-chip">{item.priority}</span>
        {item.due_date && <p>{isMr ? 'अंतिम तारीख' : 'Due'}: {item.due_date}</p>}
        {item.description && <p>{item.description}</p>}
        <label>{isMr ? 'स्थिती' : 'Status'} <select value={item.status} onChange={e => void updateStatus(item.id, e.target.value)} style={{ marginLeft:8, padding:6 }}><option>Open</option><option>In progress</option><option>Completed</option><option>Cancelled</option></select></label>
      </div>)}
    </section>
  </div>
}

function GenericPage({ isMr, icon: Icon, title, intro, rows }: any) {
  const [done, setDone] = useState<string[]>([])
  return (
    <div className="page-stack">
      <div className="module-intro-card"><div className="module-intro-icon"><Icon size={25}/></div><div><h2>{title}</h2><p>{intro}</p></div></div>
      <div className="panel checklist-panel">
        <div className="panel-heading"><div><h2>{isMr ? 'कार्यसूची' : 'Work checklist'}</h2><p>{isMr ? 'सत्रातील प्रगती' : 'Session progress'}</p></div><span className="demo-chip">{done.length}/{rows.length} {isMr ? 'पूर्ण' : 'done'}</span></div>
        <div className="checklist">
          {rows.map((row: string, i: number) => (
            <button key={row} className={`checklist-row ${done.includes(row) ? 'complete' : ''}`} onClick={() => setDone(done.includes(row) ? done.filter(r => r !== row) : [...done, row])}>
              <span className="check-box">{done.includes(row) && <CheckCircle2 size={17}/>}</span><span>{row}</span><span className="row-number">{String(i + 1).padStart(2, '0')}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}


type AgentId = 'legal' | 'marathi' | 'summary' | 'checklist' | 'translate' | 'general'
const agentChoices: { id: AgentId; en: string; mr: string; instruction: string }[] = [
  { id: 'legal', en: 'Legal Research Assistant', mr: 'कायदे संशोधन सहाय्यक', instruction: 'Help with general legal research. Ask for jurisdiction and date when needed. Cite the law or source only when known; never invent section numbers or judgments. Tell the user to verify official current text.' },
  { id: 'marathi', en: 'Marathi Drafting Assistant', mr: 'मराठी मसुदा सहाय्यक', instruction: 'Draft clear formal Marathi administrative text when requested. Use placeholders for names, case numbers, dates and confidential facts.' },
  { id: 'summary', en: 'Document Summariser', mr: 'दस्तऐवज सारांश', instruction: 'Summarise only the text provided by the user. Separate facts from assumptions and flag missing context. Remind users not to paste confidential police or personal data.' },
  { id: 'checklist', en: 'Investigation Checklist Helper', mr: 'तपास कार्यसूची सहाय्यक', instruction: 'Provide a neutral, non-case-specific procedural checklist. Do not make determinations of guilt, recommend unlawful surveillance, or replace official departmental procedures.' },
  { id: 'translate', en: 'English–Marathi Translator', mr: 'इंग्रजी–मराठी अनुवादक', instruction: 'Translate faithfully between English and Marathi, preserving meaning and formatting. Flag ambiguous legal terms instead of guessing.' },
  { id: 'general', en: 'General Assistant', mr: 'सामान्य सहाय्यक', instruction: 'Answer general work and productivity questions accurately. Be transparent about uncertainty and never claim access to police systems or live official records.' }
]
function AIAgentCentre({ isMr }: { isMr: boolean }) {
  const [agent, setAgent] = useState<AgentId>('legal')
  const [provider, setProvider] = useState('')
  const [connections, setConnections] = useState<string[]>([])
  const [prompt, setPrompt] = useState('')
  const [answer, setAnswer] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [history, setHistory] = useState<{ role: 'user' | 'assistant'; content: string }[]>([])
  useEffect(() => {
    let alive = true
    void supabase.functions.invoke('user-ai-connections', { body: { action: 'list' } }).then(({ data, error }) => {
      if (!alive) return
      if (error || data?.error) setError(isMr ? 'AI जोडणी लोड करता आली नाही. Edge Function आणि Supabase सेटअप तपासा.' : 'Could not load AI connections. Check the Edge Function and Supabase setup.')
      else {
        const supportedChatProviders = new Set(['gemini', 'groq', 'openrouter', 'openai', 'anthropic', 'cohere'])
        const connected = (data?.connections ?? []).map((x: { provider: string }) => x.provider).filter((id: string) => supportedChatProviders.has(id))
        setConnections(connected)
        setProvider((old: string) => old || connected[0] || '')
      }
    })
    return () => { alive = false }
  }, [isMr])
  const send = async (e: FormEvent) => {
    e.preventDefault()
    const text = prompt.trim()
    if (!text || !provider || busy) return
    setBusy(true); setError(''); setAnswer('')
    const nextHistory: { role: 'user' | 'assistant'; content: string }[] = [...history, { role: 'user' as const, content: text }].slice(-8)
    const selected = agentChoices.find(x => x.id === agent)!
    const { data, error: invokeError } = await supabase.functions.invoke('user-ai-connections', {
      body: { action: 'chat', provider, agent, instruction: selected.instruction, messages: nextHistory }
    })
    setBusy(false)
    if (invokeError || data?.error) {
      setError(data?.error || invokeError?.message || (isMr ? 'विनंती अयशस्वी.' : 'Request failed.'))
      return
    }
    const reply = String(data?.reply || '').trim()
    if (!reply) { setError(isMr ? 'AI कडून रिकामा प्रतिसाद मिळाला.' : 'The AI returned an empty response.'); return }
    const updatedHistory: { role: 'user' | 'assistant'; content: string }[] = [...nextHistory, { role: 'assistant' as const, content: reply }].slice(-8)
    setHistory(updatedHistory)
    setAnswer(reply); setPrompt('')
  }
  const clear = () => { setHistory([]); setAnswer(''); setError('') }
  return <div className="page-stack">
    <div className="integration-warning"><Shield size={20}/><div><strong>{isMr ? 'AI वापर सुरक्षितता' : 'AI use and data safety'}</strong><p>{isMr ? 'गोपनीय पोलीस माहिती, वैयक्तिक माहिती, पुरावे किंवा प्रत्यक्ष प्रकरणांचे तपशील येथे पेस्ट करू नका. विभागाची मंजुरी नसताना बाह्य AI वापरू नका.' : 'Do not paste confidential police information, personal data, evidence, or real case details. Do not use external AI without departmental approval.'}</p></div></div>
    <section className="panel" style={{padding:18}}>
      <div className="panel-heading"><div><h2>{isMr ? 'AI एजंट केंद्र' : 'AI Agent Centre'}</h2><p>{isMr ? 'विशिष्ट कामासाठी सहाय्यक निवडा. फक्त मोफत वापर; पैसे भरू नका. प्रतिसाद तपासूनच वापरा.' : 'Choose a task-focused assistant. Free-tier models only; never pay or upgrade. Verify every response before use.'}</p></div><button type="button" className="secondary-button" onClick={clear}>{isMr ? 'चॅट साफ करा' : 'Clear chat'}</button></div>
      <div className="integration-grid">
        {agentChoices.map(item => <button type="button" key={item.id} className={agent === item.id ? 'integration-card active' : 'integration-card'} onClick={() => setAgent(item.id)} style={{textAlign:'left',cursor:'pointer',color:'var(--text)',background:agent===item.id?'var(--panel-alt)':'var(--panel)'}}><span className="integration-icon"><Bot size={19}/></span><h3>{isMr ? item.mr : item.en}</h3><span className="muted">{agent===item.id ? (isMr ? 'निवडले' : 'Selected') : (isMr ? 'निवडण्यासाठी क्लिक करा' : 'Select agent')}</span></button>)}
      </div>
      {!connections.length && <p role="status">{isMr ? 'चॅट सुरू करण्यासाठी Integration Hub मध्ये समर्थित AI provider ची API key जोडा.' : 'To start chatting, add a supported AI provider API key in the Integration Hub.'}</p>}
      {connections.length > 0 && <label style={{display:'block',margin:'16px 0'}}>{isMr ? 'AI Provider' : 'AI provider'}<select value={provider} onChange={e => setProvider(e.target.value)} style={{display:'block',width:'100%',padding:10,marginTop:6,border:'1px solid var(--line)',borderRadius:8,background:'var(--panel)',color:'var(--text)'}}>{connections.map(id => <option key={id} value={id}>{id}</option>)}</select></label>}
      {history.length > 0 && <div className="panel" style={{padding:14,margin:'14px 0'}} aria-live="polite">{history.map((item,i) => <div key={i} style={{padding:'10px 0',borderBottom:'1px solid var(--line)',whiteSpace:'pre-wrap'}}><strong>{item.role==='user' ? (isMr?'तुम्ही':'You') : 'AI'}:</strong><p>{item.content}</p></div>)}</div>}
      <form onSubmit={e => void send(e)}>
        <label>{isMr ? 'तुमचा प्रश्न (गोपनीय माहिती नको)' : 'Your prompt (no confidential information)'}<textarea value={prompt} onChange={e => setPrompt(e.target.value)} required maxLength={6000} rows={4} placeholder={isMr ? 'सामान्य, बनावट किंवा सार्वजनिक माहिती वापरा…' : 'Use general, synthetic, or public information…'} style={{display:'block',width:'100%',padding:12,marginTop:6,border:'1px solid var(--line)',borderRadius:8,background:'var(--panel)',color:'var(--text)'}} /></label>
        <div style={{display:'flex',gap:12,alignItems:'center',flexWrap:'wrap',marginTop:12}}><button className="primary-button" disabled={busy || !connections.length || !prompt.trim()}>{busy ? (isMr?'विचार करत आहे…':'Thinking…') : (isMr?'AI ला विचारा':'Ask AI')}</button><span className="muted">{isMr ? 'प्रदाता मर्यादा लागू. अमर्यादित किंवा नेहमी मोफत वापराची हमी नाही.' : 'Provider quotas apply. Unlimited or permanently free usage is not guaranteed.'}</span></div>
      </form>
      {error && <p role="alert" style={{color:'var(--danger,#b91c1c)'}}>{error}</p>}
      {answer && <div className="panel" style={{padding:14,marginTop:14}}><h3>{isMr ? 'AI प्रतिसाद' : 'AI response'}</h3><p style={{whiteSpace:'pre-wrap'}}>{answer}</p></div>}
      <p className="muted" style={{fontSize:12}}>AI responses can be wrong or outdated. Verify laws against official sources. This demo is not connected to CCTNS, ICJS, or any government police system.</p>
    </section>
  </div>
}

function IntegrationsPage({ isMr }: any) {
  const officialItems = [
    { name: 'CCTNS', desc: isMr ? 'अधिकृत प्रवेश व इंटरफेस आवश्यक.' : 'Official authorisation and interface required.', status: isMr ? 'अधिकृत पोर्टल' : 'Official portal', icon: Database },
    { name: 'ICJS', desc: isMr ? 'अधिकृत मंजुरी व इंटरफेस आवश्यक.' : 'Official approval and interface required.', status: 'Official portal', icon: Plug },
    { name: 'India Code', desc: isMr ? 'अधिकृत कायदे संकेतस्थळाचा दुवा.' : 'Official legislation portal.', status: isMr ? 'बाह्य दुवा' : 'External link', icon: Scale },
    { name: 'Supreme Court / Bombay High Court', desc: isMr ? 'अधिकृत न्यायनिर्णय शोध दुवे.' : 'Official judgment research portals.', status: 'External link', icon: Gavel }
  ]
  const cloudAi = [
    { id:'gemini', name:'Google Gemini', url:'https://aistudio.google.com/apikey', desc:'Gemini API key; hosted cloud AI.', icon:Sparkles, oauth:'Google OAuth is not configured for this app; use an API key.' },
    { id:'groq', name:'GroqCloud', url:'https://console.groq.com/keys', desc:'Hosted models; API key and provider limits apply.', icon:Zap, oauth:'API key only in this implementation.' },
    { id:'openrouter', name:'OpenRouter', url:'https://openrouter.ai/settings/keys', desc:'Selected free models may be available; model limits vary.', icon:Bot, oauth:'API key only in this implementation.' },
    { id:'cohere', name:'Cohere', url:'https://dashboard.cohere.com/api-keys', desc:'API access and limits depend on account plan.', icon:BrainCircuit, oauth:'API key only; live test not enabled yet.' },
    { id:'openai', name:'OpenAI API', url:'https://platform.openai.com/api-keys', desc:'API billing is separate from ChatGPT subscriptions.', icon:Bot, oauth:'ChatGPT login OAuth is not enabled; use an API key.' },
    { id:'anthropic', name:'Anthropic Claude API', url:'https://console.anthropic.com/settings/keys', desc:'API access and billing depend on the provider account.', icon:Sparkles, oauth:'Claude consumer login is not an API connection; use an API key.' },
  ]
  const [connections,setConnections] = useState<string[]>([])
  const [apiKeys,setApiKeys] = useState<Record<string,string>>({})
  const [busy,setBusy] = useState(false)
  const [message,setMessage] = useState('')
  const [messageError,setMessageError] = useState(false)
  const callAi = async (body:Record<string,unknown>) => {
    setBusy(true); setMessage(''); setMessageError(false)
    const { data,error } = await supabase.functions.invoke('user-ai-connections',{body})
    setBusy(false)
    if (error || data?.error) { setMessage(data?.error || error?.message || 'Request failed.'); setMessageError(true); return null }
    return data
  }
  const loadConnections = async () => {
    const data = await callAi({action:'list'})
    if (data?.connections) setConnections(data.connections.map((x:any)=>x.provider))
  }
  useEffect(() => { void loadConnections() }, [])
  const disconnect = async (id:string) => {
    const data = await callAi({action:'disconnect',provider:id})
    if (data?.ok) { setConnections(old=>old.filter(x=>x!==id)); setMessage(isMr?'जोडणी काढली.':'Connection removed.'); setMessageError(false) }
  }
  const testConnection = async (id:string) => {
    const data = await callAi({action:'test',provider:id})
    if (data?.ok) { setMessage(data.message || 'Test successful.'); setMessageError(false) }
  }
  const saveConnection = async (id:string) => {
    const api_key = (apiKeys[id] || '').trim()
    if (api_key.length < 8) { setMessage('Enter a valid API key.'); setMessageError(true); return }
    const data = await callAi({action:'save',provider:id,api_key})
    if (data?.ok) { setConnections(old=>old.includes(id)?old:[...old,id]); setApiKeys(old=>({...old,[id]:''})); setMessage('API key encrypted and saved. Test the connection before use.'); setMessageError(false) }
  }
  return (
    <div className="page-stack">
      <div className="integration-warning"><Shield size={20}/><div><strong>{isMr ? 'वैयक्तिक AI जोडणी' : 'Personal AI connections'}</strong><p>{isMr ? 'प्रत्येक वापरकर्ता स्वतःची API की जोडतो. की सर्व्हरवर एन्क्रिप्ट करून ठेवली जाते.' : 'Each signed-in user manages their own API keys. Keys are encrypted before server-side storage and are never displayed again.'}</p></div></div>
      <section className="panel" style={{padding:18}}>
        <div className="panel-heading"><div><h2>{isMr?'तुमच्या जोडण्या':'Your AI connections'}</h2><p>Free usage is not guaranteed. Requests stop on provider quota/payment errors; this portal will not upgrade or retry automatically.</p></div></div>
        <div className="integration-grid">
          {cloudAi.map(it => {
            const Icon=it.icon, connected=connections.includes(it.id)
            return <div className="integration-card" key={it.id}>
              <div className="integration-card-top"><span className="integration-icon"><Icon size={20}/></span><span className="connection-pill link-only"><i/>{connected?'Connected':'Not connected'}</span></div>
              <h3>{it.name}</h3><p>{it.desc}</p><p className="muted" style={{fontSize:12}}>{it.oauth}</p>
              <div className="integration-bottom"><a href={it.url} target="_blank" rel="noreferrer">Provider dashboard <ExternalLink size={14}/></a>
                {connected ? <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button type="button" className="secondary-button" disabled={busy} onClick={()=>void testConnection(it.id)}>Test</button><button type="button" className="secondary-button" disabled={busy} onClick={()=>void disconnect(it.id)}>Disconnect</button></div> : <div style={{display:'flex',gap:8,flexWrap:'wrap',width:'100%'}}><input type="password" autoComplete="off" aria-label={`${it.name} API key`} placeholder="Paste API key" value={apiKeys[it.id] || ''} onChange={e=>setApiKeys(old=>({...old,[it.id]:e.target.value}))} style={{minWidth:0,flex:'1 1 160px',padding:8,border:'1px solid var(--line)',borderRadius:7,background:'var(--panel)',color:'var(--text)'}}/><button type="button" className="secondary-button" disabled={busy || !(apiKeys[it.id] || '').trim()} onClick={()=>void saveConnection(it.id)}>Connect</button></div>}
              </div>
            </div>
          })}
          <div className="integration-card" key="local-ollama">
            <div className="integration-card-top"><span className="integration-icon"><Sparkles size={20}/></span><span className="connection-pill link-only"><i/>Server configured</span></div>
            <h3>Local Ollama (Local AI Gateway)</h3>
            <p>Use the self-hosted local model without a paid AI API key.</p>
            <p className="muted" style={{fontSize:12}}>Server-configured connection. No API key is entered here.</p>
            <div className="integration-bottom"><span>Availability is controlled by the server-side AI connection function.</span></div>
          </div>
        </div>
        <p className="muted" style={{marginTop:14}}>OAuth sign-in is not advertised as available unless an official provider OAuth app and redirect configuration have been set up. Live requests are enabled only for the providers explicitly implemented by the server function. Never send confidential police records to an external AI without department approval.</p>
      </section>
      <div className="integration-grid">
        {officialItems.map(it => {
          const Icon=it.icon
          return <div className="integration-card" key={it.name}><div className="integration-card-top"><span className="integration-icon"><Icon size={20}/></span><span className="connection-pill link-only"><i/>{it.status}</span></div><h3>{it.name}</h3><p>{it.desc}</p><div className="integration-bottom"><span>{isMr?'प्रकार':'Type'}: <b>{it.status}</b></span>{it.name==='India Code'?<a href="https://www.indiacode.nic.in/" target="_blank" rel="noreferrer" aria-label="Open India Code"><ExternalLink size={15}/></a>:it.name.includes('Court')?<a href="https://www.sci.gov.in/" target="_blank" rel="noreferrer" aria-label="Open Supreme Court"><ExternalLink size={15}/></a>:<LockKeyhole size={15}/>}</div></div>
        })}
      </div>
    </div>
  )
}

function AdminPage({ isMr, currentProfile }: { isMr: boolean; currentProfile: OfficerProfile }) {
  const [profiles, setProfiles] = useState<OfficerProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [statusMsg, setStatusMsg] = useState('')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [initialPassword, setInitialPassword] = useState('')
  const [rank, setRank] = useState('Police Officer')
  const [station, setStation] = useState(currentProfile.police_station || '')
  const [role, setRole] = useState<'officer' | 'admin'>('officer')
  const [busy, setBusy] = useState(false)
  const [passwordTarget, setPasswordTarget] = useState('')
  const [newPassword, setNewPassword] = useState('')

  const loadProfiles = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, buckle_or_sevarth_id, rank, police_station, role, is_approved')
      .order('created_at', { ascending: false })
    if (error) setStatusMsg(error.message)
    else if (data) setProfiles(data as OfficerProfile[])
    setLoading(false)
  }

  useEffect(() => { void loadProfiles() }, [])

  const manageUser = async (body: Record<string, unknown>) => {
    setBusy(true)
    setStatusMsg('')
    const { data, error } = await supabase.functions.invoke('admin-user-management', { body })
    setBusy(false)
    if (error || data?.error) {
      setStatusMsg(data?.error || error?.message || (isMr ? 'वापरकर्ता कृती अयशस्वी.' : 'User action failed.'))
      return false
    }
    setStatusMsg(data?.message || (isMr ? 'कृती पूर्ण झाली.' : 'Action completed.'))
    await loadProfiles()
    return true
  }

  const createUser = async (e: FormEvent) => {
    e.preventDefault()
    if (initialPassword.length < 12) {
      setStatusMsg(isMr ? 'प्रारंभिक पासवर्ड किमान 12 अक्षरांचा असावा.' : 'Initial password must be at least 12 characters.')
      return
    }
    const ok = await manageUser({
      action: 'create_user', email: email.trim(), password: initialPassword,
      full_name: fullName.trim(), rank: rank.trim(), police_station: station.trim(),
      role, is_approved: true
    })
    if (ok) { setFullName(''); setEmail(''); setInitialPassword(''); }
  }

  const setUserPassword = async (e: FormEvent) => {
    e.preventDefault()
    if (!passwordTarget || newPassword.length < 12) {
      setStatusMsg(isMr ? 'वापरकर्ता निवडा आणि किमान 12 अक्षरांचा पासवर्ड द्या.' : 'Select a user and enter a password of at least 12 characters.')
      return
    }
    const ok = await manageUser({ action: 'set_password', user_id: passwordTarget, password: newPassword })
    if (ok) { setPasswordTarget(''); setNewPassword('') }
  }

  const updateApproval = async (id: string, isApproved: boolean, role: 'officer' | 'admin') => {
    setStatusMsg('')
    const { error } = await supabase.from('profiles').update({ is_approved: isApproved, role }).eq('id', id)
    if (error) setStatusMsg(error.message)
    else { setStatusMsg(isMr ? 'अधिकारी स्थिती अद्यतनित झाली.' : 'Officer profile updated.'); await loadProfiles() }
  }

  const fieldStyle = { display: 'block', width: '100%', margin: '4px 0 12px', padding: 10, border: '1px solid var(--line)', borderRadius: 7 }
  return (
    <div className="page-stack">
      <section className="panel" style={{ padding: 18 }}>
        <div className="panel-heading">
          <div><h2>{isMr ? 'वापरकर्ता तयार करा' : 'Create user account'}</h2><p>{isMr ? 'अधिकारीसाठी लॉगिन ईमेल व प्रारंभिक पासवर्ड तयार करा.' : 'Create an authenticated login for an officer with an initial password.'}</p></div>
          <span className="demo-chip">{isMr ? 'प्रशासक' : 'ADMIN ONLY'}</span>
        </div>
        <form onSubmit={e => void createUser(e)}>
          <label>{isMr ? 'पूर्ण नाव' : 'Full name'}<input required maxLength={120} value={fullName} onChange={e => setFullName(e.target.value)} style={fieldStyle}/></label>
          <label>{isMr ? 'लॉगिन ईमेल' : 'Login email'}<input required type="email" value={email} onChange={e => setEmail(e.target.value)} style={fieldStyle}/></label>
          <div className="content-grid">
            <label>{isMr ? 'पद / दर्जा' : 'Rank / designation'}<input required maxLength={100} value={rank} onChange={e => setRank(e.target.value)} style={fieldStyle}/></label>
            <label>{isMr ? 'पोलीस ठाणे / कार्यालय' : 'Police station / office'}<input required maxLength={160} value={station} onChange={e => setStation(e.target.value)} style={fieldStyle}/></label>
          </div>
          <label>{isMr ? 'प्रवेश भूमिका' : 'Access role'}<select value={role} onChange={e => setRole(e.target.value as 'officer' | 'admin')} style={fieldStyle}><option value="officer">{isMr ? 'अधिकारी' : 'Officer'}</option><option value="admin">{isMr ? 'प्रशासक' : 'Administrator'}</option></select></label>
          <label>{isMr ? 'प्रारंभिक पासवर्ड (किमान 12 अक्षरे)' : 'Initial password (minimum 12 characters)'}<input required type="password" minLength={12} autoComplete="new-password" value={initialPassword} onChange={e => setInitialPassword(e.target.value)} style={fieldStyle}/></label>
          <p className="fine-print">{isMr ? 'पासवर्ड GitHub मध्ये जतन होत नाही. वापरकर्त्याला तो सुरक्षितपणे द्या आणि पहिल्या लॉगिननंतर बदलण्यास सांगा.' : 'Passwords are never stored in GitHub. Share the initial password securely and ask the user to change it after first sign-in.'}</p>
          <button className="primary-button" disabled={busy}>{busy ? (isMr ? 'प्रक्रिया सुरू…' : 'Working…') : (isMr ? 'वापरकर्ता तयार करा' : 'Create account')}</button>
        </form>
      </section>
      <section className="panel" style={{ padding: 18 }}>
        <h2>{isMr ? 'पासवर्ड बदला' : 'Set / reset a user password'}</h2>
        <form onSubmit={e => void setUserPassword(e)}>
          <label>{isMr ? 'वापरकर्ता' : 'User'}<select required value={passwordTarget} onChange={e => setPasswordTarget(e.target.value)} style={fieldStyle}><option value="">{isMr ? 'वापरकर्ता निवडा' : 'Select user'}</option>{profiles.filter(p => p.id !== currentProfile.id).map(p => <option key={p.id} value={p.id}>{p.full_name} — {p.police_station}</option>)}</select></label>
          <label>{isMr ? 'नवीन पासवर्ड (किमान 12 अक्षरे)' : 'New password (minimum 12 characters)'}<input required type="password" minLength={12} autoComplete="new-password" value={newPassword} onChange={e => setNewPassword(e.target.value)} style={fieldStyle}/></label>
          <button className="outline-button" disabled={busy}>{busy ? (isMr ? 'प्रक्रिया सुरू…' : 'Working…') : (isMr ? 'पासवर्ड सेट करा' : 'Set password')}</button>
        </form>
      </section>
      <section className="panel" style={{ padding: 18 }}>
        <div className="panel-heading"><div><h2>{isMr ? 'अधिकारी खाते मंजुरी व भूमिका' : 'User accounts, approvals & roles'}</h2><p>{isMr ? 'मंजुरी व भूमिका नियंत्रण.' : 'Approve accounts and review access roles.'}</p></div><button className="outline-button small" onClick={() => void loadProfiles()}>{isMr ? 'रीफ्रेश' : 'Refresh'}</button></div>
        {statusMsg && <div className="notice-inline"><ShieldCheck size={16}/>{statusMsg}</div>}
        {loading ? <p className="fine-print">{isMr ? 'लोड होत आहे…' : 'Loading users…'}</p> : <div className="role-list">
          {profiles.map(p => <div className="role-row" key={p.id}>
            <div className="role-avatar blue"><Fingerprint size={16}/></div>
            <div className="role-copy"><strong>{p.full_name}</strong><span>{p.rank} • {p.police_station}{p.buckle_or_sevarth_id ? ` • ${p.buckle_or_sevarth_id}` : ''}</span><span>{p.role.toUpperCase()} · {p.is_approved ? (isMr ? 'मंजूर' : 'Approved') : (isMr ? 'प्रलंबित' : 'Pending')}</span></div>
            <div className="head-actions">{p.id === currentProfile.id ? <span className="fine-print">{isMr ? 'आपले खाते' : 'Your account'}</span> : <>
              <button className="outline-button small" onClick={() => void updateApproval(p.id, !p.is_approved, p.role)}>{p.is_approved ? (isMr ? 'मंजूर' : 'Approved') : (isMr ? 'मंजूर करा' : 'Approve')}</button>
              <button className="outline-button small" onClick={() => void updateApproval(p.id, true, p.role === 'admin' ? 'officer' : 'admin')}>{p.role === 'admin' ? (isMr ? 'अधिकारी करा' : 'Set Officer') : (isMr ? 'प्रशासक करा' : 'Make Admin')}</button>
            </>}</div>
          </div>)}
        </div>}
      </section>
      <div className="integration-warning"><ShieldCheck size={18}/><div><strong>{isMr ? 'सर्व्हर फंक्शन आवश्यक' : 'Secure server function required'}</strong><p>{isMr ? 'खाते आणि पासवर्ड कृतींसाठी Supabase Edge Function admin-user-management deploy करा. Service-role key कधीही ब्राउझर किंवा GitHub मध्ये ठेवू नका.' : 'Account and password actions require the admin-user-management Supabase Edge Function. Never put the service-role key in the browser or GitHub.'}</p></div></div>
    </div>
  )
}

function Root() {
  const [loginLang, setLoginLang] = useState<Lang>(() => localStorage.getItem('tcp-portal-language') === 'mr' ? 'mr' : 'en')
  const loginMr = loginLang === 'mr'
  const [sessionLoading, setSessionLoading] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [profile, setProfile] = useState<OfficerProfile | null>(null)
  const [profileError, setProfileError] = useState<string | null>(null)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)

  const [loadedFor, setLoadedFor] = useState<string | null>(null)

  const fetchProfile = async (uid: string) => {
    setProfileError(null)
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, buckle_or_sevarth_id, rank, police_station, role, is_approved')
      .eq('id', uid)
      .maybeSingle()

    setLoadedFor(uid)
    if (error) {
      setProfileError(error.message)
      setProfile(null)
      return
    }
    setProfile(data as OfficerProfile | null)
  }

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setSessionLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data }) => {
      const s = data.session
      setUserId(s?.user.id ?? null)
      setUserEmail(s?.user.email ?? null)
      if (s?.user.id) {
        void fetchProfile(s.user.id).finally(() => setSessionLoading(false))
      } else {
        setSessionLoading(false)
      }
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null)
      setUserEmail(session?.user.email ?? null)
      if (session?.user.id) {
        // Deferred: querying inside this callback can stall supabase-js
        setTimeout(() => void fetchProfile(session.user.id), 0)
      } else {
        setProfile(null)
      }
    })

    return () => {
      listener.subscription.unsubscribe()
    }
  }, [])

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setFeedback(null)
    setSubmitting(true)

    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setFeedback(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    setProfile(null)
  }

  const loginCss = `
.login{--login-bg:#f3f6fb;--login-card:#fff;--login-text:#172d43;--login-muted:#718096;--login-border:#e2e8f0;min-height:100vh;display:grid;grid-template-columns:minmax(300px,.88fr) 1.12fr;background:var(--login-bg);color:var(--login-text);font-family:'DM Sans','Noto Sans Devanagari',sans-serif}
.login-side{background:radial-gradient(ellipse at 15% 15%,#2a5680 0,transparent 42%),linear-gradient(145deg,#102b46 0%,#173c60 58%,#214d70 100%);color:#d9e6f4;padding:clamp(28px,5vw,68px);display:flex;flex-direction:column;justify-content:space-between;gap:28px;position:relative;overflow:hidden}
.login-side:after{content:"";position:absolute;width:360px;height:360px;border:1px solid rgba(255,255,255,.12);border-radius:50%;right:-190px;bottom:-160px;box-shadow:0 0 0 36px rgba(255,255,255,.025),0 0 0 72px rgba(255,255,255,.02);pointer-events:none}
.login-side .brand{padding:0;border:0;height:auto;position:relative;z-index:1}
.login-side h2{font:800 clamp(27px,3vw,40px)/1.2 Manrope,'Noto Sans Devanagari',sans-serif;color:#fff;margin:0;max-width:15ch;letter-spacing:-.7px;position:relative;z-index:1}
.login-side p{margin:0;font-size:13px;line-height:1.7;color:#b4c8dc;max-width:38ch;position:relative;z-index:1}
.login-side .login-security{display:flex;align-items:center;gap:9px;font-size:11px;color:#c4d6e8;letter-spacing:.15px;position:relative;z-index:1}
.login-main{display:grid;place-items:center;padding:clamp(24px,5vw,64px) 24px;background:var(--login-bg)}
.login-box{width:100%;max-width:430px;background:var(--login-card);border:1px solid var(--login-border);border-radius:24px;padding:clamp(24px,4vw,42px);box-shadow:0 24px 70px rgba(25,48,75,.09)}
.login-box .language-button{margin-left:auto;margin-bottom:30px;height:36px;border:1px solid var(--login-border);background:var(--login-card);color:var(--login-text);border-radius:11px;padding:0 12px}
.login-box h1{font:800 26px/1.25 Manrope,'Noto Sans Devanagari',sans-serif;color:var(--login-text);margin:0 0 9px;letter-spacing:-.5px}
.login-box>p{color:var(--login-muted);font-size:13px;line-height:1.7;margin:0 0 25px}
.login-box label{display:block;font-size:12px;font-weight:700;color:var(--login-text);margin-bottom:17px}
.login-box input,.login-box select{display:block;width:100%;margin-top:8px;padding:13px 14px;border:1px solid var(--login-border);border-radius:11px;background:var(--login-card);color:var(--login-text);transition:border-color .15s,box-shadow .15s}
.login-box input::placeholder{color:#9aa8b8}
.login-box input:focus{outline:none;border-color:#4386e8;box-shadow:0 0 0 4px rgba(67,134,232,.14)}
.login-box .primary-button{width:100%;font-size:14px;padding:14px;margin-top:5px;border-radius:11px;min-height:48px}
.login-box .primary-button:disabled{opacity:.65;cursor:wait}
.login-box .auth-msg{margin-top:16px;font-size:12.5px;line-height:1.65;color:var(--login-text);background:color-mix(in srgb,#3b82f6 9%,var(--login-card));border:1px solid color-mix(in srgb,#3b82f6 18%,var(--login-border));padding:12px 14px;border-radius:11px;overflow-wrap:anywhere}
.login-box form{margin:0}
.login-box code{overflow-wrap:anywhere}
@media(prefers-color-scheme:dark){.login{--login-bg:#0b1220;--login-card:#121d2d;--login-text:#edf3fb;--login-muted:#a0afc2;--login-border:#29384c}.login-box{box-shadow:0 24px 70px rgba(0,0,0,.28)}.login-box input::placeholder{color:#718198}.login-box .auth-msg{color:#e3edf9;background:#1a2c43;border-color:#2b4667}.login-box .language-button{color:#edf3fb}}
@media(max-width:760px){.login{grid-template-columns:1fr;grid-template-rows:auto 1fr}.login-side{padding:24px 22px;min-height:240px;gap:25px}.login-side h2{font-size:25px;max-width:none}.login-side .login-security{display:none}.login-main{padding:24px 16px 32px}.login-box{max-width:500px;border-radius:20px;padding:24px}.login-box .language-button{margin-bottom:24px}}
@media(max-width:380px){.login-box{padding:20px}.login-box h1{font-size:23px}}
`

  if (sessionLoading || (userId && !profile && loadedFor !== userId)) {
    return (
      <main className="login">
        <style>{loginCss}</style>
        <div className="login-main"><p>Loading your account…</p></div>
      </main>
    )
  }

  if (userId && profile && profile.is_approved) {
    return <PortalWorkspace profile={profile} onSignOut={handleSignOut} onProfileUpdate={setProfile} />
  }

  return (
    <main className="login">
      <style>{loginCss}</style>
      <section className="login-side">
        <div className="brand">
          <div className="brand-mark"><img src="https://cdn.brandfetch.io/id7xzw5I_D/w/601/h/601/theme/dark/logo.png?c=1bxid64Mup7aczewSAYMX&t=1792280141690" alt="Thane Police Commissionerate emblem" onError={(e) => { e.currentTarget.style.display = "none"; const fallback = e.currentTarget.nextElementSibling as HTMLElement | null; if (fallback) fallback.style.display = "block"; }} /><Shield className="brand-mark-fallback" size={25} strokeWidth={1.8} /></div>
          <div><strong>THANE CITY</strong><span>POLICE • DIGITAL</span></div>
        </div>
        <h2>{loginMr ? 'ठाणे शहर पोलीस कार्यसंचालन पोर्टल' : 'Thane City Police Operations Portal'}</h2>
        <p>{loginMr ? 'अधिकृत अधिकारी व प्रशासकांसाठी प्रमाणित प्रवेश.' : 'Authenticated access via Supabase for authorised officers and administrators.'}</p>
        <div className="login-security"><ShieldCheck size={16}/><span>{loginMr ? 'सुरक्षित प्रवेश • प्रशासक मंजुरी आवश्यक' : 'Secure access • administrator approval required'}</span></div>
      </section>

      <section className="login-main">
        <div className="login-box">
          <button className="language-button" type="button" onClick={() => { const next: Lang = loginMr ? 'en' : 'mr'; setLoginLang(next); localStorage.setItem('tcp-portal-language', next); document.documentElement.lang = next }}><Languages size={16}/><span>{loginMr ? 'English' : 'मराठी'}</span></button>
          {userId ? (
            <>
              <h1>{loginMr ? 'खाते मंजुरी प्रलंबित' : 'Account pending approval'}</h1>
              <p>{loginMr ? <> <strong>{userEmail}</strong> म्हणून साइन इन केले आहे. पोलीस ठाण्याचे मॉड्यूल वापरण्यापूर्वी प्रशासकाने प्रोफाइल मंजूर करणे आवश्यक आहे. </> : <>Signed in as <strong>{userEmail}</strong>. An administrator must approve your profile before you can access station modules.</>}</p>
              {profileError && <div className="auth-msg">{profileError}</div>}
              {!profile && !profileError && (
                <div className="auth-msg">{loginMr ? <>प्रोफाइल नोंद सापडली नाही. Supabase मध्ये <code>public.profiles</code> टेबल आहे याची खात्री करा.</> : <>Profile row not found yet. Ensure the <code>public.profiles</code> table exists in Supabase.</>}</div>
              )}
              <button className="primary-button" onClick={() => void handleSignOut()}>{loginMr ? 'बाहेर पडा' : 'Sign out'}</button>
            </>
          ) : (
            <>
              <h1>{loginMr ? 'अधिकारी व प्रशासक साइन इन' : 'Officer & Admin Sign In'}</h1>
              <p>{loginMr ? 'प्रशासकाने दिलेल्या ईमेल व पासवर्डने साइन इन करा.' : 'Sign in with the email and password given by your administrator.'}</p>
              <form onSubmit={(e) => void handleAuthSubmit(e)}>
                <label>{loginMr ? 'ईमेल' : 'Email'}<input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="officer@example.com" /></label>
                <label>{loginMr ? 'पासवर्ड' : 'Password'}<input required type="password" minLength={6} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" /></label>
                <button className="primary-button" type="submit" disabled={submitting}>
                  {submitting ? (loginMr ? 'कृपया थांबा…' : 'Please wait…') : (loginMr ? 'साइन इन' : 'Sign In')}
                </button>
              </form>
              {feedback && <div className="auth-msg">{feedback}</div>}
            </>
          )}
        </div>
      </section>
    </main>
  )
}

export default Root
