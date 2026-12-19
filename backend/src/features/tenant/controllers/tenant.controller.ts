import * as path from 'node:path';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Res,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import {
  CurrentTenant,
  type ResolvedTenant,
} from '../../../shared/decorators/current-tenant.decorator';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { Role } from '../../../shared/enums';
import { AppException } from '../../../shared/exceptions/app.exception';
import { TenantGuard } from '../../../shared/guards/tenant.guard';
import {
  CreateTenantDto,
  LinkTenantUserDto,
  QueryTenantsDto,
  UpdateTenantDto,
} from '../dto/tenant.dto';
import { TenantService } from '../services/tenant.service';

@ApiTags('tenants')
@ApiBearerAuth()
@Controller()
export class TenantController {
  constructor(private readonly tenantService: TenantService) {}

  @UseGuards(TenantGuard)
  @Get('my/tenant-profile')
  @ApiOperation({ summary: 'Get current tenant profile' })
  getMyProfile(@CurrentTenant() tenant: ResolvedTenant) {
    return this.tenantService.findMyProfile(tenant.id);
  }

  @Roles(Role.ADMIN)
  @Get('admin/tenants')
  @ApiOperation({ summary: 'List tenants (Admin)' })
  findAll(@Query() query: QueryTenantsDto) {
    return this.tenantService.findAllAdmin(query);
  }

  @Roles(Role.ADMIN)
  @Get('admin/tenants/:id')
  @ApiOperation({ summary: 'Get tenant detail (Admin)' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tenantService.findOneAdmin(id);
  }

  @Roles(Role.ADMIN)
  @Post('admin/tenants')
  @ApiOperation({ summary: 'Create tenant profile (Admin)' })
  create(@Body() dto: CreateTenantDto) {
    return this.tenantService.create(dto);
  }

  @Roles(Role.ADMIN)
  @Patch('admin/tenants/:id')
  @ApiOperation({ summary: 'Update tenant profile (Admin)' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTenantDto) {
    return this.tenantService.update(id, dto);
  }

  @Roles(Role.ADMIN)
  @Delete('admin/tenants/:id')
  @ApiOperation({ summary: 'Soft delete tenant (Admin)' })
  softDelete(@Param('id', ParseIntPipe) id: number) {
    return this.tenantService.softDelete(id);
  }

  @Roles(Role.ADMIN)
  @Post('admin/tenants/:id/id-card')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'front', maxCount: 1 },
      { name: 'back', maxCount: 1 },
    ]),
  )
  @ApiOperation({ summary: 'Upload private CCCD front/back images (Admin)' })
  uploadIdCards(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFiles()
    files: { front?: Express.Multer.File[]; back?: Express.Multer.File[] },
  ) {
    return this.tenantService.uploadIdCards(id, files ?? {});
  }

  @Roles(Role.ADMIN)
  @Get('admin/tenants/:id/id-card/:side')
  @ApiOperation({ summary: 'Stream private CCCD image (Admin)' })
  async streamIdCard(
    @Param('id', ParseIntPipe) id: number,
    @Param('side') side: string,
    @Res() res: Response,
  ) {
    if (side !== 'front' && side !== 'back') {
      throw new AppException(
        ERROR_CODES.SYS_002,
        HttpStatus.BAD_REQUEST,
        'Tham số side phải là front hoặc back',
      );
    }
    const filePath = await this.tenantService.getIdCardFilePath(id, side);
    res.setHeader('Content-Type', 'image/webp');
    res.setHeader('Cache-Control', 'private, max-age=300');
    res.sendFile(path.basename(filePath), { root: path.dirname(filePath) });
  }

  @Roles(Role.ADMIN)
  @Patch('admin/tenants/:id/link-user')
  @ApiOperation({ summary: 'Link tenant to a customer user account' })
  linkUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: LinkTenantUserDto,
  ) {
    return this.tenantService.linkUser(id, dto);
  }

  @Roles(Role.ADMIN)
  @Delete('admin/tenants/:id/link-user')
  @ApiOperation({ summary: 'Unlink tenant from user account' })
  unlinkUser(@Param('id', ParseIntPipe) id: number) {
    return this.tenantService.unlinkUser(id);
  }
}
