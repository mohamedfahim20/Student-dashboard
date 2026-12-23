import type { Request, Response, NextFunction } from 'express'
import type { Prisma } from '../generated/prisma/client.js'
import { prisma } from '../config/prisma.js'
import { StudentStatus } from '../generated/prisma/enums.js'

const colors = [
  'from-cyan-400 to-blue-500', 'from-violet-400 to-purple-600',
  'from-amber-300 to-orange-500', 'from-emerald-300 to-teal-500',
  'from-pink-400 to-rose-500',
]
const fields = ['studentId', 'name', 'email', 'program', 'status'] as const
type StudentInput = Partial<Record<'studentId' | 'name' | 'email' | 'program', string>> & { status?: StudentStatus }
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(body: unknown, partial = false): StudentInput {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw Object.assign(new Error('Request body must be an object'), { status: 400 })
  const source = body as Record<string, unknown>
  const result: StudentInput = {}
  for (const key of fields) {
    if (!(key in source)) continue
    if (typeof source[key] !== 'string') throw Object.assign(new Error(`${key} must be a string`), { status: 400 })
    const value = (source[key] as string).trim()
    if (!value) throw Object.assign(new Error(`${key} cannot be empty`), { status: 400 })
    if (key === 'email' && !emailPattern.test(value)) throw Object.assign(new Error('email must be valid'), { status: 400 })
    if (key === 'status' && value !== 'Active' && value !== 'Inactive') throw Object.assign(new Error('status must be Active or Inactive'), { status: 400 })
    if (key === 'status') result.status = value as StudentStatus
    else result[key] = value
  }
  if (!partial) for (const key of ['studentId', 'name', 'email', 'program'] as const) {
    if (!result[key]) throw Object.assign(new Error(`${key} is required`), { status: 400 })
  }
  if (partial && Object.keys(result).length === 0) throw Object.assign(new Error('At least one updatable field is required'), { status: 400 })
  for (const key of Object.keys(source)) if (!fields.includes(key as typeof fields[number])) throw Object.assign(new Error(`Unknown field: ${key}`), { status: 400 })
  return result
}

function initials(name: string): string {
  return name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()
}
function present(student: { id: string; studentId: string; name: string; email: string; program: string; joined: Date; status: string; initials: string; color: string }) {
  return { id: student.studentId, recordId: student.id, studentId: student.studentId, name: student.name, email: student.email, program: student.program, joined: student.joined.toISOString(), status: student.status, initials: student.initials, color: student.color }
}
function asyncHandler(fn: (request: Request, response: Response) => Promise<void>) {
  return (request: Request, response: Response, next: NextFunction) => { void fn(request, response).catch(next) }
}
function recordId(request: Request): string { return String(request.params.recordId) }

export const listStudents = asyncHandler(async (request, response) => {
  const page = Number(request.query.page ?? 1)
  const limit = Number(request.query.limit ?? 20)
  const search = typeof request.query.search === 'string' ? request.query.search.trim() : ''
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) throw Object.assign(new Error('page must be positive and limit must be between 1 and 100'), { status: 400 })
  const where: Prisma.StudentWhereInput = search ? { OR: ['name', 'email', 'program', 'studentId'].map((key) => ({ [key]: { contains: search } })) } : {}
  const [rows, total] = await prisma.$transaction([prisma.student.findMany({ where, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'desc' } }), prisma.student.count({ where })])
  response.json({ data: rows.map(present), pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } })
})

export const getStudent = asyncHandler(async (request, response) => {
  const student = await prisma.student.findUnique({ where: { id: recordId(request) } })
  if (!student) { response.status(404).json({ status: 'error', message: 'Student not found' }); return }
  response.json(present(student))
})

export const createStudent = asyncHandler(async (request, response) => {
  const input = validate(request.body) as Required<Pick<StudentInput, 'studentId' | 'name' | 'email' | 'program'>> & StudentInput
  const student = await prisma.student.create({ data: { ...input, initials: initials(input.name), color: colors[Math.floor(Math.random() * colors.length)] } })
  response.status(201).json(present(student))
})

export const patchStudent = asyncHandler(async (request, response) => {
  const input = validate(request.body, true)
  const exists = await prisma.student.findUnique({ where: { id: recordId(request) } })
  if (!exists) { response.status(404).json({ status: 'error', message: 'Student not found' }); return }
  const student = await prisma.student.update({ where: { id: exists.id }, data: { ...input, ...(input.name ? { initials: initials(input.name) } : {}) } })
  response.json(present(student))
})

export const deleteStudent = asyncHandler(async (request, response) => {
  const student = await prisma.student.findUnique({ where: { id: recordId(request) } })
  if (!student) { response.status(404).json({ status: 'error', message: 'Student not found' }); return }
  const attendanceCount = await prisma.attendance.count({ where: { studentRecordId: student.id } })
  if (attendanceCount > 0) { response.status(409).json({ status: 'error', message: 'Student has attendance history; deactivate the student instead' }); return }
  await prisma.student.delete({ where: { id: student.id } })
  response.status(204).end()
})
