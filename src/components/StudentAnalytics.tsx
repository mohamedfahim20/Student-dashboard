import { ArrowUpRight } from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { enrollmentData, studentMix } from '../data/dashboard'

const tooltipStyle = { backgroundColor: '#111827', border: '1px solid rgba(255,255,255,.1)', borderRadius: 12, color: '#e2e8f0', fontSize: 11 }

export function StudentAnalytics() {
  return <div className="grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(240px,0.85fr)]">
    <div className="min-w-0">
      <div className="mb-3 flex items-center justify-between"><div><p className="text-xs font-medium text-slate-300">Enrollment growth</p><p className="mt-1 text-[10px] text-slate-500">Student enrollment over time</p></div><div className="flex items-center gap-3 text-[10px] text-slate-500"><span className="flex items-center gap-1.5"><i className="h-1.5 w-1.5 rounded-full bg-cyan-300" />This year</span><span className="flex items-center gap-1.5"><i className="h-1.5 w-1.5 rounded-full bg-violet-400" />Last year</span></div></div>
      <div className="h-[230px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={enrollmentData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <defs><linearGradient id="enrollmentFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#22d3ee" stopOpacity={0.2} /><stop offset="95%" stopColor="#22d3ee" stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid stroke="rgba(148,163,184,.09)" vertical={false} />
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} dy={8} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} tickFormatter={(value: number) => `${value / 1000}k`} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: 'rgba(148,163,184,.2)' }} formatter={(value) => [Number(value).toLocaleString(), 'Students']} />
            <Area type="monotone" dataKey="previous" stroke="#a78bfa" strokeWidth={1.5} strokeDasharray="4 5" fill="transparent" activeDot={{ r: 3, fill: '#a78bfa', stroke: '#111827', strokeWidth: 2 }} />
            <Area type="monotone" dataKey="students" stroke="#22d3ee" strokeWidth={2.5} fill="url(#enrollmentFill)" activeDot={{ r: 4, fill: '#22d3ee', stroke: '#111827', strokeWidth: 2 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
    <div className="flex min-w-0 flex-col border-t border-white/[0.06] pt-5 xl:border-l xl:border-t-0 xl:pl-6 xl:pt-0">
      <div className="flex items-start justify-between"><div><p className="text-xs font-medium text-slate-300">Student composition</p><p className="mt-1 text-[10px] text-slate-500">Enrollment by program level</p></div><button type="button" aria-label="View student composition details" className="text-slate-600 transition hover:text-cyan-300"><ArrowUpRight size={15} /></button></div>
      <div className="relative mx-auto mt-1 h-[170px] w-full max-w-[220px]">
        <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={studentMix} dataKey="value" nameKey="name" innerRadius="70%" outerRadius="91%" paddingAngle={4} stroke="none" cornerRadius={4}>{studentMix.map((item) => <Cell key={item.name} fill={item.color} />)}</Pie><Tooltip contentStyle={tooltipStyle} formatter={(value) => [`${value}%`, 'Students']} /></PieChart></ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"><span className="text-2xl font-semibold tracking-tight text-white">2,840</span><span className="mt-0.5 text-[9px] uppercase tracking-[0.16em] text-slate-500">Total</span></div>
      </div>
      <div className="mt-auto space-y-2.5">{studentMix.map((item) => <div key={item.name} className="flex items-center justify-between text-[10px]"><span className="flex items-center gap-2 text-slate-400"><span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: item.color }} />{item.name}</span><span className="font-medium text-slate-300">{item.value}%</span></div>)}</div>
    </div>
  </div>
}
