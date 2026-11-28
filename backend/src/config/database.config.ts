import { registerAs } from '@nestjs/config';

export const databaseConfig = registerAs('database', () => ({
  host: process.env.DB_HOST ?? 'localhost',
  port: parseInt(process.env.DB_PORT ?? '3306', 10),
  username: process.env.DB_USERNAME ?? 'root',
  password: process.env.DB_PASSWORD ?? '',
  name: process.env.DB_NAME ?? 'nhatro_826',
  timezone: process.env.DB_TIMEZONE ?? '+07:00',
  ssl: process.env.DB_SSL === 'true',
}));
