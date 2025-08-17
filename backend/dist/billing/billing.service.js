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
var BillingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const customers_service_1 = require("../customers/customers.service");
const transactions_service_1 = require("../transactions/transactions.service");
const transaction_interface_1 = require("../common/interfaces/transaction.interface");
let BillingService = BillingService_1 = class BillingService {
    customersService;
    transactionsService;
    logger = new common_1.Logger(BillingService_1.name);
    constructor(customersService, transactionsService) {
        this.customersService = customersService;
        this.transactionsService = transactionsService;
    }
    async generateMonthlyBills() {
        this.logger.log('Starting monthly bill generation...');
        try {
            await this.customersService.generateMonthlyBills();
            this.logger.log('Monthly bills generated successfully');
        }
        catch (error) {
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
        }
        catch (error) {
            this.logger.error('Failed to get billing summary:', error);
            throw new common_1.BadRequestException('Failed to retrieve billing summary');
        }
    }
    async getCustomerBillingHistory(customerId) {
        try {
            const [customer, transactions] = await Promise.all([
                this.customersService.findOne(customerId),
                this.transactionsService.findByCustomer(customerId),
            ]);
            const payments = transactions.filter(t => t.type === transaction_interface_1.TransactionType.PAYMENT &&
                t.status === transaction_interface_1.TransactionStatus.APPROVED);
            const charges = transactions.filter(t => t.type === transaction_interface_1.TransactionType.EXTRA_CHARGE &&
                t.status === transaction_interface_1.TransactionStatus.APPROVED);
            const monthlyBills = transactions.filter(t => t.type === transaction_interface_1.TransactionType.MONTHLY_BILL &&
                t.status === transaction_interface_1.TransactionStatus.APPROVED);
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
        }
        catch (error) {
            this.logger.error('Failed to get customer billing history:', error);
            throw new common_1.BadRequestException('Failed to retrieve customer billing history');
        }
    }
    async getMonthlyBillingReport(year, month) {
        try {
            const startDate = new Date(year, month - 1, 1);
            const endDate = new Date(year, month, 0, 23, 59, 59, 999);
            const [customersResponse, transactions] = await Promise.all([
                this.customersService.findAll(),
                this.transactionsService.getMonthlyTransactions(year, month),
            ]);
            const customers = customersResponse.data || customersResponse;
            const monthlyBills = transactions.filter(t => t.type === transaction_interface_1.TransactionType.MONTHLY_BILL &&
                t.status === transaction_interface_1.TransactionStatus.APPROVED);
            const payments = transactions.filter(t => t.type === transaction_interface_1.TransactionType.PAYMENT &&
                t.status === transaction_interface_1.TransactionStatus.APPROVED);
            const charges = transactions.filter(t => t.type === transaction_interface_1.TransactionType.EXTRA_CHARGE &&
                t.status === transaction_interface_1.TransactionStatus.APPROVED);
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
        }
        catch (error) {
            this.logger.error('Failed to get monthly billing report:', error);
            throw new common_1.BadRequestException('Failed to retrieve monthly billing report');
        }
    }
    async getDailyCollectionReport(date) {
        try {
            const transactions = await this.transactionsService.getDailyTransactions(date);
            const payments = transactions.filter(t => t.type === transaction_interface_1.TransactionType.PAYMENT);
            const charges = transactions.filter(t => t.type === transaction_interface_1.TransactionType.EXTRA_CHARGE);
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
        }
        catch (error) {
            this.logger.error('Failed to get daily collection report:', error);
            throw new common_1.BadRequestException('Failed to retrieve daily collection report');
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
};
exports.BillingService = BillingService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_1ST_DAY_OF_MONTH_AT_MIDNIGHT),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], BillingService.prototype, "generateMonthlyBills", null);
exports.BillingService = BillingService = BillingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [customers_service_1.CustomersService,
        transactions_service_1.TransactionsService])
], BillingService);
//# sourceMappingURL=billing.service.js.map