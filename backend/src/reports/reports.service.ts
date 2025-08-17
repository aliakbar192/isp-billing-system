import { Injectable, BadRequestException } from '@nestjs/common';
import { TransactionsService } from '../transactions/transactions.service';
import { CustomersService } from '../customers/customers.service';
import { TransactionStatus, TransactionType } from '../common/interfaces/transaction.interface';

@Injectable()
export class ReportsService {
  constructor(
    private readonly transactionsService: TransactionsService,
    private readonly customersService: CustomersService,
  ) {}

  async getDailyCollectionReport(date: string) {
    try {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);

      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);

      const transactions = await this.transactionsService.getDailyTransactions(date);

      const dailyTransactions = transactions.filter(transaction => {
        const transactionDate = new Date(transaction.createdAt);
        return transactionDate >= startDate && transactionDate <= endDate &&
               transaction.status === TransactionStatus.APPROVED;
      });

      const payments = dailyTransactions.filter(t => t.type === TransactionType.PAYMENT);
      const charges = dailyTransactions.filter(t => t.type === TransactionType.EXTRA_CHARGE);

      return {
        date,
        totalTransactions: dailyTransactions.length,
        totalPayments: payments.length,
        totalCharges: charges.length,
        totalAmountCollected: payments.reduce((sum, t) => sum + t.amount, 0),
        totalChargesAmount: charges.reduce((sum, t) => sum + t.amount, 0),
        transactions: dailyTransactions,
        breakdown: {
          byPaymentMethod: this.groupByPaymentMethod(dailyTransactions),
          byCustomer: this.groupByCustomer(dailyTransactions),
          byType: this.groupByType(dailyTransactions),
        },
      };
    } catch (error) {
      throw new BadRequestException('Failed to generate daily collection report');
    }
  }

  async getMonthlyCollectionReport(year: number, month: number) {
    try {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0, 23, 59, 59, 999);

      const transactions = await this.transactionsService.getMonthlyTransactions(year, month);

      const monthlyTransactions = transactions.filter(transaction => {
        const transactionDate = new Date(transaction.createdAt);
        return transactionDate >= startDate && transactionDate <= endDate &&
               transaction.status === TransactionStatus.APPROVED;
      });

      const payments = monthlyTransactions.filter(t => t.type === TransactionType.PAYMENT);
      const charges = monthlyTransactions.filter(t => t.type === TransactionType.EXTRA_CHARGE);
      const monthlyBills = monthlyTransactions.filter(t => t.type === TransactionType.MONTHLY_BILL);

      return {
        year,
        month,
        totalTransactions: monthlyTransactions.length,
        totalPayments: payments.length,
        totalCharges: charges.length,
        totalMonthlyBills: monthlyBills.length,
        totalAmountCollected: payments.reduce((sum, t) => sum + t.amount, 0),
        totalChargesAmount: charges.reduce((sum, t) => sum + t.amount, 0),
        totalMonthlyBillsAmount: monthlyBills.reduce((sum, t) => sum + t.amount, 0),
        transactions: monthlyTransactions,
        breakdown: {
          byPaymentMethod: this.groupByPaymentMethod(monthlyTransactions),
          byCustomer: this.groupByCustomer(monthlyTransactions),
          byType: this.groupByType(monthlyTransactions),
          byWeek: this.groupByWeek(monthlyTransactions, year, month),
        },
      };
    } catch (error) {
      throw new BadRequestException('Failed to generate monthly collection report');
    }
  }

  async getCustomerReport(customerId?: string) {
    try {
      if (customerId) {
        const customer = await this.customersService.findOne(customerId);
        const transactions = await this.transactionsService.findByCustomer(customerId);
        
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

        return {
          customer,
          totalPaid: payments.reduce((sum, t) => sum + t.amount, 0),
          totalCharged: charges.reduce((sum, t) => sum + t.amount, 0),
          totalMonthlyBills: monthlyBills.reduce((sum, t) => sum + t.amount, 0),
          remainingBill: customer.remainingBill,
          transactions,
          summary: {
            paymentCount: payments.length,
            chargeCount: charges.length,
            monthlyBillCount: monthlyBills.length,
            netBalance: customer.remainingBill,
          },
        };
      }

      const customers = await this.customersService.findAll();
      const customerBreakdown: any[] = [];

      for (const customer of customers.data || customers) {
        const transactions = await this.transactionsService.findByCustomer(customer._id);
        const payments = transactions.filter(t => 
          t.type === TransactionType.PAYMENT && 
          t.status === TransactionStatus.APPROVED
        );
        const charges = transactions.filter(t => 
          t.type === TransactionType.EXTRA_CHARGE && 
          t.status === TransactionStatus.APPROVED
        );

        customerBreakdown.push({
          customer,
          totalPaid: payments.reduce((sum, t) => sum + t.amount, 0),
          totalCharged: charges.reduce((sum, t) => sum + t.amount, 0),
          remainingBill: customer.remainingBill,
          transactionCount: transactions.length,
          lastTransaction: transactions.length > 0 ? transactions[0].createdAt : null,
        });
      }

      return customerBreakdown;
    } catch (error) {
      throw new BadRequestException('Failed to generate customer report');
    }
  }

  async exportReport(type: string, params: any): Promise<string> {
    try {
      let data: any[] = [];

      switch (type) {
        case 'daily':
          const dailyReport = await this.getDailyCollectionReport(params.date);
          data = [dailyReport];
          break;
        case 'monthly':
          const monthlyReport = await this.getMonthlyCollectionReport(
            parseInt(params.year), 
            parseInt(params.month)
          );
          data = [monthlyReport];
          break;
        case 'customer':
          const customerReport = await this.getCustomerReport(params.customerId);
          data = Array.isArray(customerReport) ? customerReport : [customerReport];
          break;
        default:
          throw new BadRequestException('Invalid report type');
      }

      return this.convertToCSV(data);
    } catch (error) {
      throw new BadRequestException(`Failed to export ${type} report: ${error.message}`);
    }
  }

  private groupByPaymentMethod(transactions: any[]): Record<string, any> {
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

  private groupByCustomer(transactions: any[]): Record<string, any> {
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

  private groupByType(transactions: any[]): Record<string, any> {
    return transactions.reduce((acc, t) => {
      const type = t.type;
      if (!acc[type]) {
        acc[type] = { count: 0, total: 0, transactions: [] };
      }
      acc[type].count++;
      acc[type].total += t.amount;
      acc[type].transactions.push(t);
      return acc;
    }, {});
  }

  private groupByWeek(transactions: any[], year: number, month: number): Record<string, any> {
    const weeks: Record<string, any> = {};
    
    transactions.forEach(t => {
      const date = new Date(t.createdAt);
      const weekNumber = this.getWeekOfMonth(date);
      const weekKey = `Week ${weekNumber}`;
      
      if (!weeks[weekKey]) {
        weeks[weekKey] = { count: 0, total: 0, transactions: [] };
      }
      
      weeks[weekKey].count++;
      weeks[weekKey].total += t.amount;
      weeks[weekKey].transactions.push(t);
    });
    
    return weeks;
  }

  private getWeekOfMonth(date: Date): number {
    const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
    const firstDayWeek = firstDay.getDay();
    const offsetDate = date.getDate() + firstDayWeek - 1;
    return Math.floor(offsetDate / 7) + 1;
  }

  private convertToCSV(data: any[]): string {
    if (data.length === 0) return '';

    const headers = Object.keys(data[0]);
    const csvRows = [headers.join(',')];

    for (const row of data) {
      const values = headers.map(header => {
        const value = row[header];
        if (typeof value === 'string' && value.includes(',')) {
          return `"${value}"`;
        }
        if (typeof value === 'object' && value !== null) {
          return `"${JSON.stringify(value)}"`;
        }
        return value;
      });
      csvRows.push(values.join(','));
    }

    return csvRows.join('\n');
  }
}