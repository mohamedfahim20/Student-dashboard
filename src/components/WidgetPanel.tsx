import type { ReactNode } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Grip } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

type WidgetPanelProps = { id: string; title: string; icon: LucideIcon; children: ReactNode; className?: string }

export function WidgetPanel({ id, title, icon: Icon, children, className = '' }: WidgetPanelProps) {
  const { attributes, isDragging, listeners, setActivatorNodeRef, setNodeRef, transform, transition } = useSortable({ id })
  return <section ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 30 : undefined }} className={`min-w-0 rounded-2xl border border-white/[0.075] bg-gradient-to-br from-white/[0.045] to-white/[0.018] p-4 shadow-[0_16px_50px_rgba(0,0,0,0.12)] backdrop-blur-xl transition-colors duration-200 hover:border-white/[0.12] sm:p-5 ${isDragging ? 'opacity-60' : ''} ${className}`}>
    <div className="mb-4 flex items-center justify-between gap-3"><div className="flex min-w-0 items-center gap-2.5"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/[0.06] bg-white/[0.035] text-slate-400"><Icon size={15} /></span><h2 className="truncate text-sm font-medium text-slate-200">{title}</h2></div><button ref={setActivatorNodeRef} type="button" {...attributes} {...listeners} aria-label={`Drag ${title} widget`} className="grid h-8 w-8 shrink-0 cursor-grab touch-none place-items-center rounded-lg text-slate-600 transition hover:bg-white/[0.06] hover:text-slate-300 active:cursor-grabbing"><Grip size={16} /></button></div>
    {children}
  </section>
}
