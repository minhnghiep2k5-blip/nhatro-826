import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { Role } from '../../../shared/enums';
import { DashboardService } from '../services/dashboard.service';

@ApiTags('admin-dashboard')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('dashboard/summary')
  @ApiOperation({ summary: 'Get admin KPI summary' })
  getSummary() {
    return this.dashboardService.getSummary();
  }

  @Get('reports/revenue')
  @ApiOperation({ summary: 'Get monthly revenue report by year' })
  getRevenue(@Query('year') year?: string) {
    const targetYear = Number(year) || new Date().getFullYear();
    return this.dashboardService.getRevenueReport(targetYear);
  }

  @Get('reports/debts')
  @ApiOperation({ summary: 'Get outstanding debt report' })
  getDebts() {
    return this.dashboardService.getDebtReport();
  }
}
