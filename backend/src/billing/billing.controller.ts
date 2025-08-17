import { 
  Controller, 
  Get, 
  UseGuards, 
  Query, 
  ParseIntPipe,
  HttpCode,
  HttpStatus
} from '@nestjs/common';
import { BillingService } from './billing.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/interfaces/user.interface';

@Controller('billing')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Get('summary')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  getBillingSummary() {
    return this.billingService.getBillingSummary();
  }

  @Get('customer/:id/history')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  getCustomerBillingHistory(@Query('id') id: string) {
    return this.billingService.getCustomerBillingHistory(id);
  }

  @Get('monthly-report')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  getMonthlyBillingReport(
    @Query('year', ParseIntPipe) year: number,
    @Query('month', ParseIntPipe) month: number,
  ) {
    return this.billingService.getMonthlyBillingReport(year, month);
  }

  @Get('daily-collection')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  getDailyCollectionReport(@Query('date') date: string) {
    return this.billingService.getDailyCollectionReport(date);
  }

  @Get('generate-monthly-bills')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.SUPER_ADMIN)
  generateMonthlyBills() {
    return this.billingService.generateMonthlyBills();
  }
}