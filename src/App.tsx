import { useEffect, useState, type FormEvent } from 'react'
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, BookOpen, Bot, BriefcaseBusiness,
  CalendarClock, CheckCircle2, ChevronDown, ClipboardCheck, ClipboardList, Database,
  ExternalLink, FileSearch, FileText, Fingerprint, FolderLock, Gavel, Home,
  Languages, LayoutDashboard, ListChecks, LockKeyhole, MapPinned, Menu,
  MessageSquareText, Plug, Scale, Search, Settings, Shield, ShieldCheck,
  Sparkles, Users, X
} from 'lucide-react'
import { supabase, isSupabaseConfigured, type OfficerProfile } from './supabaseClient'

type Lang = 'en' | 'mr'
type PageKey =
  | 'dashboard' | 'complaints' | 'law' | 'ai' | 'cases'
  | 'registers' | 'personnel' | 'patrol' | 'courts'
  | 'documents' | 'integrations' | 'admin'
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
    aiReview: 'Ask AI assistant',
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
    aiReview: 'AI सहाय्यकाला विचारा',
    notices: 'महत्त्वाची सूचना',
    noticeText: 'सर्व कायदेशीर कलमे, न्यायनिर्णय आणि कार्यपद्धती अधिकृत स्रोतांवरून तपासा.',
    open: 'मॉड्यूल उघडा',
    signOut: 'बाहेर पडा',
    backDashboard: 'आढाव्याकडे परत',
    footer: 'ठाणे शहर पोलीस कार्यसंचालन पोर्टल • सुपाबेस प्रमाणित कार्यक्षेत्र'
  }
}

const laws = [
  { title: 'Bharatiya Nyaya Sanhita, 2023 (BNS)', mr: 'भारतीय न्याय संहिता, २०२३', category: 'Central Act', description: 'Substantive criminal law. Search the official text and verify exact sections and amendments before use.', source: 'https://www.indiacode.nic.in/' },
  { title: 'Bharatiya Nagarik Suraksha Sanhita, 2023 (BNSS)', mr: 'भारतीय नागरिक सुरक्षा संहिता, २०२३', category: 'Procedure', description: 'Criminal procedure framework. Confirm provisions, commencement and applicable rules.', source: 'https://www.indiacode.nic.in/' },
  { title: 'Bharatiya Sakshya Adhiniyam, 2023 (BSA)', mr: 'भारतीय साक्ष्य अधिनियम, २०२३', category: 'Evidence', description: 'Evidence law framework including electronic records. Verify current statutory text.', source: 'https://www.indiacode.nic.in/' },
  { title: 'Information Technology Act, 2000', mr: 'माहिती तंत्रज्ञान अधिनियम, २०००', category: 'Special Act', description: 'Electronic and cyber provisions; verify applicability against incident facts.', source: 'https://www.indiacode.nic.in/' },
  { title: 'Protection of Children from Sexual Offences Act, 2012', mr: 'बालकांचे लैंगिक अपराधांपासून संरक्षण अधिनियम, २०१२', category: 'Special Act', description: 'Special legislation with mandatory protections and procedures. Consult official text.', source: 'https://www.indiacode.nic.in/' },
  { title: 'Narcotic Drugs and Psychotropic Substances Act, 1985', mr: 'अमली पदार्थ व मनःप्रभावी पदार्थ अधिनियम, १९८५', category: 'Special Act', description: 'Special law with specific search, seizure and procedural requirements.', source: 'https://www.indiacode.nic.in/' },
  { title: 'Maharashtra Police Act, 1951', mr: 'महाराष्ट्र पोलीस अधिनियम, १९५१', category: 'Maharashtra', description: 'State police legislation. Confirm amendments and applicable rules from official sources.', source: 'https://www.mahapolice.gov.in/' }
]

