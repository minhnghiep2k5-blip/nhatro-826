import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import {
  CurrentTenant,
  type ResolvedTenant,
} from '../../../shared/decorators/current-tenant.decorator';
import { CurrentUser } from '../../../shared/decorators/current-user.decorator';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { Role } from '../../../shared/enums';
import { TenantGuard } from '../../../shared/guards/tenant.guard';
import type { JwtUser } from '../../../shared/types';
import {
  ActivateContractDto,
  CreateContractDto,
  QueryContractsDto,
  RenewContractDto,
  TerminateContractDto,
  UpdateContractDto,
} from '../dto/contract.dto';
import { ContractService } from '../services/contract.service';

@ApiTags('contracts')
@ApiBearerAuth()
@Controller()
export class ContractController {
  constructor(private readonly contractService: ContractService) {}

  @UseGuards(TenantGuard)
  @Get('my/contracts')
  @ApiOperation({ summary: 'List current tenant contracts' })
  findMyContracts(@CurrentTenant() tenant: ResolvedTenant) {
    return this.contractService.findMyContracts(tenant.id);
  }

  @UseGuards(TenantGuard)
  @Get('my/contracts/:id')
  @ApiOperation({ summary: 'Get detail of own contract' })
  findMyContractDetail(
    @CurrentTenant() tenant: ResolvedTenant,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.contractService.findMyContractDetail(tenant.id, id);
  }

  @UseGuards(TenantGuard)
  @Get('my/contracts/:id/pdf')
  @ApiOperation({ summary: 'Download own contract PDF' })
  async downloadMyPdf(
    @CurrentTenant() tenant: ResolvedTenant,
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    const { buffer, filename } = await this.contractService.generatePdf(
      id,
      tenant.id,
    );
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);
  }

  @Roles(Role.ADMIN)
  @Get('admin/contracts')
  @ApiOperation({ summary: 'List all contracts (Admin)' })
  findAllAdmin(@Query() query: QueryContractsDto) {
    return this.contractService.findAllAdmin(query);
  }

  @Roles(Role.ADMIN)
  @Get('admin/contracts/:id')
  @ApiOperation({ summary: 'Get contract detail (Admin)' })
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.contractService.findOneAdmin(id);
  }

  @Roles(Role.ADMIN)
  @Post('admin/contracts')
  @ApiOperation({ summary: 'Create a new contract (locks room row)' })
  create(@CurrentUser() admin: JwtUser, @Body() dto: CreateContractDto) {
    return this.contractService.create(admin.id, dto);
  }

  @Roles(Role.ADMIN)
  @Patch('admin/contracts/:id')
  @ApiOperation({ summary: 'Update contract settings' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateContractDto,
  ) {
    return this.contractService.update(id, dto);
  }

  @Roles(Role.ADMIN)
  @Post('admin/contracts/:id/renew')
  @ApiOperation({
    summary: 'Plan a renewal without ending the current contract',
  })
  renew(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() admin: JwtUser,
    @Body() dto: RenewContractDto,
  ) {
    return this.contractService.renew(id, admin.id, dto);
  }

  @Roles(Role.ADMIN)
  @Post('admin/contracts/:id/activate')
  activate(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() admin: JwtUser,
    @Body() dto: ActivateContractDto,
  ) {
    return this.contractService.activate(id, admin.id, dto);
  }

  @Roles(Role.ADMIN)
  @Post('admin/contracts/:id/terminate')
  @ApiOperation({ summary: 'Terminate contract and release room to available' })
  terminate(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: TerminateContractDto,
  ) {
    return this.contractService.terminate(id, dto);
  }

  @Roles(Role.ADMIN)
  @Get('admin/contracts/:id/pdf')
  @ApiOperation({ summary: 'Export contract PDF (Admin)' })
  async downloadAdminPdf(
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    const { buffer, filename } = await this.contractService.generatePdf(id);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);
  }
}
