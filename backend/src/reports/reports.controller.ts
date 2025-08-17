import { 
  Controller, 
  Get, 
  UseGuards, 
  Query, 
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  Res
} from '@nestjs/common';
import type { Response } from 'express';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/interfaces/user.interface';

@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('daily-collection')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  getDailyCollectionReport(@Query('date') date: string) {
    return this.reportsService.getDailyCollectionReport(date);
  }

  @Get('monthly-collection')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  getMonthlyCollectionReport(
    @Query('year', ParseIntPipe) year: number,
    @Query('month', ParseIntPipe) month: number,
  ) {
    return this.reportsService.getMonthlyCollectionReport(year, month);
  }

  @Get('customer')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  getCustomerReport(@Query('customerId') customerId?: string) {
    return this.reportsService.getCustomerReport(customerId);
  }

  @Get('export')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  async exportReport(
    @Res({ passthrough: true }) res: Response,
    @Query('type') type: string,
    @Query('date') date?: string,
    @Query('year') year?: string,
    @Query('month') month?: string,
    @Query('customerId') customerId?: string,
  ) {
    const params: any = {};
    if (date) params.date = date;
    if (year) params.year = year;
    if (month) params.month = month;
    if (customerId) params.customerId = customerId;

    const csvData = await this.reportsService.exportReport(type, params);
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=${type}_report_${new Date().toISOString().split('T')[0]}.csv`);
    res.send(csvData);
  }

  @Get('summary')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  async getReportsSummary() {
    const today = new Date().toISOString().split('T')[0];
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;

    const [dailyReport, monthlyReport] = await Promise.all([
      this.reportsService.getDailyCollectionReport(today),
      this.reportsService.getMonthlyCollectionReport(currentYear, currentMonth),
    ]);

    return {
      daily: dailyReport,
      monthly: monthlyReport,
      generatedAt: new Date(),
    };
  }
}