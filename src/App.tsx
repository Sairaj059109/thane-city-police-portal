import { useMemo, useState } from 'react'
import {
  Activity, Archive, ArrowDownRight, ArrowUpRight, Bell, BookOpen, Bot, BriefcaseBusiness,
  CalendarClock, CheckCircle2, ChevronDown, ClipboardCheck, ClipboardList, Clock3, FileCheck2,
  FileSearch, FileText, Fingerprint, Gavel, Globe2, Home, Languages, LayoutDashboard, LockKeyhole,
  MapPinned, Menu, MessageSquareText, Search, Settings, Shield, ShieldCheck, Siren, Users, X,
  Database, FolderLock, Scale, Plug, CircleHelp, ExternalLink, Sparkles, ListChecks, ChartNoAxesCombined
} from 'lucide-react'

type Lang = 'en' | 'mr'
type PageKey = 'dashboard' | 'complaints' | 'law' | 'ai' | 'cases' | 'registers' | 'personnel' | 'patrol' | 'courts' | 'documents' | 'integrations' | 'admin'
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
  { key: 'documents', icon: FolderLock, en: 'Document vault', mr: 'दस्तऐवज संग्रह', group: 'ADMINISTRATION' },
  { key: 'integrations', icon: Plug, en: 'Integration hub', mr: 'एकत्रीकरण केंद्र', group: 'ADMINISTRATION' },
  { key: 'admin', icon: Settings, en: 'Admin & audit', mr: 'प्रशासन व ऑडिट', group: 'ADMINISTRATION' }
]

const copy = {
  en: {
    demo: 'PUBLIC DEMO • SYNTHETIC DATA ONLY', subtitle: 'Thane City Police Operations Portal',
    search: 'Search modules, demo records, laws…', command: 'Command centre', goodMorning: 'Operations overview',
    overviewText: 'A unified workspace for station operations, legal research and task follow-up.',
    dateLabel: 'DEMO DATE', pending: 'Pending complaints', active: 'Active demo cases', deadlines: 'Upcoming deadlines', staff: 'Duty assignments',
    fromLast: 'Compared with previous demo period', workload: 'Workload overview', status: 'Complaint status',
    recent: 'Recent demo activity', viewAll: 'View all', quick: 'Quick actions', newComplaint: 'Log demo complaint',
    searchLaw: 'Search law library', draft: 'Create task draft', aiReview: 'Ask AI assistant', notices: 'Important notices',
    noticeText: 'This is a UI prototype. It is not an official Maharashtra Police system and does not connect to CCTNS or ICJS.',
    modules: 'Modules', showMore: 'All modules', welcome: 'Welcome, Demo Officer', role: 'DEMO OFFICER',
    signOut: 'Exit demo', language: 'Language', noResults: 'No matching records in the synthetic dataset.',
    open: 'Open module', demoBadge: 'DEMO', mock: 'Prototype / mock data', searchBtn: 'Search', clear: 'Clear',
    statusOpen: 'Open', statusReview: 'Under review', statusClosed: 'Closed', statusPending: 'Pending',
    reference: 'Reference', category: 'Category', station: 'Demo station', received: 'Received', assigned: 'Assigned to',
    details: 'Details', workflow: 'Workflow stages', legalDisclaimer: 'AI suggestions are informational only; verify official law, amendments, facts and applicable procedure.',
    searchPlaceholder: 'Try “theft”, “online fraud”, “missing person”…', all: 'All',
    chooseModule: 'Choose a module from the sidebar to explore this prototype.',
    backDashboard: 'Back to overview', localOnly: 'Browser-session demo only', submit: 'Run demo search',
    footer: 'Public demonstration • Not an official government service • No real personal or case data'
  },
  mr: {
    demo: 'सार्वजनिक डेमो • केवळ कृत्रिम डेटा', subtitle: 'ठाणे शहर पोलीस कार्यसंचालन पोर्टल',
    search: 'मॉड्यूल, डेमो नोंदी, कायदे शोधा…', command: 'कमांड सेंटर', goodMorning: 'कार्यसंचालन आढावा',
    overviewText: 'पोलीस ठाण्याचे कामकाज, कायदेशीर संशोधन आणि कामांचा पाठपुरावा यासाठी एकत्रित कार्यक्षेत्र.',
    dateLabel: 'डेमो दिनांक', pending: 'प्रलंबित तक्रारी', active: 'सक्रिय डेमो प्रकरणे', deadlines: 'आगामी मुदती', staff: 'ड्युटी नेमणुका',
    fromLast: 'मागील डेमो कालावधीशी तुलना', workload: 'कामकाजाचा आढावा', status: 'तक्रारींची स्थिती',
    recent: 'अलीकडील डेमो हालचाली', viewAll: 'सर्व पहा', quick: 'जलद कृती', newComplaint: 'डेमो तक्रार नोंदवा',
    searchLaw: 'कायदे शोधा', draft: 'कामाचा मसुदा तयार करा', aiReview: 'AI सहाय्यकाला विचारा', notices: 'महत्त्वाच्या सूचना',
    noticeText: 'हा केवळ UI नमुना आहे. ही अधिकृत महाराष्ट्र पोलीस प्रणाली नाही आणि CCTNS किंवा ICJS शी जोडलेली नाही.',
    modules: 'मॉड्यूल', showMore: 'सर्व मॉड्यूल', welcome: 'स्वागत, डेमो अधिकारी', role: 'डेमो अधिकारी',
    signOut: 'डेमोमधून बाहेर', language: 'भाषा', noResults: 'कृत्रिम डेटामध्ये जुळणाऱ्या नोंदी नाहीत.',
    open: 'मॉड्यूल उघडा', demoBadge: 'डेमो', mock: 'नमुना / कृत्रिम डेटा', searchBtn: 'शोधा', clear: 'पुसून टाका',
    statusOpen: 'खुले', statusReview: 'पडताळणी सुरू', statusClosed: 'बंद', statusPending: 'प्रलंबित',
    reference: 'संदर्भ', category: 'प्रकार', station: 'डेमो पोलीस ठाणे', received: 'प्राप्त', assigned: 'नेमलेले',
    details: 'तपशील', workflow: 'कार्यप्रवाह टप्पे', legalDisclaimer: 'AI सूचना केवळ माहितीकरिता आहेत. अधिकृत कायदा, दुरुस्त्या, तथ्ये व लागू प्रक्रिया तपासा.',
    searchPlaceholder: 'उदा. चोरी, ऑनलाइन फसवणूक, हरवलेली व्यक्ती…', all: 'सर्व',
    chooseModule: 'या नमुन्याचा अनुभव घेण्यासाठी बाजूच्या मेनूमधून मॉड्यूल निवडा.',
    backDashboard: 'आढाव्याकडे परत', localOnly: 'फक्त ब्राउझर सत्रातील डेमो', submit: 'डेमो शोध चालवा',
    footer: 'सार्वजनिक प्रात्यक्षिक • अधिकृत सरकारी सेवा नाही • वास्तविक वैयक्तिक किंवा प्रकरणाचा डेटा नाही'
  }
}

