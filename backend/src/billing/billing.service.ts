import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { CustomersService } from '../customers/customers.service';
import { TransactionsService } from '../transactions/transactions.service';
import { TransactionType, TransactionStatus } from '../common/interfaces/transaction.interface';

@Injectable()
export class BillingService {
  private readonly logger = new Logger(BillingService.name);

  constructor(
    private readonly customersService: CustomersService,
    private readonly transactionsService: TransactionsService,
  ) {}

  @Cron(CronExpression.EVERY_1ST_DAY_OF_MONTH_AT_MIDNIGHT)
  async generateMonthlyBills() {
    this.logger.log('Starting monthly bill generation...');
    
    try {
      await this.customersService.generateMonthlyBills();
      this.logger.log('Monthly bills generated successfully');
    } catch (error) {
      this.logger.error('Failed to generate monthly bills:', error);
    }
  }

  async getBillingSummary() {
    try {
      const [customerStats, transactionSummary] = await Promise.all([
        this.customersService.getCustomerStats(),
        this.transactionsService.getTransactionSummary(),
      ]);

      return {
        customers: customerStats,
        transactions: transactionSummary,
        totalMonthlyRevenue: customerStats.totalRevenue,
        totalOutstanding: customerStats.totalOutstanding,
        totalCollected: transactionSummary.totalPayments,
        totalCharges: transactionSummary.totalCharges,
        netRevenue: customerStats.totalRevenue - customerStats.totalOutstanding,
      };
    } catch (error) {
      this.logger.error('Failed to get billing summary:', error);
      throw new BadRequestException('Failed to retrieve billing summary');
    }
  }

  async getCustomerBillingHistory(customerId: string) {
    try {
      const [customer, transactions] = await Promise.all([
        this.customersService.findOne(customerId),
        this.transactionsService.findByCustomer(customerId),
      ]);

      const payments = transactions.filter(t => 
        t.type === TransactionType.PAYMENT && 
        t.status === TransactionStatus.APPROVED
      );
      
      const charges = transactions.filter(t => 
        t.type === TransactionType.EXTRA_CHARGE && 
        t.status === TransactionStatus.APPROVED
      );

      const monthlyBills = transactions.filter(t => 
        t.type === TransactionType.MONTHLY_BILL && 
        t.status === TransactionStatus.APPROVED
      );

      const totalPaid = payments.reduce((sum, t) => sum + t.amount, 0);
      const totalCharged = charges.reduce((sum, t) => sum + t.amount, 0);
      const totalMonthlyBills = monthlyBills.reduce((sum, t) => sum + t.amount, 0);

      return {
        customer,
        totalPaid,
        totalCharged,
        totalMonthlyBills,
        remainingBill: customer.remainingBill,
        transactions,
        netBalance: totalMonthlyBills + totalCharged - totalPaid,
        paymentHistory: payments,
        chargeHistory: charges,
        billingHistory: monthlyBills,
      };
    } catch (error) {
      this.logger.error('Failed to get customer billing history:', error);
      throw new BadRequestException('Failed to retrieve customer billing history');
    }
  }

  async getMonthlyBillingReport(year: number, month: number) {
    try {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0, 23, 59, 59, 999);

      const [customersResponse, transactions] = await Promise.all([
        this.customersService.findAll(),
        this.transactionsService.getMonthlyTransactions(year, month),
      ]);

      const customers = customersResponse.data || customersResponse;

      const monthlyBills = transactions.filter(t => 
        t.type === TransactionType.MONTHLY_BILL && 
        t.status === TransactionStatus.APPROVED
      );

      const payments = transactions.filter(t => 
        t.type === TransactionType.PAYMENT && 
        t.status === TransactionStatus.APPROVED
      );

      const charges = transactions.filter(t => 
        t.type === TransactionType.EXTRA_CHARGE && 
        t.status === TransactionStatus.APPROVED
      );

      const totalMonthlyRevenue = customers.reduce((sum, c) => sum + c.monthlyAmount, 0);
      const totalDiscounts = customers.reduce((sum, c) => sum + c.discount, 0);
      const totalCollected = payments.reduce((sum, t) => sum + t.amount, 0);
      const totalCharges = charges.reduce((sum, t) => sum + t.amount, 0);

      return {
        period: { year, month },
        summary: {
          totalCustomers: customers.length,
          activeCustomers: customers.filter(c => c.status === 'active').length,
          totalMonthlyRevenue,
          totalDiscounts,
          netMonthlyRevenue: totalMonthlyRevenue - totalDiscounts,
          totalCollected,
          totalCharges,
          outstandingAmount: totalMonthlyRevenue - totalDiscounts - totalCollected + totalCharges,
        },
        transactions: {
          monthlyBills: monthlyBills.length,
          payments: payments.length,
          charges: charges.length,
          total: transactions.length,
        },
        details: {
          customers,
          transactions,
        },
      };
    } catch (error) {
      this.logger.error('Failed to get monthly billing report:', error);
      throw new BadRequestException('Failed to retrieve monthly billing report');
    }
  }

  async getDailyCollectionReport(date: string) {
    try {
      const transactions = await this.transactionsService.getDailyTransactions(date);
      
      const payments = transactions.filter(t => t.type === TransactionType.PAYMENT);
      const charges = transactions.filter(t => t.type === TransactionType.EXTRA_CHARGE);

      return {
        date,
        summary: {
          totalTransactions: transactions.length,
          totalPayments: payments.length,
          totalCharges: charges.length,
          totalAmountCollected: payments.reduce((sum, t) => sum + t.amount, 0),
          totalChargesAmount: charges.reduce((sum, t) => sum + t.amount, 0),
        },
        transactions,
        breakdown: {
          byPaymentMethod: this.groupByPaymentMethod(transactions),
          byCustomer: this.groupByCustomer(transactions),
        },
      };
    } catch (error) {
      this.logger.error('Failed to get daily collection report:', error);
      throw new BadRequestException('Failed to retrieve daily collection report');
    }
  }

  private groupByPaymentMethod(transactions: any[]) {
    return transactions.reduce((acc, t) => {
      const method = t.paymentMethod || 'unknown';
      if (!acc[method]) {
        acc[method] = { count: 0, total: 0, transactions: [] };
      }
      acc[method].count++;
      acc[method].total += t.amount;
      acc[method].transactions.push(t);
      return acc;
    }, {});
  }

  private groupByCustomer(transactions: any[]) {
    return transactions.reduce((acc, t) => {
      const customerId = t.customerId;
      if (!acc[customerId]) {
        acc[customerId] = { 
          customerName: t.customerName, 
          count: 0, 
          total: 0, 
          transactions: [] 
        };
      }
      acc[customerId].count++;
      acc[customerId].total += t.amount;
      acc[customerId].transactions.push(t);
      return acc;
    }, {});
  }
}