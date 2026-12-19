import 'dotenv/config';
import { DataSource } from 'typeorm';
import { databaseSsl } from './database-ssl';

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST ?? 'localhost',
  port: parseInt(process.env.DB_PORT ?? '3306', 10),
  username: process.env.DB_USERNAME ?? 'root',
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_NAME ?? 'nhatro_826',
  timezone: process.env.DB_TIMEZONE ?? '+07:00',
  dateStrings: ['DATE'],
  charset: 'utf8mb4',
  ssl: databaseSsl(),
  entities: ['src/features/**/entities/*.entity.ts'],
  migrations: ['src/core/database/migrations/*.ts'],
  synchronize: false,
  logging: process.env.NODE_ENV === 'development',
});
