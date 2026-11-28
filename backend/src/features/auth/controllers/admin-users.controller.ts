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
import { QueryUsersDto, UpdateUserStatusDto } from '../dto/update-profile.dto';
import { UserService } from '../services/user.service';

@ApiTags('admin-users')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin/users')
export class AdminUsersController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @ApiOperation({ summary: 'List users with filters and pagination' })
  findAll(@Query() query: QueryUsersDto) {
    return this.userService.findAllAdmin(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user detail by id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.userService.findOneAdmin(id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Lock or unlock a user account' })
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUserStatusDto,
    @CurrentUser() admin: JwtUser,
  ) {
    return this.userService.updateStatus(id, dto.isActive, admin.id);
  }
}