function PortalWorkspace({ profile, onSignOut }: { profile: OfficerProfile; onSignOut: () => Promise<void> }) {
  const [lang, setLang] = useState<Lang>('en')
  const [page, setPage] = useState<PageKey>('dashboard')
  const [query, setQuery] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [lawQuery, setLawQuery] = useState('')
  const [incident, setIncident] = useState('')
  const [selectedAgents, setSelectedAgents] = useState(['Legal research', 'Procedure review'])
  const [aiResult, setAiResult] = useState(false)
  const [noticeOpen, setNoticeOpen] = useState(true)

  const t = copy[lang]
  const isMr = lang === 'mr'
  const isAdmin = profile.role === 'admin'

  const filteredNav = nav
    .filter(n => isAdmin || n.key !== 'admin')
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
    { key: 'ai' as PageKey, icon: Bot, title: isMr ? 'AI एजंट केंद्र' : 'AI Agent Centre', desc: isMr ? 'बहु-एजंट संशोधन कार्यक्षेत्र' : 'Multi-agent research workspace', count: '06' },
    { key: 'cases' as PageKey, icon: BriefcaseBusiness, title: isMr ? 'गुन्हे व तपास' : 'Case & investigation', desc: isMr ? 'तपास टप्पे व कामांची यादी' : 'Investigation stages and task lists', count: '02' },
    { key: 'registers' as PageKey, icon: ClipboardList, title: isMr ? 'पोलीस ठाणे नोंदवही' : 'Station registers', desc: isMr ? 'डिजिटल नोंदवही कार्यप्रवाह' : 'Digital register workflows', count: '08' },
    { key: 'patrol' as PageKey, icon: MapPinned, title: isMr ? 'बीट व गस्त' : 'Beat & patrol', desc: isMr ? 'गस्त नियोजन व बीट कार्य' : 'Patrol planning and beat tasks', count: '04' },
    { key: 'personnel' as PageKey, icon: Users, title: isMr ? 'कर्मचारी व ड्युटी' : 'Personnel & duty', desc: isMr ? 'ड्युटी रोस्टर आणि रजा कार्यप्रवाह' : 'Duty roster and leave workflow', count: '05' },
    { key: 'courts' as PageKey, icon: Gavel, title: isMr ? 'न्यायालय व अनुपालन' : 'Courts & compliance', desc: isMr ? 'तारखा आणि प्रलंबित बाबी' : 'Dates and pending items', count: '04' },
    { key: 'documents' as PageKey, icon: FolderLock, title: isMr ? 'दस्तऐवज संग्रह' : 'Document vault', desc: isMr ? 'दस्तऐवज टेम्पलेट व प्रवेश नियंत्रण' : 'Document templates and access control', count: '06' },
    { key: 'integrations' as PageKey, icon: Plug, title: isMr ? 'एकत्रीकरण केंद्र' : 'Integration hub', desc: isMr ? 'अधिकृत पोर्टल जोडणी' : 'Official portal connectors', count: '04' },
    { key: 'admin' as PageKey, icon: Settings, title: isMr ? 'प्रशासन व ऑडिट' : 'Admin & audit', desc: isMr ? 'अधिकारी मंजुरी, भूमिका व नियंत्रण' : 'Officer approvals, roles and controls', count: '03' },
    { key: 'personnel' as PageKey, icon: CalendarClock, title: isMr ? 'ड्युटी नियोजन' : 'Duty planning', desc: isMr ? 'शिफ्ट व ड्युटी नेमणुका' : 'Shift and duty assignments', count: '05' }
  ]

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Shield size={25} strokeWidth={1.8} /></div>
          <div><strong>THANE CITY</strong><span>POLICE • DIGITAL</span></div>
          <button className="icon-button mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={18}/></button>
        </div>
        <div className="demo-flag"><span className="pulse-dot"/>{t.badge}</div>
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
            <div className="avatar">{initials}</div>
            <div className="profile-text">
              <strong>{profile.full_name}</strong>
              <span>{profile.role.toUpperCase()}</span>
            </div>
            <button className="text-button" onClick={() => void onSignOut()}>{t.signOut}</button>
          </div>
        </div>
      </aside>

      {mobileOpen && <button className="mobile-overlay" onClick={() => setMobileOpen(false)} aria-label="Close navigation"/>}
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={20}/></button>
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
            <button className="language-button" onClick={() => setLang(lang === 'en' ? 'mr' : 'en')} title="Switch language">
              <Languages size={16}/><span>{lang === 'en' ? 'मराठी' : 'English'}</span>
            </button>
            <button className="icon-button notification-button" aria-label="Notifications" onClick={() => setNoticeOpen(!noticeOpen)}>
              <Bell size={18}/><i/>
            </button>
            <div className="top-avatar">{initials}</div>
          </div>
        </header>

        <div className="page-content">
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

          {noticeOpen && (
            <div className="notice-banner">
              <div className="notice-icon"><ShieldCheck size={19}/></div>
              <div><strong>{t.notices}</strong><p>{t.noticeText}</p></div>
              <button onClick={() => setNoticeOpen(false)} aria-label="Dismiss notice"><X size={16}/></button>
            </div>
          )}

          {page === 'dashboard' && (
            <Dashboard
              t={t}
              isMr={isMr}
              modules={moduleCards.filter(m => isAdmin || m.key !== 'admin')}
              go={go}
            />
          )}
          {page === 'complaints' && (
            <GenericPage
              isMr={isMr}
              icon={MessageSquareText}
              title={isMr ? 'तक्रारी व FIR कार्यप्रवाह' : 'Complaints & FIR workflow'}
              intro={isMr ? 'तक्रार नोंदणी, प्राथमिक पडताळणी आणि FIR टप्पे.' : 'Complaint intake, preliminary verification and FIR workflow stages.'}
              rows={isMr
                ? ['तक्रार अर्जाची पावती व नोंदणी', 'BNSS अंतर्गत प्राथमिक पडताळणी तपासणी', 'कलमे व घटनास्थळ तपशीलाची पडताळणी', 'पुढील तपासासाठी प्रकरणाचे हस्तांतरण']
                : ['Log complaint receipt and reference details', 'Verify BNSS preliminary enquiry checklist', 'Confirm applicable sections and incident facts', 'Assign for investigation follow-up']}
            />
          )}
          {page === 'law' && <LawPage isMr={isMr} query={lawQuery} setQuery={setLawQuery} records={filteredLaws} />}
          {page === 'ai' && (
            <AiPage
              isMr={isMr}
              incident={incident}
              setIncident={setIncident}
              selected={selectedAgents}
              setSelected={setSelectedAgents}
              result={aiResult}
              run={() => setAiResult(true)}
            />
          )}
          {page === 'cases' && (
            <GenericPage
              isMr={isMr}
              icon={BriefcaseBusiness}
              title={isMr ? 'तपास कार्यक्षेत्र' : 'Investigation workspace'}
              intro={isMr ? 'प्रकरणाच्या टप्प्यांसाठी कामांची यादी.' : 'Task checklist for investigation milestones.'}
              rows={isMr
                ? ['तक्रार व उपलब्ध तथ्यांची पडताळणी', 'लागू कायदा व प्रक्रिया तपासणे', 'पुरावा व दस्तऐवज यादी तयार करणे', 'अधिकृत पुनरावलोकनासाठी पाठवणे']
                : ['Review complaint and available facts', 'Verify applicable law and procedure', 'Prepare evidence and document checklist', 'Route for authorised review']}
            />
          )}
          {page === 'registers' && (
            <GenericPage
              isMr={isMr}
              icon={ClipboardList}
              title={isMr ? 'नोंदवही सूची' : 'Station registers'}
              intro={isMr ? 'पोलीस ठाणे नोंदवही कार्यसूची.' : 'Police station register checklist.'}
              rows={isMr
                ? ['दैनंदिन स्टेशन डायरी (SD)', 'आवक-जावक पत्रव्यवहार', 'मालमत्ता व जप्ती नोंद (मुद्देमाल)', 'समन्स व वॉरंट पाठपुरावा', 'अभ्यागत नोंद', 'आदेश व परिपत्रक नोंद', 'हरवलेली मालमत्ता नोंद', 'ड्युटी हस्तांतरण नोंद']
                : ['General station diary (SD)', 'Inward/outward correspondence', 'Property and seizure register', 'Summons and warrant follow-up', 'Visitor register', 'Orders and circulars register', 'Lost property register', 'Duty handover register']}
            />
          )}
          {page === 'patrol' && (
            <GenericPage
              isMr={isMr}
              icon={MapPinned}
              title={isMr ? 'बीट व गस्त नियोजन' : 'Beat & patrol planning'}
              intro={isMr ? 'बीट गस्त व तपासणी कार्यसूची.' : 'Beat patrol and inspection task checklist.'}
              rows={isMr
                ? ['सकाळची बीट गस्त नोंद', 'समुदाय संपर्क व संवेदनशील ठिकाण तपासणी', 'वाहतूक व नाकाबंदी निरीक्षण', 'गस्त अहवाल तयार करणे']
                : ['Morning beat patrol check', 'Community contact and hotspot check', 'Traffic and nakabandi observation', 'Prepare patrol summary report']}
            />
          )}
          {page === 'personnel' && (
            <GenericPage
              isMr={isMr}
              icon={Users}
              title={isMr ? 'कर्मचारी व ड्युटी' : 'Personnel & duty planning'}
              intro={isMr ? 'ड्युटी रोस्टर व कर्मचारी कार्यसूची.' : 'Duty roster and staff task checklist.'}
              rows={isMr
                ? ['दैनिक ड्युटी रोस्टर तपासणी', 'रजा अर्ज व मंजुरी पाठपुरावा', 'ड्युटी हस्तांतरण नोंद', 'प्रशिक्षण व सूचना पडताळणी', 'रोल-कॉल तपासणी']
                : ['Daily duty roster verification', 'Leave request workflow', 'Duty handover log', 'Training and circular check', 'Roll-call checklist']}
            />
          )}
          {page === 'courts' && (
            <GenericPage
              isMr={isMr}
              icon={Gavel}
              title={isMr ? 'न्यायालयीन अनुपालन' : 'Court & compliance tracker'}
              intro={isMr ? 'न्यायालयीन मुदती व अहवाल कार्यसूची.' : 'Court dates and compliance checklist.'}
              rows={isMr
                ? ['आगामी न्यायालयीन तारखा तपासा', 'अहवाल सादरीकरण तपासणी', 'समन्स व वॉरंट बजावणी स्थिती', 'प्रलंबित अनुपालन पुनरावलोकन']
                : ['Check upcoming court dates', 'Report submission checklist', 'Summons and warrant service status', 'Pending compliance review']}
            />
          )}
          {page === 'documents' && (
            <GenericPage
              isMr={isMr}
              icon={FolderLock}
              title={isMr ? 'दस्तऐवज संग्रह' : 'Document vault'}
              intro={isMr ? 'दस्तऐवज व नमुने तपासणी.' : 'Document templates and verification checklist.'}
              rows={isMr
                ? ['तक्रार प्राप्ती नमुना', 'तपास कामांची यादी', 'ड्युटी रोस्टर नमुना', 'न्यायालयीन अनुपालन पत्रक', 'स्टेशन आदेश नमुना', 'दस्तऐवज प्रवेश नोंद']
                : ['Complaint acknowledgment template', 'Investigation task checklist', 'Duty roster template', 'Court compliance sheet', 'Station order template', 'Document access log']}
            />
          )}
          {page === 'integrations' && <IntegrationsPage isMr={isMr} />}
          {page === 'admin' && isAdmin && <AdminPage isMr={isMr} currentProfile={profile} />}

          <footer className="footer">
            <span>{t.footer}</span>
            <span>{profile.police_station}</span>
          </footer>
        </div>
      </main>
    </div>
  )
}

