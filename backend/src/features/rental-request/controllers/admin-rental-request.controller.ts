import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../shared/decorators/current-user.decorator';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { Role } from '../../../shared/enums';
import type { JwtUser } from '../../../shared/types';
import {
  ApproveRentalRequestDto,
  QueryRentalRequestsDto,
  RejectRentalRequestDto,
  ScheduleRentalRequestDto,
} from '../dto/rental-request.dto';
import { RentalRequestService } from '../services/rental-request.service';

@ApiTags('admin-rental-requests')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/rental-requests')
export class AdminRentalRequestController {
  constructor(private readonly rentalRequestService: RentalRequestService) {}

  @Get()
  @ApiOperation({ summary: 'List all rental requests (Admin)' })
  findAll(@Query() query: QueryRentalRequestsDto) {
    return this.rentalRequestService.findAdminList(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get rental request detail (Admin)' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.rentalRequestService.findAdminDetail(id);
  }

  @Patch(':id/schedule')
  @ApiOperation({ summary: 'Schedule room viewing for a rental request' })
  schedule(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() admin: JwtUser,
    @Body() dto: ScheduleRentalRequestDto,
  ) {
    return this.rentalRequestService.schedule(id, admin.id, dto);
  }

  @Patch(':id/approve')
  @ApiOperation({ summary: 'Approve a rental request' })
  approve(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() admin: JwtUser,
    @Body() dto: ApproveRentalRequestDto,
  ) {
    return this.rentalRequestService.approve(id, admin.id, dto);
  }

  @Patch(':id/reject')
  @ApiOperation({ summary: 'Reject a rental request with reason' })
  reject(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() admin: JwtUser,
    @Body() dto: RejectRentalRequestDto,
  ) {
    return this.rentalRequestService.reject(id, admin.id, dto);
  }

  @Get(':id/contract-draft')
  @ApiOperation({
    summary: 'Get prefilled contract draft from approved request',
  })
  getContractDraft(@Param('id', ParseIntPipe) id: number) {
    return this.rentalRequestService.getContractDraft(id);
  }
}
