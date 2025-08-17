"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const transactions_service_1 = require("../transactions/transactions.service");
const customers_service_1 = require("../customers/customers.service");
const transaction_interface_1 = require("../common/interfaces/transaction.interface");
let ReportsService = class ReportsService {
    transactionsService;
    customersService;
    constructor(transactionsService, customersService) {
        this.transactionsService = transactionsService;
        this.customersService = customersService;
    }
    async getDailyCollectionReport(date) {
        try {
            const startDate = new Date(date);
            startDate.setHours(0, 0, 0, 0);
            const endDate = new Date(date);
            endDate.setHours(23, 59, 59, 999);
            const transactions = await this.transactionsService.getDailyTransactions(date);
            const dailyTransactions = transactions.filter(transaction => {
                const transactionDate = new Date(transaction.createdAt);
                return transactionDate >= startDate && transactionDate <= endDate &&
                    transaction.status === transaction_interface_1.TransactionStatus.APPROVED;
            });
            const payments = dailyTransactions.filter(t => t.type === transaction_interface_1.TransactionType.PAYMENT);
            const charges = dailyTransactions.filter(t => t.type === transaction_interface_1.TransactionType.EXTRA_CHARGE);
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
        }
        catch (error) {
            throw new common_1.BadRequestException('Failed to generate daily collection report');
        }
    }
    async getMonthlyCollectionReport(year, month) {
        try {
            const startDate = new Date(year, month - 1, 1);
            const endDate = new Date(year, month, 0, 23, 59, 59, 999);
            const transactions = await this.transactionsService.getMonthlyTransactions(year, month);
            const monthlyTransactions = transactions.filter(transaction => {
                const transactionDate = new Date(transaction.createdAt);
                return transactionDate >= startDate && transactionDate <= endDate &&
                    transaction.status === transaction_interface_1.TransactionStatus.APPROVED;
            });
            const payments = monthlyTransactions.filter(t => t.type === transaction_interface_1.TransactionType.PAYMENT);
            const charges = monthlyTransactions.filter(t => t.type === transaction_interface_1.TransactionType.EXTRA_CHARGE);
            const monthlyBills = monthlyTransactions.filter(t => t.type === transaction_interface_1.TransactionType.MONTHLY_BILL);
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
        }
        catch (error) {
            throw new common_1.BadRequestException('Failed to generate monthly collection report');
        }
    }
    async getCustomerReport(customerId) {
        try {
            if (customerId) {
                const customer = await this.customersService.findOne(customerId);
                const transactions = await this.transactionsService.findByCustomer(customerId);
                const payments = transactions.filter(t => t.type === transaction_interface_1.TransactionType.PAYMENT &&
                    t.status === transaction_interface_1.TransactionStatus.APPROVED);
                const charges = transactions.filter(t => t.type === transaction_interface_1.TransactionType.EXTRA_CHARGE &&
                    t.status === transaction_interface_1.TransactionStatus.APPROVED);
                const monthlyBills = transactions.filter(t => t.type === transaction_interface_1.TransactionType.MONTHLY_BILL &&
                    t.status === transaction_interface_1.TransactionStatus.APPROVED);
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
            const customerBreakdown = [];
            for (const customer of customers.data || customers) {
                const transactions = await this.transactionsService.findByCustomer(customer._id);
                const payments = transactions.filter(t => t.type === transaction_interface_1.TransactionType.PAYMENT &&
                    t.status === transaction_interface_1.TransactionStatus.APPROVED);
                const charges = transactions.filter(t => t.type === transaction_interface_1.TransactionType.EXTRA_CHARGE &&
                    t.status === transaction_interface_1.TransactionStatus.APPROVED);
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
        }
        catch (error) {
            throw new common_1.BadRequestException('Failed to generate customer report');
        }
    }
    async exportReport(type, params) {
        try {
            let data = [];
            switch (type) {
                case 'daily':
                    const dailyReport = await this.getDailyCollectionReport(params.date);
                    data = [dailyReport];
                    break;
                case 'monthly':
                    const monthlyReport = await this.getMonthlyCollectionReport(parseInt(params.year), parseInt(params.month));
                    data = [monthlyReport];
                    break;
                case 'customer':
                    const customerReport = await this.getCustomerReport(params.customerId);
                    data = Array.isArray(customerReport) ? customerReport : [customerReport];
                    break;
                default:
                    throw new common_1.BadRequestException('Invalid report type');
            }
            return this.convertToCSV(data);
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to export ${type} report: ${error.message}`);
        }
    }
    groupByPaymentMethod(transactions) {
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
    groupByCustomer(transactions) {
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
    groupByType(transactions) {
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
    groupByWeek(transactions, year, month) {
        const weeks = {};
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
    getWeekOfMonth(date) {
        const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
        const firstDayWeek = firstDay.getDay();
        const offsetDate = date.getDate() + firstDayWeek - 1;
        return Math.floor(offsetDate / 7) + 1;
    }
    convertToCSV(data) {
        if (data.length === 0)
            return '';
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
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [transactions_service_1.TransactionsService,
        customers_service_1.CustomersService])
], ReportsService);
//# sourceMappingURL=reports.service.js.map