function Dashboard({ t, isMr, modules, go }: any) {
  const stats = [
    { label: t.pending, value: '00', delta: isMr ? 'सुपाबेस जोडलेले' : 'Connected to Supabase', icon: MessageSquareText, color: 'blue', trend: 'up' },
    { label: t.active, value: '00', delta: isMr ? 'सक्रिय कार्यक्षेत्र' : 'Active workspace', icon: BriefcaseBusiness, color: 'violet', trend: 'up' },
    { label: t.deadlines, value: '00', delta: isMr ? 'पुढील ७ दिवस' : 'Next 7 days', icon: CalendarClock, color: 'amber', trend: 'down' },
    { label: t.staff, value: '01', delta: isMr ? 'प्रमाणित सत्र' : 'Authenticated session', icon: Users, color: 'green', trend: 'up' }
  ]
  return (
    <>
      <div className="stats-grid">
        {stats.map((s: any) => {
          const Icon = s.icon
          return (
            <div className="stat-card" key={s.label}>
              <div className="stat-top"><span>{s.label}</span><div className={`stat-icon ${s.color}`}><Icon size={18}/></div></div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-bottom"><span className="muted-dot"/>{s.delta}<span className="trend">{s.trend === 'up' ? <ArrowUpRight size={14}/> : <ArrowDownRight size={14}/>}</span></div>
            </div>
          )
        })}
      </div>
      <div className="dashboard-grid">
        <section className="panel workload-panel">
          <div className="panel-heading">
            <div><h2>{t.workload}</h2><p>{isMr ? 'सात दिवसांचा आढावा' : '7-day activity overview'}</p></div>
            <span className="period-chip">7 {isMr ? 'दिवस' : 'days'} <ChevronDown size={13}/></span>
          </div>
          <div className="chart-legend">
            <span><i className="legend-blue"/> {isMr ? 'प्राप्त' : 'Received'}</span>
            <span><i className="legend-violet"/> {isMr ? 'निकाली' : 'Resolved'}</span>
          </div>
          <div className="bar-chart" aria-label="Workload bar chart">
            {[['M',10,6],['T',14,8],['W',12,7],['T',18,11],['F',15,9],['S',20,12],['S',8,5]].map((d: any[], i) => (
              <div className="bar-column" key={i}>
                <div className="bar-pair">
                  <span className="bar received" style={{height: `${d[1]}%`}}/>
                  <span className="bar resolved" style={{height: `${d[2]}%`}}/>
                </div>
                <small>{d[0]}</small>
              </div>
            ))}
          </div>
          <div className="chart-note"><Activity size={14}/>{isMr ? 'लाइव्ह डेटाबेस सारण्या जोडल्यावर आकडे अद्यतनित होतील.' : 'Counts update as live database tables are connected.'}</div>
        </section>
        <section className="panel status-panel">
          <div className="panel-heading">
            <div><h2>{t.status}</h2><p>{isMr ? 'तक्रारींची स्थिती' : 'Complaint status breakdown'}</p></div>
            <button className="text-button" onClick={() => go('complaints')}>{t.viewAll} <ExternalLink size={13}/></button>
          </div>
          <div className="donut-wrap">
            <div className="donut"><div><strong>00</strong><span>{isMr ? 'एकूण' : 'total'}</span></div></div>
            <div className="status-legend">
              <div><i className="dot-blue"/><span>{isMr ? 'खुले' : 'Open'}</span><b>00</b></div>
              <div><i className="dot-violet"/><span>{isMr ? 'पडताळणी सुरू' : 'Under review'}</span><b>00</b></div>
              <div><i className="dot-amber"/><span>{isMr ? 'प्रलंबित' : 'Pending'}</span><b>00</b></div>
              <div><i className="dot-green"/><span>{isMr ? 'बंद' : 'Closed'}</span><b>00</b></div>
            </div>
          </div>
        </section>
      </div>
      <div className="content-grid lower-grid">
        <section className="panel activity-panel">
          <div className="panel-heading">
            <div><h2>{t.recent}</h2><p>{isMr ? 'सत्र व कार्यक्षेत्र नोंदी' : 'Session & workspace log'}</p></div>
            <button className="text-button" onClick={() => go('law')}>{t.viewAll} <ExternalLink size={13}/></button>
          </div>
          <div className="activity-list">
            <div className="activity-row">
              <div className="activity-icon ai-0"><FileText size={16}/></div>
              <div className="activity-main"><strong>Supabase session verified</strong><span>Auth &amp; Profile RLS</span></div>
              <time>Live</time>
            </div>
          </div>
        </section>
        <section className="panel quick-panel">
          <div className="panel-heading">
            <div><h2>{t.quick}</h2><p>{isMr ? 'सामान्य कृती' : 'Common actions'}</p></div>
            <Sparkles size={17} className="muted-icon"/>
          </div>
          <button className="quick-action" onClick={() => go('complaints')}><span className="quick-icon blue"><MessageSquareText size={17}/></span><span><b>{t.newComplaint}</b><small>{isMr ? 'तक्रार कार्यप्रवाह उघडा' : 'Open complaint workflow'}</small></span><span className="quick-arrow">↗</span></button>
          <button className="quick-action" onClick={() => go('law')}><span className="quick-icon violet"><BookOpen size={17}/></span><span><b>{t.searchLaw}</b><small>{isMr ? 'कायदे व स्रोत शोधा' : 'Search acts and sources'}</small></span><span className="quick-arrow">↗</span></button>
          <button className="quick-action" onClick={() => go('cases')}><span className="quick-icon amber"><ListChecks size={17}/></span><span><b>{t.draft}</b><small>{isMr ? 'तपास कामांची यादी' : 'Investigation task checklist'}</small></span><span className="quick-arrow">↗</span></button>
          <button className="quick-action" onClick={() => go('ai')}><span className="quick-icon green"><Bot size={17}/></span><span><b>{t.aiReview}</b><small>{isMr ? 'AI संशोधन कार्यक्षेत्र' : 'AI research workspace'}</small></span><span className="quick-arrow">↗</span></button>
        </section>
      </div>
      <section className="module-section">
        <div className="section-heading">
          <div><h2>{isMr ? 'मॉड्यूल एक्सप्लोर करा' : 'Explore modules'}</h2><p>{isMr ? 'वेगवेगळ्या कार्यक्षेत्रांना भेट द्या' : 'Jump into the different workspaces'}</p></div>
          <button className="outline-button small" onClick={() => go('complaints')}>{t.open} <ArrowUpRight size={14}/></button>
        </div>
        <div className="module-grid">
          {modules.slice(0, 8).map((m: any) => {
            const Icon = m.icon
            return (
              <button className="module-card" key={m.key + m.title} onClick={() => go(m.key)}>
                <div className="module-card-top"><div className="module-icon"><Icon size={19}/></div><span className="module-count">{m.count}</span></div>
                <strong>{m.title}</strong><p>{m.desc}</p><span className="module-link">{t.open} <ArrowUpRight size={13}/></span>
              </button>
            )
          })}
        </div>
      </section>
    </>
  )
}

