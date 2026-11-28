import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../shared/decorators/current-user.decorator';
import type { JwtUser } from '../../../shared/types';
import {
  CreateRentalRequestDto,
  QueryRentalRequestsDto,
} from '../dto/rental-request.dto';
import { RentalRequestService } from '../services/rental-request.service';

@ApiTags('rental-requests')
@ApiBearerAuth()
@Controller('rental-requests')
export class RentalRequestController {
  constructor(private readonly rentalRequestService: RentalRequestService) {}

  @Post()
  @ApiOperation({
    summary: 'Submit a new rental request for an available room',
  })
  create(@CurrentUser() user: JwtUser, @Body() dto: CreateRentalRequestDto) {
    return this.rentalRequestService.create(user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List current customer rental requests' })
  findMyList(
    @CurrentUser() user: JwtUser,
    @Query() query: QueryRentalRequestsDto,
  ) {
    return this.rentalRequestService.findMyList(user.id, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get detail of own rental request' })
  findMyDetail(
    @CurrentUser() user: JwtUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.rentalRequestService.findMyDetail(user.id, id);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel own rental request (pending/scheduled)' })
  cancel(@CurrentUser() user: JwtUser, @Param('id', ParseIntPipe) id: number) {
    return this.rentalRequestService.cancel(user.id, id);
  }
}
