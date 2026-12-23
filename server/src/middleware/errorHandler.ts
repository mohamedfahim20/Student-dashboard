import type { ErrorRequestHandler } from 'express'

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  console.error(error)
  if (error?.code === 'P2002') {
    const target = error.meta?.target
    const field = Array.isArray(target) ? target[0] : target
    if (field === 'code' || (Array.isArray(target) && target.includes('code'))) {
      response.status(409).json({ status: 'error', message: 'A course with this code already exists' })
      return
    }
    const label = field === 'email' ? 'email' : 'registration number'
    response.status(409).json({ status: 'error', message: `A student with this ${label} already exists` })
    return
  }
  if (typeof error?.status === 'number' && error.status >= 400 && error.status < 500) {
    response.status(error.status).json({ status: 'error', message: error.message })
    return
  }
  response.status(500).json({ status: 'error', message: 'Internal server error' })
}
