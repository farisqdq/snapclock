import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from './schema';
import pkg from 'pg';
const { Pool } = pkg;

const dbUrl = process.env.DATABASE_URL || `postgres://${process.env.SQL_USER}:${process.env.SQL_PASSWORD}@${process.env.SQL_HOST}:5432/${process.env.SQL_DB_NAME}`;

const pool = new Pool({
  connectionString: dbUrl,
});

export const db = drizzle(pool, { schema });
