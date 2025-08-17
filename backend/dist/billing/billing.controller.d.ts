import { BillingService } from './billing.service';
export declare class BillingController {
    private readonly billingService;
    constructor(billingService: BillingService);
    getBillingSummary(): Promise<{
        customers: {
            total: number;
            active: number;
            inactive: number;
            suspended: number;
            totalRevenue: number;
            totalOutstanding: number;
        };
        transactions: import("../common/interfaces/transaction.interface").ITransactionSummary;
        totalMonthlyRevenue: number;
        totalOutstanding: number;
        totalCollected: number;
        totalCharges: number;
        netRevenue: number;
    }>;
    getCustomerBillingHistory(id: string): Promise<{
        customer: import("../common/interfaces/customer.interface").ICustomerResponse;
        totalPaid: number;
        totalCharged: number;
        totalMonthlyBills: number;
        remainingBill: number;
        transactions: import("../common/interfaces/transaction.interface").ITransactionResponse[];
        netBalance: number;
        paymentHistory: import("../common/interfaces/transaction.interface").ITransactionResponse[];
        chargeHistory: import("../common/interfaces/transaction.interface").ITransactionResponse[];
        billingHistory: import("../common/interfaces/transaction.interface").ITransactionResponse[];
    }>;
    getMonthlyBillingReport(year: number, month: number): Promise<{
        period: {
            year: number;
            month: number;
        };
        summary: {
            totalCustomers: number;
            activeCustomers: number;
            totalMonthlyRevenue: number;
            totalDiscounts: number;
            netMonthlyRevenue: number;
            totalCollected: number;
            totalCharges: number;
            outstandingAmount: number;
        };
        transactions: {
            monthlyBills: number;
            payments: number;
            charges: number;
            total: number;
        };
        details: {
            customers: import("../common/interfaces/customer.interface").ICustomerResponse[];
            transactions: import("../common/interfaces/transaction.interface").ITransactionResponse[];
        };
    }>;
    getDailyCollectionReport(date: string): Promise<{
        date: string;
        summary: {
            totalTransactions: number;
            totalPayments: number;
            totalCharges: number;
            totalAmountCollected: number;
            totalChargesAmount: number;
        };
        transactions: import("../common/interfaces/transaction.interface").ITransactionResponse[];
        breakdown: {
            byPaymentMethod: any;
            byCustomer: any;
        };
    }>;
    generateMonthlyBills(): Promise<void>;
}
