import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from './schema';
import pkg from 'pg';
const { Pool } = pkg;

const dbUrl = process.env.DATABASE_URL || `postgres://${process.env.SQL_USER}:${encodeURIComponent(process.env.SQL_PASSWORD || '')}@${process.env.SQL_HOST}:5432/${process.env.SQL_DB_NAME}`;

const pool = new Pool(
  process.env.DATABASE_URL ? { connectionString: process.env.DATABASE_URL } : {
    host: process.env.SQL_HOST,
    user: process.env.SQL_USER,
    password: process.env.SQL_PASSWORD,
    database: process.env.SQL_DB_NAME,
    port: 5432,
  }
);

export const db = drizzle(pool, { schema });
