import { PrismaClient } from '@prisma/client';
import { PrismaBetterSQLite3 } from '@prisma/adapter-better-sqlite3';
import path from 'node:path';
const adapter = new PrismaBetterSQLite3({url:`file:${path.resolve(process.env.SHI_DB || 'backend/prisma/shi.db')}`});
export const db = new PrismaClient({adapter});