const complaints = [
  { id: 'DEMO-CMP-2401', category: 'Online transaction concern', mr: 'ऑनलाइन व्यवहाराबाबत तक्रार', status: 'Under review', station: 'Demo Station A', received: '12 Dec 2026', assigned: 'Demo Desk 02', description: 'Synthetic scenario: a user reports a suspicious online transaction. No real person or account is represented.' },
  { id: 'DEMO-CMP-2402', category: 'Lost property', mr: 'हरवलेली वस्तू', status: 'Open', station: 'Demo Station B', received: '11 Dec 2026', assigned: 'Demo Desk 01', description: 'Synthetic scenario: a generic lost-property report for testing workflow screens.' },
  { id: 'DEMO-CMP-2403', category: 'Neighbourhood nuisance', mr: 'परिसरातील त्रास', status: 'Pending', station: 'Demo Station A', received: '10 Dec 2026', assigned: 'Demo Desk 03', description: 'Synthetic scenario: a non-emergency neighbourhood concern, for interface demonstration only.' },
  { id: 'DEMO-CMP-2404', category: 'Document verification request', mr: 'दस्तऐवज पडताळणी विनंती', status: 'Closed', station: 'Demo Station C', received: '08 Dec 2026', assigned: 'Demo Desk 02', description: 'Synthetic closed item to demonstrate status history and closure controls.' }
]

const laws = [
  { title: 'Bharatiya Nyaya Sanhita, 2023 (BNS)', mr: 'भारतीय न्याय संहिता, २०२३', category: 'Central Act', description: 'Substantive criminal law. Search the official text and verify the exact section and amendments before use.', source: 'https://www.indiacode.nic.in/' },
  { title: 'Bharatiya Nagarik Suraksha Sanhita, 2023 (BNSS)', mr: 'भारतीय नागरिक सुरक्षा संहिता, २०२३', category: 'Procedure', description: 'Criminal procedure framework. Confirm the provision, commencement and applicable transitional rules.', source: 'https://www.indiacode.nic.in/' },
  { title: 'Bharatiya Sakshya Adhiniyam, 2023 (BSA)', mr: 'भारतीय साक्ष्य अधिनियम, २०२३', category: 'Evidence', description: 'Evidence law framework. Verify current statutory text and case-specific applicability.', source: 'https://www.indiacode.nic.in/' },
  { title: 'Information Technology Act, 2000', mr: 'माहिती तंत्रज्ञान अधिनियम, २०००', category: 'Special Act', description: 'Potentially relevant to certain electronic and cyber matters; applicability depends on facts.', source: 'https://www.indiacode.nic.in/' },
  { title: 'Protection of Children from Sexual Offences Act, 2012', mr: 'बालकांचे लैंगिक अपराधांपासून संरक्षण अधिनियम, २०१२', category: 'Special Act', description: 'Special legislation with specific protections and mandatory procedures. Consult official text.', source: 'https://www.indiacode.nic.in/' },
  { title: 'Narcotic Drugs and Psychotropic Substances Act, 1985', mr: 'अमली पदार्थ व मनःप्रभावी पदार्थ अधिनियम, १९८५', category: 'Special Act', description: 'Special law with specific search, seizure and procedural requirements. Verify the current text.', source: 'https://www.indiacode.nic.in/' },
  { title: 'Maharashtra Police Act, 1951', mr: 'महाराष्ट्र पोलीस अधिनियम, १९५१', category: 'Maharashtra', description: 'State police legislation. Confirm amendments and applicable rules using official sources.', source: 'https://www.mahapolice.gov.in/' }
]

const activity = [
  { time: '10:42', title: 'Demo complaint status updated', ref: 'DEMO-CMP-2401', type: 'Workflow' },
  { time: '10:18', title: 'Sample duty roster reviewed', ref: 'DEMO-DUTY-018', type: 'Personnel' },
  { time: '09:55', title: 'Legal library search opened', ref: 'DEMO-LEGAL-006', type: 'Research' },
  { time: '09:20', title: 'Document template previewed', ref: 'DEMO-DOC-014', type: 'Documents' }
]

type Role = 'user' | 'admin'

