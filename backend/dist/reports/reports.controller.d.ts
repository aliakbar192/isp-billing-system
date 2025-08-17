import type { Response } from 'express';
import { ReportsService } from './reports.service';
export declare class ReportsController {
    private readonly reportsService;
    constructor(reportsService: ReportsService);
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
    exportReport(res: Response, type: string, date?: string, year?: string, month?: string, customerId?: string): Promise<void>;
    getReportsSummary(): Promise<{
        daily: {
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
        };
        monthly: {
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
        };
        generatedAt: Date;
    }>;
}
