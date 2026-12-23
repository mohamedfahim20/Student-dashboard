import { useEffect, useMemo, useState } from 'react'
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, rectSortingStrategy } from '@dnd-kit/sortable'
import { Activity, ArrowUpRight, GraduationCap, Users, X } from 'lucide-react'
import { DashboardHeader } from './components/DashboardHeader'
import { DashboardSidebar, type Page } from './components/DashboardSidebar'
import { QuickActions } from './components/QuickActions'
import { RecentStudents } from './components/RecentStudents'
import { StatCard } from './components/StatCard'
import { StudentAnalytics } from './components/StudentAnalytics'
import { WidgetPanel } from './components/WidgetPanel'
import type { Student } from './data/dashboard'
import { studentApi } from './services/studentApi'

type WidgetId = 'stats' | 'analytics' | 'students' | 'actions'
const initialWidgetOrder: WidgetId[] = ['stats', 'analytics', 'students', 'actions']

export default function App() {
  const [widgetOrder, setWidgetOrder] = useState(initialWidgetOrder)
  const [search, setSearch] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const [lastRefreshed, setLastRefreshed] = useState(new Date())
  const [notice, setNotice] = useState('')
  const [page, setPage] = useState<Page>('Overview')
  const [students, setStudents] = useState<Student[]>([])
  const [studentsLoading, setStudentsLoading] = useState(true)
  const [studentsError, setStudentsError] = useState('')
  const [savingStudent, setSavingStudent] = useState(false)
  const [programFilter, setProgramFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [filterOpen, setFilterOpen] = useState(false)
  const [dialog, setDialog] = useState<'add'|'edit'|'view'|'attendance'|'settings'|null>(null)
  const [selected, setSelected] = useState<Student | null>(null)
  const [notifications, setNotifications] = useState([{id:1,text:'New student enrollment received',read:false},{id:2,text:'Attendance summary is ready',read:false},{id:3,text:'Course schedule updated',read:true}])
  const [attendance, setAttendance] = useState<Record<string,string>>({})
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const filteredStudents = useMemo(() => students.filter((student) => (!programFilter || student.program === programFilter) && (!statusFilter || student.status === statusFilter)), [students, programFilter, statusFilter])

  async function loadStudents(query = search) {
    setStudentsLoading(true)
    setStudentsError('')
    try {
      setStudents(await studentApi.list(query))
      setLastRefreshed(new Date())
    } catch (error) {
      setStudentsError(error instanceof Error ? error.message : 'Could not load students.')
    } finally {
      setStudentsLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => { void loadStudents('') }, [])
  useEffect(() => {
    const timer = window.setTimeout(() => { void loadStudents(search) }, 250)
    return () => window.clearTimeout(timer)
  }, [search])

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    setWidgetOrder((items) => arrayMove(items, items.indexOf(active.id as WidgetId), items.indexOf(over.id as WidgetId)))
  }

  function refreshDashboard() {
    if (refreshing) return
    setRefreshing(true)
    void loadStudents()
  }

  function showNotice(message: string) {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 2600)
  }

  function downloadReport() {
    const csv = ['ID,Name,Email,Program,Status', ...students.map(s => [s.id, s.name, s.email, s.program, s.status].map(v => `"${v.replaceAll('"','""')}"`).join(','))].join('\n')
    const url = URL.createObjectURL(new Blob([csv], {type:'text/csv'})); const link = document.createElement('a'); link.href=url; link.download='studenthub-report.csv'; link.click(); URL.revokeObjectURL(url); showNotice('Student report downloaded.')
  }
  function beginAction(action: 'add'|'attendance'|'report') { if(action==='report') { downloadReport(); return }; setSelected(null); setDialog(action) }
  async function studentAction(student: Student, action: 'View'|'Edit'|'Delete') {
    setSelected(student)
    if (action === 'Delete') {
      try { await studentApi.remove(student.recordId); await loadStudents(); showNotice(`${student.name} deleted`) }
      catch (error) { showNotice(error instanceof Error ? error.message : 'Could not delete student.') }
      return
    }
    if (action === 'View') {
      try { setSelected(await studentApi.get(student.recordId)); setDialog('view') }
      catch (error) { showNotice(error instanceof Error ? error.message : 'Could not load student.') }
    } else setDialog('edit')
  }
  async function saveStudent(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (savingStudent) return
    const data = new FormData(event.currentTarget)
    const values = { studentId: String(data.get('studentId') ?? '').trim(), name: String(data.get('name') ?? '').trim(), email: String(data.get('email') ?? '').trim(), program: String(data.get('program') ?? '').trim() }
    setSavingStudent(true)
    try {
      if (dialog === 'edit' && selected) {
        await studentApi.update(selected.recordId, { name: values.name, email: values.email, program: values.program, status: String(data.get('status')) as Student['status'] })
        showNotice('Student updated successfully.')
      } else {
        await studentApi.create(values)
        showNotice('Student added successfully.')
      }
      setDialog(null)
      await loadStudents()
    } catch (error) {
      showNotice(error instanceof Error ? error.message : 'Could not save student.')
    } finally { setSavingStudent(false) }
  }

  function renderWidget(id: WidgetId) {
    switch (id) {
      case 'stats':
        return (
          <WidgetPanel key={id} id={id} title="Student overview" icon={Users} className="col-span-12">
            <div className="grid gap-3 sm:grid-cols-3">
              <StatCard label="Total students" value="2,840" detail="Across all programs" change="12.8%" icon={GraduationCap} tone="cyan" />
              <StatCard label="Active students" value="2,531" detail="89.1% of enrollment" change="8.2%" icon={Activity} tone="emerald" />
              <StatCard label="Inactive students" value="309" detail="Needs follow-up" change="3.4%" icon={Users} tone="amber" decline />
            </div>
          </WidgetPanel>
        )
      case 'analytics':
        return <WidgetPanel key={id} id={id} title="Student analytics" icon={Activity} className="col-span-12"><StudentAnalytics /></WidgetPanel>
      case 'students':
        return <WidgetPanel key={id} id={id} title="Recent students" icon={Users} className="col-span-12 xl:col-span-8"><StudentPanel students={filteredStudents} loading={studentsLoading} error={studentsError} onRetry={() => void loadStudents()} filterOpen={filterOpen} onFilter={() => setFilterOpen((open) => !open)} programFilter={programFilter} statusFilter={statusFilter} onProgramFilter={setProgramFilter} onStatusFilter={setStatusFilter} onClearFilters={() => { setProgramFilter(''); setStatusFilter(''); setSearch('') }} onStudentAction={studentAction} onViewAll={() => setPage('Students')} /></WidgetPanel>
      case 'actions':
        return <WidgetPanel key={id} id={id} title="Quick actions" icon={ArrowUpRight} className="col-span-12 xl:col-span-4"><QuickActions onAction={beginAction} /></WidgetPanel>
    }
  }

  return (
    <div className="min-h-screen bg-[#080b12] text-slate-100">
      <div className="flex min-h-screen flex-col lg:flex-row">
        <DashboardSidebar page={page} onNavigate={setPage} />
        <main className="min-w-0 flex-1 lg:ml-[252px]">
          <DashboardHeader search={search} onSearch={setSearch} onRefresh={refreshDashboard} refreshing={refreshing} lastRefreshed={lastRefreshed} notifications={notifications} onRead={id=>setNotifications(current=>current.map(n=>n.id===id?{...n,read:true}:n))} onReadAll={()=>setNotifications(current=>current.map(n=>({...n,read:true})))} onProfile={action=>{if(action==='settings'){setDialog('settings');return}showNotice(action==='logout'?'Logged out of this local prototype.':'Alex Rivera · Administrator')}} />
          <div className="mx-auto max-w-[1600px] px-4 pb-10 pt-7 sm:px-6 lg:px-8 lg:pt-9">
            {page !== 'Overview' && <><h1 className="mb-6 text-2xl font-semibold text-white">{page}</h1>{page==='Students'&&<StudentPanel students={filteredStudents} loading={studentsLoading} error={studentsError} onRetry={() => void loadStudents()} filterOpen={filterOpen} onFilter={()=>setFilterOpen(o=>!o)} programFilter={programFilter} statusFilter={statusFilter} onProgramFilter={setProgramFilter} onStatusFilter={setStatusFilter} onClearFilters={()=>{setProgramFilter('');setStatusFilter('');setSearch('')}} onStudentAction={studentAction} onViewAll={()=>setPage('Students')}/ >}{page==='Courses'&&<InfoCards title="Courses" items={['Computer Science · 24 courses','Business Administration · 18 courses','Psychology · 16 courses']} onAction={()=>showNotice('Course catalog opened.')}/ >}{page==='Schedule'&&<InfoCards title="Today’s schedule" items={['09:00 · Data Structures · Room A104','11:30 · Business Analytics · Room B210','14:00 · Psychology Seminar · Hall 3']} onAction={()=>setDialog('attendance')}/ >}{page==='Reports'&&<div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5"><p className="mb-4 text-sm text-slate-300">Export a current student roster as CSV.</p><button onClick={downloadReport} className="rounded-lg bg-cyan-300/10 px-4 py-2 text-sm text-cyan-200">Download student report</button></div>}{page==='Settings'&&<InfoCards title="Workspace settings" items={['Campus: StudentHub University','Timezone: Local time','Email notifications: Enabled']} onAction={()=>setDialog('settings')}/ >}{page==='Help Center'&&<InfoCards title="Help Center" items={['Student management · Add and update student records','Attendance · Record a daily class register','Reports · Download a CSV roster']} onAction={()=>showNotice('Help article opened.')}/ >}</>}
            {page === 'Overview' && <section className="mb-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div>
                <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-cyan-300/80"><span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_12px_#67e8f9]" />{new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date())}</div>
                <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">Good morning, Alex <span aria-hidden="true">✦</span></h1>
                <p className="mt-2 text-sm text-slate-400">Here’s what’s happening across your campus today.</p>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2 text-xs text-slate-400"><span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-40" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" /></span>All systems operational</div>
            </section>}
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={widgetOrder} strategy={rectSortingStrategy}>
                <div className="grid grid-cols-12 gap-4 xl:gap-5">{widgetOrder.map(renderWidget)}</div>
              </SortableContext>
            </DndContext>
          </div>
        </main>
      </div>
      {dialog&&<div className="fixed inset-0 z-[60] grid place-items-center bg-black/70 p-4" onMouseDown={e=>{if(e.target===e.currentTarget&&!savingStudent)setDialog(null)}}><section className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0f1522] p-5 shadow-2xl"><div className="mb-5 flex items-center justify-between"><h2 className="text-lg font-semibold text-white">{dialog==='add'?'Add student':dialog==='edit'?'Edit student':dialog==='view'?'Student details':dialog==='attendance'?'Take attendance':'Account settings'}</h2><button aria-label="Close" disabled={savingStudent} onClick={()=>setDialog(null)} className="text-slate-400 disabled:opacity-50"><X size={18}/></button></div>{(dialog==='add'||dialog==='edit')&&<form onSubmit={saveStudent} className="space-y-3">{dialog==='add'&&<label className="block text-xs text-slate-400">Registration number<input required name="studentId" className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white"/></label>}{[['name','Full name',selected?.name],['email','Email address',selected?.email],['program','Program',selected?.program]].map(([key,label,value])=><label key={key} className="block text-xs text-slate-400">{label}<input required name={key} defaultValue={value} type={key==='email'?'email':'text'} className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white"/></label>)}{dialog==='edit'&&<label className="block text-xs text-slate-400">Status<select name="status" defaultValue={selected?.status} className="mt-1 w-full rounded-lg bg-[#111827] p-2 text-white"><option>Active</option><option>Inactive</option></select></label>}<button disabled={savingStudent} className="rounded-lg bg-cyan-300/10 px-4 py-2 text-sm text-cyan-200 disabled:cursor-wait disabled:opacity-50">{savingStudent?'Saving…':'Save student'}</button></form>}{dialog==='view'&&selected&&<dl className="space-y-3 text-sm">{[['Student ID',selected.id],['Name',selected.name],['Email',selected.email],['Program',selected.program],['Status',selected.status],['Joined',selected.joined]].map(([k,v])=><div key={k} className="flex justify-between border-b border-white/5 pb-2"><dt className="text-slate-500">{k}</dt><dd>{v}</dd></div>)}</dl>}{dialog==='attendance'&&<div className="space-y-3">{students.map(s=><label key={s.recordId} className="flex items-center justify-between rounded-lg bg-white/[0.03] p-3 text-sm"><span>{s.name}</span><select value={attendance[s.id]||'Present'} onChange={e=>setAttendance(a=>({...a,[s.id]:e.target.value}))} className="rounded bg-[#111827] p-1 text-slate-200"><option>Present</option><option>Absent</option><option>Late</option></select></label>)}<button onClick={()=>{setDialog(null);showNotice('Attendance saved locally.')}} className="rounded-lg bg-cyan-300/10 px-4 py-2 text-sm text-cyan-200">Save attendance</button></div>}{dialog==='settings'&&<div className="space-y-3 text-sm text-slate-300"><label className="block">Display name<input defaultValue="Alex Rivera" className="mt-1 block w-full rounded-lg bg-white/5 p-2"/></label><label className="block">Email<input defaultValue="alex.rivera@campus.edu" className="mt-1 block w-full rounded-lg bg-white/5 p-2"/></label><button onClick={()=>{setDialog(null);showNotice('Account preferences saved locally.')}} className="rounded-lg bg-cyan-300/10 px-4 py-2 text-cyan-200">Save settings</button></div>}</section></div>}
      {notice && <div role="status" className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-cyan-300/20 bg-[#111827]/95 px-4 py-3 text-sm text-slate-100 shadow-2xl shadow-black/40 backdrop-blur-xl">{notice}</div>}
    </div>
  )
}

function InfoCards({title,items,onAction}:{title:string;items:string[];onAction:()=>void}) { return <section className="rounded-2xl border border-white/[0.075] bg-white/[0.025] p-5"><h2 className="mb-4 text-sm font-medium text-slate-200">{title}</h2><div className="space-y-2">{items.map(item=><p key={item} className="rounded-xl border border-white/5 bg-white/[0.02] p-3 text-sm text-slate-400">{item}</p>)}</div><button onClick={onAction} className="mt-4 rounded-lg border border-white/10 px-3 py-2 text-xs text-cyan-300">Open action</button></section> }

function StudentPanel(props: React.ComponentProps<typeof RecentStudents> & { loading: boolean; error: string; onRetry: () => void }) {
  return <>
    {props.loading && <p role="status" className="mb-3 text-xs text-cyan-200">Loading students…</p>}
    {props.error && <div role="alert" className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-400/20 bg-rose-400/5 p-3 text-xs text-rose-200"><span>{props.error}</span><button type="button" onClick={props.onRetry} className="rounded border border-rose-300/20 px-2 py-1">Retry</button></div>}
    {!props.loading && !props.error && props.students.length === 0 && <p className="py-8 text-center text-xs text-slate-500">No students found. Try another search or add a student.</p>}
    {props.students.length > 0 && <RecentStudents {...props} />}
  </>
}
