import 'dotenv/config';
import mysql from 'mysql2/promise';
import { databaseSsl } from './database-ssl';

async function ensureDatabase(): Promise<void> {
  const host = process.env.DB_HOST ?? 'localhost';
  const port = parseInt(process.env.DB_PORT ?? '3306', 10);
  const user = process.env.DB_USERNAME ?? 'root';
  const password = process.env.DB_PASSWORD ?? '';
  const dbName = process.env.DB_NAME ?? 'nhatro_826';

  const conn = await mysql.createConnection({
    host,
    port,
    user,
    password,
    ssl: databaseSsl(),
  });
  try {
    await conn.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`,
    );
    console.log(`Database '${dbName}' is ready.`);
  } finally {
    await conn.end();
  }
}

ensureDatabase().catch((err) => {
  console.error('Failed to connect/create MySQL database:', err);
  process.exit(1);
});
