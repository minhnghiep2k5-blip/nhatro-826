import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../shared/decorators/public.decorator';
import { QueryRoomDto } from '../dto/room.dto';
import { AmenityService } from '../services/amenity.service';
import { RoomService } from '../services/room.service';

@ApiTags('rooms')
@Public()
@Controller()
export class PublicRoomsController {
  constructor(
    private readonly roomService: RoomService,
    private readonly amenityService: AmenityService,
  ) {}

  @Get('rooms')
  @ApiOperation({ summary: 'Search and filter public rooms' })
  findPublicRooms(@Query() query: QueryRoomDto) {
    return this.roomService.findPublicList(query);
  }

  @Get('rooms/:slug')
  @ApiOperation({ summary: 'Get public room detail by slug' })
  findRoomDetail(@Param('slug') slug: string) {
    return this.roomService.findPublicDetail(slug);
  }

  @Get('amenities')
  @ApiOperation({ summary: 'List active amenities' })
  findAmenities() {
    return this.amenityService.findAllPublic();
  }
}