function LawPage({ isMr, query, setQuery, records }: any) {
  return (
    <div className="page-stack">
      <div className="legal-hero">
        <div className="legal-hero-icon"><Scale size={27}/></div>
        <div>
          <span className="eyebrow">{isMr ? 'कायदेशीर संशोधन' : 'LEGAL RESEARCH'}</span>
          <h2>{isMr ? 'कायदे शोध केंद्र' : 'Law & case-law library'}</h2>
          <p>{isMr ? 'अधिकृत कायदे व स्रोतांची सूची.' : 'Reference index linking to official legislation portals.'}</p>
        </div>
      </div>
      <div className="law-search">
        <Search size={19}/>
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder={isMr ? 'कायदा, विषय किंवा संज्ञा शोधा…' : 'Search act, topic or keyword…'}/>
        <span>{records.length} {isMr ? 'परिणाम' : 'results'}</span>
      </div>
      <div className="law-cards">
        {records.map((l: any) => (
          <article className="law-card" key={l.title}>
            <div className="law-card-top"><div className="law-file-icon"><BookOpen size={19}/></div><span className="law-category">{l.category}</span></div>
            <h3>{isMr ? l.mr : l.title}</h3>
            {isMr && <p className="law-subtitle">{l.title}</p>}
            <p>{l.description}</p>
            <a href={l.source} target="_blank" rel="noreferrer" className="source-link">{isMr ? 'अधिकृत स्रोत उघडा' : 'Open official source'} <ExternalLink size={14}/></a>
          </article>
        ))}
      </div>
      <div className="notice-inline legal-warning">
        <ShieldCheck size={17}/>
        <span>{isMr ? 'कायद्याची अचूक तरतूद व दुरुस्त्या अधिकृत स्रोतांवरून तपासा.' : 'Verify exact provisions, commencement dates and amendments from official sources.'}</span>
      </div>
    </div>
  )
}

