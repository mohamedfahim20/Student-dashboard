export type StudentStatus = 'Active' | 'Inactive'

export type Student = {
  id: string
  recordId: string
  name: string
  email: string
  program: string
  joined: string
  status: StudentStatus
  initials: string
  color: string
}

export const students: Student[] = [
  { id: 'STU-2048', recordId: 'sample-2048', name: 'Olivia Rhye', email: 'olivia.rhye@campus.edu', program: 'Computer Science', joined: 'Oct 18, 2024', status: 'Active', initials: 'OR', color: 'from-cyan-400 to-blue-500' },
  { id: 'STU-2047', recordId: 'sample-2047', name: 'Phoenix Baker', email: 'phoenix.baker@campus.edu', program: 'Business Admin', joined: 'Oct 17, 2024', status: 'Active', initials: 'PB', color: 'from-violet-400 to-purple-600' },
  { id: 'STU-2046', recordId: 'sample-2046', name: 'Lana Steiner', email: 'lana.steiner@campus.edu', program: 'Psychology', joined: 'Oct 16, 2024', status: 'Inactive', initials: 'LS', color: 'from-amber-300 to-orange-500' },
  { id: 'STU-2045', recordId: 'sample-2045', name: 'Demi Wilkinson', email: 'demi.wilkinson@campus.edu', program: 'Data Science', joined: 'Oct 15, 2024', status: 'Active', initials: 'DW', color: 'from-emerald-300 to-teal-500' },
  { id: 'STU-2044', recordId: 'sample-2044', name: 'Candice Wu', email: 'candice.wu@campus.edu', program: 'Graphic Design', joined: 'Oct 14, 2024', status: 'Active', initials: 'CW', color: 'from-pink-400 to-rose-500' },
]

export const enrollmentData = [
  { month: 'May', students: 1820, previous: 1680 },
  { month: 'Jun', students: 1940, previous: 1710 },
  { month: 'Jul', students: 1880, previous: 1770 },
  { month: 'Aug', students: 2180, previous: 1840 },
  { month: 'Sep', students: 2360, previous: 1920 },
  { month: 'Oct', students: 2531, previous: 2010 },
]

export const studentMix = [
  { name: 'Undergraduate', value: 58, color: '#22d3ee' },
  { name: 'Graduate', value: 27, color: '#a78bfa' },
  { name: 'Certificate', value: 15, color: '#34d399' },
]
