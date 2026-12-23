import { ArrowUpRight, BookOpenCheck, FileChartColumnIncreasing, UserRoundPlus } from 'lucide-react'

const actions = [
  { title: 'Add a student', description: 'Create a student profile', icon: UserRoundPlus, color: 'cyan', message: 'Student profile action selected.' },
  { title: 'Take attendance', description: 'Record today’s attendance', icon: BookOpenCheck, color: 'violet', message: 'Attendance action selected.' },
  { title: 'Generate report', description: 'Build a campus report', icon: FileChartColumnIncreasing, color: 'amber', message: 'Report action selected.' },
]

type QuickActionsProps = { onAction: (action: 'add' | 'attendance' | 'report') => void }

export function QuickActions({ onAction }: QuickActionsProps) {
  return <div className="space-y-2.5">{actions.map(({ title, description, icon: Icon, color }, i) => <button key={title} type="button" onClick={() => onAction((['add','attendance','report'] as const)[i])} className="group flex w-full items-center gap-3 rounded-xl border border-white/[0.055] bg-white/[0.018] p-3 text-left transition duration-200 hover:-translate-y-0.5 hover:border-white/[0.12] hover:bg-white/[0.04]"><span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${color === 'cyan' ? 'border-cyan-300/15 bg-cyan-300/[0.08] text-cyan-300' : color === 'violet' ? 'border-violet-300/15 bg-violet-300/[0.08] text-violet-300' : 'border-amber-300/15 bg-amber-300/[0.08] text-amber-300'}`}><Icon size={17} /></span><span className="min-w-0 flex-1"><span className="block text-[11px] font-medium text-slate-200">{title}</span><span className="mt-1 block truncate text-[9px] text-slate-500">{description}</span></span><ArrowUpRight size={14} className="text-slate-600 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-slate-300" /></button>)}</div>
}
