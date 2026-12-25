import { PrismaClient } from '@prisma/client';
import { PrismaBetterSQLite3 } from '@prisma/adapter-better-sqlite3';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const {databasePath} = require('../../prisma/db-path.cjs') as {databasePath:()=>string};
const base = new PrismaBetterSQLite3({url:`file:${databasePath()}`});
const adapter = {
  provider: 'sqlite' as const,
  adapterName: base.adapterName,
  async connect() {
    const connection = await base.connect();
    await connection.executeRaw({sql:'PRAGMA foreign_keys = ON',args:[],argTypes:[]});
    return connection;
  }
};
export const db = new PrismaClient({adapter});
