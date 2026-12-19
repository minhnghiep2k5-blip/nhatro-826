import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../shared/decorators/current-user.decorator';
import { Public } from '../../../shared/decorators/public.decorator';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { Role } from '../../../shared/enums';
import type { JwtUser } from '../../../shared/types';
import { QueryNotificationsDto, UpdateSettingsDto } from '../dto/system.dto';
import { NotificationService } from '../services/notification.service';
import { SettingService } from '../services/setting.service';

@ApiTags('system')
@Controller()
export class SystemController {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly settingService: SettingService,
  ) {}

  @Public()
  @Get('health')
  @ApiOperation({ summary: 'Health check endpoint' })
  health() {
    const revision = process.env.RENDER_GIT_COMMIT;
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      revision: revision && /^[a-f0-9]{40}$/i.test(revision) ? revision : null,
    };
  }

  @Public()
  @Get('house-info')
  @ApiOperation({ summary: 'Get public house information for Nhà trọ 826' })
  getHouseInfo() {
    return this.settingService.getPublicHouseInfo();
  }

  @ApiBearerAuth()
  @Get('notifications')
  @ApiOperation({ summary: 'List current user notifications' })
  getNotifications(
    @CurrentUser() user: JwtUser,
    @Query() query: QueryNotificationsDto,
  ) {
    return this.notificationService.findMyNotifications(user.id, query);
  }

  @ApiBearerAuth()
  @Get('notifications/unread-count')
  @ApiOperation({ summary: 'Get unread notification count' })
  getUnreadCount(@CurrentUser() user: JwtUser) {
    return this.notificationService.getUnreadCount(user.id);
  }

  @ApiBearerAuth()
  @Patch('notifications/:id/read')
  @ApiOperation({ summary: 'Mark a notification as read' })
  markRead(
    @CurrentUser() user: JwtUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.notificationService.markAsRead(user.id, id);
  }

  @ApiBearerAuth()
  @Patch('notifications/read-all')
  @ApiOperation({ summary: 'Mark all notifications as read' })
  markAllRead(@CurrentUser() user: JwtUser) {
    return this.notificationService.markAllAsRead(user.id);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get('admin/settings')
  @ApiOperation({ summary: 'Get all system settings (Admin)' })
  getAdminSettings() {
    return this.settingService.getAllDetailed();
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Put('admin/settings')
  @ApiOperation({ summary: 'Update multiple settings (Admin)' })
  updateAdminSettings(@Body() dto: UpdateSettingsDto) {
    return this.settingService.updateMany(dto.settings);
  }
}
