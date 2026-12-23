import { Router } from 'express'
import { createStudent, deleteStudent, getStudent, listStudents, patchStudent } from '../controllers/studentController.js'

const studentRoutes = Router()
studentRoutes.get('/', listStudents)
studentRoutes.get('/:recordId', getStudent)
studentRoutes.post('/', createStudent)
studentRoutes.patch('/:recordId', patchStudent)
studentRoutes.delete('/:recordId', deleteStudent)

export default studentRoutes
