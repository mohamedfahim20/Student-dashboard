import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

type StatCardProps = { label: string; value: string; detail: string; change: string; icon: LucideIcon; tone: 'cyan' | 'emerald' | 'amber'; decline?: boolean }
const tones = {
  cyan: { icon: 'border-cyan-300/15 bg-cyan-300/[0.09] text-cyan-300', glow: 'from-cyan-300/[0.08]', chart: 'bg-cyan-300' },
  emerald: { icon: 'border-emerald-300/15 bg-emerald-300/[0.09] text-emerald-300', glow: 'from-emerald-300/[0.08]', chart: 'bg-emerald-300' },
  amber: { icon: 'border-amber-300/15 bg-amber-300/[0.09] text-amber-300', glow: 'from-amber-300/[0.08]', chart: 'bg-amber-300' },
}

export function StatCard({ label, value, detail, change, icon: Icon, tone, decline = false }: StatCardProps) {
  const color = tones[tone]
  return <article className={`group relative overflow-hidden rounded-xl border border-white/[0.06] bg-gradient-to-br ${color.glow} via-transparent to-transparent p-4 transition duration-300 hover:-translate-y-0.5 hover:border-white/[0.12] hover:shadow-xl hover:shadow-black/20 sm:p-5`}><div className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-white/[0.025] blur-2xl transition duration-500 group-hover:bg-white/[0.05]" /><div className="relative flex items-start justify-between gap-3"><div><p className="text-xs font-medium text-slate-400">{label}</p><p className="mt-3 text-[28px] font-semibold tracking-tight text-white">{value}</p><p className="mt-1 text-[10px] text-slate-500">{detail}</p></div><span className={`grid h-9 w-9 place-items-center rounded-xl border ${color.icon}`}><Icon size={17} strokeWidth={1.8} /></span></div><div className="relative mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3"><span className={`inline-flex items-center gap-1 text-[10px] font-medium ${decline ? 'text-amber-300' : 'text-emerald-300'}`}>{decline ? <ArrowDownRight size={13} /> : <ArrowUpRight size={13} />}{change}<span className="font-normal text-slate-500">vs last month</span></span><div className="flex h-5 items-end gap-[3px] opacity-60" aria-hidden="true">{[8, 13, 10, 17, 12, 19, 15, 22].map((height, index) => <span key={index} style={{ height }} className={`w-1 rounded-t-sm ${color.chart}`} />)}</div></div></article>
}
