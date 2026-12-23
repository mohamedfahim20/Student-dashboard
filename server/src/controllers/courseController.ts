import type { Request, Response, NextFunction } from 'express'
import type { Prisma } from '../generated/prisma/client.js'
import { prisma } from '../config/prisma.js'

const courseFields = ['code', 'name', 'program'] as const
type CourseInput = Partial<Record<(typeof courseFields)[number], string>>

function badRequest(message: string): never {
  throw Object.assign(new Error(message), { status: 400 })
}

function validate(body: unknown, partial = false): CourseInput {
  if (!body || typeof body !== 'object' || Array.isArray(body)) badRequest('Request body must be an object')
  const source = body as Record<string, unknown>
  const result: CourseInput = {}
  for (const key of courseFields) {
    if (!(key in source)) continue
    if (typeof source[key] !== 'string') badRequest(`${key} must be a string`)
    const value = (source[key] as string).trim()
    if (!value) badRequest(`${key} cannot be empty`)
    result[key] = value
  }
  for (const key of Object.keys(source)) {
    if (!courseFields.includes(key as (typeof courseFields)[number])) badRequest(`Unknown field: ${key}`)
  }
  if (partial && Object.keys(result).length === 0) badRequest('At least one updatable field is required')
  if (!partial) for (const key of courseFields) if (!result[key]) badRequest(`${key} is required`)
  return result
}

function asyncHandler(action: (request: Request, response: Response) => Promise<void>) {
  return (request: Request, response: Response, next: NextFunction) => { void action(request, response).catch(next) }
}

function courseId(request: Request): string { return String(request.params.id) }

export const listCourses = asyncHandler(async (request, response) => {
  const page = Number(request.query.page ?? 1)
  const limit = Number(request.query.limit ?? 20)
  const search = typeof request.query.search === 'string' ? request.query.search.trim() : ''
  if (!Number.isInteger(page) || page < 1) badRequest('page must be a positive integer')
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) badRequest('limit must be an integer between 1 and 100')
  const where: Prisma.CourseWhereInput = search ? {
    OR: courseFields.map((field) => ({ [field]: { contains: search } })),
  } : {}
  const [courses, total] = await prisma.$transaction([
    prisma.course.findMany({ where, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'desc' } }),
    prisma.course.count({ where }),
  ])
  response.json({ data: courses, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } })
})

export const getCourse = asyncHandler(async (request, response) => {
  const course = await prisma.course.findUnique({ where: { id: courseId(request) } })
  if (!course) { response.status(404).json({ status: 'error', message: 'Course not found' }); return }
  response.json(course)
})

export const createCourse = asyncHandler(async (request, response) => {
  const data = validate(request.body) as Required<CourseInput>
  const course = await prisma.course.create({ data })
  response.status(201).json(course)
})

export const patchCourse = asyncHandler(async (request, response) => {
  const data = validate(request.body, true)
  const existing = await prisma.course.findUnique({ where: { id: courseId(request) }, select: { id: true } })
  if (!existing) { response.status(404).json({ status: 'error', message: 'Course not found' }); return }
  const course = await prisma.course.update({ where: { id: existing.id }, data })
  response.json(course)
})

export const deleteCourse = asyncHandler(async (request, response) => {
  const id = courseId(request)
  const existing = await prisma.course.findUnique({ where: { id }, select: { id: true } })
  if (!existing) { response.status(404).json({ status: 'error', message: 'Course not found' }); return }
  const attendanceCount = await prisma.attendance.count({ where: { courseId: id } })
  if (attendanceCount > 0) {
    response.status(409).json({ status: 'error', message: 'Course has attendance records and cannot be deleted' })
    return
  }
  await prisma.course.delete({ where: { id } })
  response.status(204).end()
})
