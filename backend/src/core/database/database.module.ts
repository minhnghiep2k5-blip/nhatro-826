import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get<string>('database.host', 'localhost'),
        port: config.get<number>('database.port', 3306),
        username: config.get<string>('database.username', 'root'),
        password: config.get<string>('database.password', ''),
        database: config.get<string>('database.name', 'nhatro_826'),
        timezone: config.get<string>('database.timezone', '+07:00'),
        // Calendar dates must not become instants and shift on UTC hosts.
        dateStrings: ['DATE'],
        charset: 'utf8mb4',
        ssl: config.get<boolean>('database.ssl', false)
          ? { rejectUnauthorized: false }
          : undefined,
        autoLoadEntities: true,
        synchronize: false,
        logging: config.get<string>('app.nodeEnv') === 'development',
      }),
    }),
  ],
})
export class DatabaseModule {}
