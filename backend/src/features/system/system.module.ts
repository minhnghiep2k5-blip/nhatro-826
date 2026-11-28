import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SystemController } from './controllers/system.controller';
import { NotificationEntity } from './entities/notification.entity';
import { SettingEntity } from './entities/setting.entity';
import { NotificationRepository } from './repositories/notification.repository';
import { SettingRepository } from './repositories/setting.repository';
import { NotificationService } from './services/notification.service';
import { SettingService } from './services/setting.service';

@Module({
  imports: [TypeOrmModule.forFeature([NotificationEntity, SettingEntity])],
  controllers: [SystemController],
  providers: [
    NotificationRepository,
    SettingRepository,
    NotificationService,
    SettingService,
  ],
  exports: [NotificationService, SettingService],
})
export class SystemModule {}
