import { SettlementService } from '../services/settlement.service';
import {
  FinancialActionDto,
  DepositTransferDto,
  CheckoutDto,
  ConfirmSettlementDto,
  DepositApplicationDto,
  DepositReceiptDto,
} from '../dto/settlement.dto';
import { RoomMonthService } from '../services/room-month.service';
import {
  RoomMonthDto,
  FinalizeRoomMonthDto,
  CorrectHandoverDto,
  RecordMeterBoundaryDto,
} from '../dto/billing.dto';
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
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import {
  CurrentTenant,
  type ResolvedTenant,
} from '../../../shared/decorators/current-tenant.decorator';
import { CurrentUser } from '../../../shared/decorators/current-user.decorator';
import { Public } from '../../../shared/decorators/public.decorator';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { Role, UtilityType } from '../../../shared/enums';
import { TenantGuard } from '../../../shared/guards/tenant.guard';
import type { JwtUser } from '../../../shared/types';
import {
  BulkMeterReadingsDto,
  CancelInvoiceDto,
  CreateServiceDto,
  CreateUtilityPriceDto,
  GenerateInvoicesDto,
  IssueBulkInvoicesDto,
  QueryInvoicesDto,
  RecordPaymentDto,
  UpdateDraftInvoiceDto,
  UpdateServiceDto,
} from '../dto/billing.dto';
import { InvoiceService } from '../services/invoice.service';
import { MeterReadingService } from '../services/meter-reading.service';
import { PaymentService } from '../services/payment.service';
import { PricingService } from '../services/pricing.service';

@ApiTags('billing')
@Controller()
export class BillingController {
  @Roles(Role.ADMIN)
  @Post('admin/room-month-charges/preview')
  previewRoomMonth(@Body() dto: RoomMonthDto) {
    return this.roomMonthService.preview(dto.roomId, dto.period);
  }

  @Roles(Role.ADMIN)
  @Post('admin/room-month-charges/finalize')
  finalizeRoomMonth(
    @CurrentUser() admin: JwtUser,
    @Body() dto: FinalizeRoomMonthDto,
  ) {
    return this.roomMonthService.finalize(
      admin.id,
      dto.roomId,
      dto.period,
      dto.expectedVersion,
    );
  }

  @Roles(Role.ADMIN)
  @Post('admin/room-month-charges/correct-handover')
  correctHandover(
    @CurrentUser() admin: JwtUser,
    @Body() dto: CorrectHandoverDto,
  ) {
    return this.roomMonthService.correctHandover(admin.id, dto);
  }

  @Roles(Role.ADMIN)
  @Post('admin/meter-events')
  recordMeterBoundary(
    @CurrentUser() admin: JwtUser,
    @Body() dto: RecordMeterBoundaryDto,
  ) {
    return this.roomMonthService.recordBoundary(
      admin.id,
      dto.contractId,
      dto.boundaryDate,
      dto.readingValue,
    );
  }

  @Roles(Role.ADMIN)
  @Post('admin/contracts/:id/deposits')
  receiveDeposit(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() admin: JwtUser,
    @Body() dto: DepositReceiptDto,
  ) {
    return this.settlements.receive(id, admin.id, dto);
  }
  @Roles(Role.ADMIN)
  @Post('admin/contracts/:id/deposit-transfers')
  transferDeposit(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() admin: JwtUser,
    @Body() dto: DepositTransferDto,
  ) {
    return this.settlements.transferDeposit(id, admin.id, dto);
  }

  @Roles(Role.ADMIN)
  @Post('admin/contracts/:id/checkout')
  checkout(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() admin: JwtUser,
    @Body() dto: CheckoutDto,
  ) {
    return this.settlements.checkout(id, admin.id, dto);
  }
  @Roles(Role.ADMIN)
  @Post('admin/contracts/:id/settlement-preview')
  settlementPreview(@Param('id', ParseIntPipe) id: number) {
    return this.settlements.preview(id);
  }
  @Roles(Role.ADMIN)
  @Post('admin/contracts/:id/settlement-invoices')
  prepareSettlement(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() admin: JwtUser,
  ) {
    return this.settlements.prepareInvoices(id, admin.id);
  }
  @Roles(Role.ADMIN)
  @Post('admin/contracts/:id/deposit-applications')
  applyDeposit(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() admin: JwtUser,
    @Body() dto: DepositApplicationDto,
  ) {
    return this.settlements.applyDeposit(id, admin.id, dto);
  }
  @Roles(Role.ADMIN)
  @Post('admin/contracts/:id/settlements')
  confirmSettlement(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() admin: JwtUser,
    @Body() dto: ConfirmSettlementDto,
  ) {
    return this.settlements.confirm(id, admin.id, dto);
  }

  @Roles(Role.ADMIN)
  @Post('admin/contracts/:id/deposit-events/:eventId/reverse')
  reverseDeposit(
    @Param('id', ParseIntPipe) id: number,
    @Param('eventId', ParseIntPipe) eventId: number,
    @CurrentUser() admin: JwtUser,
    @Body() dto: FinancialActionDto,
  ) {
    return this.settlements.reverseDeposit(id, eventId, admin.id, dto);
  }

  constructor(
    private readonly settlements: SettlementService,
    private readonly roomMonthService: RoomMonthService,
    private readonly pricingService: PricingService,
    private readonly meterService: MeterReadingService,
    private readonly invoiceService: InvoiceService,
    private readonly paymentService: PaymentService,
  ) {}

