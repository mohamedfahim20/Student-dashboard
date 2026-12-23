import cors from 'cors'
import express from 'express'
import { errorHandler } from './middleware/errorHandler.js'
import healthRoutes from './routes/healthRoutes.js'
import studentRoutes from './routes/studentRoutes.js'
import courseRoutes from './routes/courseRoutes.js'
import { frontendOrigin, port } from './config/env.js'

const app = express()
app.use(cors({ origin: frontendOrigin }))
app.use(express.json())
app.use('/api', healthRoutes)
app.use('/api/students', studentRoutes)
app.use('/api/courses', courseRoutes)
app.use(errorHandler)

app.listen(port, () => {
  console.log(`StudentHub API listening on http://localhost:${port}`)
})