function AiPage({ isMr, incident, setIncident, selected, setSelected, result, run }: any) {
  const agents = [
    { name: 'Legal research', mr: 'कायदेशीर संशोधन', desc: 'Potential provisions and source checking', icon: Scale },
    { name: 'Procedure review', mr: 'प्रक्रिया पुनरावलोकन', desc: 'Procedural safeguards and missing facts', icon: ClipboardCheck },
    { name: 'Case-law search', mr: 'न्यायनिर्णय शोध', desc: 'Find supporting and contrary judgments', icon: BookOpen },
    { name: 'Investigation checklist', mr: 'तपास यादी', desc: 'Evidence gaps and task planning', icon: FileSearch },
    { name: 'Drafting assistant', mr: 'मसुदा सहाय्यक', desc: 'Structured drafting guidance', icon: FileText },
    { name: 'Independent reviewer', mr: 'स्वतंत्र पुनरावलोकक', desc: 'Challenge assumptions and uncertainty', icon: ShieldCheck }
  ]
  return (
    <div className="page-stack">
      <div className="ai-intro">
        <div className="ai-intro-icon"><Bot size={27}/></div>
        <div>
          <span className="eyebrow">AI AGENT CENTRE</span>
          <h2>{isMr ? 'बहु-एजंट संशोधन कार्यक्षेत्र' : 'Multi-agent research workspace'}</h2>
          <p>{isMr ? 'एक किंवा अनेक एजंट निवडून घटनेचे विश्लेषण करा.' : 'Select one or multiple agents to structure legal & procedural research.'}</p>
        </div>
        <span className="coming-chip">READY</span>
      </div>
      <div className="ai-layout">
        <section className="panel agent-panel">
          <div className="panel-heading"><div><h2>{isMr ? 'एजंट निवडा' : 'Select agents'}</h2><p>{isMr ? 'एक किंवा अनेक एजंट' : 'Run one or multiple agents'}</p></div><span className="agent-count">{selected.length}/6</span></div>
          <div className="agent-list">
            {agents.map(a => {
              const Icon = a.icon
              const checked = selected.includes(a.name)
              return (
                <button
                  key={a.name}
                  className={`agent-option ${checked ? 'checked' : ''}`}
                  onClick={() => setSelected(checked ? selected.filter((s: string) => s !== a.name) : [...selected, a.name])}
                >
                  <span className="agent-icon"><Icon size={17}/></span>
                  <span className="agent-copy"><b>{isMr ? a.mr : a.name}</b><small>{a.desc}</small></span>
                  <span className={`fake-check ${checked ? 'on' : ''}`}>{checked ? '✓' : ''}</span>
                </button>
              )
            })}
          </div>
        </section>
        <section className="panel ai-input-panel">
          <div className="panel-heading"><div><h2>{isMr ? 'कार्य किंवा प्रश्न' : 'Task or question'}</h2><p>{isMr ? 'संवेदनशील वैयक्तिक माहिती टाळू नका' : 'Avoid entering sensitive PII'}</p></div><Sparkles size={18} className="muted-icon"/></div>
          <label className="field-label">{isMr ? 'घटनेचे वर्णन' : 'Describe the scenario or legal question'}</label>
          <textarea value={incident} onChange={e => setIncident(e.target.value)} placeholder={isMr ? 'घटनेतील तथ्ये किंवा कायदेशीर प्रश्न लिहा…' : 'Describe facts or legal research question…'} rows={7}/>
          <div className="field-hint"><LockKeyhole size={14}/>{isMr ? 'अधिकृत पडताळणी आवश्यक.' : 'Verify outputs against official statutes and procedure.'}</div>
          <button className="primary-button full" disabled={!selected.length || !incident.trim()} onClick={run}><Sparkles size={16}/>{isMr ? 'विश्लेषण तयार करा' : 'Run agent review'}</button>
        </section>
      </div>
      {result && (
        <section className="panel ai-result">
          <div className="panel-heading"><div><h2>{isMr ? 'विश्लेषण आराखडा' : 'Review outline'}</h2><p>{isMr ? 'तथ्य व कलमांची पडताळणी करा' : 'Verify facts and statutory provisions'}</p></div><span className="status-pill pending">REVIEW</span></div>
          <div className="result-callout"><Sparkles size={18}/><p>{isMr ? 'लागू कलमे व प्रक्रिया ठरवण्यापूर्वी घटनेचा कालक्रम, पुरावा आणि अधिकृत कायद्याचा मजकूर तपासा.' : 'Confirm incident timeline, evidence and current statutory text before selecting sections or procedure.'}</p></div>
          <div className="result-grid">
            <div><h3>{isMr ? 'पुढील पडताळणी' : 'Verification steps'}</h3><ul><li>{isMr ? 'घटनेचा कालक्रम निश्चित करा' : 'Establish incident timeline'}</li><li>{isMr ? 'पुरावे व नोंदी तपासा' : 'Review available records and evidence'}</li><li>{isMr ? 'अधिकृत कायदा तपासा' : 'Verify official statutory text'}</li></ul></div>
            <div><h3>{isMr ? 'निवडलेले एजंट' : 'Selected agents'}</h3><div className="selected-agent-tags">{selected.map((s: string) => <span key={s}>{s}</span>)}</div></div>
          </div>
        </section>
      )}
    </div>
  )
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

function IntegrationsPage({ isMr }: any) {
  const items = [
    { name: 'CCTNS', desc: isMr ? 'अधिकृत प्रवेश व इंटरफेस आवश्यक.' : 'Official authorisation and interface required.', status: 'Official portal', icon: Database },
    { name: 'ICJS', desc: isMr ? 'अधिकृत मंजुरी व इंटरफेस आवश्यक.' : 'Official approval and interface required.', status: 'Official portal', icon: Plug },
    { name: 'India Code', desc: isMr ? 'अधिकृत कायदे संकेतस्थळाचा दुवा.' : 'Official legislation portal.', status: 'External link', icon: Scale },
    { name: 'Supreme Court / Bombay High Court', desc: isMr ? 'अधिकृत न्यायनिर्णय शोध दुवे.' : 'Official judgment research portals.', status: 'External link', icon: Gavel }
  ]
  return (
    <div className="page-stack">
      <div className="integration-warning"><Shield size={20}/><div><strong>{isMr ? 'अधिकृत जोडणी धोरण' : 'Authorised integration policy'}</strong><p>{isMr ? 'शासकीय प्रणालींसाठी अधिकृत परवानगी आणि मंजूर इंटरफेस आवश्यक आहे.' : 'Government systems require official authorisation and approved interfaces.'}</p></div></div>
      <div className="integration-grid">
        {items.map(it => {
          const Icon = it.icon
          return (
            <div className="integration-card" key={it.name}>
              <div className="integration-card-top"><span className="integration-icon"><Icon size={20}/></span><span className="connection-pill link-only"><i/>{it.status}</span></div>
              <h3>{it.name}</h3><p>{it.desc}</p>
              <div className="integration-bottom">
                <span>{isMr ? 'प्रकार' : 'Type'}: <b>{it.status}</b></span>
                {it.name === 'India Code' ? <a href="https://www.indiacode.nic.in/" target="_blank" rel="noreferrer" aria-label="Open India Code"><ExternalLink size={15}/></a>
                  : it.name.includes('Court') ? <a href="https://www.sci.gov.in/" target="_blank" rel="noreferrer" aria-label="Open Supreme Court"><ExternalLink size={15}/></a>
                  : <LockKeyhole size={15}/>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function AdminPage({ isMr, currentProfile }: { isMr: boolean; currentProfile: OfficerProfile }) {
  const [profiles, setProfiles] = useState<OfficerProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [statusMsg, setStatusMsg] = useState('')

  const loadProfiles = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, buckle_or_sevarth_id, rank, police_station, role, is_approved')
      .order('created_at', { ascending: false })
    if (!error && data) {
      setProfiles(data as OfficerProfile[])
    }
    setLoading(false)
  }

  useEffect(() => {
    void loadProfiles()
  }, [])

  const updateApproval = async (id: string, isApproved: boolean, role: 'officer' | 'admin') => {
    setStatusMsg('')
    const { error } = await supabase
      .from('profiles')
      .update({ is_approved: isApproved, role })
      .eq('id', id)
    if (error) {
      setStatusMsg(error.message)
      return
    }
    setStatusMsg(isMr ? 'अधिकारी स्थिती अद्यतनित झाली.' : 'Officer profile updated.')
    await loadProfiles()
  }

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>{isMr ? 'अधिकारी खाते मंजुरी व भूमिका' : 'Officer approvals & roles'}</h2>
            <p>{isMr ? 'नोंदणीकृत अधिकाऱ्यांना मंजुरी द्या किंवा भूमिका बदला.' : 'Approve registered officers or assign admin privileges.'}</p>
          </div>
          <span className="demo-chip">{currentProfile.role.toUpperCase()}</span>
        </div>
        {statusMsg && <div className="notice-inline"><ShieldCheck size={16}/>{statusMsg}</div>}
        {loading ? (
          <p className="fine-print">{isMr ? 'लोड होत आहे…' : 'Loading profiles…'}</p>
        ) : (
          <div className="role-list">
            {profiles.map(p => (
              <div className="role-row" key={p.id}>
                <div className="role-avatar blue"><Fingerprint size={16}/></div>
                <div className="role-copy">
                  <strong>{p.full_name}</strong>
                  <span>{p.rank} • {p.police_station}{p.buckle_or_sevarth_id ? ` • ${p.buckle_or_sevarth_id}` : ''}</span>
                </div>
                <div className="head-actions">
                  <button
                    className="outline-button small"
                    onClick={() => void updateApproval(p.id, !p.is_approved, p.role)}
                  >
                    {p.is_approved ? (isMr ? 'मंजूर' : 'Approved') : (isMr ? 'मंजूर करा' : 'Approve')}
                  </button>
                  <button
                    className="outline-button small"
                    onClick={() => void updateApproval(p.id, true, p.role === 'admin' ? 'officer' : 'admin')}
                  >
                    {p.role === 'admin' ? 'Set Officer' : 'Make Admin'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function Root() {
  const [sessionLoading, setSessionLoading] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [profile, setProfile] = useState<OfficerProfile | null>(null)
  const [profileError, setProfileError] = useState<string | null>(null)

  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [rank, setRank] = useState('Police Constable')
  const [policeStation, setPoliceStation] = useState('Thane City')
  const [buckleId, setBuckleId] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)

  const fetchProfile = async (uid: string) => {
    setProfileError(null)
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, buckle_or_sevarth_id, rank, police_station, role, is_approved')
      .eq('id', uid)
      .maybeSingle()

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
        void fetchProfile(session.user.id)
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
      if (authMode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) setFeedback(error.message)
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin
          }
        })
        if (error) {
          setFeedback(error.message)
        } else if (data.user) {
          const { error: insertErr } = await supabase.from('profiles').insert({
            id: data.user.id,
            full_name: fullName.trim() || email.split('@')[0],
            buckle_or_sevarth_id: buckleId.trim() || null,
            rank,
            police_station: policeStation,
            role: 'officer',
            is_approved: false
          })
          if (insertErr) {
            setFeedback(insertErr.message)
          } else {
            setFeedback('Account registered. Check your email if confirmation is required, then wait for Admin approval.')
            setAuthMode('login')
          }
        }
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    setProfile(null)
  }

  const loginCss = `
.login{min-height:100vh;display:grid;grid-template-columns:1fr 1fr}
.login-side{background:var(--navy);color:#d9e6f4;padding:48px;display:flex;flex-direction:column;justify-content:space-between;gap:28px}
.login-side .brand{padding:0;border:0;height:auto}
.login-side h2{font:800 34px/1.25 Manrope,sans-serif;color:#fff;margin:0;max-width:14ch}
.login-side p{margin:0;font-size:13px;color:#91a9c1}
.login-main{display:grid;place-items:center;padding:32px 20px}
.login-box{width:100%;max-width:390px}
.login-box h1{font:800 24px Manrope,sans-serif;color:var(--navy);margin:0 0 6px}
.login-box>p{color:var(--muted);font-size:13px;margin:0 0 20px}
.login-tabs{display:flex;border-bottom:1px solid var(--line);margin-bottom:18px}
.login-tabs button{flex:1;background:none;border:0;border-bottom:3px solid transparent;padding:10px;color:var(--muted);font-weight:600}
.login-tabs button[aria-pressed=true]{color:var(--navy);border-bottom-color:var(--blue)}
.login-box label{display:block;font-size:12px;font-weight:600;margin-bottom:12px}
.login-box input,.login-box select{display:block;width:100%;margin-top:6px;padding:11px;border:1px solid var(--line);border-radius:7px;background:#fff;color:var(--text)}
.login-box .primary-button{width:100%;font-size:14px;padding:13px;margin-top:6px}
.auth-msg{margin-top:12px;font-size:12.5px;color:var(--navy);background:#eef4fb;padding:10px 12px;border-radius:7px}
@media(max-width:760px){.login{grid-template-columns:1fr;grid-template-rows:auto 1fr}.login-side{padding:24px 20px}.login-side h2{font-size:22px;max-width:none}}
`

  if (sessionLoading) {
    return (
      <main className="login">
        <style>{loginCss}</style>
        <div className="login-main"><p>Checking session…</p></div>
      </main>
    )
  }

  if (userId && profile && profile.is_approved) {
    return <PortalWorkspace profile={profile} onSignOut={handleSignOut} />
  }

  return (
    <main className="login">
      <style>{loginCss}</style>
      <section className="login-side">
        <div className="brand">
          <div className="brand-mark"><Shield size={25} strokeWidth={1.8} /></div>
          <div><strong>THANE CITY</strong><span>POLICE • DIGITAL</span></div>
        </div>
        <h2>Thane City Police Operations Portal</h2>
        <p>Authenticated access via Supabase for authorised officers and administrators.</p>
      </section>

      <section className="login-main">
        <div className="login-box">
          {userId ? (
            <>
              <h1>Account pending approval</h1>
              <p>Signed in as <strong>{userEmail}</strong>. An administrator must approve your profile before you can access station modules.</p>
              {profileError && <div className="auth-msg">{profileError}</div>}
              {!profile && !profileError && (
                <div className="auth-msg">Profile row not found yet. Ensure the <code>public.profiles</code> table exists in Supabase.</div>
              )}
              <button className="primary-button" onClick={() => void handleSignOut()}>Sign out</button>
            </>
          ) : (
            <>
              <h1>{authMode === 'login' ? 'Officer & Admin Sign In' : 'Officer Registration'}</h1>
              <p>{authMode === 'login' ? 'Sign in with your registered email and password.' : 'Register an officer account for admin approval.'}</p>
              <div className="login-tabs">
                <button aria-pressed={authMode === 'login'} onClick={() => { setAuthMode('login'); setFeedback(null) }}>Sign In</button>
                <button aria-pressed={authMode === 'signup'} onClick={() => { setAuthMode('signup'); setFeedback(null) }}>Register</button>
              </div>
              <form onSubmit={(e) => void handleAuthSubmit(e)}>
                {authMode === 'signup' && (
                  <>
                    <label>Full Name<input required value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Officer full name" /></label>
                    <label>Buckle / Sevarth ID<input value={buckleId} onChange={e => setBuckleId(e.target.value)} placeholder="Optional ID" /></label>
                    <label>Rank
                      <select value={rank} onChange={e => setRank(e.target.value)}>
                        <option>Police Constable</option>
                        <option>Head Constable</option>
                        <option>Assistant Sub-Inspector</option>
                        <option>Sub-Inspector</option>
                        <option>Inspector</option>
                        <option>Administrator</option>
                      </select>
                    </label>
                    <label>Police Station / Unit<input value={policeStation} onChange={e => setPoliceStation(e.target.value)} placeholder="Thane City" /></label>
                  </>
                )}
                <label>Email<input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="officer@example.com" /></label>
                <label>Password<input required type="password" minLength={6} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" /></label>
                <button className="primary-button" type="submit" disabled={submitting}>
                  {submitting ? 'Please wait…' : authMode === 'login' ? 'Sign In' : 'Submit Registration'}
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
