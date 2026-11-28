import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { RoomModule } from '../room/room.module';
import { AdminRentalRequestController } from './controllers/admin-rental-request.controller';
import { RentalRequestController } from './controllers/rental-request.controller';
import { RentalRequestEntity } from './entities/rental-request.entity';
import { RentalRequestRepository } from './repositories/rental-request.repository';
import { RentalRequestService } from './services/rental-request.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([RentalRequestEntity]),
    RoomModule,
    AuthModule,
  ],
  controllers: [RentalRequestController, AdminRentalRequestController],
  providers: [RentalRequestRepository, RentalRequestService],
  exports: [RentalRequestService],
})
export class RentalRequestModule {}