  @Public()
  @Get('pricing')
  @ApiOperation({ summary: 'Get current public utility & service pricing' })
  getPublicPricing() {
    return this.pricingService.getPublicPricing();
  }

  // Tenant self-service
  @ApiBearerAuth()
  @UseGuards(TenantGuard)
  @Get('my/invoices')
  findMyInvoices(
    @CurrentTenant() tenant: ResolvedTenant,
    @Query() query: QueryInvoicesDto,
  ) {
    return this.invoiceService.findMyInvoices(tenant.id, query);
  }

  @ApiBearerAuth()
  @UseGuards(TenantGuard)
  @Get('my/invoices/:id')
  findMyInvoiceDetail(
    @CurrentTenant() tenant: ResolvedTenant,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.invoiceService.findMyInvoiceDetail(tenant.id, id);
  }

  @ApiBearerAuth()
  @UseGuards(TenantGuard)
  @Get('my/invoices/:id/pdf')
  async downloadMyInvoicePdf(
    @CurrentTenant() tenant: ResolvedTenant,
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    const { buffer, filename } = await this.invoiceService.generatePdf(
      id,
      tenant.id,
    );
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);
  }

  @ApiBearerAuth()
  @UseGuards(TenantGuard)
  @Get('my/meter-readings')
  findMyMeterReadings(@CurrentTenant() tenant: ResolvedTenant) {
    return this.meterService.findForTenant(tenant.id);
  }

  // Admin pricing & services
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get('admin/utility-prices')
  getUtilityPrices(@Query('type') type?: UtilityType) {
    return this.pricingService.getUtilityPriceHistory(type);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get('admin/utility-prices/current')
  getCurrentUtilityPrices() {
    return this.pricingService.getCurrentUtilityPrices();
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Post('admin/utility-prices')
  createUtilityPrice(
    @CurrentUser() admin: JwtUser,
    @Body() dto: CreateUtilityPriceDto,
  ) {
    return this.pricingService.createUtilityPrice(admin.id, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get('admin/services')
  getAdminServices() {
    return this.pricingService.getServices(false);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Post('admin/services')
  createService(@Body() dto: CreateServiceDto) {
    return this.pricingService.createService(dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Patch('admin/services/:id')
  updateService(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateServiceDto,
  ) {
    return this.pricingService.updateService(id, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Delete('admin/services/:id')
  deleteService(@Param('id', ParseIntPipe) id: number) {
    return this.pricingService.deleteService(id);
  }

  // Admin meter readings
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get('admin/meter-readings')
  getMeterGrid(@Query('period') period: string) {
    const targetPeriod = period || new Date().toISOString().slice(0, 7);
    return this.meterService.getPeriodGrid(targetPeriod);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Put('admin/meter-readings/bulk')
  bulkUpsertMeterReadings(
    @CurrentUser() admin: JwtUser,
    @Body() dto: BulkMeterReadingsDto,
  ) {
    return this.meterService.bulkUpsert(admin.id, dto);
  }

  // Admin invoices
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Post('admin/invoices/generate')
  generateInvoices(
    @CurrentUser() admin: JwtUser,
    @Body() dto: GenerateInvoicesDto,
  ) {
    return this.invoiceService.generateMonthly(admin.id, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get('admin/invoices')
  findAllAdminInvoices(@Query() query: QueryInvoicesDto) {
    return this.invoiceService.findAllAdmin(query);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get('admin/invoices/:id')
  findOneAdminInvoice(@Param('id', ParseIntPipe) id: number) {
    return this.invoiceService.findOneAdmin(id);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Patch('admin/invoices/:id')
  updateDraftInvoice(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDraftInvoiceDto,
  ) {
    return this.invoiceService.updateDraft(id, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Post('admin/invoices/:id/issue')
  issueInvoice(@Param('id', ParseIntPipe) id: number) {
    return this.invoiceService.issue(id);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Post('admin/invoices/issue-bulk')
  issueBulkInvoices(@Body() dto: IssueBulkInvoicesDto) {
    return this.invoiceService.issueBulk(dto.invoiceIds);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Post('admin/invoices/:id/cancel')
  cancelInvoice(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CancelInvoiceDto,
  ) {
    return this.invoiceService.cancel(id, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get('admin/invoices/:id/pdf')
  async downloadAdminInvoicePdf(
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    const { buffer, filename } = await this.invoiceService.generatePdf(id);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);
  }

  // Admin payments
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Post('admin/invoices/:id/payments')
  @UseInterceptors(FileInterceptor('proof'))
  recordPayment(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() admin: JwtUser,
    @Body() dto: RecordPaymentDto,
    @UploadedFile() proof?: Express.Multer.File,
  ) {
    return this.paymentService.recordPayment(id, dto, admin.id, proof);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get('admin/payments/:id/proof')
  async streamPaymentProof(
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    const filePath = await this.paymentService.getProofFilePath(id);
    res.setHeader('Content-Type', 'image/webp');
    res.setHeader('Cache-Control', 'private, max-age=300');
    res.sendFile(filePath);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Post('admin/payments/:id/reverse')
  reversePayment(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() admin: JwtUser,
    @Body() dto: FinancialActionDto,
  ) {
    return this.settlements.reversePayment(id, admin.id, dto);
  }

  @Roles(Role.ADMIN)
  @Delete('admin/payments/:id')
  deletePayment(@Param('id', ParseIntPipe) id: number) {
    return this.paymentService.deletePayment(id);
  }
}
