import { TransactionsService } from '../transactions/transactions.service';
import { CustomersService } from '../customers/customers.service';
export declare class ReportsService {
    private readonly transactionsService;
    private readonly customersService;
    constructor(transactionsService: TransactionsService, customersService: CustomersService);
    getDailyCollectionReport(date: string): Promise<{
        date: string;
        totalTransactions: number;
        totalPayments: number;
        totalCharges: number;
        totalAmountCollected: number;
        totalChargesAmount: number;
        transactions: import("../common/interfaces/transaction.interface").ITransactionResponse[];
        breakdown: {
            byPaymentMethod: Record<string, any>;
            byCustomer: Record<string, any>;
            byType: Record<string, any>;
        };
    }>;
    getMonthlyCollectionReport(year: number, month: number): Promise<{
        year: number;
        month: number;
        totalTransactions: number;
        totalPayments: number;
        totalCharges: number;
        totalMonthlyBills: number;
        totalAmountCollected: number;
        totalChargesAmount: number;
        totalMonthlyBillsAmount: number;
        transactions: import("../common/interfaces/transaction.interface").ITransactionResponse[];
        breakdown: {
            byPaymentMethod: Record<string, any>;
            byCustomer: Record<string, any>;
            byType: Record<string, any>;
            byWeek: Record<string, any>;
        };
    }>;
    getCustomerReport(customerId?: string): Promise<any[] | {
        customer: import("../common/interfaces/customer.interface").ICustomerResponse;
        totalPaid: number;
        totalCharged: number;
        totalMonthlyBills: number;
        remainingBill: number;
        transactions: import("../common/interfaces/transaction.interface").ITransactionResponse[];
        summary: {
            paymentCount: number;
            chargeCount: number;
            monthlyBillCount: number;
            netBalance: number;
        };
    }>;
    exportReport(type: string, params: any): Promise<string>;
    private groupByPaymentMethod;
    private groupByCustomer;
    private groupByType;
    private groupByWeek;
    private getWeekOfMonth;
    private convertToCSV;
}
