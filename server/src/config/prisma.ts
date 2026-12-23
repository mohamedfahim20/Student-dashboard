import 'dotenv/config'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import { PrismaClient } from '../generated/prisma/client.js'

const connectionString = process.env.DATABASE_URL
if (!connectionString) throw new Error('DATABASE_URL must be configured in server/.env')
if (connectionString !== 'file:./prisma/dev.db') {
  throw new Error('DATABASE_URL must target server/prisma/dev.db')
}

const adapter = new PrismaBetterSqlite3({ url: connectionString })
export const prisma = new PrismaClient({ adapter })
