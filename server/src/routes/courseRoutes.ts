import { Router } from 'express'
import { createCourse, deleteCourse, getCourse, listCourses, patchCourse } from '../controllers/courseController.js'

const courseRoutes = Router()
courseRoutes.get('/', listCourses)
courseRoutes.get('/:id', getCourse)
courseRoutes.post('/', createCourse)
courseRoutes.patch('/:id', patchCourse)
courseRoutes.delete('/:id', deleteCourse)

export default courseRoutes
