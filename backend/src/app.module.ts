import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { allConfigs } from './config';
import { DatabaseModule } from './core/database/database.module';
import { MailModule } from './core/mail/mail.module';
import { PdfModule } from './core/pdf/pdf.module';
import { MaintenanceJobsService } from './core/scheduler/maintenance-jobs.service';
import { StorageModule } from './core/storage/storage.module';
import { AuthModule } from './features/auth/auth.module';
import { BillingModule } from './features/billing/billing.module';
import { ChatbotModule } from './features/chatbot/chatbot.module';
import { ContractModule } from './features/contract/contract.module';
import { DashboardModule } from './features/dashboard/dashboard.module';
import { RentalRequestModule } from './features/rental-request/rental-request.module';
import { RoomModule } from './features/room/room.module';
import { SystemModule } from './features/system/system.module';
import { TenantModule } from './features/tenant/tenant.module';
import { JwtAuthGuard } from './shared/guards/jwt-auth.guard';
import { RolesGuard } from './shared/guards/roles.guard';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: allConfigs,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    EventEmitterModule.forRoot(),
    ScheduleModule.forRoot(),
    DatabaseModule,
    MailModule,
    PdfModule,
    StorageModule,
    AuthModule,
    RoomModule,
    RentalRequestModule,
    TenantModule,
    ContractModule,
    BillingModule,
    ChatbotModule,
    DashboardModule,
    SystemModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    MaintenanceJobsService,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