function App({ role, onExit }: { role: Role; onExit: () => void }) {
  const [lang, setLang] = useState<Lang>('en')
  const [page, setPage] = useState<PageKey>('dashboard')
  const [query, setQuery] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [complaintFilter, setComplaintFilter] = useState('All')
  const [lawQuery, setLawQuery] = useState('')
  const [incident, setIncident] = useState('')
  const [selectedAgents, setSelectedAgents] = useState(['Legal research', 'Procedure review'])
  const [aiResult, setAiResult] = useState(false)
  const [noticeOpen, setNoticeOpen] = useState(true)
  const t = copy[lang]
  const isMr = lang === 'mr'

  const filteredNav = nav.filter(n => role === 'admin' || n.key !== 'admin').filter(n => `${n.en} ${n.mr}`.toLowerCase().includes(query.toLowerCase()))
  const filteredComplaints = complaints.filter(c => (complaintFilter === 'All' || c.status === complaintFilter) &&
    `${c.id} ${c.category} ${c.mr} ${c.station} ${c.status}`.toLowerCase().includes(query.toLowerCase()))
  const filteredLaws = laws.filter(l => `${l.title} ${l.mr} ${l.category} ${l.description}`.toLowerCase().includes(lawQuery.toLowerCase()))
  const pageTitle = nav.find(n => n.key === page)
  const go = (key: PageKey) => { setPage(key); setMobileOpen(false); setQuery('') }

  const moduleCards = [
    { key: 'complaints' as PageKey, icon: MessageSquareText, title: isMr ? 'तक्रारी व FIR कार्यप्रवाह' : 'Complaints & FIR workflow', desc: isMr ? 'प्राप्ती, वर्गीकरण, स्थिती आणि पाठपुरावा' : 'Intake, classification, status and follow-up', count: '04' },
    { key: 'law' as PageKey, icon: Scale, title: isMr ? 'कायदे व न्यायनिर्णय' : 'Law & case-law library', desc: isMr ? 'कायदे, दुरुस्त्या आणि स्रोत' : 'Acts, amendments and official sources', count: '07' },
    { key: 'ai' as PageKey, icon: Bot, title: isMr ? 'AI एजंट केंद्र' : 'AI Agent Centre', desc: isMr ? 'नियंत्रित AI कार्यप्रवाहाचा नमुना' : 'Mock-up for governed AI workflows', count: '06' },
    { key: 'cases' as PageKey, icon: BriefcaseBusiness, title: isMr ? 'गुन्हे व तपास' : 'Case & investigation', desc: isMr ? 'तपास टप्पे व कामांची यादी' : 'Investigation stages and task lists', count: '03' },
    { key: 'registers' as PageKey, icon: ClipboardList, title: isMr ? 'पोलीस ठाणे नोंदवही' : 'Station registers', desc: isMr ? 'डिजिटल नोंदवहीचे नमुने' : 'Sample digital register screens', count: '08' },
    { key: 'patrol' as PageKey, icon: MapPinned, title: isMr ? 'बीट व गस्त' : 'Beat & patrol', desc: isMr ? 'गस्त नियोजन व बीट कार्य' : 'Patrol planning and beat tasks', count: '05' },
    { key: 'personnel' as PageKey, icon: Users, title: isMr ? 'कर्मचारी व ड्युटी' : 'Personnel & duty', desc: isMr ? 'ड्युटी रोस्टर आणि रजा कार्यप्रवाह' : 'Duty roster and leave workflow', count: '12' },
    { key: 'courts' as PageKey, icon: Gavel, title: isMr ? 'न्यायालय व अनुपालन' : 'Courts & compliance', desc: isMr ? 'तारखा आणि प्रलंबित बाबी' : 'Dates and pending items', count: '03' },
    { key: 'documents' as PageKey, icon: FolderLock, title: isMr ? 'दस्तऐवज संग्रह' : 'Document vault', desc: isMr ? 'नमुना टेम्पलेट व प्रवेश नियंत्रण' : 'Sample templates and access control', count: '06' },
    { key: 'integrations' as PageKey, icon: Plug, title: isMr ? 'एकत्रीकरण केंद्र' : 'Integration hub', desc: isMr ? 'भविष्यातील अधिकृत जोडणी' : 'Future authorised connectors', count: '04' },
    { key: 'admin' as PageKey, icon: Settings, title: isMr ? 'प्रशासन व ऑडिट' : 'Admin & audit', desc: isMr ? 'भूमिका, लॉग व प्रणाली नियंत्रण' : 'Roles, logs and system controls', count: '05' },
    { key: 'personnel' as PageKey, icon: CalendarClock, title: isMr ? 'ड्युटी नियोजन' : 'Duty planning', desc: isMr ? 'डेमो ड्युटी नेमणुका' : 'Synthetic duty assignments', count: '09' }
  ]

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Shield size={25} strokeWidth={1.8} /></div>
          <div><strong>THANE CITY</strong><span>POLICE • DIGITAL</span></div>
          <button className="icon-button mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={18}/></button>
        </div>
        <div className="demo-flag"><span className="pulse-dot"/>{t.demo}</div>
        <div className="sidebar-label">{isMr ? 'मुख्य मेनू' : 'WORKSPACE'}</div>
        <nav className="nav-list">
          {(['MAIN', 'OPERATIONS', 'INTELLIGENCE', 'ADMINISTRATION'] as const).map(group => {
            const groupItems = filteredNav.filter(n => n.group === group)
            if (!groupItems.length) return null
            return <div className="nav-group" key={group}>
              {group !== 'MAIN' && <div className="nav-group-title">{group === 'OPERATIONS' ? (isMr ? 'दैनंदिन कामकाज' : 'OPERATIONS') : group === 'INTELLIGENCE' ? (isMr ? 'कायदे व माहिती' : 'INTELLIGENCE') : (isMr ? 'प्रशासन' : 'ADMINISTRATION')}</div>}
              {groupItems.map(item => {
                const Icon = item.icon
                return <button key={item.key} className={`nav-item ${page === item.key ? 'active' : ''}`} onClick={() => go(item.key)}>
                  <Icon size={17}/><span>{isMr ? item.mr : item.en}</span>{page === item.key && <span className="active-line"/>}
                </button>
              })}
            </div>
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="secure-note"><LockKeyhole size={16}/><div><b>{isMr ? 'डेमो सुरक्षितता' : 'Demo safety'}</b><span>{isMr ? 'वास्तविक डेटा वापरू नका' : 'Never enter real case data'}</span></div></div>
          <div className="profile-row"><div className="avatar">DO</div><div className="profile-text"><strong>{role === 'admin' ? (isMr ? 'डेमो प्रशासक' : 'Demo Admin') : (isMr ? 'डेमो वापरकर्ता' : 'Demo User')}</strong><span>{t.role}</span></div><button className="text-button" onClick={onExit}>{t.signOut}</button></div>
        </div>
      </aside>

      {mobileOpen && <button className="mobile-overlay" onClick={() => setMobileOpen(false)} aria-label="Close navigation"/>}
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={20}/></button>
            <div className="breadcrumb"><span>{t.command}</span><span className="crumb-slash">/</span><strong>{isMr ? pageTitle?.mr : pageTitle?.en}</strong></div>
          </div>
          <div className="topbar-actions">
            <label className="global-search"><Search size={16}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.search}/><kbd>⌕</kbd></label>
            <button className="language-button" onClick={() => setLang(lang === 'en' ? 'mr' : 'en')} title="Switch language"><Languages size={16}/><span>{lang === 'en' ? 'मराठी' : 'English'}</span></button>
            <button className="icon-button notification-button" aria-label="Notifications" onClick={() => setNoticeOpen(!noticeOpen)}><Bell size={18}/><i/></button>
            <div className="top-avatar">DO</div>
          </div>
        </header>

        <div className="page-content">
          <div className="page-head">
            <div>
              <div className="eyebrow"><span className="eyebrow-dot"/>{isMr ? 'ठाणे शहर • कार्यसंचालन' : 'THANE CITY • OPERATIONS'}</div>
              <h1>{page === 'dashboard' ? t.goodMorning : (isMr ? pageTitle?.mr : pageTitle?.en)}</h1>
              <p>{page === 'dashboard' ? t.overviewText : (isMr ? `या विभागातील कृत्रिम डेमो माहिती आणि नमुना कार्यप्रवाह.` : `Synthetic demo data and sample workflows for this module.`)}</p>
            </div>
            <div className="head-actions"><span className="demo-chip"><span/> {t.mock}</span><button className="outline-button" onClick={() => go('dashboard')}><Home size={15}/>{t.backDashboard}</button></div>
          </div>

          {noticeOpen && <div className="notice-banner"><div className="notice-icon"><ShieldCheck size={19}/></div><div><strong>{isMr ? 'सार्वजनिक डेमो सूचना' : 'Public demo notice'}</strong><p>{t.noticeText}</p></div><button onClick={() => setNoticeOpen(false)} aria-label="Dismiss notice"><X size={16}/></button></div>}

          {page === 'dashboard' && <Dashboard t={t} isMr={isMr} activity={activity} modules={moduleCards.filter(m => role === 'admin' || m.key !== 'admin')} go={go} />}
          {page === 'complaints' && <ComplaintsPage isMr={isMr} filter={complaintFilter} setFilter={setComplaintFilter} records={filteredComplaints} />}
          {page === 'law' && <LawPage isMr={isMr} query={lawQuery} setQuery={setLawQuery} records={filteredLaws} />}
          {page === 'ai' && <AiPage isMr={isMr} incident={incident} setIncident={setIncident} selected={selectedAgents} setSelected={setSelectedAgents} result={aiResult} run={() => setAiResult(true)} />}
          {page === 'cases' && <GenericPage isMr={isMr} icon={BriefcaseBusiness} title={isMr ? 'तपास कार्यक्षेत्र' : 'Investigation workspace'} intro={isMr ? 'प्रकरणाच्या टप्प्यांसाठी नमुना कामांची यादी.' : 'Sample task checklist for case milestones.'} rows={isMr ? ['तक्रार व उपलब्ध तथ्यांची पडताळणी', 'लागू कायदा व प्रक्रिया तपासणे', 'पुरावा व दस्तऐवज यादी तयार करणे', 'अधिकृत पुनरावलोकनासाठी पाठवणे'] : ['Review complaint and available facts', 'Verify applicable law and procedure', 'Prepare evidence and document checklist', 'Route for authorised review']} />}
          {page === 'registers' && <GenericPage isMr={isMr} icon={ClipboardList} title={isMr ? 'नोंदवही सूची' : 'Register catalogue'} intro={isMr ? 'नमुना नोंदवही; स्थानिक नियमांनुसार पडताळणी आवश्यक.' : 'Sample register catalogue; validate against applicable departmental rules.'} rows={isMr ? ['दैनंदिन स्टेशन डायरी (नमुना)', 'आवक-जावक पत्रव्यवहार', 'मालमत्ता व जप्ती नोंद', 'समन्स व वॉरंट पाठपुरावा', 'अभ्यागत नोंद', 'आदेश व परिपत्रक नोंद', 'हरवलेली मालमत्ता नोंद', 'ड्युटी हस्तांतरण नोंद'] : ['General station diary (sample)', 'Inward/outward correspondence', 'Property and seizure register', 'Summons and warrant follow-up', 'Visitor register', 'Orders and circulars register', 'Lost property register', 'Duty handover register']} />}
          {page === 'patrol' && <GenericPage isMr={isMr} icon={MapPinned} title={isMr ? 'बीट व गस्त नियोजन' : 'Beat & patrol planning'} intro={isMr ? 'फक्त काल्पनिक बीट व कामे. प्रत्यक्ष लोकेशन जोडलेली नाही.' : 'Fictional beats and tasks only. No live location tracking is connected.'} rows={isMr ? ['बीट A — डेमो सकाळची गस्त', 'बीट B — डेमो समुदाय संपर्क', 'बीट C — डेमो वाहतूक निरीक्षण', 'गस्त अहवालाचा मसुदा'] : ['Beat A — demo morning patrol', 'Beat B — demo community contact', 'Beat C — demo traffic observation', 'Patrol report draft']} />}
          {page === 'personnel' && <GenericPage isMr={isMr} icon={Users} title={isMr ? 'कर्मचारी व ड्युटी' : 'Personnel & duty planning'} intro={isMr ? 'काल्पनिक कर्मचारी ओळखी; वास्तविक कर्मचारी माहिती नाही.' : 'Fictional personnel identifiers; no real staff data.'} rows={isMr ? ['डेमो ड्युटी रोस्टर', 'रजा अर्ज कार्यप्रवाह', 'ड्युटी हस्तांतरण', 'प्रशिक्षण व सूचना', 'रोल-कॉल तपासणी'] : ['Demo duty roster', 'Leave request workflow', 'Duty handover', 'Training and notices', 'Roll-call checklist']} />}
          {page === 'courts' && <GenericPage isMr={isMr} icon={Gavel} title={isMr ? 'न्यायालयीन अनुपालन' : 'Court & compliance tracker'} intro={isMr ? 'नमुना मुदती; कायदेशीर मुदती अधिकृत स्रोतावरून पडताळा.' : 'Sample deadlines; verify legal deadlines against official sources.'} rows={isMr ? ['डेमो न्यायालयीन तारीख — १६ डिसेंबर', 'अहवाल सादरीकरण तपासणी', 'समन्स सेवा स्थिती', 'प्रलंबित अनुपालन पुनरावलोकन'] : ['Demo court date — 16 December', 'Report submission checklist', 'Summons service status', 'Pending compliance review']} />}
          {page === 'documents' && <GenericPage isMr={isMr} icon={FolderLock} title={isMr ? 'दस्तऐवज संग्रह' : 'Document vault'} intro={isMr ? 'येथे केवळ नमुना टेम्पलेट दाखवले आहेत; फाइल अपलोड/साठवण सक्षम नाही.' : 'Sample templates only; file upload and storage are not implemented.'} rows={isMr ? ['तक्रार प्राप्ती नमुना', 'तपास कामांची यादी', 'ड्युटी रोस्टर नमुना', 'न्यायालयीन अनुपालन पत्रक', 'स्टेशन आदेश नमुना', 'दस्तऐवज प्रवेश नोंद नमुना'] : ['Complaint acknowledgment template', 'Investigation task checklist', 'Duty roster template', 'Court compliance sheet', 'Station order template', 'Document access log sample']} />}
          {page === 'integrations' && <IntegrationsPage isMr={isMr}/>}
          {page === 'admin' && <AdminPage isMr={isMr}/>}
          <footer className="footer"><span>{t.footer}</span><span>Prototype v0.1.0 <i/> {t.localOnly}</span></footer>
        </div>
      </main>
    </div>
  )
}

function Dashboard({ t, isMr, activity, modules, go }: any) {
  const stats = [
    { label: t.pending, value: '04', delta: isMr ? 'डेमो नोंदी' : 'Synthetic records', icon: MessageSquareText, color: 'blue', trend: 'up' },
    { label: t.active, value: '03', delta: isMr ? 'नमुना प्रकरणे' : 'Sample cases', icon: BriefcaseBusiness, color: 'violet', trend: 'up' },
    { label: t.deadlines, value: '02', delta: isMr ? 'पुढील ७ दिवस' : 'Next 7 days', icon: CalendarClock, color: 'amber', trend: 'down' },
    { label: t.staff, value: '12', delta: isMr ? 'काल्पनिक नेमणुका' : 'Fictional assignments', icon: Users, color: 'green', trend: 'up' }
  ]
  return <>
    <div className="stats-grid">{stats.map((s: any) => { const Icon = s.icon; return <div className="stat-card" key={s.label}><div className="stat-top"><span>{s.label}</span><div className={`stat-icon ${s.color}`}><Icon size={18}/></div></div><div className="stat-value">{s.value}</div><div className="stat-bottom"><span className="muted-dot"/>{s.delta}<span className="trend">{s.trend === 'up' ? <ArrowUpRight size={14}/> : <ArrowDownRight size={14}/>}</span></div></div> })}</div>
    <div className="dashboard-grid">
      <section className="panel workload-panel">
        <div className="panel-heading"><div><h2>{t.workload}</h2><p>{isMr ? 'सात दिवसांचा काल्पनिक डेटा' : 'Illustrative 7-day synthetic data'}</p></div><span className="period-chip">7 {isMr ? 'दिवस' : 'days'} <ChevronDown size={13}/></span></div>
        <div className="chart-legend"><span><i className="legend-blue"/> {isMr ? 'प्राप्त' : 'Received'}</span><span><i className="legend-violet"/> {isMr ? 'निकाली' : 'Resolved'}</span></div>
        <div className="bar-chart" aria-label="Illustrative workload bar chart">{[['M',38,22],['T',55,35],['W',44,30],['T',76,47],['F',63,40],['S',87,61],['S',51,38]].map((d: any[], i) => <div className="bar-column" key={i}><div className="bar-pair"><span className="bar received" style={{height: `${d[1]}%`}}/><span className="bar resolved" style={{height: `${d[2]}%`}}/></div><small>{d[0]}</small></div>)}</div>
        <div className="chart-note"><Activity size={14}/>{isMr ? 'आकडे केवळ दृश्य नमुन्यासाठी आहेत.' : 'Values are illustrative, not operational statistics.'}</div>
      </section>
      <section className="panel status-panel">
        <div className="panel-heading"><div><h2>{t.status}</h2><p>{isMr ? 'कृत्रिम तक्रारींचे विभाजन' : 'Synthetic complaint breakdown'}</p></div><button className="text-button" onClick={() => go('complaints')}>{t.viewAll} <ExternalLink size={13}/></button></div>
        <div className="donut-wrap"><div className="donut"><div><strong>04</strong><span>{isMr ? 'एकूण' : 'total'}</span></div></div><div className="status-legend"><div><i className="dot-blue"/><span>{isMr ? 'खुले' : 'Open'}</span><b>01</b></div><div><i className="dot-violet"/><span>{isMr ? 'पडताळणी सुरू' : 'Under review'}</span><b>01</b></div><div><i className="dot-amber"/><span>{isMr ? 'प्रलंबित' : 'Pending'}</span><b>01</b></div><div><i className="dot-green"/><span>{isMr ? 'बंद' : 'Closed'}</span><b>01</b></div></div></div>
      </section>
    </div>
    <div className="content-grid lower-grid">
      <section className="panel activity-panel">
        <div className="panel-heading"><div><h2>{t.recent}</h2><p>{isMr ? 'प्रात्यक्षिक नोंदी' : 'Illustrative event log'}</p></div><button className="text-button" onClick={() => go('complaints')}>{t.viewAll} <ExternalLink size={13}/></button></div>
        <div className="activity-list">{activity.map((a: any, i: number) => <div className="activity-row" key={a.ref}><div className={`activity-icon ai-${i}`}><FileText size={16}/></div><div className="activity-main"><strong>{a.title}</strong><span>{a.ref} · {a.type}</span></div><time>{a.time}</time></div>)}</div>
      </section>
      <section className="panel quick-panel">
        <div className="panel-heading"><div><h2>{t.quick}</h2><p>{isMr ? 'सामान्य कृती' : 'Common actions'}</p></div><Sparkles size={17} className="muted-icon"/></div>
        <button className="quick-action" onClick={() => go('complaints')}><span className="quick-icon blue"><MessageSquareText size={17}/></span><span><b>{t.newComplaint}</b><small>{isMr ? 'नमुना कार्यप्रवाह उघडा' : 'Open sample workflow'}</small></span><span className="quick-arrow">↗</span></button>
        <button className="quick-action" onClick={() => go('law')}><span className="quick-icon violet"><BookOpen size={17}/></span><span><b>{t.searchLaw}</b><small>{isMr ? 'कायदे व स्रोत शोधा' : 'Search acts and sources'}</small></span><span className="quick-arrow">↗</span></button>
        <button className="quick-action" onClick={() => go('cases')}><span className="quick-icon amber"><ListChecks size={17}/></span><span><b>{t.draft}</b><small>{isMr ? 'तपास कामांची यादी' : 'Investigation task checklist'}</small></span><span className="quick-arrow">↗</span></button>
        <button className="quick-action" onClick={() => go('ai')}><span className="quick-icon green"><Bot size={17}/></span><span><b>{t.aiReview}</b><small>{isMr ? 'AI नमुना कार्यक्षेत्र' : 'AI prototype workspace'}</small></span><span className="quick-arrow">↗</span></button>
      </section>
    </div>
    <section className="module-section"><div className="section-heading"><div><h2>{isMr ? 'मॉड्यूल एक्सप्लोर करा' : 'Explore modules'}</h2><p>{isMr ? 'वेगवेगळ्या कार्यक्षेत्रांना भेट द्या' : 'Jump into the different workspaces'}</p></div><button className="outline-button small" onClick={() => go('complaints')}>{t.showMore} <ArrowUpRight size={14}/></button></div>
      <div className="module-grid">{modules.slice(0, 8).map((m: any) => { const Icon = m.icon; return <button className="module-card" key={m.key + m.title} onClick={() => go(m.key)}><div className="module-card-top"><div className="module-icon"><Icon size={19}/></div><span className="module-count">{m.count}</span></div><strong>{m.title}</strong><p>{m.desc}</p><span className="module-link">{t.open} <ArrowUpRight size={13}/></span></button> })}</div>
    </section>
  </>
}

function ComplaintsPage({ isMr, filter, setFilter, records }: any) {
  const [selected, setSelected] = useState<any>(null)
  const [searchLocal, setSearchLocal] = useState('')
  const visible = records.filter((r: any) => `${r.id} ${r.category} ${r.mr}`.toLowerCase().includes(searchLocal.toLowerCase()))
  const labels: any = { 'All': isMr ? 'सर्व' : 'All', 'Open': isMr ? 'खुले' : 'Open', 'Under review': isMr ? 'पडताळणी सुरू' : 'Under review', 'Pending': isMr ? 'प्रलंबित' : 'Pending', 'Closed': isMr ? 'बंद' : 'Closed' }
  return <div className="page-stack">
    <div className="page-toolbar"><div className="toolbar-search"><Search size={16}/><input value={searchLocal} onChange={e => setSearchLocal(e.target.value)} placeholder={isMr ? 'संदर्भ किंवा प्रकार शोधा' : 'Search reference or category'}/></div><div className="filter-group">{['All','Open','Under review','Pending','Closed'].map((f: string) => <button key={f} className={`filter-pill ${filter === f ? 'selected' : ''}`} onClick={() => setFilter(f)}>{labels[f]}</button>)}</div></div>
    <div className="metric-strip"><div><span>{isMr ? 'एकूण नोंदी' : 'Total records'}</span><strong>04</strong></div><div><span>{isMr ? 'पडताळणी सुरू' : 'Under review'}</span><strong>01</strong></div><div><span>{isMr ? 'प्रलंबित' : 'Pending'}</span><strong>01</strong></div><div><span>{isMr ? 'डेमो स्थिती' : 'Data status'}</span><strong className="text-status"><span className="status-dot green-dot"/> Synthetic</strong></div></div>
    <div className="panel table-panel"><div className="panel-heading"><div><h2>{isMr ? 'डेमो तक्रार नोंदी' : 'Demo complaint records'}</h2><p>{isMr ? 'खालील सर्व संदर्भ काल्पनिक आहेत.' : 'All references below are fictional.'}</p></div><span className="demo-chip">{isMr ? 'नमुना' : 'SAMPLE DATA'}</span></div>
      <div className="table-scroll"><table><thead><tr><th>{isMr ? 'संदर्भ क्रमांक' : 'REFERENCE'}</th><th>{isMr ? 'प्रकार' : 'CATEGORY'}</th><th>{isMr ? 'पोलीस ठाणे' : 'DEMO STATION'}</th><th>{isMr ? 'प्राप्त दिनांक' : 'RECEIVED'}</th><th>{isMr ? 'स्थिती' : 'STATUS'}</th><th/></tr></thead><tbody>{visible.map((r: any) => <tr key={r.id}><td><button className="table-link" onClick={() => setSelected(r)}>{r.id}</button><small>{isMr ? 'कृत्रिम नोंद' : 'Synthetic record'}</small></td><td>{isMr ? r.mr : r.category}</td><td>{r.station}</td><td>{r.received}</td><td><span className={`status-pill ${r.status.toLowerCase().replace(' ', '-')}`}>{isMr ? ({'Open':'खुले','Under review':'पडताळणी सुरू','Pending':'प्रलंबित','Closed':'बंद'} as any)[r.status] : r.status}</span></td><td><button className="icon-button table-open" onClick={() => setSelected(r)} aria-label="Open record"><ExternalLink size={15}/></button></td></tr>)}</tbody></table></div>
      {!visible.length && <div className="empty-state"><Search size={24}/><strong>{isMr ? 'नोंदी आढळल्या नाहीत' : 'No records found'}</strong></div>}
    </div>
    {selected && <div className="modal-backdrop" onClick={() => setSelected(null)}><div className="modal" onClick={e => e.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">SYNTHETIC RECORD</span><h2>{selected.id}</h2></div><button className="icon-button" onClick={() => setSelected(null)}><X size={18}/></button></div><span className={`status-pill ${selected.status.toLowerCase().replace(' ', '-')}`}>{selected.status}</span><p className="modal-description">{selected.description}</p><div className="detail-grid"><div><small>{isMr ? 'प्रकार' : 'Category'}</small><strong>{selected.category}</strong></div><div><small>{isMr ? 'डेमो ठाणे' : 'Demo station'}</small><strong>{selected.station}</strong></div><div><small>{isMr ? 'प्राप्त दिनांक' : 'Received'}</small><strong>{selected.received}</strong></div><div><small>{isMr ? 'नेमलेले' : 'Assigned to'}</small><strong>{selected.assigned}</strong></div></div><div className="notice-inline"><ShieldCheck size={16}/>{isMr ? 'ही नोंद फक्त प्रात्यक्षिकासाठी आहे; अधिकृत नोंद नाही.' : 'This is for demonstration only and is not an official record.'}</div><button className="primary-button full" onClick={() => setSelected(null)}>{isMr ? 'बंद करा' : 'Close details'}</button></div></div>}
  </div>
}

function LawPage({ isMr, query, setQuery, records }: any) {
  return <div className="page-stack">
    <div className="legal-hero"><div className="legal-hero-icon"><Scale size={27}/></div><div><span className="eyebrow">{isMr ? 'कायदेशीर संशोधन' : 'LEGAL RESEARCH'}</span><h2>{isMr ? 'कायदे शोध केंद्र' : 'Law & case-law library'}</h2><p>{isMr ? 'अधिकृत स्रोतांपर्यंत पोहोचण्यासाठी नमुना शोध. संपूर्ण कायदा डेटाबेस समाविष्ट नाही.' : 'Sample catalogue linking to official sources. This is not a complete law database.'}</p></div></div>
    <div className="law-search"><Search size={19}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder={isMr ? 'कायदा, विषय किंवा संज्ञा शोधा…' : 'Search act, topic or keyword…'}/><span>{records.length} {isMr ? 'परिणाम' : 'results'}</span></div>
    <div className="law-cards">{records.map((l: any) => <article className="law-card" key={l.title}><div className="law-card-top"><div className="law-file-icon"><BookOpen size={19}/></div><span className="law-category">{l.category}</span></div><h3>{isMr ? l.mr : l.title}</h3>{isMr && <p className="law-subtitle">{l.title}</p>}<p>{l.description}</p><a href={l.source} target="_blank" rel="noreferrer" className="source-link">{isMr ? 'अधिकृत स्रोत उघडा' : 'Open official source'} <ExternalLink size={14}/></a></article>)}</div>
    <div className="notice-inline legal-warning"><ShieldCheck size={17}/><span>{isMr ? 'कायद्याची अचूक तरतूद, लागू दिनांक, दुरुस्त्या आणि न्यायनिर्णय अधिकृत स्रोतांवरून तपासा. हा शोध कायदेशीर सल्ला नाही.' : 'Verify exact provisions, commencement dates, amendments and judgments from official sources. This search is not legal advice.'}</span></div>
  </div>
}

function AiPage({ isMr, incident, setIncident, selected, setSelected, result, run }: any) {
  const agents = [
    { name: 'Legal research', mr: 'कायदेशीर संशोधन', desc: 'Potential provisions and source checking', icon: Scale },
    { name: 'Procedure review', mr: 'प्रक्रिया पुनरावलोकन', desc: 'Procedural safeguards and missing facts', icon: ClipboardCheck },
    { name: 'Case-law search', mr: 'न्यायनिर्णय शोध', desc: 'Find supporting and contrary judgments', icon: BookOpen },
    { name: 'Investigation checklist', mr: 'तपास यादी', desc: 'Evidence gaps and task planning', icon: FileSearch },
    { name: 'Drafting assistant', mr: 'मसुदा सहाय्यक', desc: 'Templates using synthetic details', icon: FileText },
    { name: 'Independent reviewer', mr: 'स्वतंत्र पुनरावलोकक', desc: 'Challenge assumptions and uncertainty', icon: ShieldCheck }
  ]
  return <div className="page-stack">
    <div className="ai-intro"><div className="ai-intro-icon"><Bot size={27}/></div><div><span className="eyebrow">AI AGENT CENTRE</span><h2>{isMr ? 'बहु-एजंट संशोधन कार्यक्षेत्र' : 'Multi-agent research workspace'}</h2><p>{isMr ? 'येथे एजंट निवड आणि प्रतिसादाची रचना दाखवली आहे; प्रत्यक्ष AI API जोडलेली नाही.' : 'Agent selection and response layout are demonstrated here; no AI API is connected.'}</p></div><span className="coming-chip">MOCK-UP</span></div>
    <div className="ai-layout"><section className="panel agent-panel"><div className="panel-heading"><div><h2>{isMr ? 'एजंट निवडा' : 'Select agents'}</h2><p>{isMr ? 'एक किंवा अनेक एजंट' : 'Run one or multiple agents'}</p></div><span className="agent-count">{selected.length}/6</span></div><div className="agent-list">{agents.map(a => { const Icon = a.icon; const checked = selected.includes(a.name); return <button key={a.name} className={`agent-option ${checked ? 'checked' : ''}`} onClick={() => setSelected(checked ? selected.filter((s: string) => s !== a.name) : [...selected, a.name])}><span className="agent-icon"><Icon size={17}/></span><span className="agent-copy"><b>{isMr ? a.mr : a.name}</b><small>{a.desc}</small></span><span className={`fake-check ${checked ? 'on' : ''}`}>{checked ? '✓' : ''}</span></button> })}</div></section>
      <section className="panel ai-input-panel"><div className="panel-heading"><div><h2>{isMr ? 'कार्य किंवा प्रश्न' : 'Task or question'}</h2><p>{isMr ? 'फक्त काल्पनिक माहिती वापरा' : 'Use synthetic information only'}</p></div><Sparkles size={18} className="muted-icon"/></div><label className="field-label">{isMr ? 'घटनेचे सामान्य वर्णन' : 'Describe the fictional scenario'}</label><textarea value={incident} onChange={e => {setIncident(e.target.value)}} placeholder={isMr ? 'उदा. काल्पनिक तक्रारीतील तथ्ये लिहा…' : 'Describe the fictional facts or research question…'} rows={7}/><div className="field-hint"><LockKeyhole size={14}/>{isMr ? 'नावे, फोन, पत्ते किंवा वास्तविक प्रकरण तपशील टाकू नका.' : 'Do not enter names, phone numbers, addresses or real case details.'}</div><button className="primary-button full" disabled={!selected.length || !incident.trim()} onClick={run}><Sparkles size={16}/>{isMr ? 'डेमो विश्लेषण तयार करा' : 'Generate demo response'}</button><p className="fine-print">{isMr ? 'ही कृती केवळ नमुना प्रतिसाद दाखवते; AI सेवा चालवत नाही.' : 'This action displays a sample response only; it does not call an AI service.'}</p></section></div>
    {result && <section className="panel ai-result"><div className="panel-heading"><div><h2>{isMr ? 'नमुना विश्लेषण' : 'Sample analysis'}</h2><p>{isMr ? 'वास्तविक मॉडेल आउटपुट नाही' : 'Not generated by a live model'}</p></div><span className="status-pill pending">SYNTHETIC</span></div><div className="result-callout"><Sparkles size={18}/><p>{isMr ? 'हे प्रकरण तथ्यांवर अवलंबून आहे. कोणतीही कलमे निवडण्यापूर्वी घटनेची तारीख, हेतू, संबंधित व्यक्तींची भूमिका, उपलब्ध पुरावा आणि लागू प्रक्रिया पडताळणे आवश्यक आहे.' : 'The scenario is fact-dependent. Before identifying any provision, verify the incident date, intent, each person’s role, available evidence and applicable procedure.'}</p></div><div className="result-grid"><div><h3>{isMr ? 'पुढील पडताळणी' : 'Suggested verification'}</h3><ul><li>{isMr ? 'घटनेचा कालक्रम निश्चित करा' : 'Establish the incident timeline'}</li><li>{isMr ? 'मूळ कागदपत्रे आणि उपलब्ध नोंदी तपासा' : 'Review original documents and available records'}</li><li>{isMr ? 'अधिकृत कायद्याचा अद्ययावत मजकूर पहा' : 'Consult current official statutory text'}</li></ul></div><div><h3>{isMr ? 'निवडलेले एजंट' : 'Selected agents'}</h3><div className="selected-agent-tags">{selected.map((s: string) => <span key={s}>{s}</span>)}</div></div></div><div className="notice-inline"><ShieldCheck size={16}/>{isMr ? 'AI ने सुचवलेली माहिती अधिकारी तपासतील; अंतिम कायदेशीर निर्णय अधिकृत प्रक्रियेनुसार घ्यावा.' : 'An authorised officer must verify all suggestions; final legal decisions must follow official procedures.'}</div></section>}
  </div>
}

function GenericPage({ isMr, icon: Icon, title, intro, rows }: any) {
  const [done, setDone] = useState<string[]>([])
  return <div className="page-stack"><div className="module-intro-card"><div className="module-intro-icon"><Icon size={25}/></div><div><h2>{title}</h2><p>{intro}</p></div></div><div className="panel checklist-panel"><div className="panel-heading"><div><h2>{isMr ? 'नमुना कार्यसूची' : 'Sample work checklist'}</h2><p>{isMr ? 'बदल केवळ या ब्राउझर सत्रात राहतात.' : 'Changes exist only in this browser session.'}</p></div><span className="demo-chip">{done.length}/{rows.length} {isMr ? 'पूर्ण' : 'done'}</span></div><div className="checklist">{rows.map((row: string, i: number) => <button key={row} className={`checklist-row ${done.includes(row) ? 'complete' : ''}`} onClick={() => setDone(done.includes(row) ? done.filter(r => r !== row) : [...done, row])}><span className="check-box">{done.includes(row) && <CheckCircle2 size={17}/>}</span><span>{row}</span><span className="row-number">{String(i + 1).padStart(2, '0')}</span></button>)}</div><div className="notice-inline"><CircleHelp size={16}/>{isMr ? 'ही कार्यसूची अधिकृत नियम किंवा बंधनकारक प्रक्रिया दर्शवत नाही.' : 'This checklist does not represent an official rule or mandatory procedure.'}</div></div></div>
}

function IntegrationsPage({ isMr }: any) {
  const items = [
    { name: 'CCTNS', desc: isMr ? 'अधिकृत प्रवेश व इंटरफेस आवश्यक; सध्या जोडलेले नाही.' : 'Official access and interface required; not connected.', status: 'Not connected', icon: Database },
    { name: 'ICJS', desc: isMr ? 'अधिकृत मंजुरी व इंटरफेस आवश्यक; सध्या जोडलेले नाही.' : 'Authorisation and approved interface required; not connected.', status: 'Not connected', icon: Plug },
    { name: 'India Code', desc: isMr ? 'अधिकृत कायदे संकेतस्थळाचा बाह्य दुवा.' : 'External link to official legislation portal.', status: 'Link only', icon: Scale },
    { name: 'Supreme Court / Bombay High Court', desc: isMr ? 'अधिकृत न्यायनिर्णय शोधासाठी बाह्य दुवे.' : 'External links for official judgment research.', status: 'Link only', icon: Gavel }
  ]
  return <div className="page-stack"><div className="integration-warning"><Shield size={20}/><div><strong>{isMr ? 'अधिकृत जोडणी धोरण' : 'Authorised integration policy'}</strong><p>{isMr ? 'या डेमोमध्ये कोणतीही सरकारी प्रणाली जोडलेली नाही. प्रवेश नियंत्रण टाळणे, स्क्रीन स्क्रॅपिंग किंवा खोटे कनेक्शन स्टेटस वापरले जात नाही.' : 'No government system is connected in this demo. No access controls are bypassed, no restricted screens are scraped, and no live connection is simulated as real.'}</p></div></div><div className="integration-grid">{items.map(it => { const Icon = it.icon; return <div className="integration-card" key={it.name}><div className="integration-card-top"><span className="integration-icon"><Icon size={20}/></span><span className={`connection-pill ${it.status === 'Link only' ? 'link-only' : ''}`}><i/>{it.status}</span></div><h3>{it.name}</h3><p>{it.desc}</p><div className="integration-bottom"><span>{isMr ? 'स्थिती' : 'Status'}: <b>{it.status}</b></span>{it.name === 'India Code' ? <a href="https://www.indiacode.nic.in/" target="_blank" rel="noreferrer" aria-label="Open India Code"><ExternalLink size={15}/></a> : it.name.includes('Court') ? <a href="https://www.sci.gov.in/" target="_blank" rel="noreferrer" aria-label="Open Supreme Court"><ExternalLink size={15}/></a> : <LockKeyhole size={15}/>}</div></div> })}</div><div className="panel checklist-panel"><div className="panel-heading"><div><h2>{isMr ? 'एकत्रीकरणासाठी आवश्यक पुढील टप्पे' : 'Prerequisites for integration'}</h2><p>{isMr ? 'अंमलबजावणीपूर्व तपासणी' : 'Pre-implementation checklist'}</p></div></div><div className="checklist">{(isMr ? ['संबंधित विभागाची लेखी मंजुरी', 'अधिकृत API/इंटरफेस दस्तऐवज', 'डेटा वर्गीकरण व प्रवेश नियम', 'सुरक्षा चाचणी व ऑडिट', 'चाचणी व उत्पादन वातावरण वेगळे ठेवणे'] : ['Written approval from the responsible department', 'Official API/interface documentation', 'Data classification and access rules', 'Security testing and audit', 'Separate test and production environments']).map((x: string, i: number) => <div className="checklist-row static-row" key={x}><span className="check-box"><span className="row-number">{i + 1}</span></span><span>{x}</span></div>)}</div></div></div>
}

function AdminPage({ isMr }: any) {
  const roles = [
    { name: 'Demo Officer', access: isMr ? 'डेमो स्क्रीन व कृत्रिम नोंदी' : 'Demo screens and synthetic records', color: 'blue' },
    { name: 'Demo Supervisor', access: isMr ? 'नमुना आढावा व मंजुरी स्क्रीन' : 'Sample review and approval screens', color: 'violet' },
    { name: 'Demo Administrator', access: isMr ? 'नमुना भूमिका व कॉन्फिगरेशन स्क्रीन' : 'Sample roles and configuration screens', color: 'amber' }
  ]
  return <div className="page-stack"><div className="admin-warning"><LockKeyhole size={20}/><div><strong>{isMr ? 'वास्तविक प्रमाणीकरण लागू नाही' : 'Real authentication is not implemented'}</strong><p>{isMr ? 'हे पृष्ठ UI नमुना आहे. पासवर्ड, सत्र, सर्व्हर-साइड भूमिका किंवा वास्तविक ऑडिट लॉग नाहीत.' : 'This is a UI mock-up. There are no passwords, sessions, server-side roles or real audit logs.'}</p></div></div><section className="panel"><div className="panel-heading"><div><h2>{isMr ? 'डेमो भूमिका' : 'Demo roles'}</h2><p>{isMr ? 'उत्पादन वापरासाठी सुरक्षा डिझाइन आवश्यक' : 'Production use requires a security design'}</p></div><span className="demo-chip">MOCK-UP</span></div><div className="role-list">{roles.map((r, i) => <div className="role-row" key={r.name}><div className={`role-avatar ${r.color}`}>{i === 0 ? 'DO' : i === 1 ? 'DS' : 'DA'}</div><div className="role-copy"><strong>{r.name}</strong><span>{r.access}</span></div><span className="status-pill pending">{isMr ? 'नमुना' : 'Demo only'}</span></div>)}</div></section><section className="panel"><div className="panel-heading"><div><h2>{isMr ? 'ऑडिट लॉग नमुना' : 'Sample audit log'}</h2><p>{isMr ? 'काल्पनिक UI इव्हेंट्स' : 'Fictional UI events'}</p></div><Activity size={17} className="muted-icon"/></div><div className="activity-list">{activity.map((a: any) => <div className="activity-row" key={a.ref}><div className="activity-icon"><Fingerprint size={16}/></div><div className="activity-main"><strong>{a.title}</strong><span>{a.ref} · {a.type}</span></div><time>{a.time}</time></div>)}</div><div className="notice-inline"><ShieldCheck size={16}/>{isMr ? 'उत्पादन प्रणालीसाठी सर्व्हर-साइड, छेडछाड-प्रतिरोधक ऑडिट आणि प्रवेश पुनरावलोकन आवश्यक आहे.' : 'Production requires server-side tamper-evident audit records and access reviews.'}</div></section></div>
}

// Demo sign-in only. A static site cannot protect anything: never accept real passwords here.
function Root() {
  const [role, setRole] = useState<Role | null>(() => {
    const saved = sessionStorage.getItem('demo-role')
    return saved === 'user' || saved === 'admin' ? saved : null
  })
  const [tab, setTab] = useState<Role>('user')
  const enter = (next: Role | null) => {
    if (next) sessionStorage.setItem('demo-role', next)
    else sessionStorage.removeItem('demo-role')
    setRole(next)
  }
  if (role) return <App role={role} onExit={() => enter(null)} />
  const css = `
.login{min-height:100vh;display:grid;grid-template-columns:1fr 1fr}
.login-side{background:var(--navy);color:#d9e6f4;padding:48px;display:flex;flex-direction:column;justify-content:space-between;gap:28px}
.login-side .brand{padding:0;border:0;height:auto}
.login-side h2{font:800 34px/1.25 Manrope,sans-serif;color:#fff;margin:0;max-width:14ch}
.login-side p{margin:0;font-size:13px;color:#91a9c1}
.login-main{display:grid;place-items:center;padding:32px 20px}
.login-box{width:100%;max-width:360px}
.login-box h1{font:800 24px Manrope,sans-serif;color:var(--navy);margin:0 0 6px}
.login-box>p{color:var(--muted);font-size:13px;margin:0 0 24px}
.login-tabs{display:flex;border-bottom:1px solid var(--line);margin-bottom:20px}
.login-tabs button{flex:1;background:none;border:0;border-bottom:3px solid transparent;padding:10px;color:var(--muted);font-weight:600}
.login-tabs button[aria-pressed=true]{color:var(--navy);border-bottom-color:var(--blue)}
.login-box label{display:block;font-size:12px;font-weight:600}
.login-box input{display:block;width:100%;margin:6px 0 16px;padding:12px;border:1px solid var(--line);border-radius:7px;background:#fff;color:var(--text)}
.login-box .primary-button{width:100%;font-size:14px;padding:13px}
@media(max-width:760px){.login{grid-template-columns:1fr;grid-template-rows:auto 1fr}.login-side{padding:24px 20px}.login-side h2{font-size:22px;max-width:none}}
`
  return <main className="login"><style>{css}</style>
    <section className="login-side">
      <div className="brand"><div className="brand-mark"><Shield size={25} strokeWidth={1.8} /></div><div><strong>THANE CITY</strong><span>POLICE • DIGITAL</span></div></div>
      <h2>Operations portal prototype</h2>
      <p>Public demo with synthetic data. Not an official government service.</p>
    </section>
    <section className="login-main"><div className="login-box">
      <h1>{tab === 'admin' ? 'Admin login' : 'User login'}</h1>
      <p>Demo access is filled in for you.</p>
      <div className="login-tabs">{(['user', 'admin'] as Role[]).map(r => <button key={r} aria-pressed={tab === r} onClick={() => setTab(r)}>{r === 'admin' ? 'Admin' : 'User'}</button>)}</div>
      <label>Demo ID<input readOnly value={`demo-${tab}`} /></label>
      <label>Demo password<input readOnly type="password" value="demo-only" /></label>
      <button className="primary-button" onClick={() => enter(tab)}>Sign in as {tab}</button>
    </div></section>
  </main>
}

export default Root
