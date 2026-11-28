import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminRoomsController } from './controllers/admin-rooms.controller';
import { PublicRoomsController } from './controllers/public-rooms.controller';
import { AmenityEntity } from './entities/amenity.entity';
import { RoomImageEntity } from './entities/room-image.entity';
import { RoomEntity } from './entities/room.entity';
import { AmenityRepository } from './repositories/amenity.repository';
import { RoomRepository } from './repositories/room.repository';
import { AmenityService } from './services/amenity.service';
import { RoomService } from './services/room.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([RoomEntity, RoomImageEntity, AmenityEntity]),
  ],
  controllers: [PublicRoomsController, AdminRoomsController],
  providers: [RoomRepository, AmenityRepository, RoomService, AmenityService],
  exports: [RoomService, AmenityService],
})
export class RoomModule {}
