import type { Student, StudentStatus } from '../data/dashboard'

const baseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, '')

type ApiStudent = Omit<Student, 'joined'> & { joined: string; studentId: string }
type StudentListResponse = { data: ApiStudent[]; pagination: { page: number; limit: number; total: number; totalPages: number } }
export type NewStudent = { studentId: string; name: string; email: string; program: string; status?: StudentStatus }
export type StudentPatch = Partial<NewStudent>

function mapStudent(student: ApiStudent): Student {
  return { ...student, id: student.studentId, joined: new Date(student.joined).toLocaleDateString() }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers: { ...(init?.body ? { 'Content-Type': 'application/json' } : {}), ...init?.headers },
    })
  } catch {
    throw new Error('Unable to reach the StudentHub API. Check that the backend is running.')
  }
  if (!response.ok) {
    const payload = await response.json().catch(() => null) as { message?: string } | null
    throw new Error(payload?.message || `Request failed (${response.status})`)
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

export const studentApi = {
  async list(search = ''): Promise<Student[]> {
    const query = new URLSearchParams({ page: '1', limit: '100' })
    if (search.trim()) query.set('search', search.trim())
    const result = await request<StudentListResponse>(`/students?${query}`)
    return result.data.map(mapStudent)
  },
  async get(recordId: string): Promise<Student> {
    return mapStudent(await request<ApiStudent>(`/students/${encodeURIComponent(recordId)}`))
  },
  async create(data: NewStudent): Promise<Student> {
    return mapStudent(await request<ApiStudent>('/students', { method: 'POST', body: JSON.stringify(data) }))
  },
  async update(recordId: string, data: StudentPatch): Promise<Student> {
    return mapStudent(await request<ApiStudent>(`/students/${encodeURIComponent(recordId)}`, { method: 'PATCH', body: JSON.stringify(data) }))
  },
  remove(recordId: string): Promise<void> {
    return request<void>(`/students/${encodeURIComponent(recordId)}`, { method: 'DELETE' })
  },
}
