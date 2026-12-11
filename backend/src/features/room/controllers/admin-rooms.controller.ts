import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { Role } from '../../../shared/enums';
import { CreateAmenityDto, UpdateAmenityDto } from '../dto/amenity.dto';
import {
  CreateRoomDto,
  QueryRoomDto,
  ReorderRoomImagesDto,
  ReplaceRoomAmenitiesDto,
  SetRoomThumbnailDto,
  UpdateRoomDto,
  UpdateRoomStatusDto,
  UpdateRoomVisibilityDto,
} from '../dto/room.dto';
import { AmenityService } from '../services/amenity.service';
import { RoomService } from '../services/room.service';

@ApiTags('admin-rooms')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin')
export class AdminRoomsController {
  constructor(
    private readonly roomService: RoomService,
    private readonly amenityService: AmenityService,
  ) {}

  @Get('rooms')
  @ApiOperation({ summary: 'List all rooms (Admin)' })
  findAllRooms(@Query() query: QueryRoomDto) {
    return this.roomService.findAdminList(query);
  }

  @Get('rooms/:id')
  @ApiOperation({ summary: 'Get room detail (Admin)' })
  findRoom(@Param('id', ParseIntPipe) id: number) {
    return this.roomService.findAdminDetail(id);
  }

  @Post('rooms')
  @ApiOperation({ summary: 'Create a new room' })
  createRoom(@Body() dto: CreateRoomDto) {
    return this.roomService.create(dto);
  }

  @Patch('rooms/:id')
  @ApiOperation({ summary: 'Update room info' })
  updateRoom(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRoomDto,
  ) {
    return this.roomService.update(id, dto);
  }

  @Delete('rooms/:id')
  @ApiOperation({ summary: 'Soft delete a room (blocked if contracts exist)' })
  deleteRoom(@Param('id', ParseIntPipe) id: number) {
    return this.roomService.softDelete(id);
  }

  @Patch('rooms/:id/status')
  @ApiOperation({ summary: 'Update room status (state machine validated)' })
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRoomStatusDto,
  ) {
    return this.roomService.updateStatus(id, dto.status, dto.reason);
  }

  @Patch('rooms/:id/visibility')
  @ApiOperation({ summary: 'Show or hide room on public catalog' })
  updateVisibility(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRoomVisibilityDto,
  ) {
    return this.roomService.updateVisibility(id, dto.isVisible);
  }

  @Put('rooms/:id/amenities')
  @ApiOperation({ summary: 'Replace room amenities' })
  replaceAmenities(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ReplaceRoomAmenitiesDto,
  ) {
    return this.roomService.replaceAmenities(id, dto.amenityIds);
  }

  @Post('rooms/:id/images')
  @UseInterceptors(FilesInterceptor('files', 10))
  @ApiOperation({ summary: 'Upload multiple images for a room (max 10)' })
  uploadImages(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return this.roomService.uploadImages(id, files ?? []);
  }

  @Patch('rooms/:id/images/order')
  @ApiOperation({ summary: 'Reorder room images' })
  reorderImages(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ReorderRoomImagesDto,
  ) {
    return this.roomService.reorderImages(id, dto.imageIds);
  }

  @Patch('rooms/:id/thumbnail')
  @ApiOperation({ summary: 'Set room thumbnail image' })
  setThumbnail(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: SetRoomThumbnailDto,
  ) {
    return this.roomService.setThumbnail(id, dto.imageId);
  }

  @Delete('room-images/:id')
  @ApiOperation({ summary: 'Delete a room image' })
  deleteImage(@Param('id', ParseIntPipe) id: number) {
    return this.roomService.deleteImage(id);
  }

  @Get('amenities')
  @ApiOperation({ summary: 'List all amenities (Admin)' })
  findAllAmenities() {
    return this.amenityService.findAllAdmin();
  }

  @Post('amenities')
  @ApiOperation({ summary: 'Create a new amenity' })
  createAmenity(@Body() dto: CreateAmenityDto) {
    return this.amenityService.create(dto);
  }

  @Patch('amenities/:id')
  @ApiOperation({ summary: 'Update an amenity' })
  updateAmenity(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAmenityDto,
  ) {
    return this.amenityService.update(id, dto);
  }

  @Delete('amenities/:id')
  @ApiOperation({ summary: 'Soft delete an amenity' })
  deleteAmenity(@Param('id', ParseIntPipe) id: number) {
    return this.amenityService.softDelete(id);
  }
}
