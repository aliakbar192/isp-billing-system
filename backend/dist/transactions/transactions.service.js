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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const transaction_schema_1 = require("../schemas/transaction.schema");
const pagination_service_1 = require("../common/services/pagination.service");
const transaction_interface_1 = require("../common/interfaces/transaction.interface");
const customers_service_1 = require("../customers/customers.service");
const users_service_1 = require("../users/users.service");
let TransactionsService = class TransactionsService {
    transactionModel;
    customersService;
    usersService;
    paginationService;
    constructor(transactionModel, customersService, usersService, paginationService) {
        this.transactionModel = transactionModel;
        this.customersService = customersService;
        this.usersService = usersService;
        this.paginationService = paginationService;
    }
    async create(createTransactionDto, createdBy) {
        const { customerId, type, amount, referenceNumber } = createTransactionDto;
        await this.customersService.findOne(customerId);
        if (referenceNumber) {
            const existingTransaction = await this.transactionModel.findOne({ referenceNumber }).exec();
            if (existingTransaction) {
                throw new common_1.ConflictException('Reference number already exists');
            }
        }
        const finalReferenceNumber = referenceNumber || await this.generateReferenceNumber();
        const transaction = new this.transactionModel({
            customerId: new mongoose_2.Types.ObjectId(customerId),
            type,
            amount,
            description: createTransactionDto.description,
            referenceNumber: finalReferenceNumber,
            paymentMethod: createTransactionDto.paymentMethod,
            notes: createTransactionDto.notes,
            transactionDate: createTransactionDto.transactionDate ? new Date(createTransactionDto.transactionDate) : new Date(),
            createdBy: new mongoose_2.Types.ObjectId(createdBy),
            status: transaction_interface_1.TransactionStatus.PENDING,
        });
        const savedTransaction = await transaction.save();
        return this.enrichTransaction(savedTransaction);
    }
    async findAll(searchDto = {}, paginationDto = {}) {
        const { skip, limit } = this.paginationService.getSkipLimit(paginationDto);
        const sortOptions = this.paginationService.getSortOptions(paginationDto);
        const query = {};
        if (searchDto.search) {
            query.$or = [
                { description: { $regex: searchDto.search, $options: 'i' } },
                { referenceNumber: { $regex: searchDto.search, $options: 'i' } },
                { notes: { $regex: searchDto.search, $options: 'i' } },
            ];
        }
        if (searchDto.type) {
            query.type = searchDto.type;
        }
        if (searchDto.status) {
            query.status = searchDto.status;
        }
        if (searchDto.customerId) {
            query.customerId = new mongoose_2.Types.ObjectId(searchDto.customerId);
        }
        if (searchDto.startDate || searchDto.endDate) {
            query.createdAt = {};
            if (searchDto.startDate) {
                query.createdAt.$gte = new Date(searchDto.startDate);
            }
            if (searchDto.endDate) {
                query.createdAt.$lte = new Date(searchDto.endDate);
            }
        }
        const [transactions, total] = await Promise.all([
            this.transactionModel
                .find(query)
                .populate('customerId', 'name phoneNumber')
                .populate('createdBy', 'username')
                .populate('approvedBy', 'username')
                .sort(sortOptions)
                .skip(skip)
                .limit(limit)
                .exec(),
            this.transactionModel.countDocuments(query).exec(),
        ]);
        const enrichedTransactions = await Promise.all(transactions.map(transaction => this.enrichTransaction(transaction)));
        return this.paginationService.createPaginatedResponse(enrichedTransactions, total, paginationDto);
    }
    async findPending() {
        const transactions = await this.transactionModel
            .find({ status: transaction_interface_1.TransactionStatus.PENDING })
            .populate('customerId', 'name phoneNumber')
            .populate('createdBy', 'username')
            .sort({ createdAt: -1 })
            .exec();
        return Promise.all(transactions.map(transaction => this.enrichTransaction(transaction)));
    }
    async findOne(id) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid transaction ID format');
        }
        const transaction = await this.transactionModel
            .findById(id)
            .populate('customerId', 'name phoneNumber')
            .populate('createdBy', 'username')
            .populate('approvedBy', 'username')
            .exec();
        if (!transaction) {
            throw new common_1.NotFoundException('Transaction not found');
        }
        return this.enrichTransaction(transaction);
    }
    async approve(id, approvedBy, approvalData) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid transaction ID format');
        }
        const transaction = await this.transactionModel.findById(id).exec();
        if (!transaction) {
            throw new common_1.NotFoundException('Transaction not found');
        }
        if (transaction.status !== transaction_interface_1.TransactionStatus.PENDING) {
            throw new common_1.BadRequestException('Transaction is not pending');
        }
        transaction.status = transaction_interface_1.TransactionStatus.APPROVED;
        transaction.approvedBy = new mongoose_2.Types.ObjectId(approvedBy);
        transaction.approvedAt = new Date();
        transaction.notes = approvalData?.notes || transaction.notes;
        const savedTransaction = await transaction.save();
        await this.updateCustomerBalance(transaction);
        return this.enrichTransaction(savedTransaction);
    }
    async reject(id, approvedBy, approvalData) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid transaction ID format');
        }
        const { rejectionReason } = approvalData;
        if (!rejectionReason || rejectionReason.trim().length < 5) {
            throw new common_1.BadRequestException('Rejection reason is required and must be at least 5 characters long');
        }
        const transaction = await this.transactionModel.findById(id).exec();
        if (!transaction) {
            throw new common_1.NotFoundException('Transaction not found');
        }
        if (transaction.status !== transaction_interface_1.TransactionStatus.PENDING) {
            throw new common_1.BadRequestException('Transaction is not pending');
        }
        transaction.status = transaction_interface_1.TransactionStatus.REJECTED;
        transaction.approvedBy = new mongoose_2.Types.ObjectId(approvedBy);
        transaction.approvedAt = new Date();
        transaction.rejectionReason = rejectionReason.trim();
        transaction.notes = approvalData.notes || transaction.notes;
        const savedTransaction = await transaction.save();
        return this.enrichTransaction(savedTransaction);
    }
    async cancel(id, cancelledBy, reason) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid transaction ID format');
        }
        const transaction = await this.transactionModel.findById(id).exec();
        if (!transaction) {
            throw new common_1.NotFoundException('Transaction not found');
        }
        if (transaction.status !== transaction_interface_1.TransactionStatus.PENDING) {
            throw new common_1.BadRequestException('Only pending transactions can be cancelled');
        }
        transaction.status = transaction_interface_1.TransactionStatus.CANCELLED;
        transaction.approvedBy = new mongoose_2.Types.ObjectId(cancelledBy);
        transaction.approvedAt = new Date();
        transaction.rejectionReason = reason || 'Cancelled by user';
        const savedTransaction = await transaction.save();
        return this.enrichTransaction(savedTransaction);
    }
    async findByCustomer(customerId) {
        if (!mongoose_2.Types.ObjectId.isValid(customerId)) {
            throw new common_1.BadRequestException('Invalid customer ID format');
        }
        const transactions = await this.transactionModel
            .find({ customerId: new mongoose_2.Types.ObjectId(customerId) })
            .populate('customerId', 'name phoneNumber')
            .populate('createdBy', 'username')
            .populate('approvedBy', 'username')
            .sort({ createdAt: -1 })
            .exec();
        return Promise.all(transactions.map(transaction => this.enrichTransaction(transaction)));
    }
    async getTransactionSummary() {
        const summary = await this.transactionModel.aggregate([
            {
                $group: {
                    _id: null,
                    totalTransactions: { $sum: 1 },
                    totalPayments: {
                        $sum: {
                            $cond: [
                                { $and: [
                                        { $eq: ['$type', transaction_interface_1.TransactionType.PAYMENT] },
                                        { $eq: ['$status', transaction_interface_1.TransactionStatus.APPROVED] }
                                    ] },
                                '$amount',
                                0
                            ]
                        }
                    },
                    totalCharges: {
                        $sum: {
                            $cond: [
                                { $and: [
                                        { $eq: ['$type', transaction_interface_1.TransactionType.EXTRA_CHARGE] },
                                        { $eq: ['$status', transaction_interface_1.TransactionStatus.APPROVED] }
                                    ] },
                                '$amount',
                                0
                            ]
                        }
                    },
                    pendingTransactions: {
                        $sum: { $cond: [{ $eq: ['$status', transaction_interface_1.TransactionStatus.PENDING] }, 1, 0] }
                    },
                    approvedTransactions: {
                        $sum: { $cond: [{ $eq: ['$status', transaction_interface_1.TransactionStatus.APPROVED] }, 1, 0] }
                    },
                    rejectedTransactions: {
                        $sum: { $cond: [{ $eq: ['$status', transaction_interface_1.TransactionStatus.REJECTED] }, 1, 0] }
                    },
                }
            }
        ]);
        return summary[0] || {
            totalTransactions: 0,
            totalPayments: 0,
            totalCharges: 0,
            totalAmountCollected: 0,
            totalChargesAmount: 0,
            pendingTransactions: 0,
            approvedTransactions: 0,
            rejectedTransactions: 0,
        };
    }
    async getDailyTransactions(date) {
        const startDate = new Date(date);
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(date);
        endDate.setHours(23, 59, 59, 999);
        const transactions = await this.transactionModel
            .find({
            createdAt: { $gte: startDate, $lte: endDate },
            status: transaction_interface_1.TransactionStatus.APPROVED,
        })
            .populate('customerId', 'name phoneNumber')
            .populate('createdBy', 'username')
            .populate('approvedBy', 'username')
            .sort({ createdAt: -1 })
            .exec();
        return Promise.all(transactions.map(transaction => this.enrichTransaction(transaction)));
    }
    async getMonthlyTransactions(year, month) {
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0, 23, 59, 59, 999);
        const transactions = await this.transactionModel
            .find({
            createdAt: { $gte: startDate, $lte: endDate },
            status: transaction_interface_1.TransactionStatus.APPROVED,
        })
            .populate('customerId', 'name phoneNumber')
            .populate('createdBy', 'username')
            .populate('approvedBy', 'username')
            .sort({ createdAt: -1 })
            .exec();
        return Promise.all(transactions.map(transaction => this.enrichTransaction(transaction)));
    }
    async updateCustomerBalance(transaction) {
        const customerId = transaction.customerId.toString();
        if (transaction.type === transaction_interface_1.TransactionType.PAYMENT) {
            await this.customersService.updateRemainingBill(customerId, -transaction.amount);
        }
        else if (transaction.type === transaction_interface_1.TransactionType.EXTRA_CHARGE) {
            await this.customersService.updateRemainingBill(customerId, transaction.amount);
        }
    }
    async enrichTransaction(transaction) {
        const customer = await this.customersService.findOne(transaction.customerId.toString());
        const creator = await this.usersService.findById(transaction.createdBy.toString());
        const approver = transaction.approvedBy ? await this.usersService.findById(transaction.approvedBy.toString()) : null;
        const transactionObj = transaction.toObject();
        return {
            _id: transactionObj._id.toString(),
            customerId: transactionObj.customerId.toString(),
            customerName: customer.name,
            type: transactionObj.type,
            amount: transactionObj.amount,
            status: transactionObj.status,
            createdBy: transactionObj.createdBy.toString(),
            creatorName: creator?.username || 'Unknown',
            createdAt: transactionObj.createdAt,
            approvedBy: transactionObj.approvedBy?.toString(),
            approverName: approver?.username,
            approvedAt: transactionObj.approvedAt,
            rejectionReason: transactionObj.rejectionReason,
            description: transactionObj.description,
            referenceNumber: transactionObj.referenceNumber,
            paymentMethod: transactionObj.paymentMethod,
            notes: transactionObj.notes,
        };
    }
    async generateReferenceNumber() {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const endOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
        const todayCount = await this.transactionModel.countDocuments({
            createdAt: { $gte: startOfDay, $lte: endOfDay }
        });
        const sequence = String(todayCount + 1).padStart(4, '0');
        return `TXN${year}${month}${day}${sequence}`;
    }
};
exports.TransactionsService = TransactionsService;
exports.TransactionsService = TransactionsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(transaction_schema_1.Transaction.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        customers_service_1.CustomersService,
        users_service_1.UsersService,
        pagination_service_1.PaginationService])
], TransactionsService);
//# sourceMappingURL=transactions.service.js.map